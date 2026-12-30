import * as path from 'node:path';
import { stat, lstat, readFile, realpath } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import * as vscode from 'vscode';
import { RepositorySession, resolveRepositoryPath, isRepositoryFilePath, statusIdentity, statusLabels, summarizeView, viewTreeDescription, partitionRepositoryFiles, type History } from './model';
import { describeAtomicError, isReviewUnsupportedError, type AtomicIssue } from './errors';
import { AtomicGraphPanel } from './graphPanel';
import { AtomicInstallGuide } from './installGuide';
import { displayChangeHash } from '../shared/atomicHash';
import { insertResult, pullResult, pushResult, type OperationResult } from './operationResults';
import { promptSyncIdentity, type SyncIdentityPreviewClient } from './syncIdentity';
import type { AtomicRepository } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };
import { AtomicDiffEditor } from './diffEditor';
import { recordedFileDiff, revisionText } from './fileDiff';
import type { Status } from './model';
import type { ReviewRuntime } from './review';
import { SourceReviewOpening, associatedReviewSources, reviewSources, sourcePair, findSourceReviews, inspectSourceReview, replayChangeReview, sourceAttestation, withAttestation, type SourcePair, type SourceReviewRecord } from './sourceReview';
import { readDraftViewReview } from './reviewSnapshot';
import { AtomicReviewPanel } from './reviewPanel';
import { AtomicIntentGraphPanel } from './intentGraphPanel';
import { buildViewChangeGraph, readIntentGraph } from './intentGraph';
import { trackTelemetry } from '../telemetry';
import { ServerInsightsReader } from './serverInsightsReader';
import { ServerIdentityError, atomicCli } from './serverToken';
import { reviewExecutable } from './review';

type Consumer = { openRepository(root: string): Promise<AtomicRepository>; resolveRuntime(): unknown };
type Resource = vscode.SourceControlResourceState & { atomicPath: string; owner: RepositoryUI };
type RepositoryUI = {
  session: RepositorySession;
  scm: vscode.SourceControl;
  tracked: vscode.SourceControlResourceGroup;
  untracked: vscode.SourceControlResourceGroup;
  watcher: vscode.FileSystemWatcher;
  timer?: ReturnType<typeof setTimeout>;
  issue?: AtomicIssue;
  graph?: AtomicGraphPanel;
  viewHistory?: Map<string, History>;
  insights?: ServerInsightsReader;
};
type Node = vscode.TreeItem & { owner?: RepositoryUI; children?: Node[]; viewName?: string; changeHash?: Uint8Array };

/** Native SCM integration. The webview never receives service access or native code. */
class AtomicSourceControl implements vscode.TreeDataProvider<Node>, vscode.Disposable {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  private readonly repositories = new Map<string, RepositoryUI>();
  private readonly disposables: vscode.Disposable[] = [this.changed];
  private consumer?: Promise<Consumer>;
  private disposed = false;
  private connecting = false;
  private message = 'Open a local Atomic repository workspace to see history and views.';
  private discoveryIssue?: AtomicIssue;
  private readonly output = vscode.window.createOutputChannel('Atomic Version Control');
  private readonly diffs = new AtomicDiffEditor();
  private readonly installGuide = new AtomicInstallGuide();
  private readonly reviews: AtomicReviewPanel;
  private readonly intentGraphs: AtomicIntentGraphPanel;
  private readonly reviewOpening = new SourceReviewOpening();

