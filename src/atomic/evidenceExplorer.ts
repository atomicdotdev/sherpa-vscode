import type { AtomicRepository } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };
import type { ChangeEvidence, DraftIntent, ExplorerEvent, ExplorerState, SignedSnapshot } from '../shared/atomicEvidence';
import { resolveRepositoryPath, summarizeView, type History } from './model';
import { changeEvidence, hashHex, intentEvidence } from './evidence';
import { recordedFileDiff, diffBytes, MAX_DIFF_CACHE_BYTES, type RecordedFileDiff } from './fileDiff';
import { computeFileDiff } from './diffLines';
import { displayChangeHash } from '../shared/atomicHash';
import { sourceReviewAnalysis } from './sourceReviewAnalysis';
import { intentReferences } from '../shared/changeIntentContext';
import { buildViewChangeGraph, readIntentGraph } from './intentGraph';

type Client = Pick<AtomicRepository, 'status' | 'log' | 'change' | 'views' | 'vault'> & Partial<Pick<AtomicRepository, 'generateReview' | 'getReview' | 'inspectReviews'>>;
type Run = <T>(operation: () => Promise<T>) => Promise<T>;
const PAGE_SIZE = 30;
const MAX_HISTORY = 300;

/** Read-only draft projection. Every async boundary is fenced against later navigation. */
export class EvidenceExplorer {
  private generation = 0;
  private state?: ExplorerState;
  private history?: Pick<History, 'entries' | 'nextCursor'>;
  private snapshot?: SignedSnapshot;
  private stale = false;
  private requestedView?: string;
  private detailOnly = false;
  private changes = new Map<string, ChangeEvidence>();
  private intents = new Map<string, DraftIntent>();
  private intentPaths = new Map<string, string>();
  private diffs = new Map<string, Map<string, RecordedFileDiff>>();
  private diffSize = 0;
  private diffCount = 0;
  private selectedChange?: string;

  constructor(private readonly repository: string, private readonly client: Client, private readonly run: Run,
    private readonly publish: (event: ExplorerEvent) => void, private readonly openSigned: (snapshot: SignedSnapshot) => void) {}

  invalidate(): void { this.generation++; this.snapshot = undefined; this.stale = true; this.clearDiffs(); this.publish({ type: 'invalidated' }); }
  dispose(): void { this.generation++; this.snapshot = undefined; this.stale = true; this.clearDiffs(); }

  private clearDiffs(): void { this.diffs.clear(); this.diffSize = 0; this.diffCount = 0; this.selectedChange = undefined; }
  fileDiff(hash: string, file: string): RecordedFileDiff | undefined {
    return !this.stale && this.selectedChange === hash ? this.diffs.get(hash)?.get(file) : undefined;
  }
  intentGraph(hash: string): ChangeEvidence['intentGraph'] {
    return !this.stale ? this.changes.get(hash)?.intentGraph : undefined;
  }

  private rememberDiffs(detail: Awaited<ReturnType<Client['change']>>, change: ChangeEvidence): void {
    const files = new Map<string, RecordedFileDiff>();
    const allowed = new Set(change.affectedPaths || []);
    const directories = new Set(change.metadata?.graphSummary?.files.filter((file) => file.symbol.startsWith('📁')).map((file) => file.path));
    for (const file of detail.fileContents || []) {
      if (!file.path || !allowed.has(file.path) || directories.has(file.path) || files.has(file.path)) continue;
      try {
        resolveRepositoryPath(this.repository, file.path);
        const diff = recordedFileDiff(file), bytes = diffBytes(diff);
        if (this.diffSize + bytes > MAX_DIFF_CACHE_BYTES || this.diffCount >= 2000) continue;
        this.diffSize += bytes; this.diffCount++; files.set(file.path, diff);
      } catch { /* Missing, binary, oversized and directory revisions are not fabricated. */ }
    }
    this.diffs.set(change.id, files); change.diffPaths = [...files.keys()];
  }

