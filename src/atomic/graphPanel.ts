import * as path from 'node:path';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';
import { EvidenceExplorer } from './evidenceExplorer';
import { resolveRepositoryPath, type RepositorySession } from './model';
import { signedSnapshotHtml } from './evidenceHtml';
import { displayChangeHash } from '../shared/atomicHash';
import type { IntentGraphData } from '../shared/atomicEvidence';
import type { AtomicDiffEditor } from './diffEditor';
import { trackTelemetry } from '../telemetry';

export class AtomicGraphPanel implements vscode.Disposable {
  private readonly panel: vscode.WebviewPanel;
  private readonly explorer: EvidenceExplorer;
  private readonly subscriptions: vscode.Disposable[] = [];
  private pendingHash?: string;
  private pendingView?: string;
  private ready = false;
  private disposed = false;
  private interactionRevision = 0;
  private hasChange = false;
  private interactive = false;
  private navigation = 0;
  private openingHistory = false;

  private currentView?: string;

  constructor(context: vscode.ExtensionContext, session: RepositorySession,
    private readonly isValid: () => boolean, onClosed: () => void, diffs: AtomicDiffEditor,
    onRunReview?: (changeHex: string, viewName?: string) => Promise<void>,
    onOpenIntentGraph?: (intentId: string, preloaded?: IntentGraphData) => Promise<void>) {
    const resources = vscode.Uri.joinPath(context.extensionUri, 'dist');
    this.panel = vscode.window.createWebviewPanel('sherpaAtomic.graph', `Atomic Changes: ${path.basename(session.root)}`,
      vscode.ViewColumn.Active, { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [resources] });
    const webview = this.panel.webview;
    const nonce = randomBytes(24).toString('hex');
    const script = webview.asWebviewUri(vscode.Uri.joinPath(resources, 'atomic-graph.js'));
    const style = webview.asWebviewUri(vscode.Uri.joinPath(resources, 'atomic-graph.css'));
    webview.html = `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${webview.cspSource}; base-uri 'none'; form-action 'none'"><link rel="stylesheet" href="${style}"><title>Atomic View Overview</title></head><body><div id="atomic-graph"></div><script nonce="${nonce}" src="${script}"></script></body></html>`;
    this.explorer = new EvidenceExplorer(session.root, session.client, (operation) => session.run(operation),
      (event) => {
        if (this.disposed || !this.isValid() || !vscode.workspace.isTrusted) return;
        const revision = ++this.interactionRevision;
        if (event.type === 'state') this.hasChange = false;
        if (event.type === 'selection' && event.selection.kind === 'change') this.hasChange = true;
        this.interactive = event.type === 'selection' && this.hasChange;
        if (event.type === 'error' || event.type === 'invalidated') { this.hasChange = false; this.openingHistory = false; }
        const navigation = this.navigation;
        const history = event.type === 'state' && this.openingHistory;
        void webview.postMessage({ ...event, interactionRevision: revision }).then((delivered) => {
          if (!delivered || this.disposed || !this.isValid() || !vscode.workspace.isTrusted || !this.panel.visible) return;
          if (history && this.navigation === navigation && this.openingHistory) {
            this.openingHistory = false;
            trackTelemetry('sherpa.history_opened');
          }
          if (event.type === 'selection' && event.selection.kind === 'intent' && this.interactionRevision === revision) {
            trackTelemetry('sherpa.attestation_inspected');
          }
        });
        if (event.type === 'state') { this.currentView = event.state.view; this.panel.title = `Atomic Changes: ${event.state.view}`; }
        if (event.type === 'selection' && event.selection.kind === 'change') {
          this.panel.title = `Atomic Change: ${displayChangeHash(event.selection.id).slice(0, 12)}`;
          trackTelemetry('sherpa.change_inspected');
        }
        if (event.type === 'state' && this.pendingHash) {
          const hash = this.pendingHash;
          this.pendingHash = undefined;
          void this.explorer.inspectHistoryHash(hash);
        }
      }, (snapshot) => {
        if (this.disposed || !this.isValid() || !vscode.workspace.isTrusted) return;
        const viewer = vscode.window.createWebviewPanel('sherpaAtomic.signedIntent', `Signed Intent: ${snapshot.intentId}`,
          vscode.ViewColumn.Beside, { enableScripts: false, enableCommandUris: false, localResourceRoots: [] });
        viewer.webview.html = signedSnapshotHtml(snapshot);
        if (viewer.visible) trackTelemetry('sherpa.signed_document_opened');
      });
    this.subscriptions.push(webview.onDidReceiveMessage((message) => {
      if (!this.disposed && this.isValid() && vscode.workspace.isTrusted) {
        if (message?.action === 'ready') {
          if (!this.ready) { this.ready = true; void this.navigate(); }
        } else if (message?.action === 'graphInteraction') {
          if (Object.keys(message).length !== 3 || !this.panel.visible || !this.interactive ||
            !Number.isSafeInteger(message.revision) || message.revision !== this.interactionRevision) return;
          if (message.interaction === 'changeGraphOpened') trackTelemetry('sherpa.change_graph_opened');
          else if (message.interaction === 'blastRadiusUsed') trackTelemetry('sherpa.blast_radius_used');
        } else if (message?.action === 'runReview' && typeof message.id === 'string' && /^[a-f0-9]{64}$/.test(message.id)) {
          if (onRunReview) void onRunReview(message.id, this.currentView).catch((error) => vscode.window.showErrorMessage(`Atomic: ${String(error)}`));
        } else if (message?.action === 'openIntentGraph' && typeof message.intentId === 'string' && message.intentId.trim()) {
          const preloaded = typeof message.id === 'string' ? this.explorer.intentGraph(message.id) : undefined;
          if (onOpenIntentGraph) void onOpenIntentGraph(message.intentId.trim(), preloaded).catch((error) => vscode.window.showErrorMessage(`Atomic: ${String(error)}`));
        } else if (message?.action === 'openIntent' && typeof message.id === 'string') {
          const file = this.explorer.intentFile(message.id);
          if (file) void vscode.commands.executeCommand('sherpaIntent.open', vscode.Uri.file(file));
        } else if (message?.action === 'openDiff' && typeof message.id === 'string' && typeof message.path === 'string') {
          const diff = this.explorer.fileDiff(message.id, message.path);
          if (diff) {
            const line = typeof message.line === 'number' && Number.isSafeInteger(message.line) && message.line >= 1 ? message.line : undefined;
            const endLine = typeof message.endLine === 'number' && Number.isSafeInteger(message.endLine) && line !== undefined && message.endLine >= line ? message.endLine : undefined;
            if (line === undefined) {
              void diffs.change(diff, message.id).catch((error) => vscode.window.showErrorMessage(`Atomic: ${String(error)}`));
            } else {
              void (async () => {
                let matchingWorkingFile: vscode.Uri | undefined;
                if (diff.after !== '') {
                  try {
                    const absolute = resolveRepositoryPath(session.root, diff.path);
                    const info = await lstat(absolute);
                    if (info.isFile() && !info.isSymbolicLink()) {
                      const [root, canonical] = await Promise.all([realpath(session.root), realpath(absolute)]);
                      resolveRepositoryPath(root, path.relative(root, canonical));
                      if (await readFile(canonical, 'utf8') === diff.after) matchingWorkingFile = vscode.Uri.file(canonical);
                    }
                  } catch { /* Fall back to immutable atomic-diff snapshot. */ }
                }
                await diffs.change(diff, message.id, line, endLine, matchingWorkingFile);
              })().catch((error) => vscode.window.showErrorMessage(`Atomic: ${String(error)}`));
            }
          } else void vscode.window.showWarningMessage('Atomic: the selected change is no longer available. Select the change again or refresh.');
        } else {
          if (message?.action === 'refresh') { this.openingHistory = false; this.navigation++; }
          void this.explorer.handle(message);
        }
      }
    }), this.panel.onDidDispose(() => {
      this.disposed = true;
      this.interactive = false;
      this.openingHistory = false;
      this.explorer.dispose();
      this.subscriptions.forEach((subscription) => subscription.dispose());
      onClosed();
    }));
  }

  private async navigate(): Promise<void> {
    if (this.disposed || !this.isValid() || !vscode.workspace.isTrusted) return;
    const view = this.pendingView;
    this.pendingView = undefined;
    if (view) await this.explorer.inspectView(view, true);
    else await this.explorer.handle({ action: 'ready' });
  }

  reveal(hash?: Uint8Array, viewName?: string): void {
    if (this.disposed || !this.isValid() || !vscode.workspace.isTrusted) return;
    this.navigation++;
    this.openingHistory = !hash;
    this.interactive = false;
    this.interactionRevision++;
    this.panel.reveal();
    this.pendingView = viewName;
    this.pendingHash = undefined;
    if (hash?.length === 32) {
      this.pendingHash = Buffer.from(hash).toString('hex');
    }
    if (this.ready) void this.navigate();
  }

  invalidate(): void { this.explorer.invalidate(); }
  dispose(): void { this.panel.dispose(); }
}
