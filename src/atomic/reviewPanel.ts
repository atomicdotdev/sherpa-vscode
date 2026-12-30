import * as vscode from 'vscode';
import { reviewDashboardHtml } from './reviewDashboard';
import type { DraftReviewSnapshot } from './reviewSnapshot';
import { reviewDisplay } from './reviewDisplay';
import { isReviewRequest, type ReviewData } from '../shared/review';
import { trackTelemetry } from '../telemetry';

export { reviewDashboardHtml as reviewPanelHtml } from './reviewDashboard';
type ReviewActions = { ownerKey?: string; openReview?: () => Promise<void>; openIntent?: () => Promise<void>; chooseReview?: () => Promise<void>; beginReview?: () => Promise<void>; inspectChange?: () => Promise<void>; refreshAnalysis?: () => Promise<void>; openLocation?: (path: string, line: number, endLine?: number) => Promise<void>; onClose?: () => void };
type ReviewPanelEntry = { panel: vscode.WebviewPanel; snapshot: DraftReviewSnapshot; valid: () => boolean;
  actions: ReviewActions; revision: string; data: ReviewData; ready: boolean; opening: boolean; exporting: boolean; choosing: boolean; refreshing: boolean };

/** One panel per repository/project/draft/review. No creation, signing or
 * repinning; the host keeps immutable export bytes and fixed-record actions.
 */
export class AtomicReviewPanel implements vscode.Disposable {
  private readonly panels = new Map<string, ReviewPanelEntry>();
  constructor(private readonly extensionUri: vscode.Uri) {}

  show(snapshot: DraftReviewSnapshot, isValid: () => boolean = () => true, actions: ReviewActions = {}): void {
    if (!isValid() || !vscode.workspace.isTrusted) return;
    const key = snapshot.sourceReview ? JSON.stringify([actions.ownerKey || snapshot.project, snapshot.sourceReview.change, snapshot.sourceReview.sourceUid || 'replay'])
      : JSON.stringify([actions.ownerKey || snapshot.project, snapshot.view, snapshot.reviewWork?.uid || 'inspection']);
    const data = reviewDisplay(snapshot, actions.ownerKey || snapshot.project, { openReview: !!actions.openReview, openIntent: !!actions.openIntent, chooseReview: !!actions.chooseReview, beginReview: !!actions.beginReview, inspectChange: !!actions.inspectChange, openLocation: !!actions.openLocation, refreshAnalysis: !!actions.refreshAnalysis });
    const revision = data.revision;
    const previous = this.panels.get(key);
    if (previous) {
      previous.snapshot = snapshot; previous.valid = isValid; previous.actions = actions;
      previous.revision = revision; previous.data = data; previous.opening = true;
      if (previous.ready) void previous.panel.webview.postMessage(data).then((delivered) => {
        if (delivered && this.panels.get(key) === previous && previous.valid() && vscode.workspace.isTrusted &&
          previous.panel.visible && previous.data === data && previous.opening) {
          previous.opening = false;
          trackTelemetry('sherpa.review_opened');
        }
      });
      previous.panel.reveal(vscode.ViewColumn.Active);
      return;
    }
    const assetsRoot = vscode.Uri.joinPath(this.extensionUri, 'dist', 'review');
    const title = snapshot.sourceReview
      ? snapshot.sourceReview.stage === 'replay'
        ? `Atomic Review Replay: ${snapshot.sourceReview.sourceId || snapshot.sourceReview.change.slice(0, 12)}`
        : `Atomic Review: ${snapshot.sourceReview.sourceId}`
      : `Atomic Draft Review: ${snapshot.view}`;
    const panel = vscode.window.createWebviewPanel('sherpaAtomic.review', title,
      vscode.ViewColumn.Active, { enableScripts: true, enableCommandUris: false, localResourceRoots: [assetsRoot] });
    const entry: ReviewPanelEntry = { panel, snapshot, valid: isValid, actions, revision, data, ready: false, opening: true, exporting: false, choosing: false, refreshing: false };
    this.panels.set(key, entry);
    const active = () => this.panels.get(key) === entry && entry.valid() && vscode.workspace.isTrusted;
    const messages = panel.webview.onDidReceiveMessage(async (message: unknown) => {
      if (!active() || !isReviewRequest(message)) return;
      const m = message;
      if (m.type === 'review/ready') {
        entry.ready = true;
        const data = entry.data;
        if (await panel.webview.postMessage(data) && active() && panel.visible && entry.data === data && entry.opening) {
          entry.opening = false;
          trackTelemetry('sherpa.review_opened');
        }
        return;
      }
      if (m.revision !== entry.revision || !entry.ready) return;
      if (m.type === 'review/openLocation') {
        try {
          if (entry.actions.openLocation) await entry.actions.openLocation(m.path, m.line, m.endLine);
        } catch (error) { if (active()) void vscode.window.showErrorMessage(`Atomic review navigation did not complete: ${String(error)}`); }
        return;
      }
      const action = m.action;
      try {
        if (action === 'inspectChange' && entry.actions.inspectChange) await entry.actions.inspectChange();
        else if (action === 'refreshAnalysis' && entry.actions.refreshAnalysis && !entry.refreshing) {
          entry.refreshing = true;
          try { await entry.actions.refreshAnalysis(); } finally { entry.refreshing = false; }
        } else if (action === 'beginReview' && entry.actions.beginReview && !entry.choosing) {
          entry.choosing = true;
          try { await entry.actions.beginReview(); } finally { entry.choosing = false; }
        } else if (action === 'openReview' && entry.actions.openReview) await entry.actions.openReview();
        else if (action === 'openIntent' && entry.actions.openIntent) await entry.actions.openIntent();
        else if (action === 'chooseReview' && entry.actions.chooseReview && !entry.choosing) {
          entry.choosing = true;
          try { await entry.actions.chooseReview(); } finally { entry.choosing = false; }
        } else if (action === 'exportJson' && !entry.exporting) {
          entry.exporting = true;
          const json = entry.snapshot.json, expected = entry.revision;
          try {
            const target = await vscode.window.showSaveDialog({ title: entry.snapshot.sourceReview?.stage === 'replay' ? 'Export exact native change review report'
              : entry.snapshot.sourceReview ? 'Export exact native source review evidence'
              : entry.snapshot.exportKind === 'stored-review-evidence' ? 'Export exact stored review evidence' : 'Export exact Atomic draft review snapshot', saveLabel: 'Export JSON', filters: { JSON: ['json'] } });
            if (target && active() && entry.revision === expected) await vscode.workspace.fs.writeFile(target, Buffer.from(json, 'utf8'));
          } finally { entry.exporting = false; }
        }
      } catch (error) { if (active()) void vscode.window.showErrorMessage(`Atomic review action did not complete: ${String(error)}`); }
    });
    const closed = panel.onDidDispose(() => { if (this.panels.get(key) === entry) this.panels.delete(key); entry.actions.onClose?.(); messages.dispose(); closed.dispose(); });
    const uri = (name: string) => panel.webview.asWebviewUri(vscode.Uri.joinPath(assetsRoot, name)).toString();
    panel.webview.html = reviewDashboardHtml({ script: uri('review.js'), style: uri('review.css'), icons: uri('codicon.css'), cspSource: panel.webview.cspSource });
  }

  dispose(): void {
    for (const entry of this.panels.values()) entry.panel.dispose();
    this.panels.clear();
  }
}
