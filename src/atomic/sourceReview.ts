import { createHash, randomUUID } from 'node:crypto';
import type { AtomicRepository, ReviewSubjectBytes } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };
import type { DraftReviewSnapshot } from './reviewSnapshot';
import { attestationFromError, attestationFromSignedIntent, type ReviewCriterion, type SourceAttestation, type SourceReviewDisplay } from '../shared/review';
import { readChangeIntentContext } from './changeIntentContext';
import { sourceReviewAnalysis } from './sourceReviewAnalysis';

type Client = Pick<AtomicRepository, 'change' | 'vault' | 'prepareSourceReview' | 'openReview' | 'getReview' | 'inspectReviews'>;
type Obj = Record<string, unknown>;
export type SourcePair = { change: string; sourceId: string; sourceUid: string; sourceStatus: string; projectKey: string; selectionKind?: 'change' | 'view' };
export type SourceReviewRecord = { snapshot: DraftReviewSnapshot; id: string; uid: string; status: string };
export type PreparedSourceReview = { pair: SourcePair; subject: ReviewSubjectBytes; snapshot: DraftReviewSnapshot };
const hash = (value: string | Uint8Array) => createHash('sha256').update(value).digest('hex');
function fail(message: string): never { throw new Error(`Source review: ${message}`); }
const obj = (value: unknown): Obj => value && typeof value === 'object' && !Array.isArray(value) ? value as Obj : fail('unsupported native object');
const text = (value: unknown): string => typeof value === 'string' && value.length <= 32768 ? value : fail('missing or oversized native text');
const list = (value: unknown): unknown[] => Array.isArray(value) && value.length <= 65536 ? value : fail('missing or oversized native list');
const strings = (value: unknown) => list(value).map(text);
const uid = (value: unknown) => { const v = text(value); return /^[0-9A-HJKMNP-TV-Z]{26}$/.test(v) ? v : fail('invalid canonical intent UID'); };
const changeId = (value: unknown) => { const v = text(value); return /^[A-Z2-7]{51}[AQ]$/.test(v) ? v : fail('expected a full canonical recorded change hash'); };
function decode(bytes: Uint8Array): { json: string; value: unknown } {
  try { const json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); return { json, value: JSON.parse(json) }; }
  catch { return fail('invalid native UTF-8 JSON'); }
}
function bundle(value: { schema?: string | null; payload?: Uint8Array | null } | null | undefined, schema: string, max = 64 * 1024 * 1024) {
  if (value?.schema !== schema || !(value.payload instanceof Uint8Array) || !value.payload.length || value.payload.length > max) fail(`unsupported or oversized ${schema}`);
  return decode(value!.payload!);
}
async function sourceMetadata(client: Client, id: string): Promise<Obj> {
  const response = await client.vault.getIntent(id);
  if (response.entry?.id !== id) fail('source intent identity changed');
  const entry = obj(obj(bundle(response.entryBundle, 'atomic.vault.entry.bundle.v1', 4 * 1024 * 1024).value).entry);
  const metadata = obj(JSON.parse(text(entry.frontmatter_json)));
  if (metadata.id !== id || metadata.kind === 'review') fail('not a source work intent');
  uid(metadata.uid); text(metadata.status); text(metadata.project);
  return metadata;
}
/** Recorded native governance only. Associated/edited paths are not authorship. */
export async function reviewSources(client: Client, bytes: Uint8Array): Promise<{ id: string; uid: string; title: string }[]> {
  if (!(bytes instanceof Uint8Array) || bytes.length !== 32) fail('select a recorded change');
  const detail = await client.change({ hash: bytes }, { includes: { metadata: true } });
  if (!(detail.change?.hash?.value instanceof Uint8Array) || Buffer.compare(Buffer.from(detail.change.hash.value), Buffer.from(bytes))) fail('change identity mismatch');
  const context = readChangeIntentContext(detail.intentContext, Buffer.from(bytes).toString('hex'));
  if (!context || context.status === 'unavailable') fail('recorded governing intent context is unavailable; no view-wide fallback was attempted');
  const refs = new Map<string, { id: string; uid: string; title: string }>();
  for (const plan of context.plans) if (plan.intent) refs.set(uid(plan.intent.uid), { id: plan.intent.id, uid: plan.intent.uid, title: plan.intent.title });
  if (!refs.size) fail('this change has no resolved recorded governing source intent; shared paths do not establish a review subject');
  return [...refs.values()];
}
/** Associated (non-governing) intents touched by this change. Never used to claim change authorship;
 * only surfaced for an explicit human-confirmed view-snapshot review when no governing plan_id exists. */
