import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { AtomicRepository } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };
import { admitDraftReview, type DraftReviewSnapshot } from './reviewSnapshot';

type ReviewClient = Pick<AtomicRepository, 'vault'>;
type RecordValue = Record<string, unknown>;
type DirectiveNode = { type: string; name?: string; attributes?: Record<string, string | null | undefined>; children?: DirectiveNode[] };
export type ExistingDraftReview = { id: string; uid: string; title: string; status: string; subject: string;
  nativeReportHash: string; checklistItems: number; snapshot: DraftReviewSnapshot; staleReasons: string[] };
export type DraftReviewLookup = { reviews: ExistingDraftReview[]; warnings: string[] };

const activeStatuses = new Set(['in_progress', 'needs-review']);
const subjectPrefix = 'urn:atomic:review-subject:';
function rejected(message: string): never { throw new Error(`Cannot reopen stored review: ${message}`); }
function record(value: unknown, name: string): RecordValue {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : rejected(`${name} is not an object`);
}
function text(value: unknown, name: string): string {
  return typeof value === 'string' && value.length > 0 && Buffer.byteLength(value) <= 32768 ? value : rejected(`${name} is missing or oversized`);
}
function jsonObject(source: string, name: string, limit: number): RecordValue {
  if (Buffer.byteLength(source) > limit) rejected(`${name} exceeds its display limit`);
  try { return record(JSON.parse(source), name); } catch { return rejected(`${name} is not supported JSON`); }
}
function sameMap(left: unknown, right: unknown): boolean {
  const a = record(left, 'source pins'), b = record(right, 'source pins');
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => typeof a[key] === 'string' && a[key] === b[key]);
}

// Parse explicit directives, not regex matches in code fences, prose or titles.
// This is a presentation reference reader, never canonical lifting or approval.
let parser: Promise<{ parse(source: string): unknown }> | undefined;
async function reviewReference(body: string): Promise<{ subject: string; checklistItems: number }> {
  parser ??= Promise.all([import('unified'), import('remark-parse'), import('remark-directive'), import('remark-frontmatter')])
    .then(([{ unified }, parse, directive, frontmatter]) => unified().use(parse.default).use(frontmatter.default).use(directive.default));
  const tree = (await parser).parse(body) as DirectiveNode;
  const children = tree.children || [];
  const references = children.filter(node => node.type === 'containerDirective' && node.name === 'review-subject' ||
    node.type === 'leafDirective' && node.name === 'ref' && node.attributes?.edge === 'reviewSubject')
    .map(node => node.attributes?.to);
  if (references.length !== 1 || typeof references[0] !== 'string' || !/^urn:atomic:review-subject:[A-Z2-7]{52}$/.test(references[0])) {
    return rejected('expected exactly one explicit retained review-subject reference');
  }
  return { subject: references[0], checklistItems: children.filter(node => node.type === 'containerDirective' && node.name === 'acceptance-criterion').length };
}

/** Review selection is scoped to this physical repository, project and draft.
 * The preference is never authority: the selected record is read/checked again.
 */
export function reviewSelectionKey(root: string, snapshot: Pick<DraftReviewSnapshot, 'project' | 'view'>): string {
  return `sherpa.review-selection.${createHash('sha256').update(JSON.stringify([root, snapshot.project, snapshot.view])).digest('hex')}`;
}

/** Read eligible existing review work from native vault authority. No publishing,
 * body updates, filesystem evidence reads, report repinning or cleanup occurs.
 */
