import * as vscode from 'vscode';
import type { PublishedReview } from './review';

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Preserve Atomic's own nonce/CSP and interactive viewer inside an opaque sandbox.
 * No same-origin, popups, downloads, forms, navigation or VS Code message bridge.
 * The outer CSP is inherited by srcdoc; the report's own CSP further restricts it.
 */
export function reviewPanelHtml(report: string, review: PublishedReview): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<style>html,body{margin:0;height:100%;overflow:hidden}body{display:flex;flex-direction:column;background:var(--vscode-editor-background);color:var(--vscode-editor-foreground);font-family:var(--vscode-font-family)}header{padding:8px 12px;font-size:12px;overflow-wrap:anywhere}iframe{display:block;border:0;width:100%;flex:1;min-height:0}</style>
</head><body><header>Review intent: <strong>${escapeAttribute(review.intent)}</strong> · Checklist and approval remain pending.<br>HTML is a newly generated recorded-view snapshot, not the retained publication report. Retained report: <code>${escapeAttribute(review.reportHash)}</code></header><iframe title="Atomic recorded-view review" sandbox="allow-scripts" srcdoc="${escapeAttribute(report)}"></iframe></body></html>`;
}

export class AtomicReviewPanel implements vscode.Disposable {
  private readonly panels = new Set<vscode.WebviewPanel>();

  show(view: string, report: string, review: PublishedReview): void {
    const panel = vscode.window.createWebviewPanel('sherpaAtomic.review', `Atomic Review: ${view}`,
      vscode.ViewColumn.Active, { enableScripts: true, enableCommandUris: false, localResourceRoots: [] });
    this.panels.add(panel);
    const closed = panel.onDidDispose(() => { this.panels.delete(panel); closed.dispose(); });
    panel.webview.html = reviewPanelHtml(report, review);
  }

  dispose(): void {
    for (const panel of this.panels) panel.dispose();
    this.panels.clear();
  }
}