export async function associatedReviewSources(client: Client, bytes: Uint8Array): Promise<{ id: string; uid: string; title: string }[]> {
  if (!(bytes instanceof Uint8Array) || bytes.length !== 32) return [];
  const detail = await client.change({ hash: bytes }, { includes: { metadata: true } });
  if (!(detail.change?.hash?.value instanceof Uint8Array) || Buffer.compare(Buffer.from(detail.change.hash.value), Buffer.from(bytes))) return [];
  const context = readChangeIntentContext(detail.intentContext, Buffer.from(bytes).toString('hex'));
  if (!context || context.status === 'unavailable') return [];
  const refs = new Map<string, { id: string; uid: string; title: string }>();
  for (const assoc of context.associatedIntents) {
    if (!assoc.intent) continue;
    try {
      const meta = await sourceMetadata(client, assoc.intent.id);
      if (meta.kind === 'review') continue;
      refs.set(uid(assoc.intent.uid), { id: assoc.intent.id, uid: assoc.intent.uid, title: assoc.intent.title });
    } catch { /* Skip unreadable or non-source associated intents. */ }
  }
  return [...refs.values()];
}
export async function sourcePair(client: Client, change: string, sourceId: string, expectedUid: string, selectionKind?: 'change' | 'view'): Promise<SourcePair> {
  const metadata = await sourceMetadata(client, sourceId);
  if (metadata.uid !== expectedUid) fail('source intent identity changed');
  return {
    change: changeId(change),
    sourceId,
    sourceUid: uid(metadata.uid),
    sourceStatus: text(metadata.status),
    projectKey: text(metadata.project),
    ...(selectionKind === 'view' ? { selectionKind: 'view' as const } : {}),
  };
}

function subjectPair(subject: Obj): { change?: string; view?: string; sourceId: string; sourceUid: string } {
  const work = list(subject.work);
  if (work.length !== 1) fail('review must bind exactly one original source intent');
  const source = obj(work[0]), intent = text(source.intent);
  if (!intent.startsWith('urn:atomic:intent:')) fail('missing canonical source intent binding');
  const report = obj(subject.report), selection = obj(report.selection);
  return {
    change: selection.kind === 'change' ? changeId(selection.value) : undefined,
    view: selection.kind === 'view' ? text(selection.value) : undefined,
    sourceId: text(source.key),
    sourceUid: uid(intent.slice('urn:atomic:intent:'.length)),
  };
}
/** Display-only JSON. Unsafe integer values are never displayed as rounded facts.
 * Original opaque subject/detail bytes are retained separately for transport/export.
 */