export async function findDraftReviews(client: ReviewClient, current: DraftReviewSnapshot,
  isActive: () => boolean = () => true): Promise<DraftReviewLookup> {
  const check = () => { if (!isActive()) throw new Error('Draft review request is no longer active.'); };
  check();
  const listing = await client.vault.listIntents(); check();
  const candidates = listing.entries.filter(entry => entry.manifestKind === 'review' && activeStatuses.has(entry.statusLabel || ''));
  if (candidates.length > 250) rejected('more than 250 open review records; no automatic selection or creation was attempted');
  const reviews: ExistingDraftReview[] = [], warnings: string[] = [];
  const currentRoot = jsonObject(current.json, 'current native snapshot', 64 * 1024 * 1024);
  const currentScope = record(record(currentRoot.graph, 'current graph').scope, 'current graph scope');
  const currentSources = record(record(currentRoot.view_snapshot, 'current snapshot').conformance, 'current conformance').current_sources;
  for (const candidate of candidates) {
    check();
    const id = text(candidate.id, 'review identity');
    try {
      const response = await client.vault.getIntent(id); check();
      if (response.entryBundle?.schema !== 'atomic.vault.entry.bundle.v1' || !response.entryBundle.payload?.length || response.entryBundle.payload.length > 4 * 1024 * 1024) {
        rejected(`${id} has no supported bounded vault bundle`);
      }
      const bundle = jsonObject(new TextDecoder('utf-8', { fatal: true }).decode(response.entryBundle.payload), 'vault bundle', 4 * 1024 * 1024);
      const entry = record(bundle.entry, 'vault entry');
      const metadata = jsonObject(text(entry.frontmatter_json, 'stored frontmatter'), 'stored frontmatter', 32768);
      if (metadata.kind !== 'review' || metadata.id !== id || response.entry?.id !== id) rejected(`${id} does not match its stored review identity`);
      const status = text(metadata.status, 'review status');
      if (!activeStatuses.has(status)) continue; // It may have closed after listing.
      const uid = text(metadata.uid, 'review UID');
      if (!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(uid)) rejected(`${id} has no supported canonical UID`);
      const body = response.entry?.body;
      if (typeof body !== 'string' || Buffer.byteLength(body) > 2 * 1024 * 1024) rejected(`${id} checklist body is unavailable or oversized`);
      const reference = await reviewReference(body); check();
      const hash = reference.subject.slice(subjectPrefix.length);
      const retained = await client.vault.get({ path: `review-workflows/${hash}/subject.md`, includeBundle: true }); check();
      if (retained.entryBundle?.schema !== 'atomic.vault.entry.bundle.v1' || !retained.entryBundle.payload?.length || retained.entryBundle.payload.length > 64 * 1024 * 1024) {
        rejected(`${id} has no supported bounded retained-evidence bundle`);
      }
      const retainedBundle = jsonObject(new TextDecoder('utf-8', { fatal: true }).decode(retained.entryBundle.payload), 'retained vault bundle', 64 * 1024 * 1024);
      const bytes = record(retainedBundle.entry, 'retained vault entry').content_bytes;
      if (!Array.isArray(bytes) || !bytes.length || bytes.length > 16 * 1024 * 1024 || !bytes.every(byte => typeof byte === 'number' && Number.isInteger(byte) && byte >= 0 && byte <= 255)) {
        rejected(`${id} exact stored evidence bytes are missing or oversized`);
      }
      const exact = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(bytes));
      if (retained.entry?.body !== exact) rejected(`${id} stored evidence body and raw bytes disagree`);
      const subject = jsonObject(exact, 'stored review evidence', 16 * 1024 * 1024);
      if (subject.schema !== 'atomic.review-workflow.v1') rejected(`${id} has an unsupported evidence schema`);
      const scope = record(subject.scope, 'retained scope');
      // This explicit stored relationship is the binding. Metadata view/title is not.
      if (scope.project !== current.project || scope.view !== current.view) continue;
      const nativeReport = record(subject.report, 'retained report');
      if (record(nativeReport.selection, 'retained selection').kind !== 'view' || subject.target != null) continue;
      const pinned = admitDraftReview({ schema: 'atomic.review.report.v1', payload: Buffer.from(JSON.stringify(nativeReport)) }, current.view);
      if (pinned.project !== current.project || pinned.state !== scope.view_state || pinned.membership !== scope.source_membership_hash) {
        rejected(`${id} retained scope and report pins disagree`);
      }
      const nativeScope = record(record(nativeReport.graph, 'retained graph').scope, 'retained graph scope');
      if (!sameMap(scope.intent_sources, nativeScope.intent_sources)) rejected(`${id} retained intent pins disagree`);
      const staleReasons: string[] = [];
      if (pinned.state !== current.state) staleReasons.push('The draft recorded state changed.');
      if (pinned.membership !== current.membership) staleReasons.push('The draft recorded membership changed.');
      const pinnedSources = record(record(nativeReport.view_snapshot, 'retained snapshot').conformance, 'retained conformance').current_sources;
      if (pinned.inventoryHash !== current.inventoryHash || !sameMap(nativeScope.intent_sources, currentScope.intent_sources) || !sameMap(pinnedSources, currentSources)) {
        staleReasons.push('The conformance catalogue or intent source pins changed.');
      }
      const oldGraph = record(nativeReport.graph, 'retained graph'), newGraph = record(currentRoot.graph, 'current graph');
      if (!isDeepStrictEqual(record(nativeReport.view_snapshot, 'retained snapshot').analysis, record(currentRoot.view_snapshot, 'current snapshot').analysis) ||
        !isDeepStrictEqual(oldGraph.findings, newGraph.findings) || !isDeepStrictEqual(oldGraph.passes, newGraph.passes) || !isDeepStrictEqual(oldGraph.risk, newGraph.risk)) {
        staleReasons.push('The returned audit, metric or risk evidence differs from the retained report.');
      }
      // The report object above is only a validated display projection. Export the
      // exact stored subject document, not reconstructed GenerateReview bytes.
      pinned.json = exact;
      pinned.reportHash = createHash('sha256').update(exact).digest('hex');
      pinned.exportKind = 'stored-review-evidence';
      reviews.push({ id, uid, status, title: response.entry?.title || id, subject: reference.subject,
        nativeReportHash: text(subject.report_hash, 'retained native report hash'),
        checklistItems: reference.checklistItems, snapshot: pinned, staleReasons });
    } catch (error) {
      check();
      warnings.push(`Review lookup: ${id} was not eligible for automatic reopening: ${error instanceof Error ? error.message : String(error)}. No replacement was created.`);
    }
  }
  reviews.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  return { reviews, warnings };
}

/** Compose only the display state for an explicitly selected existing record.
 * Stored review/checklist/evidence remains untouched, including when stale.
 */
export function reopenDraftReview(review: ExistingDraftReview, current: DraftReviewSnapshot,
  alternatives: number, warnings: string[] = []): DraftReviewSnapshot {
  if (review.snapshot.project !== current.project || review.snapshot.view !== current.view) rejected('selected review belongs to a different project or draft');
  return { ...review.snapshot, warnings: [...review.snapshot.warnings, ...warnings], reviewWork: {
    id: review.id, uid: review.uid, status: review.status, subject: review.subject, nativeReportHash: review.nativeReportHash,
    checklistItems: review.checklistItems, stale: review.staleReasons.length > 0, staleReasons: [...review.staleReasons],
    currentState: current.state, currentMembership: current.membership, alternatives,
  } };
}
