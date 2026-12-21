import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { IntentGraphData, IntentGraphEdge, IntentGraphNode } from '../shared/atomicEvidence';

const execFileAsync = promisify(execFile);

const SAFE_INTENT_ID = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,160}$/;
const MAX_GRAPH_NODES = 250;
const MAX_GRAPH_EDGES = 600;

function shortenIri(iri: string): string {
  const hash = iri.lastIndexOf('#');
  if (hash >= 0 && hash < iri.length - 1) return `atomic:${iri.slice(hash + 1)}`;
  const slash = iri.lastIndexOf('/');
  if (slash >= 0 && slash < iri.length - 1) return iri.slice(slash + 1);
  return iri;
}

function shortenPredicate(iri: string): string {
  const hash = iri.lastIndexOf('#');
  if (hash >= 0 && hash < iri.length - 1) return iri.slice(hash + 1);
  const slash = iri.lastIndexOf('/');
  if (slash >= 0 && slash < iri.length - 1) return iri.slice(slash + 1);
  return iri;
}

function pickPrimaryType(types: string[]): string {
  const priority = [
    'atomic:FeatureIntent', 'atomic:ReviewIntent', 'atomic:BugIntent', 'atomic:ChoreIntent',
    'atomic:WorkIntent', 'atomic:ManagedIntent', 'atomic:Change', 'atomic:AcceptanceCriterion',
    'atomic:Task', 'atomic:File', 'atomic:Finding', 'atomic:ProvenanceGraph',
    'atomic:ManagedTurn', 'atomic:SessionTurn', 'atomic:Session', 'atomic:Identity',
    'atomic:Constraint', 'atomic:ScopeItem', 'atomic:View',
  ];
  for (const p of priority) {
    if (types.includes(p)) return p;
  }
  return types[0] || 'atomic:Node';
}

function extractNodeFacts(meta: Record<string, unknown> | undefined): { key: string; value: string }[] {
  if (!meta) return [];
  const skip = new Set(['ai_usage', 'ai_usage_records', 'ai_usage_record_version']);
  const facts: { key: string; value: string }[] = [];
  for (const [key, val] of Object.entries(meta)) {
    if (skip.has(key) || val === null || val === undefined) continue;
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
      const str = String(val).trim();
      if (str) facts.push({ key: key.replace(/_/g, ' '), value: str.slice(0, 280) });
    }
    if (facts.length >= 12) break;
  }
  return facts;
}

function extractAiUsage(meta: Record<string, unknown> | undefined): IntentGraphNode['aiUsage'] | undefined {
  const usage = meta?.ai_usage as Record<string, unknown> | undefined;
  if (!usage || typeof usage !== 'object') return undefined;
  const cost = usage.cost as Record<string, unknown> | undefined;
  const tokens = usage.tokens as Record<string, unknown> | undefined;
  const contributors = Array.isArray(usage.contributors) ? usage.contributors : [];
  const first = contributors[0] as Record<string, unknown> | undefined;
  const out: NonNullable<IntentGraphNode['aiUsage']> = {};
  if (typeof cost?.amount === 'string') out.costUsd = cost.amount;
  if (typeof first?.model === 'string') out.model = first.model;
  if (typeof first?.vendor === 'string') out.vendor = first.vendor;
  if (typeof first?.tool === 'string') out.tool = first.tool;
  if (typeof tokens?.input === 'number') out.inputTokens = tokens.input;
  if (typeof tokens?.output === 'number') out.outputTokens = tokens.output;
  if (typeof tokens?.cache_read === 'number') out.cacheReadTokens = tokens.cache_read;
  if (typeof tokens?.total === 'number') out.totalTokens = tokens.total;
  return Object.keys(out).length ? out : undefined;
}