function resultText(value: unknown): string {
  const valueText = JSON.stringify(value, (_key, v) => typeof v === 'number' && Number.isInteger(v) && !Number.isSafeInteger(v) ? '[large integer: see exact JSON export]' : v, 2) || '';
  return valueText.length > 32000 ? `${valueText.slice(0, 32000)}\n[Display limit; export exact JSON for complete evidence.]` : valueText;
}
function projectSubject(subject: Obj, pair: SourcePair, subjectRef: string, exact: string, retainedViewMatch = false): DraftReviewSnapshot {
  if (subject.schema !== 'atomic.review-workflow.v3') fail('unsupported source review schema');
  const bound = subjectPair(subject);
  const isViewReview = pair.selectionKind === 'view' || retainedViewMatch;
  if (isViewReview) {
    if (bound.change !== undefined || !bound.view || bound.sourceUid !== pair.sourceUid) fail('retained view-snapshot source review does not match the selection');
  } else {
    if (bound.change !== pair.change || bound.sourceUid !== pair.sourceUid) fail('retained source/change pair does not match the selection');
  }
  const report = obj(subject.report), scope = obj(subject.scope), graph = obj(report.graph), graphScope = obj(graph.scope);
  if ((report.schema_version !== 2 && report.schema_version !== 3) || report.independent_approval !== false || graph.schema !== 'atomic.review-graph.v1') fail('unsupported change review report');
  for (const key of ['project', 'view', 'view_state', 'source_membership_hash']) if (!text(scope[key]) || scope[key] !== graphScope[key]) fail('subject/report scope pins disagree');
  for (const roots of [scope.selected_roots, graphScope.selected_roots, report.selected_roots]) {
    const values = strings(roots);
    if (isViewReview) {
      if (values.length !== 0) fail('view-snapshot review must not assert selected change roots');
    } else if (values.length !== 1 || values[0] !== pair.change) {
      fail('selected root does not match the exact change');
    }
  }
  if (!/^urn:atomic:review-subject:[A-Z2-7]{52}$/.test(subjectRef)) fail('invalid retained subject reference');
  const work = obj(list(subject.work)[0]), worklist = obj(subject.criterion_review);
  if (worklist.schema !== 'atomic.criterion-review-worklist.v2') fail('unsupported original-criterion review worklist');
  const canonical = `urn:atomic:intent:${pair.sourceUid}`;
  const criteria = list(worklist.criteria).map(value => {
    const c = obj(value); if (c.intent !== canonical) fail('foreign original criterion');
    return { id: text(c.criterion), text: text(c.text), anchors: strings(c.anchors) };
  });
  if (new Set(criteria.map(c => c.id)).size !== criteria.length) fail('duplicate original criteria');
  const cards = list(worklist.cards).map(value => {
    const c = obj(value), a = obj(c.assessment);
    if (a.reviewedIntent !== canonical || !criteria.some(c => c.id === a.reviewedCriterion) || a.reviewOutcome !== 'pending') fail('invalid pinned criterion card');
    return { id: text(c.id), criterion: text(a.reviewedCriterion), reference: text(a.cardReference), resultHash: text(a.cardResultHash),
      path: text(c.path), relevance: text(c.relevance), outcome: 'pending' as const, rationale: '', evidence: '', result: resultText(c.result) };
  });
  if (new Set(cards.map(c => c.reference)).size !== cards.length) fail('duplicate pinned cards');
  const sourceReview: SourceReviewDisplay = { change: pair.change, sourceId: pair.sourceId, sourceUid: pair.sourceUid, sourceStatus: pair.sourceStatus,
    sourceHash: text(work.source_hash), stage: 'preview', subjectRef, signature: 'not-verified', criteria, cards,
    omissions: list(worklist.diagnostics).map(value => { const d = obj(value); return { reference: text(d.reference), reason: text(d.reason) }; }) };

  let paths: string[];
  let signals: ReturnType<typeof sourceReviewAnalysis>;
  const extraWarnings: string[] = [];
  if (isViewReview) {
    const viewSnapshot = obj(report.view_snapshot);
    paths = strings(viewSnapshot.paths);
    const snapshotSourceRef = text(viewSnapshot.source_ref);
    signals = sourceReviewAnalysis(report, viewSnapshot, snapshotSourceRef, paths, pair.sourceUid);
    extraWarnings.push(
      retainedViewMatch
        ? `Retained view-snapshot review for ${pair.sourceId} on view "${text(scope.view)}" covering change ${pair.change.slice(0, 12)}.`
        : `Recorded view-snapshot review for ${pair.sourceId} on view "${text(scope.view)}": change ${pair.change.slice(0, 12)} had no recorded governing plan_id, so no change authorship is claimed.`,
    );
  } else {
    const selected = list(report.changes).map(obj).find(c => c.hash === pair.change && c.selected_root === true);
    if (!selected) fail('selected recorded change is absent from retained evidence');
    paths = strings(selected.paths);
    signals = sourceReviewAnalysis(report, selected, pair.change, paths, pair.sourceUid);
  }
  sourceReview.analysis = signals.analysis;
  return { view: text(scope.view), state: text(scope.view_state), membership: text(scope.source_membership_hash), sourceRef: isViewReview ? text(scope.view) : pair.change,
    project: text(scope.project), reportHash: hash(exact), json: exact, paths, excludedPaths: signals.excludedPaths, rules: signals.rules, checks: signals.checks, findings: signals.findings,
    criteria: [], metrics: signals.metrics, measured: signals.measured, risk: signals.risk,
    passes: [], intents: [], inventoryHash: text(work.source_hash), warnings: [...extraWarnings, ...strings(report.warnings), ...signals.warnings], generatedAt: new Date().toISOString(),
    exportKind: 'source-review-subject', sourceReview };
}

