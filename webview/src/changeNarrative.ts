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
