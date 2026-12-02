// Change/source-intent workflow with a VS Code double. File navigation is tested
// only in a disposable root; no actual user repository or publisher is touched.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, writeFile, rm, symlink, unlink, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mock } from 'bun:test';
import { sourceClient, sourceReviewRecord, changeBytes } from './sourceReviewFixture.mjs';

const commands = new Map(), panels = [], errors = [], output = [], writes = [], opened = [];
let provider, target, duringSave, confirmation, reviewChoice;
const disposable = () => ({ dispose() {} });
const workspace = { isTrusted: true, workspaceFolders: [], onDidChangeWorkspaceFolders: disposable, onDidGrantWorkspaceTrust: disposable,
  fs: { writeFile: async (uri, bytes) => writes.push({ uri, bytes }) } };
mock.module('vscode', () => ({
  EventEmitter: class { event = () => disposable(); fire() {} dispose() {} }, ThemeIcon: class { constructor(id) { this.id = id; } },
  TreeItemCollapsibleState: { Expanded: 2, Collapsed: 1 }, ViewColumn: { Active: 1 }, ProgressLocation: { Notification: 15 }, workspace,
  Uri: { file: fsPath => ({ scheme: 'file', fsPath }), joinPath: (root, ...parts) => ({ fsPath: join(root?.fsPath || '/extension', ...parts) }) },
  commands: { registerCommand: (id, handler) => { commands.set(id, handler); return disposable(); }, executeCommand: async (...args) => opened.push(args) },
  window: {
    createOutputChannel: () => ({ appendLine: line => output.push(line), show() {}, dispose() {} }),
    registerTreeDataProvider: (_id, value) => { provider = value; return disposable(); }, showErrorMessage: message => errors.push(message),
    showQuickPick: async items => items.find(item => item.record?.id === reviewChoice),
    showWarningMessage: async () => confirmation,
    withProgress: async (_options, operation) => operation(), showSaveDialog: async () => { await duringSave?.(); return target; },
    createWebviewPanel: (type, title, _column, options) => {
      const panel = { type, title, options, renderCount: 0, reveals: 0,
        webview: { cspSource: 'local:', asWebviewUri: uri => ({ toString: () => `local:${uri.fsPath}` }),
          postMessage(data) { panel.data = data; return Promise.resolve(true); },
          onDidReceiveMessage(handler) { panel.message = handler; return disposable(); } },
        reveal() { this.reveals++; }, dispose() { if (!this.disposed) { this.disposed = true; this.closed?.(); } },
        onDidDispose(handler) { panel.closed = handler; return disposable(); } };
      let html; Object.defineProperty(panel.webview, 'html', { get: () => html, set: value => { html = value; panel.renderCount++; } });
      panels.push(panel); return panel;
    },
  },
}));
const { registerAtomicSourceControl } = await import('../src/atomic/sourceControl.ts');
const { RepositorySession } = await import('../src/atomic/model.ts');
registerAtomicSourceControl({ subscriptions: [] });
const done = sourceReviewRecord({ status: 'done' }), f = sourceClient([done]); f.pair.sourceStatus = 'done';
const views = { views: [{ name: 'main', scope: 2, current: true }, { name: 'draft', scope: 1 }] };
Object.assign(f.client, { views: { list: async () => views, switch: () => { throw new Error('Must not switch'); } },
  status: async () => ({ view: 'main', files: [] }), log: async () => ({ entries: [{ hash: { value: changeBytes }, message: 'Recorded implementation' }] }),
  record: async () => { throw new Error('Must not record'); }, add: async () => { throw new Error('Must not add'); } });