function readStored(response: Awaited<ReturnType<Client['getReview']>>, pair: SourcePair, id: string): SourceReviewRecord | undefined {
  const decoded = bundle(response.detail, 'atomic.review.detail.v1'), detail = obj(decoded.value), subject = obj(detail.subject);
  if (['atomic.review-workflow.v1', 'atomic.review-workflow.v2'].includes(text(subject.schema))) return undefined; // Retained legacy work is not a new pair review.
  if (subject.schema !== 'atomic.review-workflow.v3') fail('unknown retained review schema; lookup is incomplete');
  const bound = subjectPair(subject);
  const metadata = obj(detail.frontmatter), node = obj(detail.node), status = text(node.status);
  const isRetainedViewMatch = pair.selectionKind !== 'view'
    && status === 'done'
    && bound.change === undefined
    && Boolean(bound.view)
    && Array.isArray(subject.members)
    && subject.members.includes(pair.change);
  const matchesScope = pair.selectionKind === 'view'
    ? bound.change === undefined
    : bound.change === pair.change || isRetainedViewMatch;
  if (bound.sourceUid !== pair.sourceUid || !matchesScope) return undefined;
  if (detail.intent !== id || metadata.id !== id || node.kind !== 'review' || metadata.kind !== 'review' || metadata.status !== status || metadata.project !== pair.projectKey) fail('stored review identity mismatch');
  const reviewUid = uid(metadata.uid);
  if (node['@id'] !== `urn:atomic:intent:${reviewUid}` || node.humanKey !== id) fail('canonical stored review identity mismatch');
  const snapshot = projectSubject(subject, pair, text(response.subjectRef), decoded.json, isRetainedViewMatch), sr = snapshot.sourceReview!;
  if (text(response.sourceHash) !== detail.source_hash || !response.sourceHash) fail('stored review revision pins disagree');
  const tasks = list(node.hasTask || []).map(obj).filter(t => t.reviewCard != null);
  const seen = new Set<string>();
  for (const task of tasks) {
    const a = obj(task.reviewCard), card = sr.cards.find(c => c.reference === a.cardReference);
    if (!card || seen.has(card.reference) || a.reviewedIntent !== `urn:atomic:intent:${pair.sourceUid}` || card.criterion !== a.reviewedCriterion || card.resultHash !== a.cardResultHash || !['pending', 'met', 'unmet'].includes(text(a.reviewOutcome))) fail('stored judgment does not match its pinned original criterion/card');
    seen.add(card.reference); card.outcome = a.reviewOutcome as 'pending' | 'met' | 'unmet';
    card.rationale = a.rationale == null ? '' : text(a.rationale); card.evidence = a.reviewEvidence == null ? '' : text(a.reviewEvidence);
  }
  if (seen.size !== sr.cards.length) fail('stored review has missing original-criterion judgments');
  Object.assign(sr, { stage: 'stored', reviewId: id, reviewUid, reviewStatus: status, reviewSourceHash: response.sourceHash });
  snapshot.exportKind = 'source-review-detail';
  return { id, uid: reviewUid, status, snapshot };
}

/** Lookup happens before preview/generation. Errors are not interpreted as absence. */
/** The source intent's own attestation, for display. Never throws: what could not be read is reported as unknown. */
export async function sourceAttestation(client: { vault: Pick<Client['vault'], 'getSignedIntent'> }, sourceId: string): Promise<SourceAttestation | undefined> {
  try { return attestationFromSignedIntent(await client.vault.getSignedIntent(sourceId)); }
  catch (error) { return attestationFromError(error); }
}
export function withAttestation(snapshot: DraftReviewSnapshot, attestation: SourceAttestation | undefined): DraftReviewSnapshot {
  return attestation && snapshot.sourceReview ? { ...snapshot, sourceReview: { ...snapshot.sourceReview, attestation } } : snapshot;
}

/** Strictly read-only graphical replay of a recorded change via native GenerateReview.
 * Works on shared views, already-done intents, deleted draft views, and changes without
 * a governing plan_id. Never creates review work, mutates the vault, or implies approval. */