  private async enrichFileAnalysis(hash: string, change: ChangeEvidence, token: number): Promise<void> {
    if (typeof this.client.generateReview !== 'function') return;
    const base32 = displayChangeHash(hash);
    let report: Record<string, unknown> = {};
    try {
      const response = await this.client.generateReview({ change: base32 });
      if (token !== this.generation) return;
      if (response?.report?.payload) {
        report = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(response.report.payload)) as Record<string, unknown>;
        const changesList = Array.isArray(report.changes) ? report.changes : [];
        const selected = changesList.find((c): c is Record<string, unknown> => !!c && typeof c === 'object' && (c as Record<string, unknown>).hash === base32 && (c as Record<string, unknown>).selected_root === true);
        if (selected && Array.isArray(selected.paths)) {
          const paths = selected.paths.filter((p): p is string => typeof p === 'string');
          const projected = sourceReviewAnalysis(report, selected, base32, paths);
          if (token !== this.generation) return;
          change.fileAnalysis = {
            findings: projected.findings,
            comparisons: projected.analysis.comparisons,
            ...(projected.analysis.metricDefinitions ? { metricDefinitions: projected.analysis.metricDefinitions } : {}),
          };
          if (projected.analysis.fileDiffs?.length) {
            change.fileDiffs = projected.analysis.fileDiffs;
          } else {
            const cached = this.diffs.get(hash);
            if (cached?.size) {
              const diffs = [];
              for (const diff of cached.values()) {
                if (diffs.length >= 100) break;
                try { diffs.push(computeFileDiff(diff)); } catch { /* Skip uncomputable diffs safely. */ }
              }
              if (diffs.length) change.fileDiffs = diffs;
            }
          }
        }
      }
    } catch { /* Read-only analysis enrichment is optional; omit cleanly when unavailable. */ }
    if (token !== this.generation) return;
    await Promise.all([
      this.enrichTrustSummary(base32, report, change, token),
      this.enrichIntentGraph(change, token),
    ]);
  }

  private async enrichIntentGraph(change: ChangeEvidence, token: number): Promise<void> {
    const refs = intentReferences(change);
    const primary = refs.find((r) => r.governing) || refs[0];
    try {
      const intentGraph = primary ? await readIntentGraph(this.repository, primary.id) : undefined;
      if (token !== this.generation) return;
      const activeView = this.requestedView || this.state?.view;
      const graph = await buildViewChangeGraph(this.client, activeView, change.id, intentGraph);
      if (token !== this.generation || !graph) return;
      change.intentGraph = graph;
    } catch { /* Intent graph enrichment is optional; omit cleanly when unavailable. */ }
  }

  private async enrichTrustSummary(base32: string, report: Record<string, unknown>, change: ChangeEvidence, token: number): Promise<void> {
    const refs = intentReferences(change);
    const primary = refs.find((r) => r.governing) || refs[0];
    if (!primary) return;
    try {
      const signed = await this.client.vault.getSignedIntent(primary.id);
      if (token !== this.generation) return;
      const reportIntents = Array.isArray(report.intents) ? report.intents : [];
      const matchedDoc = reportIntents.find((v): v is Record<string, unknown> => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
        const fm = (v as Record<string, unknown>).frontmatter as Record<string, unknown> | undefined;
        return fm?.id === primary.id || (primary.identity?.uid !== undefined && fm?.uid === primary.identity.uid);
      });
      const fm = matchedDoc?.frontmatter as Record<string, unknown> | undefined;
      const intentStatus = typeof fm?.status === 'string' ? fm.status : undefined;
      const intentTitle = typeof fm?.title === 'string' ? fm.title : primary.identity?.title;

      let reviewStatus: 'none' | 'in_progress' | 'approved' | 'unverified' = 'none';
      let reviewId: string | undefined;
      let reviewVerificationError: string | undefined;
      const formatError = (error: unknown): string => {
        const message = (error instanceof Error ? error.message : String(error)).replace(/\s+/g, ' ').trim();
        return message.length > 300 ? `${message.slice(0, 297)}...` : message;
      };
      if (typeof this.client.vault.listIntents === 'function' && typeof this.client.getReview === 'function') {
        try {
          const listing = await this.client.vault.listIntents();
          if (token !== this.generation) return;
          const reviewCandidates = listing.entries.filter((e) => e.manifestKind === 'review').slice(0, 500);
          const doneReviews: Array<{ id: string; uid?: string; subjectRef?: string; project?: string }> = [];
          const openReviews: Array<{ id: string }> = [];
          for (const candidate of reviewCandidates) {
            if (!candidate.id) continue;
            try {
              const rev = await this.client.getReview(candidate.id);
              if (token !== this.generation) return;
              if (!rev.detail?.payload) continue;
              const det = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(rev.detail.payload)) as Record<string, unknown>;
              const subj = det.subject as Record<string, unknown> | undefined;
              const scope = subj?.scope as Record<string, unknown> | undefined;
              const rep = subj?.report as Record<string, unknown> | undefined;
              const sel = rep?.selection as Record<string, unknown> | undefined;
              const work = Array.isArray(subj?.work) ? subj.work[0] as Record<string, unknown> | undefined : undefined;
              const revFm = det.frontmatter as Record<string, unknown> | undefined;
              const isDone = revFm?.status === 'done';
              const matchesDirectChange = sel?.kind === 'change' && sel?.value === base32;
              const matchesRetainedView = isDone && sel?.kind === 'view' && Array.isArray(subj?.members) && subj.members.includes(base32);
              const matchesIntent = work?.key === primary.id || (primary.identity?.uid && work?.intent === `urn:atomic:intent:${primary.identity.uid}`);
              if ((!matchesDirectChange && !matchesRetainedView) || !matchesIntent) continue;
              if (isDone) {
                doneReviews.push({
                  id: candidate.id,
                  uid: typeof revFm?.uid === 'string' ? revFm.uid : undefined,
                  subjectRef: typeof rev.subjectRef === 'string' && rev.subjectRef ? rev.subjectRef : undefined,
                  project: typeof scope?.project === 'string' && scope.project ? scope.project : undefined,
                });
              } else {
                openReviews.push({ id: candidate.id });
              }
            } catch { /* Skip unreadable review candidate. */ }
          }
          if (doneReviews.length > 0) {
            doneReviews.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
            reviewId = doneReviews[doneReviews.length - 1].id;
            if (typeof this.client.inspectReviews === 'function') {
              try {
                const inv = await this.client.inspectReviews();
                if (token !== this.generation) return;
                if (inv.inventory?.payload) {
                  const entries = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(inv.inventory.payload));
                  const verifiedDone = Array.isArray(entries)
                    ? doneReviews.find((doneRev) => doneRev.uid && entries.some((entry: Record<string, unknown>) => {
                      const doc = entry?.document as Record<string, unknown> | undefined;
                      if (entry?.kind !== 'review_intent_approval' || entry?.signature_verified !== true) return false;
                      if (doc?.outcome !== 'approved' || doc?.review !== `urn:atomic:intent:${doneRev.uid}`) return false;
                      if (doneRev.subjectRef && typeof doc?.subject === 'string' && doc.subject !== doneRev.subjectRef) return false;
                      if (doneRev.project && typeof doc?.project === 'string' && doc.project !== doneRev.project) return false;
                      return true;
                    }))
                    : undefined;
                  if (verifiedDone) {
                    reviewStatus = 'approved';
                    reviewId = verifiedDone.id;
                  } else {
                    reviewStatus = 'unverified';
                  }
                } else {
                  reviewStatus = 'unverified';
                  reviewVerificationError = 'Native approval inspection returned no review inventory.';
                }
              } catch (error) {
                reviewStatus = 'unverified';
                reviewVerificationError = formatError(error) || 'Native approval inspection failed.';
              }
            } else {
              reviewStatus = 'unverified';
              reviewVerificationError = 'Native approval inspection is unavailable in this Atomic runtime.';
            }
          } else if (openReviews.length > 0) {
            openReviews.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
            reviewId = openReviews[openReviews.length - 1].id;
            reviewStatus = 'in_progress';
          }
        } catch { /* Review lookup optional. */ }
      }

      change.trustSummary = {
        intentId: primary.id,
        ...(intentTitle ? { intentTitle } : {}),
        ...(intentStatus ? { intentStatus } : {}),
        signatureValid: signed.signatureValid === true,
        sourceFresh: signed.sourceFresh === true,
        ...(signed.signerDid ? { signerDid: signed.signerDid } : {}),
        reviewStatus,
        ...(reviewId ? { reviewId } : {}),
        ...(reviewVerificationError ? { reviewVerificationError } : {}),
      };
    } catch { /* Omit trustSummary when signed intent verification is unavailable. */ }
  }

  /** Host tree navigation is inspected, never a working-copy switch. */
  async inspectView(name: string, detailOnly = false): Promise<void> { this.detailOnly = detailOnly; this.requestedView = name; await this.handle({ action: 'refresh', keepDetailOnly: detailOnly }); }
  intentFile(id: string): string | undefined { return !this.stale ? this.intentPaths.get(id) : undefined; }

  async inspectHistoryHash(hash: string): Promise<void> {
    if (!/^[a-f0-9]{64}$/.test(hash) || !this.state || this.stale) return;
    const token = ++this.generation;
    this.clearDiffs();
    this.snapshot = undefined;
    this.publish({ type: 'busy', label: 'Reading recorded change…' });
    try {
      await this.run(async () => {
        if (token !== this.generation) return;
        const detail = await this.client.change({ hash: Buffer.from(hash, 'hex') }, { includes: { metadata: true, signatures: true, blastRadius: true }, includeFileContents: true });
        if (token !== this.generation) return;
        const change = changeEvidence(detail, hash); this.rememberDiffs(detail, change);
        this.changes = new Map([[hash, change]]);
        this.intents = new Map(); this.intentPaths = new Map();
        await Promise.all([this.readIntents(token), this.enrichFileAnalysis(hash, change, token)]);
        if (token !== this.generation) return;
        this.publish({ type: 'state', state: this.publishedState() });
        this.selectedChange = hash;
        this.publish({ type: 'selection', selection: this.changes.get(hash)! });
      });
    } catch (error) {
      if (token === this.generation) this.publish({ type: 'error', message: error instanceof Error ? error.message : String(error) });
    }
  }

  private async readChanges(entries: History['entries'], token: number): Promise<void> {
    for (const entry of entries) {
      if (token !== this.generation) return;
      const id = hashHex(entry.hash?.value);
      if (!id || entry.isTagged || this.changes.has(id)) continue;
      try {
        const detail = await this.client.change({ hash: Buffer.from(id, 'hex') }, { includes: { metadata: true, signatures: true }, includeFileContents: true });
        if (token !== this.generation) return;
        const change = changeEvidence(detail, id); this.rememberDiffs(detail, change); this.changes.set(id, change);
      } catch (error) {
        if (token !== this.generation) return;
        console.warn(`[Atomic] Change ${id.slice(0, 12)} unavailable: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    await this.readIntents(token);
  }

  private async readIntents(token: number): Promise<void> {
    const references = [...this.changes.values()].flatMap(intentReferences);
    const ids = [...new Set(references.map((reference) => reference.id))];
    if (ids.length > 30) console.warn('[Atomic] Only the first 30 referenced intents are loaded.');
    for (const id of ids.slice(0, 30)) {
      if (token !== this.generation) return;
      if (this.intents.has(id)) continue;
      try {
        const result = await this.client.vault.getIntent(id);
        if (token !== this.generation) return;
        if (result.entry?.id !== id) throw new Error('Returned intent ID does not match the linked intent');
        let file: string | undefined;
        const sourcePath = references.find((reference) => reference.id === id)?.identity?.path || result.entry.vaultPath;
        if (sourcePath) {
          try { file = resolveRepositoryPath(this.repository, sourcePath); } catch { /* Never turn an unsafe backend path into an editor URI. */ }
        }
        if (file) this.intentPaths.set(id, file);
        this.intents.set(id, { id, title: result.entry.title || id, body: result.entry.body?.slice(0, 2 * 1024 * 1024), canOpenSource: Boolean(file) });
      } catch (error) {
        if (token !== this.generation) return;
        this.intents.set(id, { id, title: id, canOpenSource: false,
          notice: `Linked intent unavailable: ${error instanceof Error ? error.message : String(error)}` });
      }
    }
  }

  private publishedState(): ExplorerState {
    return {
      view: this.state?.view ?? '',
      workingCopyView: this.state?.workingCopyView ?? '',
      draft: {
        intents: [...this.intents.values()].map(({ id, title, body, canOpenSource, notice }) => ({
          id, title, canOpenSource, notice, body: body?.slice(0, 64 * 1024)
        }))
      }
    };
  }

  private publishDraft(): void {
    if (!this.state || !this.history) return;
    this.publish({ type: 'state', state: this.publishedState() });
  }

  async handle(message: unknown): Promise<void> {
    if (!message || typeof message !== 'object' || !('action' in message)) return;
    const input = message as Record<string, unknown>, action = input.action;
    if (action === 'openSigned') { if (this.snapshot && !this.stale) this.openSigned({ ...this.snapshot }); return; }
    if (!['ready', 'refresh', 'view', 'more', 'change', 'intent'].includes(String(action))) return;
    if (action === 'view' && (typeof input.view !== 'string' || !this.state?.views?.includes(input.view))) return;
    if (action === 'change' && (typeof input.id !== 'string' || !this.changes.has(input.id))) return;
    if (action === 'intent' && (typeof input.id !== 'string' || !this.intents.has(input.id))) return;
    if (this.stale && !['ready', 'refresh', 'view'].includes(String(action))) return;
    if (action === 'more' && this.state?.viewInfo?.scope !== 'draft') return;
    const preferred = action === 'view' ? String(input.view) : this.requestedView ?? this.state?.view;
    const detailOnly = input.keepDetailOnly === true || this.detailOnly;
    this.detailOnly = false;
    this.requestedView = undefined;
    const token = ++this.generation;
    if (['ready', 'refresh', 'view'].includes(String(action))) { this.stale = true; this.clearDiffs(); }
    if (action === 'change' || action === 'more') this.selectedChange = undefined;
    this.snapshot = undefined;
    this.publish({ type: 'busy', label: action === 'intent' ? 'Reading stored attestation…' : 'Reading view overview…' });
    try {
      await this.run(async () => {
        if (token !== this.generation) return;
        if (action === 'ready' || action === 'refresh' || action === 'view') {
          const status = await this.client.status();
          if (token !== this.generation) return;
          const listed = await this.client.views.list();
          if (token !== this.generation) return;
          const summaries = listed.views.map(summarizeView).filter((view) => view.name);
          const view = preferred || status.view;
          const viewInfo = summaries.find((item) => item.name === view);
          if (!viewInfo) throw new Error(`View “${view}” is no longer available. Refresh the left views pane.`);
          this.changes = new Map(); this.intents = new Map(); this.intentPaths = new Map(); this.history = undefined;
          this.state = { repository: this.repository, view, views: summaries.map((view) => view.name), viewSummaries: summaries, viewInfo,
            nodes: [], edges: [], intents: [], more: false, workingCopyView: status.view, workingCopyFiles: status.files.length };
          if (viewInfo.scope !== 'draft' || detailOnly) {
            this.stale = false;
            this.publish({ type: 'state', state: this.state });
            return; // Shared and unknown views never issue draft history/detail/vault queries.
          }
          const history = await this.client.log({ view, allViews: false, budget: { maxItems: PAGE_SIZE } });
          if (token !== this.generation) return;
          if (history.entries.length > PAGE_SIZE) console.warn('[Atomic] Backend exceeded the requested page size; only the first 30 entries are displayed.');
          this.history = { ...history, entries: history.entries.slice(0, PAGE_SIZE) };
          await this.readChanges(this.history.entries, token);
          if (token !== this.generation) return;
          this.stale = false; this.publishDraft();
        } else if (action === 'more') {
          if (!this.state || !this.history?.nextCursor || this.history.entries.length >= MAX_HISTORY) { this.publishDraft(); return; }
          const limit = Math.min(PAGE_SIZE, MAX_HISTORY - this.history.entries.length);
          const next = await this.client.log({ view: this.state.view, allViews: false, cursor: this.history.nextCursor,
            budget: { maxItems: limit } });
          if (token !== this.generation) return;
          if (next.entries.length > limit) console.warn('[Atomic] Backend exceeded the requested page size; excess entries were not loaded.');
          const entries = next.entries.slice(0, limit);
          this.history.entries.push(...entries); this.history.nextCursor = next.nextCursor;
          await this.readChanges(entries, token);
          if (token === this.generation) this.publishDraft();
        } else if (action === 'change') {
          const selection = this.changes.get(String(input.id));
          if (selection && token === this.generation) { this.selectedChange = selection.id; this.publish({ type: 'selection', selection }); }
        } else if (action === 'intent') {
          const result = intentEvidence(String(input.id), await this.client.vault.getSignedIntent(String(input.id)));
          if (token !== this.generation) return;
          this.snapshot = result.snapshot; this.publish({ type: 'selection', selection: result.selection });
        }
      });
    } catch (error) {
      if (token === this.generation) this.publish({ type: 'error', message: error instanceof Error ? error.message : String(error) });
    }
  }
}