const session = new RepositorySession('/repository', f.client); session.views = views; session.status = { view: 'main', files: [] };
const owner = { session, scm: { inputBox: {}, dispose() {} }, tracked: {}, untracked: {}, watcher: disposable() };
provider.repositories.set(session.root, owner);
provider.loadConsumer = async () => { throw new Error('Must not discover a CLI/publisher'); };
const review = commands.get('sherpaAtomic.reviewChange'), viewNodes = provider.getChildren()[0].children[0].children;
assert.ok(review); assert.equal(commands.has('sherpaAtomic.reviewView'), false);
const rows = await provider.getChildren(viewNodes[0]), row = rows[0];
assert.equal(row.contextValue, 'atomicChange'); assert.deepEqual(row.changeHash, changeBytes); assert.equal(row.owner, owner);
assert.deepEqual(await provider.getChildren(row), [], 'A change row is not expanded as another view');
await review(viewNodes[0]); assert.match(errors.pop(), /Select a recorded change/);
await review(row); assert.deepEqual(errors, []); assert.equal(panels.length, 1);
const panel = panels[0];
const action = async (p, name) => { await p.message({ type: 'review/ready' }); await p.message({ type: 'review/action', action: name, revision: p.data.revision }); };
await panel.message({ type: 'review/ready' });
assert.equal(panel.data.snapshot.sourceReview.reviewStatus, 'done'); assert.equal(panel.data.snapshot.sourceReview.sourceStatus, 'done');
assert.equal(panel.data.snapshot.sourceReview.signature, 'verified'); assert.equal(panel.data.actions.beginReview, false);
assert.equal(panel.title, 'Atomic Review: TEST::author::1'); assert.ok(!('json' in panel.data.snapshot));
assert.ok(!panel.webview.html.includes('unsafe-inline')); assert.deepEqual(panel.options.localResourceRoots, [{ fsPath: '/extension/dist/review' }]);
let inspected;
provider.openGraph = (selectedOwner, hash, viewName) => { inspected = { selectedOwner, hash, viewName }; };
await panel.message({ type: 'review/action', action: 'inspectChange', revision: panel.data.revision, hash: 'injected' });
assert.equal(inspected, undefined);
await action(panel, 'inspectChange'); assert.equal(inspected.selectedOwner, owner); assert.deepEqual(inspected.hash, changeBytes); assert.equal(inspected.viewName, 'main');
await review(row); assert.equal(panels.length, 1); assert.equal(panel.renderCount, 1); assert.equal(panel.reveals, 1);
assert.equal(f.calls.some(c => ['prepare', 'open'].includes(c[0])), false, 'Done lookup never triggers new generation/preparation/opening');

await panel.message({ type: 'review/action', action: 'exportJson', revision: 'foreign' });
await panel.message({ type: 'review/action', action: 'beginReview', revision: panel.data.revision, id: 'injected' });
await panel.message({ action: 'openReview', path: '/injected' }); assert.equal(writes.length, 0); assert.equal(opened.length, 0);
await action(panel, 'beginReview'); assert.equal(f.calls.some(c => c[0] === 'open'), false);
await action(panel, 'exportJson'); assert.equal(writes.length, 0); // Cancel save.
target = { scheme: 'file', path: '/chosen/review.json' }; await action(panel, 'exportJson');
assert.deepEqual(writes[0], { uri: target, bytes: f.response(done).detail.payload });
duringSave = () => { workspace.isTrusted = false; }; await action(panel, 'exportJson'); assert.equal(writes.length, 1); workspace.isTrusted = true;
duringSave = async () => { done.detail.body += '\nnew stored edit'; await review(row); }; await action(panel, 'exportJson'); assert.equal(writes.length, 1); duringSave = undefined;

// Multiple completed records require explicit choice; cancellation creates nothing.
const duplicate = sourceReviewRecord({ id: 'TEST::author::7', status: 'done' }); f.records.push(duplicate);
await review(row); assert.equal(panels.length, 1); assert.equal(f.calls.some(c => c[0] === 'open'), false);
reviewChoice = duplicate.id; await review(row); assert.equal(panel.data.snapshot.sourceReview.reviewId, duplicate.id);
f.records.splice(1, 1); reviewChoice = undefined;