export async function replayChangeReview(
  client: Pick<AtomicRepository, 'generateReview'>,
  change: string,
  options?: { pair?: SourcePair; extraWarnings?: string[] },
): Promise<DraftReviewSnapshot> {
  const expectedChange = changeId(change);
  if (typeof client.generateReview !== 'function') fail('native runtime lacks generateReview for read-only replay');
  const response = await client.generateReview({ change: expectedChange });
  const decoded = bundle(response.report, 'atomic.review.report.v1');
  const report = obj(decoded.value);
  if (report.schema_version !== 2 || report.independent_approval !== false) fail('unsupported change review report');
  const selection = obj(report.selection);
  if (selection.kind !== 'change' || changeId(selection.value) !== expectedChange) fail('replayed report does not match the selected change');
  const graph = obj(report.graph), graphScope = obj(graph.scope);
  if (graph.schema !== 'atomic.review-graph.v1') fail('unsupported change review graph');
  const project = text(graphScope.project);
  const view = text(graphScope.view);
  const state = text(graphScope.view_state);
  const membership = text(graphScope.source_membership_hash);
  if (!project || !view || !state || !membership) fail('replayed report is missing required scope pins');
  for (const roots of [graphScope.selected_roots, report.selected_roots]) {
    const values = strings(roots);
    if (values.length !== 1 || values[0] !== expectedChange) fail('replayed root does not match the exact change');
  }
  const selected = list(report.changes).map(obj).find(c => c.hash === expectedChange && c.selected_root === true);
  if (!selected) fail('selected recorded change is absent from generated evidence');
  const paths = strings(selected.paths);
  const pair = options?.pair;
  const signals = sourceReviewAnalysis(report, selected, expectedChange, paths, pair?.sourceUid);
  const criteria: ReviewCriterion[] = Array.isArray(graph.criteria)
    ? list(graph.criteria).map(value => {
        const item = obj(value);
        const assessment = text(item.review_assessment);
        if (assessment !== 'unknown' && assessment !== 'unmet') fail('unsupported criterion assessment');
        return {
          id: text(item.id),
          intent: text(item.intent),
          text: text(item.text),
          declared: text(item.declared_status),
          assessment: assessment as 'unknown' | 'unmet',
          sourceHash: text(item.source_hash),
        };
      })
    : [];
  const passes = Array.isArray(graph.passes)
    ? list(graph.passes).map(value => {
        const pass = obj(value);
        return { id: text(pass.pass), status: text(pass.status), detail: text(pass.detail) };
      })
    : [];
  let sourceHash = '';
  if (pair?.sourceUid && Array.isArray(report.intents)) {
    const matched = report.intents.find(value => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      const item = value as Obj;
      const fm = item.frontmatter && typeof item.frontmatter === 'object' && !Array.isArray(item.frontmatter) ? item.frontmatter as Obj : undefined;
      return fm?.uid === pair.sourceUid || item.id === pair.sourceId;
    }) as Obj | undefined;
    if (matched && typeof matched.source_hash === 'string') sourceHash = text(matched.source_hash);
  }
  const replayWarnings: string[] = [...(options?.extraWarnings || [])];
  if (selected.on_current_view === false) {
    replayWarnings.push(`Change ${expectedChange.slice(0, 12)} is not in the active working-copy view ("${view}"). Switch to a view containing this change to inspect full before/after diffs and source audits.`);
  }
  const sourceReview: SourceReviewDisplay = {
    change: expectedChange,
    sourceId: pair?.sourceId || '',
    sourceUid: pair?.sourceUid || '',
    sourceStatus: pair?.sourceStatus || '',
    sourceHash,
    stage: 'replay',
    subjectRef: '',
    signature: 'not-verified',
    criteria: criteria.map(c => ({ id: c.id, text: c.text, anchors: [] })),
    cards: [],
    omissions: [],
    analysis: signals.analysis,
  };
  return {
    view,
    state,
    membership,
    sourceRef: expectedChange,
    project,
    reportHash: hash(decoded.json),
    json: decoded.json,
    paths,
    excludedPaths: signals.excludedPaths,
    rules: signals.rules,
    checks: signals.checks,
    findings: signals.findings,
    criteria,
    metrics: signals.metrics,
    measured: signals.measured,
    risk: signals.risk,
    passes,
    intents: [],
    inventoryHash: sourceHash || membership,
    warnings: [...replayWarnings, ...strings(report.warnings), ...signals.warnings],
    generatedAt: new Date().toISOString(),
    exportKind: 'native-report',
    sourceReview,
  };
}

