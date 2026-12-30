import type { ServerProject } from './serverRemote';
import type { ServerDay, ServerInsightsReason, ServerInsightsSnapshot, ServerInsightsTarget, ServerIntentRow, ServerUsage,
  ServerUsageRow } from '../shared/serverInsights';

export class ServerInsightsError extends Error {
  constructor(readonly reason: ServerInsightsReason, message: string) { super(message); }
}

export type Fetch = (url: string, init: { method: 'GET'; headers: Record<string, string>; signal: AbortSignal; redirect: 'error' }) =>
  Promise<{ status: number; text(): Promise<string>; body?: { getReader(): BodyReader } | null }>;
type BodyReader = { read(): Promise<{ done: boolean; value?: Uint8Array }>; cancel(): Promise<void> };

const requestTimeoutMs = 10_000;
const maxResponseBytes = 4 * 1024 * 1024;
const shownDays = 14, shownRows = 5;

type Json = Record<string, unknown>;
const object = (value: unknown): Json | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Json : undefined;
const list = (value: unknown): Json[] => Array.isArray(value) ? value.flatMap((item): Json[] => { const row = object(item); return row ? [row] : []; }) : [];
const text = (value: unknown): string => typeof value === 'string' ? value : '';
/** Counters are whole and non-negative. Anything else is read as absent, never coerced. */
const count = (value: unknown): number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;

function usage(value: unknown): ServerUsage {
  const item = object(value), tokens = object(item?.tokens);
  return { records: count(item?.records), costMicroUsd: count(item?.cost_usd_micros),
    tokens: { input: count(tokens?.input), output: count(tokens?.output), reasoning: count(tokens?.reasoning),
      cacheRead: count(tokens?.cache_read), cacheWrite: count(tokens?.cache_write), total: count(tokens?.total) } };
}
const emptyUsage = (): ServerUsage => usage(undefined);
function add(a: ServerUsage, b: ServerUsage): ServerUsage {
  return { records: a.records + b.records, costMicroUsd: a.costMicroUsd + b.costMicroUsd,
    tokens: { input: a.tokens.input + b.tokens.input, output: a.tokens.output + b.tokens.output,
      reasoning: a.tokens.reasoning + b.tokens.reasoning, cacheRead: a.tokens.cacheRead + b.tokens.cacheRead,
      cacheWrite: a.tokens.cacheWrite + b.tokens.cacheWrite, total: a.tokens.total + b.tokens.total } };
}
const byCost = <T extends { usage: ServerUsage }>(rows: T[]): T[] =>
  [...rows].sort((a, b) => b.usage.costMicroUsd - a.usage.costMicroUsd || b.usage.tokens.total - a.usage.tokens.total);

function rows(value: unknown, label: (row: Json) => string): ServerUsageRow[] {
  return byCost(list(value).map((row) => ({ label: label(row) || 'Not recorded', usage: usage(row.usage) }))).slice(0, shownRows);
}

/**
 * The fortnight ending on the last day the server reported (its days are UTC). The server lists
 * only days with changes; the quiet days between them are part of the picture, so they are filled in.
 */
function recentDays(reported: ServerDay[]): ServerDay[] {
  const known = new Map(reported.map((day) => [day.date, day]));
  const last = [...known.keys()].sort().at(-1);
  const end = last ? Date.parse(`${last}T00:00:00Z`) : Number.NaN;
  if (!Number.isFinite(end)) return [];
  return Array.from({ length: shownDays }, (_, index) => {
    const date = new Date(end - (shownDays - 1 - index) * 86_400_000).toISOString().slice(0, 10);
    return known.get(date) ?? { date, changes: 0, aiChanges: 0, usage: emptyUsage() };
  });
}

/** The usage report of one view, as the server returns it. */
export function usageSnapshot(project: ServerProject, target: ServerInsightsTarget, report: unknown, now: number): ServerInsightsSnapshot {
  const data = object(report);
  if (!data || !object(data.total)) throw new ServerInsightsError('failed', 'The server returned a report Sherpa cannot read.');
  const coverage = object(data.coverage);
  const days = recentDays(list(data.by_day).filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(text(day.date)))
    .map((day) => ({ date: text(day.date), changes: count(day.changes), aiChanges: count(day.ai_changes), usage: usage(day.usage) })));
  const notes: string[] = [];
  const note = (field: string, one: string, many: string) => {
    const value = count(coverage?.[field]);
    if (value) notes.push(`${value.toLocaleString('en-US')} ${value === 1 ? one : many}`);
  };
  note('unavailable', 'change could not be read by the server', 'changes could not be read by the server');
  note('records_without_cost', 'usage record has no cost', 'usage records have no cost');
  note('conflicting_records', 'usage record conflicts with another and is not counted', 'usage records conflict and are not counted');
  const everyIntent: ServerIntentRow[] = byCost(list(data.by_intent).map((row) => ({ key: text(row.key) || text(row.uid),
    title: text(row.title), usage: usage(row.usage) })).filter((row) => row.key));
  const intents = everyIntent.slice(0, shownRows);
  return { target, server: new URL(project.origin).host, workspace: project.workspace, project: project.project,
    view: text(data.view) || (target.scope === 'view' ? target.view : ''), total: usage(data.total),
    changes: count(coverage?.changes), aiChanges: count(coverage?.with_usage), days,
    models: rows(data.by_model, (row) => text(row.model)), tools: rows(data.by_tool, (row) => text(row.tool)),
    intents, intentCostMicroUsd: everyIntent.reduce((sum, row) => sum + row.usage.costMicroUsd, 0), notes, fetchedAt: now };
}

