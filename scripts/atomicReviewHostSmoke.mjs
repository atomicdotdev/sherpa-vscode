// Change/source-intent workflow with a VS Code double. File navigation is tested
// only in a disposable root; no actual user repository or publisher is touched.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, writeFile, rm, symlink, unlink, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mock } from 'bun:test';
import { envelope, sourceClient, sourceReviewRecord, sourceSubject, changeBytes } from './sourceReviewFixture.mjs';
import { reviewEnvelope, reviewReport } from './reviewDashboardFixture.mjs';

const commands = new Map(), panels = [], errors = [], notifications = [], progress = [], output = [], writes = [], opened = [];
let provider, target, duringSave, confirmation, reviewChoice, errorChoice, diagnosticsShown = 0;
const disposable = () => ({ dispose() {} });
const workspace = { isTrusted: true, workspaceFolders: [], onDidChangeWorkspaceFolders: disposable, onDidGrantWorkspaceTrust: disposable,
  fs: { writeFile: async (uri, bytes) => writes.push({ uri, bytes }) } };
mock.module('vscode', () => ({
  EventEmitter: class { event = () => disposable(); fire() {} dispose() {} }, ThemeIcon: class { constructor(id) { this.id = id; } },
  TreeItemCollapsibleState: { Expanded: 2, Collapsed: 1 }, ViewColumn: { Active: 1 }, ProgressLocation: { Notification: 15 }, workspace,
  env: { remoteName: 'ssh-remote' },
  Uri: { file: fsPath => ({ scheme: 'file', fsPath }), joinPath: (root, ...parts) => ({ fsPath: join(root?.fsPath || '/extension', ...parts) }) },
  commands: { registerCommand: (id, handler) => { commands.set(id, handler); return disposable(); }, executeCommand: async (...args) => opened.push(args) },
  window: {
    createOutputChannel: () => ({ appendLine: line => output.push(line), show() { diagnosticsShown++; }, dispose() {} }),
    registerTreeDataProvider: (_id, value) => { provider = value; return disposable(); },
    showErrorMessage: async (message, ...actions) => { errors.push(message); notifications.push({ message, actions }); return errorChoice; },
    showQuickPick: async items => items.find(item => item.record?.id === reviewChoice),
    showWarningMessage: async () => confirmation,
    withProgress: async (options, operation) => { progress.push(options); return operation(); }, showSaveDialog: async () => { await duringSave?.(); return target; },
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
const normalCalls = [], status = { view: 'main', files: [] }, history = { entries: [{ hash: { value: changeBytes }, message: 'Recorded implementation' }] };
const generateCalls = [], deletedViews = [];
Object.assign(f.client, { views: { list: async () => { normalCalls.push(['views']); return views; }, switch: () => { throw new Error('Must not switch'); }, delete: async name => { deletedViews.push(name); return { deleted: name }; } },
  status: async () => { normalCalls.push(['status']); return status; }, log: async () => { normalCalls.push(['log']); return history; },
  generateReview: async options => {
    generateCalls.push(options);
    if (options?.change) return { report: envelope('atomic.review.report.v1', sourceSubject(f.pair).report) };
    return { report: reviewEnvelope(reviewReport(options.view)) };
  },
  record: async () => { throw new Error('Must not record'); }, add: async paths => { normalCalls.push(['add', paths]); return { tracked: paths.length, dryRun: false }; } });
const session = new RepositorySession('/repository', f.client); await session.refresh();
const owner = { session, scm: { inputBox: { enabled: true }, count: 0, dispose() {} }, tracked: { resourceStates: [] }, untracked: { resourceStates: [] }, watcher: disposable() };
provider.repositories.set(session.root, owner);
provider.loadConsumer = async () => { throw new Error('Must not discover a CLI/publisher'); };
const review = commands.get('sherpaAtomic.reviewChange'), reviewView = commands.get('sherpaAtomic.reviewView'), viewNodes = provider.getChildren()[0].children[0].children;
assert.ok(review); assert.ok(reviewView);
const rows = await provider.getChildren(viewNodes[0]), row = rows[0];
const draftRows = await provider.getChildren(viewNodes[1]), draftRow = draftRows[0];
assert.equal(row.contextValue, 'atomicChange'); assert.deepEqual(row.changeHash, changeBytes); assert.equal(row.owner, owner);
assert.equal(draftRow.contextValue, 'atomicChange'); assert.equal(draftRow.viewName, 'draft');
assert.deepEqual(await provider.getChildren(row), [], 'A change row is not expanded as another view');
await review(viewNodes[0]); assert.match(errors.pop(), /Select a recorded change/);
await reviewView(viewNodes[0]); assert.match(errors.pop(), /Select a draft view/);
await reviewView(row); assert.match(errors.pop(), /Select a draft view/);
assert.equal(f.calls.length, 0, 'Invalid selection is rejected before probing review support');

// Older baseline SCM stays available; unsupported Review Change stops before
// progress, governance reads, review reads, panels or mutations.
const cachedHistory = owner.viewHistory, tracked = owner.tracked.resourceStates, untracked = owner.untracked.resourceStates;
f.reviewSupport.supported = false;
for (const installedVersion of ['0.22.0', undefined]) {
  f.reviewSupport.installedVersion = installedVersion;
  const beforeCalls = f.calls.length, beforeNormal = normalCalls.length, beforeProgress = progress.length;
  await review(row);
  const message = errors.pop(); assert.match(message, /0\.23\.0/); assert.match(message, /extension host/i); assert.match(message, /restart/i);
  if (installedVersion) assert.ok(message.includes(installedVersion));
  else { assert.match(message, /version.*unknown/i); assert.doesNotMatch(message, /0\.22\./); }
  assert.deepEqual(notifications.at(-1).actions, ['Installation Guide', 'View Diagnostics']);
  assert.deepEqual(f.calls.slice(beforeCalls), [['support']]); assert.equal(normalCalls.length, beforeNormal);
  assert.equal(progress.length, beforeProgress); assert.equal(panels.length, 0); assert.equal(opened.length, 0); assert.equal(writes.length, 0);
  assert.equal(session.status, status); assert.equal(session.history, history); assert.equal(session.views, views); assert.equal(owner.viewHistory, cachedHistory);
  assert.equal(owner.issue, undefined); assert.equal(owner.scm.inputBox.enabled, true); assert.equal(owner.scm.count, 0);
  assert.equal(owner.tracked.resourceStates, tracked); assert.equal(owner.untracked.resourceStates, untracked);
  assert.equal(provider.getChildren()[0].description, 'main');
}
const beforeOrdinary = normalCalls.length, beforeReview = f.calls.length;
status.files.push({ path: 'new.ts', status: 3 });
await commands.get('sherpaAtomic.add')({ owner, atomicPath: 'new.ts' });
status.files.length = 0;
assert.deepEqual(normalCalls.slice(beforeOrdinary), [['add', ['new.ts']], ['status'], ['log'], ['views']]);
await provider.refresh(owner); assert.equal(owner.issue, undefined); assert.equal(owner.scm.inputBox.enabled, true);
assert.equal(session.history, history); assert.equal(f.calls.length, beforeReview, 'SCM refresh/add does not require review support');

const requireSupport = f.client.requireReviewSupport;
f.client.requireReviewSupport = () => { throw Object.assign(new Error('Native runtime load failed'), { code: 'ATOMIC_RUNTIME_LOAD' }); };
await review(row); assert.match(errors.pop(), /Native runtime load failed/); assert.deepEqual(notifications.at(-1).actions, []);
assert.equal(panels.length, 0); assert.equal(progress.length, 0); f.client.requireReviewSupport = requireSupport;

// Native capabilities, not a semver cutoff in the host, authorize this dev build.
f.reviewSupport.supported = true; f.reviewSupport.installedVersion = '0.22.1';
const supportedCalls = f.calls.length;
await review(row); assert.deepEqual(errors, []); assert.equal(panels.length, 1); assert.equal(progress.length, 1);
assert.equal(f.calls[supportedCalls][0], 'support'); assert.equal(f.calls[supportedCalls + 1][0], 'change');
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

// Absence on a draft view enters read-only preview. A separate fixed action + confirmation opens
// the exact subject. Cancelled confirmation does not mutate anything.
f.records.splice(0); f.pair.sourceStatus = 'needs-review'; await review(draftRow);
assert.equal(panels.length, 1); assert.equal(panel.data.snapshot.sourceReview.stage, 'preview'); assert.equal(panel.data.actions.beginReview, true);
const prepared = f.calls.filter(c => c[0] === 'prepare'); assert.equal(prepared.length, 1);
assert.deepEqual(prepared[0].slice(1), [f.pair.sourceId, { change: f.pair.change }]);
await action(panel, 'beginReview'); assert.equal(f.calls.some(c => c[0] === 'open'), false);
confirmation = 'Start review'; await action(panel, 'beginReview'); assert.deepEqual(errors, []);
assert.equal(f.calls.filter(c => c[0] === 'open').length, 1); assert.equal(panel.data.snapshot.sourceReview.stage, 'stored');
assert.equal(panel.data.snapshot.sourceReview.reviewId, 'TEST::author::2'); assert.equal(panel.data.actions.beginReview, false);
const humanBody = f.records[0].detail.body;
await review(draftRow); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1); assert.equal(f.records[0].detail.body, humanBody);
// Refresh analysis on a stored review uses read-only generateReview({ change }), never prepareSourceReview.
const genBeforeRefresh = generateCalls.length;
await action(panel, 'refreshAnalysis');
assert.deepEqual(generateCalls.slice(genBeforeRefresh), [{ change: f.pair.change }]);
assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1);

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

// Recovery actions are explicit: only choosing the guide creates its script-free
// panel; choosing diagnostics does not trigger discovery, RPCs or another review.
f.reviewSupport.supported = false; f.reviewSupport.installedVersion = '0.22.0';
const recoveryPanels = panels.length, recoveryCalls = f.calls.length, recoveryProgress = progress.length;
errorChoice = 'Installation Guide'; await review(row); errors.pop();
assert.equal(panels.length, recoveryPanels + 1); const guide = panels.at(-1);
assert.equal(guide.type, 'sherpaAtomic.installGuide'); assert.equal(guide.options.enableScripts, false);
assert.deepEqual(guide.options.enableCommandUris, ['sherpaAtomic.refresh', 'sherpaAtomic.showOutput']);
assert.match(guide.webview.html, /remote: ssh-remote/); assert.match(guide.webview.html, /fully quit/i);
const beforeDiagnostics = diagnosticsShown; errorChoice = 'View Diagnostics'; await review(row); errors.pop();
assert.equal(diagnosticsShown, beforeDiagnostics + 1); assert.equal(panels.length, recoveryPanels + 1);
assert.equal(progress.length, recoveryProgress); assert.deepEqual(f.calls.slice(recoveryCalls), [['support'], ['support']]);
assert.equal(owner.issue, undefined); assert.equal(session.status, status); assert.equal(session.history, history);
errorChoice = undefined; f.reviewSupport.supported = true;

workspace.isTrusted = false; const before = f.calls.length; await review(row); assert.match(errors.pop(), /Trust this workspace/); await reviewView(viewNodes[1]); assert.match(errors.pop(), /Trust this workspace/); assert.equal(f.calls.length, before); workspace.isTrusted = true;
// Draft view snapshot review: read-only inspection across the full draft view, no review intent created.
const draftNode = viewNodes[1];
assert.equal(draftNode.contextValue, 'atomicDraftView');
const draftGenStart = generateCalls.length;
f.reviewSupport.supported = false; f.reviewSupport.installedVersion = '0.22.0';
await reviewView(draftNode); assert.match(errors.pop(), /0\.23\.0/);
assert.equal(generateCalls.length, draftGenStart, 'Unsupported runtime stops before generateReview');
f.reviewSupport.supported = true;
const panelsBeforeView = panels.length;
await reviewView(draftNode);
assert.deepEqual(generateCalls.slice(draftGenStart), [{ view: 'draft' }]);
assert.equal(panels.length, panelsBeforeView + 1);
const viewPanel = panels.at(-1);
assert.equal(viewPanel.title, 'Atomic Draft Review: draft');
await viewPanel.message({ type: 'review/ready' });
assert.equal(viewPanel.data.snapshot.view, 'draft');
assert.equal(viewPanel.data.snapshot.sourceReview, undefined);
assert.equal(f.calls.some(c => c[0] === 'open' && c[1]?.view === 'draft'), false, 'View snapshot review must stay strictly read-only');
assert.ok(output.some(line => line.includes('read-only draft view review for draft')));

const get = f.client.getReview; f.client.getReview = async () => { throw new Error('lookup failed'); };
await review(row); assert.match(errors.pop(), /lookup failed/); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1); f.client.getReview = get;
// Shared-view or done change with no retained review opens a strictly read-only replay (like a closed PR):
// no prepareSourceReview, no openReview, no Start review button, and no approval claim.
f.records.splice(0); f.pair.sourceStatus = 'done';
const replayGenStart = generateCalls.length, openCallsBeforeReplay = f.calls.filter(c => c[0] === 'open').length;
await review(row);
assert.deepEqual(errors, []);
assert.deepEqual(generateCalls.slice(replayGenStart), [{ change: f.pair.change }]);
assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1, 'Replay must not call prepareSourceReview');
assert.equal(f.calls.filter(c => c[0] === 'open').length, openCallsBeforeReplay, 'Replay must not create review work');
assert.equal(panel.data.snapshot.sourceReview.stage, 'replay');
assert.equal(panel.data.snapshot.sourceReview.signature, 'not-verified');
assert.equal(panel.data.actions.beginReview, false);
assert.equal(panel.data.actions.inspectChange, true);
assert.equal(panel.data.actions.openIntent, true);
assert.ok(panel.data.snapshot.warnings.some(w => w.includes('Read-only replay on shared view')));
assert.ok(panel.data.snapshot.warnings.some(w => w.includes('without implying review approval')));
// Shared-view change even when source intent is still needs-review stays read-only replay.
f.pair.sourceStatus = 'needs-review';
await review(row);
assert.deepEqual(errors, []);
assert.equal(panel.data.snapshot.sourceReview.stage, 'replay');
assert.equal(panel.data.actions.beginReview, false);
assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1);
// Shared-view change without a governing plan_id opens read-only replay with no invented authorship.
const origChange = f.client.change;
f.client.change = async (...args) => {
  const res = await origChange(...args);
  res.intentContext.status = 'missing'; delete res.intentContext.planId; res.intentContext.plans = [];
  return res;
};
const panelsBeforeUnlinked = panels.length;
await review(row);
assert.deepEqual(errors, []);
assert.equal(panels.length, panelsBeforeUnlinked + 1);
const unlinkedPanel = panels.at(-1);
await unlinkedPanel.message({ type: 'review/ready' });
assert.equal(unlinkedPanel.title, `Atomic Review Replay: ${f.pair.change.slice(0, 12)}`);
assert.equal(unlinkedPanel.data.snapshot.sourceReview.stage, 'replay');
assert.equal(unlinkedPanel.data.snapshot.sourceReview.sourceId, '');
assert.equal(unlinkedPanel.data.actions.beginReview, false);
assert.equal(unlinkedPanel.data.actions.openIntent, false);
f.client.change = origChange;
const change = f.client.change; f.client.change = async (...args) => { const result = await change(...args); provider.repositories.delete(session.root); return result; };
await review(row); assert.equal(f.calls.filter(c => c[0] === 'prepare').length, 1);
await action(panel, 'exportJson'); assert.equal(writes.length, 1);
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const menu = manifest.contributes.menus['view/item/context'].find(item => item.command === 'sherpaAtomic.reviewChange');
const viewMenu = manifest.contributes.menus['view/item/context'].find(item => item.command === 'sherpaAtomic.reviewView');
const deleteDraftMenu = manifest.contributes.menus['view/item/context'].find(item => item.command === 'sherpaAtomic.deleteView' && item.when.includes('atomicDraftView'));
assert.match(menu.when, /viewItem == atomicChange$/);
assert.ok(viewMenu, 'Manifest must expose Review View Snapshot in view/item/context');
assert.match(viewMenu.when, /viewItem == atomicDraftView$/);
assert.ok(deleteDraftMenu, 'Manifest must expose Delete View on draft views in view/item/context');
assert.ok(manifest.contributes.commands.some(c => c.command === 'sherpaAtomic.reviewView'));

// Delete View directly from a draft view node: rejects shared/current views, respects cancel, deletes on confirmation.
const deleteView = commands.get('sherpaAtomic.deleteView');
provider.repositories.set(session.root, owner);
await deleteView(viewNodes[0]); assert.match(errors.pop(), /Only draft views can be deleted/);
assert.deepEqual(deletedViews, []);
views.views[1].current = true;
await deleteView(draftNode); assert.match(errors.pop(), /Switch to another view before deleting/);
assert.deepEqual(deletedViews, []);
views.views[1].current = false;
confirmation = undefined;
await deleteView(draftNode); assert.deepEqual(deletedViews, []);
confirmation = 'Delete View';
await deleteView(draftNode); assert.deepEqual(deletedViews, ['draft']);
confirmation = undefined;
assert.ok(output.some(line => line.includes('completed source review')));
provider.dispose(); assert.ok(panels.every(p => p.disposed));
console.log('Change/source + draft view snapshot review host passed: feature-scoped runtime gate/recovery, intact baseline SCM, capable development runtime, completed-first exact-pair reuse, retained judgments, explicit pinned opening, read-only draft view snapshot inspection, fixed UID/export, lookup/cancel/trust/owner/revision/disposal guards.');