export async function findSourceReviews(client: Client, pair: SourcePair, active: () => boolean = () => true): Promise<SourceReviewRecord[]> {
  const check = () => { if (!active()) fail('request is no longer active'); };
  check();
  const listing = await client.vault.listIntents(); check();
  const candidates = listing.entries.filter(e => e.manifestKind === 'review');
  if (candidates.length > 500) fail('review lookup exceeds 500 records; no new work was created');
  const found: SourceReviewRecord[] = [];
  for (const candidate of candidates) {
    const record = readStored(await client.getReview(text(candidate.id)), pair, text(candidate.id)); check();
    if (record && ['done', 'in_progress', 'needs-review'].includes(record.status)) found.push(record);
  }
  const done = found.filter(r => r.status === 'done');
  return (done.length ? done : found).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
}
export async function inspectSourceReview(client: Client, record: SourceReviewRecord): Promise<void> {
  const sr = record.snapshot.sourceReview!;
  try {
    const inventory = list(bundle((await client.inspectReviews()).inventory, 'atomic.review.inventory.v1').value);
    sr.signature = inventory.some(value => {
      const entry = obj(value); if (entry.kind !== 'review_intent_approval' || entry.signature_verified !== true) return false;
      const doc = obj(entry.document);
      return doc.review === `urn:atomic:intent:${record.uid}` && doc.subject === sr.subjectRef && doc.project === record.snapshot.project && doc.outcome === 'approved';
    }) ? 'verified' : 'not-verified';
  } catch (error) {
    const detail = (error instanceof Error ? error.message : String(error)).replace(/\s+/g, ' ').trim();
    const bounded = detail.length > 300 ? `${detail.slice(0, 297)}...` : detail;
    record.snapshot.warnings.push(
      bounded
        ? `Native approval inspection failed (${bounded}). Stored status is shown without asserting a verified approval or current applicability.`
        : 'Native approval inspection is unavailable. Stored status is shown without asserting a verified approval or current applicability.',
    );
  }
}

/** Host-only exact request retention. An uncertain outcome is retried only by an
 * explicit human action, with the same opaque subject and UUID. No auto retry. */
export class SourceReviewOpening {
  private readonly pending = new Map<string, { prepared: PreparedSourceReview; meta?: { requestId: string } }>();
  resolved(key: string): void { this.pending.delete(key); }
  releasePreview(key: string, prepared: PreparedSourceReview): void {
    const pending = this.pending.get(key);
    if (pending?.prepared === prepared && !pending.meta) this.pending.delete(key);
  }
  async preview(client: Client, key: string, pair: SourcePair): Promise<PreparedSourceReview> {
    const pending = this.pending.get(key); if (pending?.meta) return pending.prepared;
    if (!pending && this.pending.size >= 8) fail('eight previews/opening requests are retained; resolve those before preparing more review work');
    const response = pair.selectionKind === 'view'
      ? await client.prepareSourceReview(pair.sourceId)
      : await client.prepareSourceReview(pair.sourceId, { change: pair.change });
    const decoded = bundle(response.subject, 'atomic.review.subject.v1');
    const snapshot = projectSubject(obj(decoded.value), pair, text(response.subjectRef), decoded.json);
    if (text(response.reportHash) !== obj(decoded.value).report_hash) fail('prepared native report pins disagree');
    const prepared = { pair, snapshot, subject: { schema: response.subject!.schema!, payload: Uint8Array.from(response.subject!.payload!) } };
    this.pending.set(key, { prepared }); return prepared;
  }
  async open(client: Client, key: string, prepared: PreparedSourceReview): Promise<SourceReviewRecord> {
    const pending = this.pending.get(key);
    if (!pending || pending.prepared !== prepared) fail('preview changed; inspect it again before opening');
    pending.meta ??= { requestId: randomUUID() }; // Retain the complete request before awaiting native mutation.
    let response: Awaited<ReturnType<Client['openReview']>>;
    try { response = await client.openReview(prepared.subject, { meta: pending.meta }); }
    catch (error) { throw new Error(`Review opening did not return a confirmed outcome. Reopen this change to check existing work or retry this exact preview; do not create a replacement. ${String(error)}`); }
    const opened = obj(bundle(response.review, 'atomic.review.open.v1').value);
    const pinned = obj(decode(prepared.subject.payload!).value);
    if (opened.subject !== prepared.snapshot.sourceReview!.subjectRef || opened.report_hash !== pinned.report_hash || strings(opened.linked_intents).join() !== text(obj(list(pinned.work)[0]).key)) fail('native opened review does not match the pinned preview');
    const record = readStored(await client.getReview(text(opened.intent)), prepared.pair, text(opened.intent));
    if (!record || record.uid !== opened.uid) fail('opened review could not be read back exactly');
    this.pending.delete(key); return record;
  }
  dispose(): void { this.pending.clear(); }
}
