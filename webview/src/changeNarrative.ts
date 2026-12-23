import type { ChangeEvidence, EvidenceNode } from '../../src/shared/atomicEvidence';

const labels: Record<string, string> = { goal: 'Request', exploration: 'Explore', commitment: 'Implement',
  patch_proposal: 'Recorded patch', execution: 'Run tools', verification: 'Verify', decision: 'Decision', llm_response: 'Response' };

/** Display groups are contiguous runs of recorded kinds, not inferred work phases. */
export function activityGroups(change: ChangeEvidence) {
  return change.provenance.filter((ledger) => ledger.available).flatMap((ledger, ledgerIndex) => {
    const groups: { kind: string; label: string; session?: string; ledger: number; start: number; nodes: EvidenceNode[] }[] = [];
    ledger.nodes.forEach((node, index) => {
      const previous = groups.at(-1);
      if (previous?.kind === node.kind) previous.nodes.push(node);
      else groups.push({ kind: node.kind, label: labels[node.kind] || node.kind, session: ledger.session,
        ledger: ledgerIndex, start: index + 1, nodes: [node] });
    });
    return groups;
  });
}

/** A ledger goal is recorded request evidence; the change message is only a labelled fallback. */
export function recordedRequest(change: ChangeEvidence) {
  const goals = change.provenance.filter((ledger) => ledger.available)
    .flatMap((ledger) => ledger.nodes.filter((node) => node.kind === 'goal').map((node) => ({ node, session: ledger.session })));
  return { primary: goals[0], count: goals.length };
}

export function isVaultPath(path: string): boolean { return path === '.vault' || path.startsWith('.vault/'); }

/** Native node durations may overlap. Never present their sum as elapsed run time. */
export function recordedActivityCount(change: ChangeEvidence): number | undefined {
  const ledgers = change.provenance.filter((ledger) => ledger.available);
  return ledgers.length ? ledgers.reduce((sum, ledger) => sum + ledger.nodes.length, 0) : undefined;
}

/** Elapsed time from recorded timestamps: per ledger, first activity to the end of the last. Ledgers are
 * separate sessions, so the gaps between them are not counted. Undefined when nothing was timed. */
export function recordedElapsedMs(change: ChangeEvidence): number | undefined {
  let total: number | undefined;
  for (const ledger of change.provenance) {
    if (!ledger.available) continue;
    const timed = ledger.nodes.filter((node) => typeof node.timestamp === 'number');
    if (timed.length < 2) continue;
    const start = Math.min(...timed.map((node) => node.timestamp!));
    const end = Math.max(...timed.map((node) => node.timestamp! + (node.durationMs ?? 0)));
    if (end > start) total = (total ?? 0) + (end - start);
  }
  return total;
}

function recordedDetail(node: EvidenceNode): Record<string, unknown> | undefined {
  if (!node.detail) return undefined;
  try {
    const value: unknown = JSON.parse(node.detail);
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
  } catch { return undefined; }
}

/** Verify activities that recorded their own outcome. An activity without one is not counted as a pass. */
export function recordedTestRuns(change: ChangeEvidence): { runs: number; failed: number; lastPassed: boolean } | undefined {
  const outcomes = change.provenance.filter((ledger) => ledger.available)
    .flatMap((ledger) => ledger.nodes.filter((node) => node.kind === 'verification'))
    .map((node) => recordedDetail(node)?.passed).filter((passed): passed is boolean => typeof passed === 'boolean');
  return outcomes.length ? { runs: outcomes.length, failed: outcomes.filter((passed) => !passed).length, lastPassed: outcomes.at(-1)! } : undefined;
}

/** File names from recorded edit and write activities, in recorded order. Not a diff: see What changed. */
export function recordedWork(change: ChangeEvidence): { edited: string[]; wrote: string[]; intent: boolean } {
  const edited: string[] = [], wrote: string[] = [];
  let intent = false;
  for (const ledger of change.provenance) {
    if (!ledger.available) continue;
    for (const node of ledger.nodes) {
      const detail = node.kind === 'commitment' ? recordedDetail(node) : undefined;
      const path = [detail?.file_path, detail?.path, detail?.file].find((value) => typeof value === 'string' && value.trim());
      if (typeof path !== 'string') continue;
      const vault = /(^|[\\/])\.vault[\\/]/.exec(path);
      if (vault) { if (/[\\/]intents[\\/]/.test(path.slice(vault.index))) intent = true; continue; }
      const name = path.trim().split(/[\\/]/).filter(Boolean).at(-1)!;
      const list = detail?.operation === 'create' || /^(write|create)/i.test(node.toolName || '') ? wrote : edited;
      if (!list.includes(name)) list.push(name);
    }
  }
  return { edited: edited.filter((name) => !wrote.includes(name)), wrote, intent };
}