  constructor(private readonly context: vscode.ExtensionContext) {
    this.reviews = new AtomicReviewPanel(context.extensionUri);
    this.intentGraphs = new AtomicIntentGraphPanel(context.extensionUri);
    this.disposables.push(this.output, this.diffs, this.installGuide, this.reviews, this.intentGraphs, this.reviewOpening,
      vscode.window.registerTreeDataProvider('sherpaAtomic.repository', this),
      vscode.workspace.onDidChangeWorkspaceFolders(() => { void this.discover(); }),
      vscode.workspace.onDidGrantWorkspaceTrust(() => { void this.discover(); })
    );
    const command = (name: string, handler: (...args: any[]) => Promise<unknown>) => {
      this.disposables.push(vscode.commands.registerCommand(`sherpaAtomic.${name}`, (...args) =>
        handler(...args).catch((error) => this.report(error))));
    };
    command('showOutput', async () => { this.output.show(true); });
    command('installGuide', async () => { this.installGuide.show(); });
    command('refresh', async () => {
      await this.discover();
      // A failure in one repository must not prevent the other repositories from refreshing.
      for (const owner of this.repositories.values()) await this.refresh(owner);
    });
    command('record', async (source?: vscode.SourceControl) => {
      const owner = await this.pick(source);
      if (!owner) return;
      const message = owner.scm.inputBox.value;
      const displayedStatus = owner.session.status;
      if (!displayedStatus) throw new Error('Refresh Atomic status before recording.');
      await owner.session.run(async () => {
        this.requireTrusted();
        if (await this.hasDirtyDocuments(owner)) throw new Error('Save or close unsaved files in this repository before recording.');
        this.requireTrusted();
        await owner.session.record(message, displayedStatus);
        trackTelemetry('sherpa.change_recorded');
        if (owner.scm.inputBox.value === message) owner.scm.inputBox.value = '';
        await this.update(owner);
      });
    });
    command('add', async (resource?: Resource, ...others: Resource[]) => {
      if (!resource || !this.isOwner(resource.owner)) throw new Error('Select an untracked Atomic file to add.');
      const owner = resource.owner;
      const resources = [resource, ...others].filter((item) => item.owner === owner &&
        owner.session.status?.files.some((file) => file.path === item.atomicPath && file.status === 3));
      if (!resources.length) return;
      const paths = resources.map((item) => item.atomicPath);
      paths.forEach((file) => resolveRepositoryPath(owner.session.root, file));
      await owner.session.run(async () => {
        this.requireTrusted();
        if (!this.isOwner(owner)) return;
        const result = await owner.session.client.add(paths);
        if (this.isOwner(owner) && result.tracked > 0 && !result.dryRun) trackTelemetry('sherpa.file_added');
        await this.update(owner);
      });
    });
    command('createView', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const name = await vscode.window.showInputBox({ prompt: 'New Atomic view (derived from the current view)',
        validateInput: (value) => value.trim() ? undefined : 'A view name is required' });
      if (!name?.trim()) return;
      await owner.session.run(async () => {
        this.requireTrusted();
        if (!this.isOwner(owner) || !owner.session.status) return;
        await owner.session.client.views.create(name.trim(), { fromView: owner.session.status.view });
        if (this.isOwner(owner)) trackTelemetry('sherpa.view_created');
        await this.update(owner);
      });
    });
    command('switchView', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const name = await vscode.window.showQuickPick((owner.session.views?.views ?? [])
        .filter((view) => !view.current).map((view) => view.name!), { placeHolder: 'Switch Atomic view' });
      if (!name) return;
      await owner.session.run(async () => {
        this.requireTrusted();
        if (await this.hasDirtyDocuments(owner)) throw new Error('Save or close unsaved files before switching views.');
        this.requireTrusted();
        if (!this.isOwner(owner) || (await owner.session.client.status()).view === name) return;
        if (!this.isOwner(owner)) return;
        this.requireTrusted();
        // Never bypass Atomic's dirty-working-copy check.
        await owner.session.client.views.switch(name);
        if (this.isOwner(owner)) trackTelemetry('sherpa.view_switched');
        await this.update(owner);
      });
    });
    command('deleteView', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      let name: string | undefined;
      if (node?.viewName) {
        const target = (owner.session.views?.views ?? []).find((view) => view.name === node.viewName);
        if (node.contextValue !== 'atomicDraftView' || (target && summarizeView(target).scope === 'shared')) {
          throw new Error('Only draft views can be deleted.');
        }
        if (!target?.name) return;
        if (target.current) {
          throw new Error(`Switch to another view before deleting “${target.name}” — the current active view cannot be deleted.`);
        }
        name = target.name;
      } else {
        name = await vscode.window.showQuickPick((owner.session.views?.views ?? [])
          .filter((view) => !view.current && summarizeView(view).scope !== 'shared')
          .map((view) => view.name!), { placeHolder: 'Delete an inactive Atomic draft view' });
      }
      if (!name || await vscode.window.showWarningMessage(`Delete Atomic view “${name}”?`,
        { modal: true }, 'Delete View') !== 'Delete View') return;
      await owner.session.run(async () => {
        this.requireTrusted();
        const target = owner.session.views?.views.find((view) => view.name === name);
        if (!this.isOwner(owner) || !target || target.current || summarizeView(target).scope === 'shared') return;
        await owner.session.client.views.delete(name);
        if (this.isOwner(owner)) trackTelemetry('sherpa.view_deleted');
        await this.update(owner);
      });
    });
    command('openGraph', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (owner) this.openGraph(owner, undefined, node?.viewName);
    });
    command('openProject', async (node?: Node) => {
      const owner = node?.owner;
      if (!owner || !this.isOwner(owner)) return;
      this.requireTrusted();
      this.graphPanel(owner).revealProject();
    });
    command('openView', async (node?: Node) => {
      const owner = node?.owner;
      if (!owner || !this.isOwner(owner) || !owner.session.views?.views.some((view) => view.name === node?.viewName)) return;
      this.openGraph(owner, undefined, node!.viewName);
    });
    const openChangeReview = async (node?: Node): Promise<void> => {
      this.requireTrusted();
      const owner = node?.owner, bytes = node?.changeHash;
      if (!owner || !this.isOwner(owner)) return;
      if (node.contextValue !== 'atomicChange' || !(bytes instanceof Uint8Array) || bytes.length !== 32) throw new Error('Select a recorded change in Atomic History & Views to review. View-wide review work is no longer created.');
      await this.openReviewForChange(owner, bytes, node.viewName);
    };
    command('reviewChange', (node?: Node) => openChangeReview(node));
    command('reviewView', async (node?: Node) => {
      this.requireTrusted();
      const owner = node?.owner, viewName = node?.viewName;
      if (!owner || !this.isOwner(owner)) return;
      if (node.contextValue !== 'atomicDraftView' || !viewName) {
        throw new Error('Select a draft view in Atomic History & Views to inspect a view snapshot.');
      }
      await this.openReviewForView(owner, viewName);
    });
    command('openReviewForIntent', async (documentUri?: vscode.Uri) => {
      this.requireTrusted();
      if (!documentUri) return;
      const fsPath = documentUri.fsPath;
      const owner = [...this.repositories.values()].find((repo) => fsPath.startsWith(repo.session.root + path.sep) || fsPath === repo.session.root);
      if (!owner || !this.isOwner(owner)) {
        void vscode.window.showWarningMessage('Atomic: open this intent inside a discovered Atomic repository to view its review.');
        return;
      }
      const match = /[\\/]\.vault[\\/]intents[\\/]([0-9A-HJKMNP-TV-Z]{26})[\\/]intent\.md$/i.exec(fsPath);
      const uid = match?.[1];
      if (!uid) return;
      await owner.session.run(async () => {
        if (!this.isOwner(owner)) return;
        const listing = await owner.session.client.vault.listIntents();
        const self = listing.entries.find((e) => e.vaultPath?.includes(uid));
        const candidates = self?.manifestKind === 'review' && self.id
          ? [self]
          : listing.entries.filter((e) => e.manifestKind === 'review').slice(0, 50);
        for (const candidate of candidates) {
          if (!candidate.id) continue;
          try {
            const rev = await owner.session.client.getReview(candidate.id);
            if (!rev.detail?.payload) continue;
            const det = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(rev.detail.payload)) as Record<string, unknown>;
            const subj = det.subject as Record<string, unknown> | undefined;
            const rep = subj?.report as Record<string, unknown> | undefined;
            const sel = rep?.selection as Record<string, unknown> | undefined;
            const work = Array.isArray(subj?.work) ? subj.work[0] as Record<string, unknown> | undefined : undefined;
            const revFm = det.frontmatter as Record<string, unknown> | undefined;
            const isSelfReview = self?.manifestKind === 'review' && revFm?.uid === uid;
            const isSourceReview = work?.intent === `urn:atomic:intent:${uid}` || (self?.id && work?.key === self.id);
            if ((isSelfReview || isSourceReview) && sel?.kind === 'change' && typeof sel?.value === 'string') {
              const ch = await owner.session.client.change({ prefix: sel.value.slice(0, 12) });
              if (ch.change?.hash?.value) {
                await this.openReviewForChange(owner, ch.change.hash.value);
                return;
              }
            }
          } catch { /* Continue checking candidates. */ }
        }
        void vscode.window.showInformationMessage('Atomic: no review found for this intent yet. Run a review from Atomic History & Views on the recorded change.');
      });
    });
    command('openIntentGraph', async (documentUri?: vscode.Uri, intentId?: string) => {
      this.requireTrusted();
      if (!documentUri) return;
      const fsPath = documentUri.fsPath;
      const owner = [...this.repositories.values()].find((repo) => fsPath.startsWith(repo.session.root + path.sep) || fsPath === repo.session.root);
      if (!owner || !this.isOwner(owner)) {
        void vscode.window.showWarningMessage('Atomic: open this intent inside a discovered Atomic repository to view its semantic lineage graph.');
        return;
      }
      const match = /[\\/]\.vault[\\/]intents[\\/]([0-9A-HJKMNP-TV-Z]{26})[\\/]intent\.md$/i.exec(fsPath);
      const uid = match?.[1];
      let targetId = typeof intentId === 'string' && intentId && intentId !== 'current' ? intentId : '';
      if (!targetId && uid) {
        const listing = await owner.session.client.vault.listIntents();
        targetId = listing.entries.find((e) => e.vaultPath?.includes(uid))?.id || uid;
      }
      if (!targetId) return;
      const intentGraph = await readIntentGraph(owner.session.root, targetId);
      const activeView = owner.session.status?.view;
      const graph = await buildViewChangeGraph(owner.session.client, activeView, undefined, intentGraph);
      if (!graph) {
        void vscode.window.showWarningMessage(`Atomic: could not load intent graph for ${targetId}. Ensure the atomic CLI is on PATH and the repository graph is indexed.`);
        return;
      }
      this.intentGraphs.show(owner.session.root, graph);
    });
    command('showChange', async (owner: RepositoryUI, hash: Uint8Array, viewName?: string) => {
      if (this.isOwner(owner)) this.openGraph(owner, hash, viewName);
    });
    command('openFileDiff', async (owner: RepositoryUI, file: string, displayed: Status) => {
      this.requireTrusted();
      if (!this.isOwner(owner) || owner.session.status !== displayed || typeof file !== 'string') return;
      const listed = displayed.files.find((entry) => entry.path === file);
      if (!listed || ![1, 2, 4, 5].includes(listed.status ?? 0)) return;
      const absolute = resolveRepositoryPath(owner.session.root, file);
      await owner.session.run(async () => {
        this.requireTrusted();
        if (!this.isOwner(owner) || owner.session.status !== displayed) return;
        const current = await owner.session.client.status();
        if (!this.isOwner(owner) || owner.session.status !== displayed) return;
        if (current.view !== displayed.view || current.files.find((entry) => entry.path === file)?.status !== listed.status) {
          throw new Error('Repository/file state changed. Refresh Atomic before opening this diff.');
        }
        let before = '';
        if (listed.status !== 4) {
          const recorded = await owner.session.client.recordedFile(file);
          if (recorded.view !== current.view) throw new Error('Recorded view changed or is unavailable. Refresh Atomic and check the native addon.');
          before = revisionText(recorded.content);
        }
        let workingFile: vscode.Uri | undefined;
        if (listed.status !== 2) {
          const info = await lstat(absolute);
          if (!info.isFile() || info.isSymbolicLink()) throw new Error('Atomic text diffs require a regular file; directories and symlink targets are not opened.');
          const [canonicalRoot, canonicalFile] = await Promise.all([realpath(owner.session.root), realpath(absolute)]);
          resolveRepositoryPath(canonicalRoot, path.relative(canonicalRoot, canonicalFile));
          workingFile = vscode.Uri.file(absolute);
        }
        this.requireTrusted();
        if (!this.isOwner(owner) || owner.session.status !== displayed) return;
        await this.diffs.workingCopy({ path: file, before, after: '' }, current.view, workingFile);
      });
    });
    command('moreHistory', async (owner: RepositoryUI, viewName?: string) => {
      if (!this.isOwner(owner)) return;
      await owner.session.run(async () => {
        const history = viewName ? owner.viewHistory?.get(viewName) : owner.session.history;
        if (!history?.nextCursor) return;
        const next = await owner.session.client.log({ view: viewName ?? owner.session.status!.view, allViews: false,
          cursor: history.nextCursor, budget: { maxItems: 30 } });
        history.entries.push(...next.entries);
        history.nextCursor = next.nextCursor;
        this.changed.fire(undefined);
      });
    });
    command('push', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const fromView = await this.pickView(owner, 'Local view to push', owner.session.status?.view);
      if (fromView === undefined) return;
      const toView = await vscode.window.showInputBox({ prompt: 'Remote view name', value: fromView });
      if (toView === undefined) return;
      const remote = await this.promptRemote();
      if (remote === undefined) return;
      const identity = await this.promptIdentity(owner, remote.trim(), 'Push');
      if (identity === undefined) return;
      await this.runOperation(owner, 'Push view', async () => {
        const response = await owner.session.client.push({
          remote: remote.trim(), fromView: fromView.trim() || undefined, toView: toView.trim() || undefined,
          ...identity
        });
        const result = pushResult(response);
        owner.insights?.invalidate(); // The server may now hold different numbers for this project,
        owner.graph?.serverChanged(); // so a snapshot that is on screen is read again.
        if (!result.error && this.isOwner(owner) && (String(response.pushedChanges ?? 0) !== '0' ||
          response.report?.views?.some((view) => view.declared && !view.noop))) trackTelemetry('sherpa.view_pushed');
        return result;
      });
    });
    command('pull', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const remote = await this.promptRemote();
      if (remote === undefined) return;
      const fromView = await vscode.window.showInputBox({ prompt: 'Remote view to pull from', value: owner.session.status?.view });
      if (fromView === undefined) return;
      const toView = await this.pickView(owner, 'Local view to pull into', owner.session.status?.view);
      if (toView === undefined) return;
      const identity = await this.promptIdentity(owner, remote.trim(), 'Pull');
      if (identity === undefined) return;
      await this.runOperation(owner, 'Pull view', async () => {
        const response = await owner.session.client.pull({
          remote: remote.trim(), fromView: fromView.trim() || undefined, toView: toView.trim() || undefined,
          ...identity
        });
        const result = pullResult(response), report = response.report!;
        if (!result.error && this.isOwner(owner) && (String(response.appliedChanges ?? 0) !== '0' ||
          String(report.changesDownloaded ?? 0) !== '0' || String(report.filesWritten ?? 0) !== '0' ||
          String(report.reconciledViews ?? 0) !== '0' || report.vaultBootstrapped)) trackTelemetry('sherpa.view_pulled');
        return result;
      }, toView);
    });
    command('insertView', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const source = await this.pickView(owner, 'Source view to insert from', owner.session.status?.view);
      if (source === undefined) return;
      const target = await this.pickView(owner, 'Target view', owner.session.status?.view);
      if (target === undefined) return;
      if (source === target) throw new Error('Choose different source and target views.');
      const confirmed = await vscode.window.showWarningMessage(
        `Insert all changes from “${source}” into “${target}”?`,
        { modal: true },
        'Insert View'
      );
      if (confirmed !== 'Insert View') return;
      await this.runOperation(owner, 'Insert view', async () => {
        const response = await owner.session.client.views.insert(source, target);
        const result = insertResult(response);
        if (!result.error && response.inserted.length > 0 && this.isOwner(owner)) trackTelemetry('sherpa.view_inserted');
        return result;
      }, target);
    });
    command('addRemote', async (node?: Node) => {
      const owner = node?.owner ?? await this.pick();
      if (!owner) return;
      const name = await vscode.window.showInputBox({ prompt: 'Remote name', value: 'origin',
        validateInput: (value) => value.trim() ? undefined : 'A remote name is required' });
      if (name === undefined) return;
      const url = await vscode.window.showInputBox({ prompt: 'Remote URL (for example an atomic.storage project URL)',
        placeHolder: 'https://atomic.storage/…', validateInput: (value) => value.trim() ? undefined : 'A remote URL is required' });
      if (url === undefined) return;
      await this.runOperation(owner, 'Add remote', async () => {
        await owner.session.client.remotes.add(name.trim(), url.trim());
        if (this.isOwner(owner)) trackTelemetry('sherpa.remote_added');
        return { lines: [`Added remote “${name.trim()}”.`] };
      });
    });
    void this.discover();
  }

  private async openReviewForView(owner: RepositoryUI, viewName: string): Promise<void> {
    this.requireTrusted();
    if (!this.isOwner(owner) || !viewName.trim()) return;
    owner.session.client.requireReviewSupport();
    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `Atomic: Review draft view ${viewName}`, cancellable: false },
      () => owner.session.run(async () => {
        const valid = () => this.isOwner(owner) && vscode.workspace.isTrusted;
        if (!valid()) return;
        let parentView: string | undefined;
        try {
          const listing = await owner.session.client.views.list();
          parentView = listing.views.find(v => v.name === viewName)?.parent || undefined;
        } catch { /* Fall back to snapshot if view listing is unavailable. */ }
        if (!valid()) return;
        const snapshot = await readDraftViewReview(owner.session.client, viewName, parentView ? { parentView } : undefined);
        if (!valid()) return;
        const openLocation = async (filePath: string, line: number, endLine?: number) => {
          if (!valid() || !Number.isSafeInteger(line) || line < 1) return;
          const absolute = resolveRepositoryPath(owner.session.root, filePath);
          const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(absolute));
          const editor = await vscode.window.showTextDocument(doc, { preview: true });
          const start = Math.max(0, Math.min(doc.lineCount - 1, line - 1));
          const end = endLine !== undefined ? Math.max(start, Math.min(doc.lineCount - 1, endLine - 1)) : start;
          const range = new vscode.Range(start, 0, end, doc.lineAt(end).text.length);
          editor.selection = new vscode.Selection(range.start, range.start);
          editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
        };
        this.output.appendLine(`Opened read-only draft view review for ${viewName}${snapshot.parent ? ` vs ${snapshot.parent}` : ''} (${snapshot.paths.length} paths, ${snapshot.checks.length} checks, ${snapshot.criteria.length} criteria); no review intent created`);
        this.reviews.show(snapshot, valid, { ownerKey: owner.session.root, openLocation });
      }),
    );
  }

  private async openReviewForChange(owner: RepositoryUI, bytes: Uint8Array, viewName?: string): Promise<void> {
    this.requireTrusted();
    if (!this.isOwner(owner) || !(bytes instanceof Uint8Array) || bytes.length !== 32) return;
    owner.session.client.requireReviewSupport();
    const change = displayChangeHash(Buffer.from(bytes).toString('hex'));
    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `Atomic: Review change ${change.slice(0, 12)}`, cancellable: false },
      () => owner.session.run(async () => {
        const valid = () => this.isOwner(owner) && vscode.workspace.isTrusted;
        if (!valid()) return;
        const targetView = viewName ?? owner.session.status?.view;
        const targetViewEntry = owner.session.views?.views.find((v) => v.name === targetView);
        const isSharedView = targetViewEntry ? summarizeView(targetViewEntry).scope === 'shared' : false;
        const inspectChange = async () => { if (valid()) this.openGraph(owner, bytes, viewName); };
        const openLocation = async (filePath: string, line: number, endLine?: number) => {
          if (!valid()) return;
          await this.openReviewLocation(owner, bytes, filePath, line, endLine);
        };
        const displayReplay = async (pair?: SourcePair, extraWarnings: string[] = []) => {
          const snapshot = await replayChangeReview(owner.session.client, change, { pair, extraWarnings });
          if (!valid()) return;
          const attestation = pair ? await sourceAttestation(owner.session.client, pair.sourceId) : undefined;
          if (!valid()) return;
          const replayKey = JSON.stringify([owner.session.root, pair?.sourceUid || 'replay', change]);
          this.output.appendLine(`Opened read-only change review replay for ${change}${pair ? ` (${pair.sourceId})` : ''}${targetView ? ` on view ${targetView}` : ''}; no review intent created`);
          this.reviews.show(withAttestation(snapshot, attestation), valid, {
            ownerKey: replayKey,
            inspectChange,
            openLocation,
            ...(pair ? { openIntent: () => this.openReviewIntent(owner, pair.sourceUid) } : {}),
          });
        };
        let sources: { id: string; uid: string; title: string }[];
        let selectionKind: 'change' | 'view' = 'change';
        try {
          sources = await reviewSources(owner.session.client, bytes);
        } catch (err) {
          if (!String(err).includes('no resolved recorded governing')) throw err;
          if (isSharedView) {
            await displayReplay(undefined, [
              `Read-only replay on shared view "${targetView}": change ${change.slice(0, 12)} has no recorded governing plan_id, so no intent authorship is claimed and no review intent was created.`,
            ]);
            return;
          }
          const associated = await associatedReviewSources(owner.session.client, bytes);
          if (!associated.length) {
            await displayReplay(undefined, [
              `Read-only replay: change ${change.slice(0, 12)} has no recorded governing plan_id, so no intent authorship is claimed and no review intent was created.`,
            ]);
            return;
          }
          if (!valid()) return;
          const target = associated.length === 1
            ? associated[0]
            : (await vscode.window.showQuickPick(
                associated.map(source => ({ label: source.id, description: source.title, detail: 'Associated intent document edited in this change (no recorded plan_id)', source })),
                { title: 'No recorded governing plan_id — review an associated intent against the view snapshot?', placeHolder: 'Choose an intent to review against the recorded view snapshot (no change authorship claimed).' },
              ))?.source;
          if (!target || !valid()) return;
          if (associated.length === 1) {
            const actionLabel = `Review ${target.id} (view snapshot)`;
            const choice = await vscode.window.showInformationMessage(
              `Change ${change.slice(0, 12)} has no recorded governing plan_id, so Atomic cannot bind a change-level review to it. Open a recorded view-snapshot review for ${target.id} (“${target.title}”) instead?`,
              { modal: true, detail: 'The change edited this intent document, but its agent turn did not record a plan_id. A view-snapshot review inspects the recorded view without claiming change authorship.' },
              actionLabel,
            );
            if (choice !== actionLabel || !valid()) return;
          }
          sources = [target];
          selectionKind = 'view';
        }
        if (!valid()) return;
        const selected = sources.length === 1 ? sources[0] : (await vscode.window.showQuickPick(sources.map(source => ({ label: source.id, description: source.title, source })),
          { title: 'Select the recorded source intent', placeHolder: 'No source intent is inferred from edited files.' }))?.source;
        if (!selected || !valid()) return;
        const pair = await sourcePair(owner.session.client, change, selected.id, selected.uid, selectionKind);
        if (!valid()) return;
        const key = JSON.stringify([owner.session.root, pair.sourceUid, selectionKind === 'view' ? 'view' : change]);
        const choose = async (records: SourceReviewRecord[]): Promise<SourceReviewRecord | undefined> => records.length === 1 ? records[0]
          : (await vscode.window.showQuickPick(records.map(record => ({ label: record.id, description: record.status, record })),
            { title: 'Choose retained review work for this exact change/intent pair', ignoreFocusOut: true }))?.record;
        const display = async (record: SourceReviewRecord) => {
          this.reviewOpening.resolved(key);
          await inspectSourceReview(owner.session.client, record);
          if (!valid()) return;
          this.output.appendLine(`Reopen ${record.status === 'done' ? 'completed' : 'existing'} source review ${record.id} for ${pair.sourceId} / ${change}; no generation or opening`);
          const refreshAnalysis = async (): Promise<void> => {
            await vscode.window.withProgress(
              { location: vscode.ProgressLocation.Notification, title: `Atomic: Refreshing review analysis for ${change.slice(0, 12)}`, cancellable: false },
              () => owner.session.run(async () => {
                if (!valid()) return;
                const fresh = await replayChangeReview(owner.session.client, change, { pair });
                if (!valid()) return;
                const merged = {
                  ...record.snapshot,
                  paths: fresh.paths,
                  excludedPaths: fresh.excludedPaths,
                  rules: fresh.rules,
                  checks: fresh.checks,
                  findings: fresh.findings,
                  metrics: fresh.metrics,
                  measured: fresh.measured,
                  risk: fresh.risk,
                  sourceReview: {
                    ...record.snapshot.sourceReview!,
                    analysis: fresh.sourceReview!.analysis,
                  },
                };
                this.reviews.show(withAttestation(merged, await sourceAttestation(owner.session.client, pair.sourceId)), valid, { ownerKey: key, inspectChange, openLocation, refreshAnalysis, openIntent: () => this.openReviewIntent(owner, pair.sourceUid), openReview: () => this.openReviewIntent(owner, record.uid) });
              }),
            );
          };
          this.reviews.show(withAttestation(record.snapshot, await sourceAttestation(owner.session.client, pair.sourceId)), valid, { ownerKey: key, inspectChange, openLocation, refreshAnalysis, openIntent: () => this.openReviewIntent(owner, pair.sourceUid), openReview: () => this.openReviewIntent(owner, record.uid) });
        };
        const existing = await findSourceReviews(owner.session.client, pair, valid);
        if (!valid()) return;
        if (existing.length) { const record = await choose(existing); if (record && valid()) await display(record); return; }
        if (isSharedView || pair.sourceStatus !== 'needs-review') {
          const warnings: string[] = [];
          if (isSharedView) {
            warnings.push(`Read-only replay on shared view "${targetView}": inspects the recorded change graphically without creating review work or implying approval.`);
          }
          if (pair.sourceStatus === 'done') {
            warnings.push('The source intent is marked done, but no retained review matches this exact change. Showing a read-only historical replay without implying review approval.');
          } else if (pair.sourceStatus !== 'needs-review') {
            warnings.push(`The source intent is "${pair.sourceStatus}" (not needs-review), so mutable review work cannot be started. Showing a read-only replay instead.`);
          }
          await displayReplay(pair, warnings);
          return;
        }
        const prepared = await this.reviewOpening.preview(owner.session.client, key, pair);
        if (!valid()) return;
        this.reviews.show(withAttestation(prepared.snapshot, await sourceAttestation(owner.session.client, pair.sourceId)), valid, { ownerKey: key, inspectChange, openLocation, openIntent: () => this.openReviewIntent(owner, pair.sourceUid), onClose: () => this.reviewOpening.releasePreview(key, prepared), beginReview: () => owner.session.run(async () => {
          if (!valid()) return;
          // Recheck absence immediately before an explicitly confirmed mutation.
          const now = await sourcePair(owner.session.client, change, selected.id, selected.uid, selectionKind);
          if (!valid()) return;
          const found = await findSourceReviews(owner.session.client, now, valid);
          if (!valid()) return;
          if (found.length) { const record = await choose(found); if (record && valid()) await display(record); return; }
          if (now.sourceStatus === 'done') throw new Error('The source intent is now done. Reopen the change to inspect existing review work; no new work was created.');
          const confirmation = await vscode.window.showWarningMessage(`Start a review for ${pair.sourceId} on change ${change.slice(0, 12)}?`,
            { modal: true, detail: 'This creates review tasks from the exact displayed evidence. It does not approve, sign, complete, record or push work. If an opening outcome was uncertain, this retries the exact retained request.' }, 'Start review');
          if (confirmation !== 'Start review' || !valid()) return;
          const record = await this.reviewOpening.open(owner.session.client, key, prepared);
          if (valid()) trackTelemetry('sherpa.review_started');
          if (valid()) await display(record);
        }) });
      }),
    );
  }

  private openGraph(owner: RepositoryUI, hash?: Uint8Array, viewName?: string): void {
    this.requireTrusted();
    if (!this.isOwner(owner)) return;
    this.graphPanel(owner, viewName).reveal(hash, viewName ?? owner.session.status?.view);
  }

  /** Insights are read as the user's own identity from the server this repository is pushed to. */
  private serverInsights(owner: RepositoryUI): ServerInsightsReader {
    return owner.insights ??= new ServerInsightsReader({
      remotes: () => owner.session.run(async () => (await owner.session.client.remotes.list()).remotes),
      userIdentity: async (remote) => {
        const client = owner.session.client as unknown as SyncIdentityPreviewClient;
        if (typeof client.previewSyncIdentity !== 'function') return undefined;
        let preview: Awaited<ReturnType<NonNullable<SyncIdentityPreviewClient['previewSyncIdentity']>>>;
        try { preview = await owner.session.run(() => client.previewSyncIdentity!({ remote, interactiveUser: true })); }
        catch { return undefined; } // An older runtime cannot say; fall back to the default identity.
        if (preview.interactiveUser !== true) return undefined;
        if (preview.status !== 'available' || !preview.identityName?.trim()) {
          throw new ServerIdentityError(`The identity for this server is ${preview.status || 'not set up'}. Check it with \`atomic identity list\`, then refresh.`);
        }
        return preview.identityName.trim();
      },
      cli: async () => atomicCli(await reviewExecutable((await this.loadConsumer()).resolveRuntime() as ReviewRuntime, 'Reading server insights'),
        owner.session.root),
    }, (url, init) => fetch(url, init));
  }

  private graphPanel(owner: RepositoryUI, viewName?: string): AtomicGraphPanel {
    return owner.graph ??= new AtomicGraphPanel(
      this.context,
      owner.session,
      () => this.isOwner(owner),
      () => { owner.graph = undefined; },
      this.diffs,
      async (changeHex, currentView) => {
        if (!this.isOwner(owner) || !vscode.workspace.isTrusted) return;
        await this.openReviewForChange(owner, Uint8Array.from(Buffer.from(changeHex, 'hex')), currentView ?? viewName);
      },
      async (intentId, preloaded) => {
        if (!this.isOwner(owner) || !vscode.workspace.isTrusted) return;
        const graph = preloaded ?? await buildViewChangeGraph(
          owner.session.client,
          viewName ?? owner.session.status?.view,
          undefined,
          await readIntentGraph(owner.session.root, intentId),
        );
        if (!graph) {
          void vscode.window.showWarningMessage(`Atomic: could not load intent graph for ${intentId}. Ensure the atomic CLI is on PATH and the repository graph is indexed.`);
          return;
        }
        this.intentGraphs.show(owner.session.root, graph);
      },
      (target, publish, force) => {
        if (!this.isOwner(owner) || !vscode.workspace.isTrusted) return Promise.resolve();
        return this.serverInsights(owner).show(target, publish, force);
      },
    );
  }

  private async openReviewLocation(owner: RepositoryUI, changeHash: Uint8Array, filePath: string, line: number, endLine?: number): Promise<void> {
    this.requireTrusted();
    if (!this.isOwner(owner) || !Number.isSafeInteger(line) || line < 1) return;
    const absolute = resolveRepositoryPath(owner.session.root, filePath);
    const verifiedWorkspaceFile = async (): Promise<string | undefined> => {
      try {
        const info = await lstat(absolute);
        if (!info.isFile() || info.isSymbolicLink()) return undefined;
        const [root, canonical] = await Promise.all([realpath(owner.session.root), realpath(absolute)]);
        resolveRepositoryPath(root, path.relative(root, canonical));
        return canonical;
      } catch {
        return undefined;
      }
    };
    try {
      const detail = await owner.session.client.change({ hash: changeHash }, { includes: { metadata: true }, includeFileContents: true });
      if (!this.isOwner(owner) || !vscode.workspace.isTrusted) return;
      const matched = (detail.fileContents || []).find(entry => entry.path === filePath);
      if (matched) {
        const diff = recordedFileDiff(matched);
        let matchingWorkingFile: vscode.Uri | undefined;
        if (diff.after !== '') {
          const canonical = await verifiedWorkspaceFile();
          if (canonical) {
            try {
              // Use the real workspace file:// URI on the right pane whenever on-disk bytes
              // exactly match the recorded after snapshot so VS Code language features
              // (Cmd-click Go to Definition, hover types, references) work natively.
              const onDisk = await readFile(canonical, 'utf8');
              if (onDisk === diff.after) matchingWorkingFile = vscode.Uri.file(canonical);
            } catch { /* Fall back to immutable atomic-diff snapshot if unreadable. */ }
          }
        }
        if (!this.isOwner(owner) || !vscode.workspace.isTrusted) return;
        await this.diffs.change(diff, Buffer.from(changeHash).toString('hex'), line, endLine, matchingWorkingFile);
        return;
      }
    } catch { /* Fall back to verified workspace file navigation when recorded diff bytes are unavailable. */ }
    const canonical = await verifiedWorkspaceFile();
    if (!canonical) throw new Error('Target location has no safe existing on-disk file.');
    this.requireTrusted();
    if (!this.isOwner(owner)) return;
    const options: vscode.TextDocumentShowOptions = { preview: true, viewColumn: vscode.ViewColumn.Beside };
    if (typeof vscode.Range === 'function') options.selection = new vscode.Range(line - 1, 0, line - 1, 0);
    const editor = await vscode.window.showTextDocument(vscode.Uri.file(canonical), options);
    if (editor) this.diffs.reveal(editor, line, endLine);
  }

  private async openReviewIntent(owner: RepositoryUI, uid: string): Promise<void> {
    this.requireTrusted();
    if (!this.isOwner(owner) || !/^[0-9A-HJKMNP-TV-Z]{26}$/.test(uid)) return;
    // Canonical scaffold location derived only from the native stored UID, never
    // from a webview path. Navigation is not a filesystem evidence fallback.
    const file = resolveRepositoryPath(owner.session.root, `.vault/intents/${uid}/intent.md`);
    const info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink()) throw new Error('The stored review checklist has no safe existing on-disk document. No file was created.');
    const [root, canonical] = await Promise.all([realpath(owner.session.root), realpath(file)]);
    resolveRepositoryPath(root, path.relative(root, canonical));
    this.requireTrusted();
    if (!this.isOwner(owner)) return;
    await vscode.commands.executeCommand('sherpaIntent.open', vscode.Uri.file(canonical));
  }

  private requireTrusted(): void {
    if (!vscode.workspace.isTrusted) throw new Error('Trust this workspace before using Atomic version control.');
    if (this.disposed) throw new Error('Atomic version control is closed.');
  }

  private isOwner(owner: RepositoryUI): boolean {
    return !this.disposed && this.repositories.get(owner?.session.root) === owner;
  }

  private loadConsumer(): Promise<Consumer> {
    // Keep import() native in the CommonJS extension bundle. The JS consumer
    // discovers the separately installed Atomic library lazily on first use.
    const url = pathToFileURL(path.join(this.context.extensionPath, 'dist', 'nodeatomic', 'index.mjs')).href;
    return this.consumer ??= import(url).catch((error) => {
      this.consumer = undefined;
      throw new Error(`Cannot load the packaged nodeatomic JavaScript consumer: ${String(error)}. Reinstall the extension; native runtime installation is handled separately.`);
    });
  }

  private async discover(): Promise<void> {
    if (this.disposed || this.connecting) return;
    this.discoveryIssue = undefined;
    if (!vscode.workspace.isTrusted) {
      this.message = 'Trust this workspace to enable Atomic version control.';
      this.changed.fire(undefined);
      return;
    }
    this.connecting = true;
    this.message = 'Open a local Atomic repository workspace to see history and views.';
    try {
      const roots = new Set<string>();
      let hasLocalWorkspace = false;
      for (const folder of vscode.workspace.workspaceFolders ?? []) {
        if (folder.uri.scheme !== 'file') continue;
        hasLocalWorkspace = true;
        let root = folder.uri.fsPath;
        while (true) {
          if (await stat(path.join(root, '.atomic')).then((s) => s.isDirectory(), () => false)) {
            roots.add(root);
            break;
          }
          const parent = path.dirname(root);
          if (parent === root) break;
          root = parent;
        }
      }
      if (this.disposed) return;
      for (const [root, owner] of this.repositories) {
        if (!roots.has(root)) { this.disposeRepository(owner); this.repositories.delete(root); }
      }
      // Fresh/Git-only workspaces still need installation guidance. Discovery
      // reads metadata only; defer native loading/validation until repository use.
      if (!roots.size && hasLocalWorkspace) (await this.loadConsumer()).resolveRuntime();
      for (const root of roots) {
        if (this.repositories.has(root)) continue;
        try {
          const client = await (await this.loadConsumer()).openRepository(root);
          if (this.disposed) return;
          const resolvedRoot = client.workspace?.rootPath || root;
          if (this.repositories.has(resolvedRoot)) continue;
          const scm = vscode.scm.createSourceControl('atomic', `Atomic: ${path.basename(resolvedRoot)}`, vscode.Uri.file(resolvedRoot));
          scm.inputBox.placeholder = 'Message for recorded change (tracked changes only)';
          scm.acceptInputCommand = { command: 'sherpaAtomic.record', title: 'Record Change', arguments: [scm] };
          const tracked = scm.createResourceGroup('tracked', 'Tracked Changes');
          const untracked = scm.createResourceGroup('untracked', 'Untracked Files');
          const watcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(resolvedRoot, '**/*'));
          const owner: RepositoryUI = { session: new RepositorySession(resolvedRoot, client), scm, tracked, untracked, watcher };
          this.repositories.set(resolvedRoot, owner);
          const schedule = (uri: vscode.Uri) => {
            const relative = path.relative(resolvedRoot, uri.fsPath);
            if (/(^|[/\\])(node_modules|\.git)([/\\]|$)/.test(relative)) return;
            if (owner.timer) clearTimeout(owner.timer);
            owner.timer = setTimeout(() => { void this.refresh(owner); }, 600);
          };
          this.disposables.push(watcher.onDidChange(schedule), watcher.onDidCreate(schedule), watcher.onDidDelete(schedule));
          await this.refresh(owner);
          if (this.isOwner(owner) && owner.session.status) trackTelemetry('sherpa.repository_connected');
        } catch (error) {
          this.discoveryIssue = describeAtomicError(error);
          this.message = this.discoveryIssue.title;
          this.output.appendLine(`${root}: ${this.discoveryIssue.detail}\n${this.discoveryIssue.recovery}`);
        }
      }
    } catch (error) {
      this.discoveryIssue = describeAtomicError(error);
      this.message = this.discoveryIssue.title;
      this.output.appendLine(`${this.discoveryIssue.detail}\n${this.discoveryIssue.recovery}`);
    } finally {
      this.connecting = false;
      this.changed.fire(undefined);
    }
  }

  private async refresh(owner: RepositoryUI): Promise<void> {
    if (!this.isOwner(owner)) return;
    try { await owner.session.run(() => this.update(owner)); }
    catch (error) {
      if (!this.isOwner(owner)) return;
      owner.tracked.resourceStates = [];
      owner.untracked.resourceStates = [];
      owner.scm.count = 0;
      owner.issue = describeAtomicError(error);
      owner.scm.inputBox.enabled = false;
      owner.scm.statusBarCommands = [{ command: this.recoveryCommand(owner.issue), title: `$(warning) ${owner.issue.title}`,
        tooltip: `${owner.issue.detail}\n\n${owner.issue.recovery}` }];
      owner.session.status = undefined;
      owner.session.history = undefined;
      owner.session.views = undefined;
      owner.graph?.invalidate();
      this.output.appendLine(`Refresh ${owner.session.root}: ${owner.issue.detail}\n${owner.issue.recovery}`);
      this.changed.fire(undefined);
    }
  }

  private async update(owner: RepositoryUI): Promise<void> {
    if (!this.isOwner(owner)) return;
    const previousIdentity = statusIdentity(owner.session.status);
    await owner.session.refresh();
    if (!this.isOwner(owner)) return;
    const status = owner.session.status!;
    owner.issue = undefined;
    owner.scm.inputBox.enabled = true;
    const { valid, invalid } = partitionRepositoryFiles(owner.session.root, status.files);
    if (invalid.length) {
      this.output.appendLine(`Skipped ${invalid.length} invalid Atomic path(s) in ${owner.session.root}: ${invalid
        .map((entry) => `${entry.path || '(empty)'}: ${entry.error}`).join('; ')}`);
    }
    const resources: Resource[] = valid.map(({ file, absolutePath }) => {
      const uri = vscode.Uri.file(absolutePath);
      const label = statusLabels[file.status ?? 0] ?? 'Unknown';
      return { resourceUri: uri, atomicPath: file.path!, owner,
        contextValue: file.status === 3 ? 'atomicUntracked' : 'atomicTracked',
        command: file.status === 3 ? { command: 'vscode.open', title: 'Open Untracked File', arguments: [uri] }
          : { command: 'sherpaAtomic.openFileDiff', title: 'Open File Diff', arguments: [owner, file.path!, status] },
        decorations: { tooltip: `${label}${file.details ? `: ${file.details}` : ''}`, strikeThrough: file.status === 2,
          iconPath: new vscode.ThemeIcon(file.status === 3 || file.status === 4 ? 'diff-added'
            : file.status === 2 ? 'diff-removed' : file.status === 5 ? 'warning' : 'diff-modified') } };
    });
    owner.tracked.resourceStates = resources.filter((file) => file.contextValue !== 'atomicUntracked');
    owner.untracked.resourceStates = resources.filter((file) => file.contextValue === 'atomicUntracked');
    owner.scm.count = resources.length;
    owner.scm.statusBarCommands = [{ command: 'sherpaAtomic.switchView', title: `$(versions) Atomic: ${status.view}`,
      arguments: [{ owner }], tooltip: status.needsReindex ? 'Atomic index needs reindexing; automatic reindex is not supported.' : 'Switch Atomic view' }];
    if (previousIdentity !== statusIdentity(status)) {
      owner.graph?.invalidate();
      owner.viewHistory = undefined;
    }
    this.changed.fire(undefined);
  }

  private async hasDirtyDocuments(owner: RepositoryUI): Promise<boolean> {
    const paths = new Set<string>();
    for (const doc of vscode.workspace.textDocuments) {
      if (doc.isDirty && doc.uri.scheme === 'file') paths.add(doc.uri.fsPath);
    }
    // File-backed custom documents can remain dirty after VS Code closes their backing TextDocument.
    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        const input = tab.input;
        if (tab.isDirty && (input instanceof vscode.TabInputCustom || input instanceof vscode.TabInputText)
          && input.uri.scheme === 'file') paths.add(input.uri.fsPath);
      }
    }
    for (const file of paths) {
      if (await isRepositoryFilePath(owner.session.root, file)) return true;
    }
    return false;
  }

  private async promptRemote(): Promise<string | undefined> {
    return vscode.window.showInputBox({
      prompt: 'Atomic remote name or URL',
      value: 'origin',
      placeHolder: 'origin or https://atomic.storage/…',
      validateInput: (value) => value.trim() ? undefined : 'A remote name or URL is required'
    });
  }

  private promptIdentity(owner: RepositoryUI, remote: string, operation: 'Push' | 'Pull') {
    this.requireTrusted();
    if (!this.isOwner(owner)) return Promise.resolve(undefined);
    // Feature-detect until the SDK containing the canonical preview is published
    // and deliberately adopted. Never inspect config or signing keys in JS.
    const client = owner.session.client as unknown as SyncIdentityPreviewClient;
    return promptSyncIdentity(owner.session.root, this.context.workspaceState,
      (options) => vscode.window.showInputBox(options), {
        remote, operation,
        preview: typeof client.previewSyncIdentity === 'function' ? (options) => {
          this.requireTrusted();
          if (!this.isOwner(owner)) throw new Error('Atomic repository is closed.');
          return client.previewSyncIdentity!(options);
        } : undefined
      });
  }

  private async pickView(owner: RepositoryUI, placeHolder: string, defaultValue?: string): Promise<string | undefined> {
    const names = [...new Set((owner.session.views?.views ?? []).map((view) => view.name).filter((name): name is string => Boolean(name)))];
    if (!names.length) {
      return vscode.window.showInputBox({ prompt: placeHolder, value: defaultValue ?? '' });
    }
    const picked = await vscode.window.showQuickPick(names, { placeHolder });
    return picked;
  }

  private async runOperation(owner: RepositoryUI, label: string,
    operation: () => Promise<OperationResult>, workingCopyView?: string): Promise<void> {
    this.requireTrusted();
    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `Atomic: ${label}`, cancellable: false },
      () => owner.session.run(async () => {
        this.requireTrusted();
        if (!this.isOwner(owner)) return;
        if (workingCopyView !== undefined && await this.hasDirtyDocuments(owner)) {
          const currentView = (await owner.session.client.status()).view;
          if (!workingCopyView.trim() || workingCopyView.trim() === currentView) {
            throw new Error('Save or close unsaved files before updating the working-copy view.');
          }
        }
        this.requireTrusted();
        this.output.appendLine(`${label}: ${owner.session.root}`);
        const result = await operation();
        result.lines.forEach((line) => this.output.appendLine(line));
        await this.update(owner);
        if (result.error) throw new Error(result.error);
      })
    );
  }

  private async pick(source?: vscode.SourceControl): Promise<RepositoryUI | undefined> {
    const owners = [...this.repositories.values()];
    if (source) return owners.find((owner) => owner.scm === source);
    if (owners.length === 1) return owners[0];
    const item = await vscode.window.showQuickPick(owners.map((owner) => ({ label: path.basename(owner.session.root),
      description: owner.session.root, owner })), { placeHolder: 'Select Atomic repository' });
    return item?.owner;
  }

  private recoveryCommand(issue: AtomicIssue): string {
    return issue.requiresRuntimeSetup ? 'sherpaAtomic.installGuide' : 'sherpaAtomic.showOutput';
  }

  getTreeItem(node: Node): vscode.TreeItem { return node; }

  getChildren(node?: Node): Node[] | Promise<Node[]> {
    if (node?.owner && node.viewName && !node.changeHash) return this.viewChanges(node.owner, node.viewName);
    if (node) return node.children ?? [];
    if (!this.repositories.size) {
      const issue = this.discoveryIssue;
      return [{ label: this.message, tooltip: issue ? `${issue.detail}\n\n${issue.recovery}` : this.message,
        ...(issue ? { iconPath: new vscode.ThemeIcon('warning'), command: { command: this.recoveryCommand(issue), title: 'Show Recovery Guidance' } } : {}) }];
    }
    return [...this.repositories.values()].map((owner) => {
      const status = owner.session.status;
      if (owner.issue) {
        const issue = owner.issue;
        return { label: path.basename(owner.session.root), description: issue.title,
          tooltip: `${owner.session.root}\n\n${issue.detail}\n\n${issue.recovery}`, owner,
          iconPath: new vscode.ThemeIcon('warning'), collapsibleState: vscode.TreeItemCollapsibleState.Expanded,
          children: [
            { label: issue.title, tooltip: issue.detail, command: { command: this.recoveryCommand(issue), title: 'Show Recovery Guidance' } },
            { label: issue.requiresUpgrade ? 'Back up, then run atomic doctor repair-native-indexes' : 'Show recovery guidance',
              tooltip: issue.recovery, command: { command: this.recoveryCommand(issue), title: 'Show Recovery Guidance' } },
            { label: 'Refresh after resolving the error', command: { command: 'sherpaAtomic.refresh', title: 'Refresh' } }
          ] };
      }
      return { label: path.basename(owner.session.root), description: status?.view ?? 'Unavailable — refresh to retry',
        tooltip: `${owner.session.root}\nClick to see this project's insights from its server.`, owner, contextValue: 'atomicRepository',
        collapsibleState: vscode.TreeItemCollapsibleState.Expanded,
        command: { command: 'sherpaAtomic.openProject', title: 'Show Project Insights', arguments: [{ owner }] },
        children: [
          { label: 'Views', collapsibleState: vscode.TreeItemCollapsibleState.Expanded,
             children: (owner.session.views?.views ?? []).map((view) => {
               const info = summarizeView(view);
                return { label: info.name, owner, viewName: info.name, description: viewTreeDescription(view),
                  collapsibleState: vscode.TreeItemCollapsibleState.Collapsed,
                 contextValue: info.scope === 'draft' ? 'atomicDraftView' : info.scope === 'shared' ? 'atomicSharedView' : 'atomicUnknownView',
                 iconPath: new vscode.ThemeIcon(info.scope === 'draft' ? 'edit' : info.scope === 'shared' ? 'organization' : 'question'),
                 tooltip: `${viewTreeDescription(view)}${info.parent ? `\nParent: ${info.parent}` : ''}\nClick to inspect; this does not switch the working copy.`,
                  command: { command: 'sherpaAtomic.openView', title: 'Inspect View Changes', arguments: [{ owner, viewName: info.name }] } };
             }) }
        ] };
    });
  }

  private async viewChanges(owner: RepositoryUI, view: string): Promise<Node[]> {
    if (!this.isOwner(owner) || !owner.session.views?.views.some((item) => item.name === view)) return [];
    return owner.session.run(async () => {
      this.requireTrusted();
      if (!this.isOwner(owner)) return [];
      const cache = owner.viewHistory ??= new Map<string, History>();
      let history = cache.get(view);
      if (!history) {
        history = await owner.session.client.log({ view, allViews: false, budget: { maxItems: 30 } });
        if (!this.isOwner(owner)) return [];
        cache.set(view, history);
      }
      const rows: Node[] = history.entries.filter((entry) => !entry.isTagged && entry.hash?.value?.length === 32).map((entry) => {
        const hash = entry.hash!.value!;
        const id = displayChangeHash(Buffer.from(hash).toString('hex'));
        const subject = (entry.message || '').split(/\r?\n/)[0].trim();
        // Message first, like other history views; the short hash stays visible as the description.
        return { label: subject || '(no message)', description: id.slice(0, 12), owner, viewName: view, changeHash: Uint8Array.from(hash), contextValue: 'atomicChange',
          tooltip: `${id}\n${entry.message || ''}`, iconPath: new vscode.ThemeIcon('history'),
          command: { command: 'sherpaAtomic.showChange', title: 'Show Change', arguments: [owner, hash, view] } };
      });
      if (history.nextCursor) rows.push({ label: 'Load more changes…',
        command: { command: 'sherpaAtomic.moreHistory', title: 'Load More', arguments: [owner, view] } });
      if (!rows.length) rows.push({ label: 'No changes in this view' });
      return rows;
    });
  }

  private async report(error: unknown): Promise<void> {
    if (isReviewUnsupportedError(error)) {
      const issue = describeAtomicError(error);
      this.output.appendLine(`${issue.detail}\n${issue.recovery}`);
      const action = await vscode.window.showErrorMessage(`Atomic: ${issue.detail}`, 'Installation Guide', 'View Diagnostics');
      if (action === 'Installation Guide') this.installGuide.show();
      else if (action === 'View Diagnostics') this.output.show(true);
      return;
    }
    this.output.appendLine(String(error));
    void vscode.window.showErrorMessage(`Atomic: ${error instanceof Error ? error.message : String(error)}`);
  }

  private disposeRepository(owner: RepositoryUI): void {
    if (owner.timer) clearTimeout(owner.timer);
    owner.watcher.dispose();
    owner.graph?.dispose();
    owner.scm.dispose();
  }

  dispose(): void {
    this.disposed = true;
    for (const owner of this.repositories.values()) this.disposeRepository(owner);
    this.repositories.clear();
    this.disposables.forEach((item) => item.dispose());
  }
}

export function registerAtomicSourceControl(context: vscode.ExtensionContext): void {
  context.subscriptions.push(new AtomicSourceControl(context));
}
