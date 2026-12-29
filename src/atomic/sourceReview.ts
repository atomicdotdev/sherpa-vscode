import { createHash, randomUUID } from 'node:crypto';
import type { AtomicRepository, ReviewSubjectBytes } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };
import type { DraftReviewSnapshot } from './reviewSnapshot';
import { attestationFromError, attestationFromSignedIntent, type SourceAttestation, type SourceReviewDisplay } from '../shared/review';
import { readChangeIntentContext } from './changeIntentContext';
import { sourceReviewAnalysis } from './sourceReviewAnalysis';

type VersionedBytesLike = { schema?: string | null; payload?: Uint8Array | null } | null | undefined;
type LookupClient = {
  findSourceReviews?: (sourceIntent: string, options?: { change?: string | null }) => Promise<{ reviews?: VersionedBytesLike }>;
  prepareSourceReview: (sourceIntent: string, options?: { change?: string | null; findings?: Uint8Array | null; fresh?: boolean | null }) => Promise<{
    subject?: VersionedBytesLike;
    subjectRef?: string | null;
    reportHash?: string | null;
    markdown?: string | null;
    existingReview?: VersionedBytesLike;
  }>;
};
type Client = Pick<AtomicRepository, 'change' | 'vault' | 'openReview' | 'getReview' | 'inspectReviews'> & LookupClient;
type Obj = Record<string, unknown>;
type StoredMatchMeta = { allowSignedViewSnapshot?: boolean; currentlyApplicable?: boolean; signatureVerified?: boolean; matchKind?: string };
export type SourcePair = { change: string; sourceId: string; sourceUid: string; sourceStatus: string; projectKey: string; selectionKind?: 'change' | 'view' };
export type SourceReviewRecord = { snapshot: DraftReviewSnapshot; id: string; uid: string; status: string; currentlyApplicable?: boolean; matchKind?: string };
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
function projectSubject(subject: Obj, pair: SourcePair, subjectRef: string, exact: string, meta?: { currentlyApplicable?: boolean }): DraftReviewSnapshot {
  if (subject.schema !== 'atomic.review-workflow.v3') fail('unsupported source review schema');
  const bound = subjectPair(subject);
  const isViewReview = bound.change === undefined && Boolean(bound.view);
  if (isViewReview) {
    if (bound.sourceUid !== pair.sourceUid) fail('retained view-snapshot source review does not match the selection');
    if (pair.selectionKind !== 'view') {
      const members = Array.isArray(subject.members) ? strings(subject.members) : [];
      if (!members.includes(pair.change)) fail('retained view-snapshot source review does not include the selected change');
    }
  } else {
    if (pair.selectionKind === 'view' || bound.change !== pair.change || bound.sourceUid !== pair.sourceUid) fail('retained source/change pair does not match the selection');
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
    sourceHash: text(work.source_hash), stage: 'preview', subjectRef, signature: 'not-verified',
    ...(meta?.currentlyApplicable !== undefined ? { currentlyApplicable: meta.currentlyApplicable } : {}),
    criteria, cards,
    omissions: list(worklist.diagnostics).map(value => { const d = obj(value); return { reference: text(d.reference), reason: text(d.reason) }; }) };

  let paths: string[];
  let signals: ReturnType<typeof sourceReviewAnalysis>;
  const extraWarnings: string[] = [];
  if (isViewReview) {
    const viewSnapshot = obj(report.view_snapshot);
    paths = strings(viewSnapshot.paths);
    const snapshotSourceRef = text(viewSnapshot.source_ref);
    signals = sourceReviewAnalysis(report, viewSnapshot, snapshotSourceRef, paths, pair.sourceUid);
    if (pair.selectionKind === 'view') {
      extraWarnings.push(
        `Recorded view-snapshot review for ${pair.sourceId} on view "${text(scope.view)}": change ${pair.change.slice(0, 12)} had no recorded governing plan_id, so no change authorship is claimed.`,
      );
    } else {
      extraWarnings.push(
        `Showing retained signed view-snapshot review for ${pair.sourceId} on view "${text(scope.view)}" covering recorded change ${pair.change.slice(0, 12)}. Historical signed bytes are preserved unchanged.`,
      );
    }
  } else {
    const selected = list(report.changes).map(obj).find(c => c.hash === pair.change && c.selected_root === true);
    if (!selected) fail('selected recorded change is absent from retained evidence');
    paths = strings(selected.paths);
    signals = sourceReviewAnalysis(report, selected, pair.change, paths, pair.sourceUid);
  }
  if (meta?.currentlyApplicable === false) {
    extraWarnings.push(
      'Recorded content has drifted since this signed review was approved; prior coverage is no longer applicable. Start a fresh review to review current recorded content without rewriting signed history.',
    );
  }
  sourceReview.analysis = signals.analysis;
  return { view: text(scope.view), state: text(scope.view_state), membership: text(scope.source_membership_hash), sourceRef: isViewReview ? text(scope.view) : pair.change,
    project: text(scope.project), reportHash: hash(exact), json: exact, paths, excludedPaths: signals.excludedPaths, rules: signals.rules, checks: signals.checks, findings: signals.findings,
    criteria: [], metrics: signals.metrics, measured: signals.measured, risk: signals.risk,
    passes: [], intents: [], inventoryHash: text(work.source_hash), warnings: [...extraWarnings, ...strings(report.warnings), ...signals.warnings], generatedAt: new Date().toISOString(),
    exportKind: 'source-review-subject', sourceReview };
}