/** Intents across every view of the project: what is being worked on, merged or not. */
export function projectWork(intentList: unknown): Pick<ServerInsightsSnapshot, 'work' | 'intents'> {
  const all = list(intentList).filter((row) => text(row.key));
  const ranked: ServerIntentRow[] = byCost(all.map((row) => ({ key: text(row.key), title: text(row.title),
    status: text(row.status) || undefined, sessions: count(row.sessions), usage: usage(row.usage) })));
  return { intents: ranked.slice(0, shownRows), work: { intents: all.length,
    inProgress: all.filter((row) => text(row.status) === 'in_progress').length,
    done: all.filter((row) => text(row.status) === 'done').length,
    sessions: all.reduce((sum, row) => sum + count(row.sessions), 0),
    usage: ranked.reduce((sum, row) => add(sum, row.usage), emptyUsage()) } };
}

function refusal(status: number, body: string): ServerInsightsError {
  const code = text(object((() => { try { return JSON.parse(body); } catch { return undefined; } })())?.code);
  if (status === 401) return new ServerInsightsError('unauthorized',
    'The server does not know this identity. Register it with the server, then refresh.');
  if (status === 403) return new ServerInsightsError('not-found', 'This identity cannot read the project’s insights.');
  // The server answers a private project it will not show exactly like a missing one.
  if (status === 404 && /_NOT_FOUND$/.test(code)) return new ServerInsightsError('not-found',
    code === 'VIEW_NOT_FOUND' ? 'This view is not on the server yet. Push it, then refresh.'
      : 'The server has no project here that this identity can read. Check that the project is pushed, and that the identity is registered with the server and has access.');
  if (status === 404) return new ServerInsightsError('unsupported', 'This server does not provide insights yet.');
  if (status === 429 || status >= 500) return new ServerInsightsError('offline', `The server could not answer (${status}). Try again shortly.`);
  return new ServerInsightsError('failed', `The server refused the request (${status}).`);
}

/** Reads the body as it arrives and stops at the limit, so no answer, refusal or not, is buffered without bound. */
async function boundedText(response: Awaited<ReturnType<Fetch>>): Promise<string> {
  const tooLarge = () => new ServerInsightsError('failed', 'The server returned more than Sherpa will read.');
  const reader = response.body?.getReader();
  if (!reader) {
    const whole = await response.text();
    if (whole.length > maxResponseBytes) throw tooLarge();
    return whole;
  }
  const chunks: Uint8Array[] = [];
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    size += value.byteLength;
    if (size > maxResponseBytes) { await reader.cancel().catch(() => undefined); throw tooLarge(); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function read(fetcher: Fetch, origin: string, path: string, token: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), requestTimeoutMs);
  let status: number, body: string;
  try {
    // Redirects are refused: a token must never follow one to another host.
    const response = await fetcher(`${origin}${path}`, { method: 'GET', redirect: 'error', signal: controller.signal,
      headers: { accept: 'application/json', authorization: `Bearer ${token}` } });
    status = response.status;
    body = await boundedText(response);
  } catch (error) {
    if (error instanceof ServerInsightsError) throw error;
    throw new ServerInsightsError('offline', controller.signal.aborted ? 'The server took too long to answer.'
      : 'The server could not be reached. Check the connection, then refresh.');
  } finally { clearTimeout(timer); }
  if (status !== 200) throw refusal(status, body);
  let envelope: Json | undefined;
  try { envelope = object(JSON.parse(body)); } catch { envelope = undefined; }
  if (!envelope || envelope.success !== true || !('data' in envelope)) {
    throw new ServerInsightsError('failed', 'The server returned a report Sherpa cannot read.');
  }
  return envelope.data;
}

/** One snapshot: a view's recorded usage, plus the project's intents when the target is the project. */
export async function readServerInsights(project: ServerProject, target: ServerInsightsTarget, token: string,
  fetcher: Fetch, now: () => number = Date.now): Promise<ServerInsightsSnapshot> {
  const at = `/workspaces/${encodeURIComponent(project.workspace)}/projects/${encodeURIComponent(project.project)}`;
  const view = target.scope === 'view' ? `?view=${encodeURIComponent(target.view)}` : '';
  if (target.scope === 'view') {
    return usageSnapshot(project, target, await read(fetcher, project.origin, `${at}/usage${view}`, token), now());
  }
  const [report, intents] = await Promise.all([read(fetcher, project.origin, `${at}/usage`, token),
    read(fetcher, project.origin, `${at}/intents?all_views=true`, token)]);
  return { ...usageSnapshot(project, target, report, now()), ...projectWork(intents) };
}