// Absence enters read-only preview. A separate fixed action + confirmation opens
// the exact subject. Cancelled confirmation does not mutate anything.
f.records.splice(0); f.pair.sourceStatus = 'needs-review'; await review(row);
assert.equal(panels.length, 1); assert.equal(panel.data.snapshot.sourceReview.stage, 'preview'); assert.equal(panel.data.actions.beginReview, true);
const prepared = f.calls.filter(c => c[0] === 'prepare'); assert.equal(prepared.length, 1);
assert.deepEqual(prepared[0].slice(1), [f.pair.sourceId, { change: f.pair.change }]);
await action(panel, 'beginReview'); assert.equal(f.calls.some(c => c[0] === 'open'), false);
confirmation = 'Start review'; await action(panel, 'beginReview'); assert.deepEqual(errors, []);
assert.equal(f.calls.filter(c => c[0] === 'open').length, 1); assert.equal(panel.data.snapshot.sourceReview.stage, 'stored');
assert.equal(panel.data.snapshot.sourceReview.reviewId, 'TEST::author::2'); assert.equal(panel.data.actions.beginReview, false);
const humanBody = f.records[0].detail.body;
await review(row); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1); assert.equal(f.records[0].detail.body, humanBody);

// Fixed canonical UID navigation is the only accepted document target.
const root = await realpath(await mkdtemp(join(tmpdir(), 'source-review-host-')));
try {
  const uid = f.records[0].uid, file = join(root, '.vault/intents', uid, 'intent.md');
  await mkdir(join(root, '.vault/intents', uid), { recursive: true }); await writeFile(file, 'unchanged human judgments\n');
  const fsSession = new RepositorySession(root, f.client); fsSession.views = views; fsSession.status = session.status;
  const fsOwner = { ...owner, session: fsSession }; provider.repositories.set(root, fsOwner);
  await review({ ...row, owner: fsOwner }); const fsPanel = panels.at(-1); await action(fsPanel, 'openReview');
  assert.deepEqual(opened.at(-1), ['sherpaIntent.open', { scheme: 'file', fsPath: file }]); assert.equal(await readFile(file, 'utf8'), 'unchanged human judgments\n');
  const count = opened.length; await unlink(file); await symlink(join(root, 'outside.md'), file); await action(fsPanel, 'openReview');
  assert.equal(opened.length, count); assert.match(errors.pop(), /safe existing on-disk document/);
  provider.repositories.delete(root);
} finally { await rm(root, { recursive: true, force: true }); }

workspace.isTrusted = false; const before = f.calls.length; await review(row); assert.match(errors.pop(), /Trust this workspace/); assert.equal(f.calls.length, before); workspace.isTrusted = true;
const get = f.client.getReview; f.client.getReview = async () => { throw new Error('lookup failed'); };
await review(row); assert.match(errors.pop(), /lookup failed/); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1); f.client.getReview = get;
f.records.splice(0); f.pair.sourceStatus = 'done'; await review(row); assert.match(errors.pop(), /done, but no retained review matches/);
assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1, 'Source done alone is not pair approval');
const change = f.client.change; f.client.change = async (...args) => { const result = await change(...args); provider.repositories.delete(session.root); return result; };
await review(row); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1);
await action(panel, 'exportJson'); assert.equal(writes.length, 1);
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const menu = manifest.contributes.menus['view/item/context'].find(item => item.command === 'sherpaAtomic.reviewChange');
assert.match(menu.when, /viewItem == atomicChange$/); assert.ok(!manifest.contributes.commands.some(c => c.command === 'sherpaAtomic.reviewView'));
assert.ok(output.some(line => line.includes('completed source review')));
provider.dispose(); assert.ok(panels.every(p => p.disposed));
console.log('Change/source review host passed: completed-first exact-pair reuse, retained judgments, no view menu/generation, explicit pinned opening, fixed UID/export, lookup/cancel/trust/owner/revision/disposal guards.');