export function readStored(response: Awaited<ReturnType<Client['getReview']>>, pair: SourcePair, id: string, meta?: StoredMatchMeta): SourceReviewRecord | undefined {
  const decoded = bundle(response.detail, 'atomic.review.detail.v1'), detail = obj(decoded.value), subject = obj(detail.subject);
  if (['atomic.review-workflow.v1', 'atomic.review-workflow.v2'].includes(text(subject.schema))) return undefined; // Retained legacy work is not a new pair review.
  if (subject.schema !== 'atomic.review-workflow.v3') fail('unknown retained review schema; lookup is incomplete');
  const bound = subjectPair(subject);
  if (bound.sourceUid !== pair.sourceUid) return undefined;
  const isViewReview = bound.change === undefined && Boolean(bound.view);
  let matchKind: string | undefined = meta?.matchKind;
  if (pair.selectionKind === 'view') {
    if (!isViewReview) return undefined;
    matchKind ??= 'exact_view';
  } else if (bound.change === pair.change) {
    matchKind ??= 'exact_change';
  } else if (isViewReview && meta?.allowSignedViewSnapshot === true && Array.isArray(subject.members) && strings(subject.members).includes(pair.change)) {
    matchKind ??= 'signed_view_snapshot';
  } else {
    return undefined;
  }
  const metadata = obj(detail.frontmatter), node = obj(detail.node), status = text(node.status);
  if (detail.intent !== id || metadata.id !== id || node.kind !== 'review' || metadata.kind !== 'review' || metadata.status !== status || metadata.project !== pair.projectKey) fail('stored review identity mismatch');
  const reviewUid = uid(metadata.uid);
  if (node['@id'] !== `urn:atomic:intent:${reviewUid}` || node.humanKey !== id) fail('canonical stored review identity mismatch');
  const snapshot = projectSubject(subject, pair, text(response.subjectRef), decoded.json, { currentlyApplicable: meta?.currentlyApplicable }), sr = snapshot.sourceReview!;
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
  Object.assign(sr, { stage: 'stored', reviewId: id, reviewUid, reviewStatus: status, reviewSourceHash: response.sourceHash,
    ...(meta?.signatureVerified ? { signature: 'verified' as const } : {}) });
  snapshot.exportKind = 'source-review-detail';
  return { id, uid: reviewUid, status, snapshot,
    ...(meta?.currentlyApplicable !== undefined ? { currentlyApplicable: meta.currentlyApplicable } : {}),
    ...(matchKind ? { matchKind } : {}) };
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

export async function findSourceReviews(client: Client, pair: SourcePair, active: () => boolean = () => true): Promise<SourceReviewRecord[]> {
  const check = () => { if (!active()) fail('request is no longer active'); };
  check();
  if (typeof client.findSourceReviews === 'function') {
    const lookup = await client.findSourceReviews(pair.sourceId, pair.selectionKind === 'view' ? undefined : { change: pair.change });
    check();
    const entries = list(bundle(lookup.reviews, 'atomic.review.lookup.v1').value).map(obj);
    if (entries.length > 500) fail('review lookup exceeds 500 records; no new work was created');
    const found: SourceReviewRecord[] = [];
    for (const entry of entries) {
      const id = text(entry.intent);
      const signatureVerified = entry.signature_verified === true;
      const currentlyApplicable = typeof entry.currently_applicable === 'boolean' ? entry.currently_applicable : undefined;
      const matchKind = typeof entry.match_kind === 'string' ? entry.match_kind : undefined;
      const record = readStored(await client.getReview(id), pair, id, {
        allowSignedViewSnapshot: entry.status === 'done' && signatureVerified,
        currentlyApplicable,
        signatureVerified,
        matchKind,
      });
      check();
      if (record && ['done', 'in_progress', 'needs-review'].includes(record.status)) found.push(record);
    }
    return found;
  }
  const listing = await client.vault.listIntents(); check();
  const candidates = listing.entries.filter(e => e.manifestKind === 'review');
  if (candidates.length > 500) fail('review lookup exceeds 500 records; no new work was created');
  let approvals: Obj[] | undefined;
  const loadApprovals = async (): Promise<Obj[]> => {
    if (approvals) return approvals;
    const inventory = list(bundle((await client.inspectReviews()).inventory, 'atomic.review.inventory.v1').value);
    check();
    approvals = inventory.map(obj);
    return approvals;
  };
  const found: SourceReviewRecord[] = [];
  for (const candidate of candidates) {
    const id = text(candidate.id);
    const response = await client.getReview(id); check();
    let record = readStored(response, pair, id);
    if (!record && pair.selectionKind !== 'view') {
      const decoded = bundle(response.detail, 'atomic.review.detail.v1'), detail = obj(decoded.value), subject = obj(detail.subject);
      if (subject.schema === 'atomic.review-workflow.v3') {
        const bound = subjectPair(subject), node = obj(detail.node), scope = obj(subject.scope);
        const isViewSnapshot = bound.change === undefined && Boolean(bound.view);
        if (bound.sourceUid === pair.sourceUid && isViewSnapshot && text(node.status) === 'done' &&
          Array.isArray(subject.members) && strings(subject.members).includes(pair.change)) {
          const reviewUid = uid(obj(detail.frontmatter).uid);
          const subjectRef = text(response.subjectRef), project = text(scope.project);
          const verified = (await loadApprovals()).some(entry => {
            if (entry.kind !== 'review_intent_approval' || entry.signature_verified !== true) return false;
            const doc = obj(entry.document);
            return doc.review === `urn:atomic:intent:${reviewUid}` && doc.subject === subjectRef && doc.project === project && doc.outcome === 'approved';
          });
          if (verified) record = readStored(response, pair, id, { allowSignedViewSnapshot: true, signatureVerified: true, matchKind: 'signed_view_snapshot' });
        }
      }
    }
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
  } catch { record.snapshot.warnings.push('Native approval inspection is unavailable. Stored status is shown without asserting a verified approval or current applicability.'); }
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
  async preview(client: Client, key: string, pair: SourcePair, options?: { fresh?: boolean }): Promise<PreparedSourceReview> {
    const pending = this.pending.get(key); if (pending?.meta) return pending.prepared;
    if (!pending && this.pending.size >= 8) fail('eight previews/opening requests are retained; resolve those before preparing more review work');
    const reqOptions = pair.selectionKind === 'view'
      ? (options?.fresh ? { fresh: true } : undefined)
      : { change: pair.change, ...(options?.fresh ? { fresh: true } : {}) };
    const response = reqOptions
      ? await client.prepareSourceReview(pair.sourceId, reqOptions)
      : await client.prepareSourceReview(pair.sourceId);
    let currentlyApplicable: boolean | undefined;
    if (response.existingReview?.payload) {
      const retained = obj(bundle(response.existingReview, 'atomic.review.retained.v1').value);
      if (typeof retained.currently_applicable === 'boolean') currentlyApplicable = retained.currently_applicable;
    }
    const decoded = bundle(response.subject, 'atomic.review.subject.v1');
    const snapshot = projectSubject(obj(decoded.value), pair, text(response.subjectRef), decoded.json, { currentlyApplicable });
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