export function normalizeIntentGraphJson(intentId: string, rawJson: string): IntentGraphData | undefined {
  const brace = rawJson.indexOf('{');
  if (brace < 0) return undefined;
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawJson.slice(brace)) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
    return undefined;
  }
  const root = typeof parsed.root === 'string' ? parsed.root : '';
  const scope = typeof parsed.scope === 'string' ? parsed.scope : 'intent_lineage';
  const truncated = parsed.truncated === true;

  const implCount = Array.isArray(parsed.implementing_changes) ? parsed.implementing_changes.length : 0;
  const recCount = Array.isArray(parsed.recording_changes) ? parsed.recording_changes.length : 0;
  const depCount = Array.isArray(parsed.dependency_changes) ? parsed.dependency_changes.length : 0;
  const revCount = Array.isArray(parsed.reviewed_changes) ? parsed.reviewed_changes.length : 0;

  const parts: string[] = [];
  if (implCount) parts.push(`${implCount} implementing`);
  if (recCount) parts.push(`${recCount} intent-artifact recording`);
  if (depCount) parts.push(`${depCount} dependency-only ${depCount === 1 ? 'change' : 'changes'}`);
  if (revCount && !implCount) parts.push(`${revCount} reviewed`);
  const summaryTitle = parts.length
    ? `Intent ${intentId} — ${parts.join(', ')}`
    : `Intent ${intentId} semantic lineage`;

  const rawNodes = parsed.nodes.slice(0, MAX_GRAPH_NODES);
  const nodes: IntentGraphNode[] = [];
  const nodeIds = new Set<string>();
  for (const item of rawNodes) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id : '';
    if (!id || nodeIds.has(id)) continue;
    nodeIds.add(id);
    const rawTypes = Array.isArray(obj.types) ? obj.types.filter((t): t is string => typeof t === 'string') : [];
    const types = rawTypes.map(shortenIri);
    const type = pickPrimaryType(types);
    const label = typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim() : id;
    const summary = typeof obj.summary === 'string' && obj.summary.trim() ? obj.summary.trim() : undefined;
    const source = typeof obj.source === 'string' && obj.source.trim() ? obj.source.trim() : undefined;
    const meta = obj.metadata && typeof obj.metadata === 'object' && !Array.isArray(obj.metadata)
      ? obj.metadata as Record<string, unknown>
      : undefined;
    const facts = extractNodeFacts(meta);
    const aiUsage = extractAiUsage(meta);
    nodes.push({
      id,
      type,
      types: types.length ? types : [type],
      label,
      ...(summary ? { summary } : {}),
      ...(source ? { source } : {}),
      ...(facts.length ? { facts } : {}),
      ...(aiUsage ? { aiUsage } : {}),
    });
  }

  const edges: IntentGraphEdge[] = [];
  for (const item of parsed.edges) {
    if (edges.length >= MAX_GRAPH_EDGES) break;
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const from = typeof obj.from_id === 'string' ? obj.from_id : typeof obj.from === 'string' ? obj.from : '';
    const to = typeof obj.to_id === 'string' ? obj.to_id : typeof obj.to === 'string' ? obj.to : '';
    const kindRaw = typeof obj.kind === 'string' ? obj.kind : typeof obj.predicate === 'string' ? obj.predicate : 'related';
    if (!from || !to || !nodeIds.has(from) || !nodeIds.has(to)) continue;
    edges.push({ from, to, kind: shortenPredicate(kindRaw) });
  }

  const notes: string[] = [
    'Stored semantic graph facts, including exact intent-artifact recording evidence; no source interpretation, implicit ancestry, or historical patch expansion.',
  ];
  if (Array.isArray(parsed.diagnostics)) {
    for (const d of parsed.diagnostics) {
      if (typeof d === 'string' && d.trim()) notes.push(d.trim());
      else if (d && typeof d === 'object' && typeof (d as Record<string, unknown>).message === 'string') {
        notes.push(String((d as Record<string, unknown>).message).trim());
      }
    }
  }
  if (truncated || parsed.nodes.length > MAX_GRAPH_NODES) {
    notes.push(`Display bounded to ${nodes.length} nodes and ${edges.length} edges.`);
  }

  return {
    intentId,
    root,
    scope,
    summaryTitle,
    truncated: truncated || parsed.nodes.length > MAX_GRAPH_NODES,
    counts: { implementing: implCount, recording: recCount, dependency: depCount, reviewed: revCount },
    notes,
    nodes,
    edges,
  };
}

export async function readIntentGraph(repoRoot: string, intentId: string): Promise<IntentGraphData | undefined> {
  if (!repoRoot || !SAFE_INTENT_ID.test(intentId)) return undefined;
  try {
    const { stdout } = await execFileAsync('atomic', ['intent', 'graph', intentId, '--json'], {
      cwd: repoRoot,
      timeout: 15_000,
      maxBuffer: 8 * 1024 * 1024,
      encoding: 'utf8',
    });
    return normalizeIntentGraphJson(intentId, stdout);
  } catch {
    return undefined;
  }
}
