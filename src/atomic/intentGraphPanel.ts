import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';
import type { IntentGraphData } from '../shared/atomicEvidence';

/** Dedicated full-screen webview panel rendering the interactive `atomic intent graph` lineage graph. */
export class AtomicIntentGraphPanel implements vscode.Disposable {
  private readonly panels = new Map<string, { panel: vscode.WebviewPanel; graph: IntentGraphData; ready: boolean }>();

  constructor(private readonly extensionUri: vscode.Uri) {}

  show(ownerKey: string, graph: IntentGraphData): void {
    if (!vscode.workspace.isTrusted) return;
    const key = JSON.stringify([ownerKey, graph.intentId]);
    const existing = this.panels.get(key);
    if (existing) {
      existing.graph = graph;
      if (existing.ready) void existing.panel.webview.postMessage({ type: 'intentGraph', graph });
      existing.panel.reveal(vscode.ViewColumn.Active);
      return;
    }

    const resources = vscode.Uri.joinPath(this.extensionUri, 'dist');
    const panel = vscode.window.createWebviewPanel(
      'sherpaAtomic.intentGraph',
      `Atomic Intent Graph: ${graph.intentId}`,
      vscode.ViewColumn.Active,
      { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [resources] },
    );
    const entry = { panel, graph, ready: false };
    this.panels.set(key, entry);

    const webview = panel.webview;
    const nonce = randomBytes(24).toString('hex');
    const script = webview.asWebviewUri(vscode.Uri.joinPath(resources, 'atomic-graph.js'));
    const style = webview.asWebviewUri(vscode.Uri.joinPath(resources, 'atomic-graph.css'));
    webview.html = `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${webview.cspSource}; base-uri 'none'; form-action 'none'"><link rel="stylesheet" href="${style}"><title>Atomic Intent Graph</title></head><body><div id="atomic-graph"></div><script nonce="${nonce}" src="${script}"></script></body></html>`;

    const msgSub = webview.onDidReceiveMessage((message) => {
      if (message?.action === 'ready' && this.panels.get(key) === entry) {
        entry.ready = true;
        void webview.postMessage({ type: 'intentGraph', graph: entry.graph });
      }
    });
    const closeSub = panel.onDidDispose(() => {
      if (this.panels.get(key) === entry) this.panels.delete(key);
      msgSub.dispose();
      closeSub.dispose();
    });
  }

  dispose(): void {
    for (const entry of this.panels.values()) entry.panel.dispose();
    this.panels.clear();
  }
}
