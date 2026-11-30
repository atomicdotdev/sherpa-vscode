// Host-module test with VS Code and publisher doubles, not an installed-editor test.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mock } from 'bun:test';

const commands = new Map(), panels = [], calls = [], errors = [], output = [];
let provider, selection, failure, duringPublish;
const disposable = () => ({ dispose() {} });
const workspace = { isTrusted: true, workspaceFolders: [], onDidChangeWorkspaceFolders: disposable, onDidGrantWorkspaceTrust: disposable };
mock.module('vscode', () => ({
  EventEmitter: class { event = () => disposable(); fire() {} dispose() {} },
  ThemeIcon: class { constructor(id) { this.id = id; } },
  TreeItemCollapsibleState: { Expanded: 2, Collapsed: 1 }, ViewColumn: { Active: 1 }, ProgressLocation: { Notification: 15 },
  workspace,
  commands: { registerCommand: (id, handler) => { commands.set(id, handler); return disposable(); } },
  window: {
    createOutputChannel: () => ({ appendLine: (line) => output.push(line), show() {}, dispose() {} }),
    registerTreeDataProvider: (_id, value) => { provider = value; return disposable(); },
    showErrorMessage: (message) => errors.push(message),
    showQuickPick: async (items) => selection === undefined ? undefined : items.find((item) => item === selection || item.owner === selection),
    withProgress: async (_options, operation) => operation(),
    createWebviewPanel: (type, title, _column, options) => {
      const panel = { type, title, options, webview: {}, dispose() { this.disposed = true; }, onDidDispose: disposable };
      panels.push(panel); return panel;
    }
  }
}));
const html = '<!doctype html><html><body>CLI report &amp; data<script>window.reportReady=true</script></body></html>';
const publishedReview = { intent: 'TEST::1', path: 'intents/uid/intent.md', subject: 'urn:atomic:review-subject:test', reportHash: 'retained-hash' };
mock.module('../src/atomic/review.ts', () => ({ publishViewReview: async (...args) => {
  calls.push(args); duringPublish?.();
  if (failure) throw new Error(failure);
  return { html, review: publishedReview, diagnostics: 'Created review intent TEST::1' };
} }));
const { registerAtomicSourceControl } = await import('../src/atomic/sourceControl.ts');
const { RepositorySession } = await import('../src/atomic/model.ts');
const { reviewPanelHtml } = await import('../src/atomic/reviewPanel.ts');
registerAtomicSourceControl({ subscriptions: [] });
const views = { views: [{ name: 'main', scope: 2, current: true }, { name: '-inactive draft', scope: 1 }] };
let freshViews = views;
const client = { views: { list: async () => freshViews, switch: () => { throw new Error('Must not switch'); } },
  status: async () => ({ view: 'main', files: [] }), log: async () => ({ entries: [] }) };
const session = new RepositorySession('/repository', client); session.views = views; session.status = { view: 'main', files: [] };
const owner = { session, scm: { inputBox: {} }, tracked: {}, untracked: {}, watcher: disposable() };
provider.repositories.set(session.root, owner);
provider.loadConsumer = async () => ({ resolveRuntime: () => ({ path: '/installation/libatomic.node' }) });
const review = commands.get('sherpaAtomic.reviewView');
const nodes = provider.getChildren()[0].children[0].children;
await review(nodes[1]);
assert.deepEqual(calls[0], ['/repository', '-inactive draft', { path: '/installation/libatomic.node' }]);
assert.equal(session.status.view, 'main'); assert.equal(panels.length, 1);
assert.equal(panels[0].title, 'Atomic Review: -inactive draft');
assert.deepEqual(panels[0].options, { enableScripts: true, enableCommandUris: false, localResourceRoots: [] });
assert.match(panels[0].webview.html, /sandbox="allow-scripts"/);
assert.match(panels[0].webview.html, /&lt;script&gt;window.reportReady=true&lt;\/script&gt;/);
assert.equal(panels[0].webview.onDidReceiveMessage, undefined);
assert.ok(output.includes('Created review intent TEST::1'));
assert.deepEqual(errors, []);

// Picker cancellation and absent/stale/foreign nodes must never publish.
await review(); assert.equal(calls.length, 1);
await review({ owner: { session }, viewName: 'main' }); assert.equal(calls.length, 1);
await review({ owner, viewName: 'deleted' }); assert.match(errors.pop(), /no longer available/);
freshViews = { views: [] };
await review(nodes[0]); assert.match(errors.pop(), /no longer available/); assert.equal(calls.length, 1);
freshViews = views;
workspace.isTrusted = false;
await review(nodes[0]); assert.match(errors.pop(), /Trust this workspace/); assert.equal(calls.length, 1);
workspace.isTrusted = true;
failure = 'linked work is not needs-review';
await review(nodes[0]); assert.match(errors.pop(), /not needs-review/); assert.equal(panels.length, 1);
failure = undefined;
duringPublish = () => { workspace.isTrusted = false; };
await review(nodes[0]); assert.match(errors.pop(), /Trust this workspace/); assert.equal(panels.length, 1);
workspace.isTrusted = true;
duringPublish = () => provider.repositories.delete(session.root);
await review(nodes[0]); assert.equal(panels.length, 1);

// Escaping keeps hostile closing tags inside srcdoc, not the outer host document.
const hostile = reviewPanelHtml('"></iframe><script>bad()</script>&', publishedReview);
assert.ok(!hostile.includes('<script>bad()'));
assert.ok(!hostile.includes('allow-same-origin'));
assert.ok(!hostile.includes('allow-top-navigation'));
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const menu = manifest.contributes.menus['view/item/context'].find((item) => item.command === 'sherpaAtomic.reviewView');
for (const scope of ['atomicDraftView', 'atomicSharedView', 'atomicUnknownView']) assert.ok(menu.when.includes(scope));
assert.ok(!menu.when.includes('atomicRepository'));
provider.dispose(); assert.equal(panels[0].disposed, true);
console.log('Review host smoke passed: exact clicked view, native refresh, cancellation, trust, failures, sandbox and disposal.');
