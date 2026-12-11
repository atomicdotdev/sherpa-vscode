// Isolated host-module test: no native runtime, credentials or network requests.
import assert from 'node:assert/strict';
import { mock } from 'bun:test';

const commands = new Map(), stored = new Map(), calls = [], errors = [], prompts = [];
let provider, inputs = [], fail = false, trusted = true;
const disposable = () => ({ dispose() {} });
class EventEmitter { event = () => disposable(); fire() {} dispose() {} }
mock.module('vscode', () => ({
  EventEmitter,
  commands: { registerCommand: (id, handler) => { commands.set(id, handler); return disposable(); } },
  workspace: { get isTrusted() { return trusted; }, workspaceFolders: [], onDidChangeWorkspaceFolders: disposable, onDidGrantWorkspaceTrust: disposable },
  window: {
    createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }),
    registerTreeDataProvider: (_id, value) => { provider = value; return disposable(); },
    showInputBox: async (options) => {
      assert.ok(inputs.length, 'unexpected extra identity screen');
      prompts.push(options);
      const value = inputs.shift();
      if (value !== undefined && options.validateInput) assert.equal(await options.validateInput(value), undefined);
      return value;
    },
    showQuickPick: async (items) => {
      if (typeof items[0] === 'string') return 'local';
      throw new Error('An identity confirmation QuickPick must not appear');
    },
    showErrorMessage: async (message) => { errors.push(message); }
  }
}));
const { registerAtomicSourceControl } = await import('../src/atomic/sourceControl.ts');
const { RepositorySession } = await import('../src/atomic/model.ts');
function activate(root = '/repository', preview) {
  registerAtomicSourceControl({ subscriptions: [], extensionUri: { fsPath: '/extension' }, extensionPath: '/extension',
    workspaceState: { get: (key) => stored.get(key), update: async (key, value) => {
      if (value === undefined) stored.delete(key); else stored.set(key, value);
    } } });
  const client = {
    previewSyncIdentity: preview,
    push: async (options) => { calls.push(['push', options]); if (fail) throw new Error('UNAUTHORIZED');
      return { pushedChanges: 1, report: { views: [], viewsDeclared: 1, remoteName: 'origin' } }; },
    pull: async (options) => { calls.push(['pull', options]); return { appliedChanges: 0,
      report: { changesFailed: 0, changesDownloaded: 0, localView: 'local' } }; }
  };
  const session = new RepositorySession(root, client);
  session.status = { view: 'local', files: [] };
  session.views = { views: [{ name: 'local' }] };
  const owner = { session };
  provider.repositories.set(root, owner);
  // Command wiring is under test; queue/dirty-document safety is covered separately.
  provider.runOperation = async (_owner, _label, operation) => operation();
  return { owner };
}

let { owner } = activate();
inputs = [' remote-view ', ' origin ', ' continuouslee '];
await commands.get('sherpaAtomic.push')({ owner });
assert.deepEqual(calls.at(-1), ['push', { remote: 'origin', fromView: 'local', toView: 'remote-view', identity: 'continuouslee' }]);
assert.equal(prompts.at(-1).value, '');

// A fresh provider uses persisted workspace state rather than in-memory selection.
({ owner } = activate());
inputs = ['origin', ' remote-view ', 'continuouslee'];
await commands.get('sherpaAtomic.pull')({ owner });
assert.equal(prompts.at(-1).value, 'continuouslee');
assert.deepEqual(calls.at(-1), ['pull', { remote: 'origin', fromView: 'remote-view', toView: 'local', identity: 'continuouslee' }]);

for (const command of ['push', 'pull']) {
  const count = calls.length;
  inputs = command === 'push' ? ['remote-view', 'origin', undefined] : ['origin', 'remote-view', undefined];
  await commands.get(`sherpaAtomic.${command}`)({ owner });
  assert.equal(calls.length, count, 'cancel must not call native sync');
  assert.equal([...stored.values()][0], 'continuouslee');
}

inputs = ['remote-view', 'origin', '  '];
await commands.get('sherpaAtomic.push')({ owner });
assert.ok(!('identity' in calls.at(-1)[1]), 'blank input preserves native identity resolution');
assert.equal(stored.size, 0);

fail = true;
const count = calls.length;
inputs = ['remote-view', 'origin', 'reviewer'];
await commands.get('sherpaAtomic.push')({ owner });
assert.equal(calls.length, count + 1, 'denied push must never retry as another identity');
assert.equal(calls.at(-1)[1].identity, 'reviewer');
assert.match(errors.at(-1), /UNAUTHORIZED/);
assert.equal(inputs.length, 0);

fail = false;
stored.clear();
const previewCalls = [];
({ owner } = activate('/native-preview', async (options) => {
  previewCalls.push(options);
  return { identityName: 'effective-native-human', source: 'server_identity', sourceDetail: 'atomic.storage', status: 'available', detail: 'Server access not checked.', interactiveUser: true };
}));
inputs = ['remote-view', ' origin ', 'effective-native-human'];
await commands.get('sherpaAtomic.push')({ owner });
assert.deepEqual(previewCalls[0], { remote: 'origin', interactiveUser: true });
assert.ok(previewCalls.slice(1).every(p => p.identity === 'effective-native-human' && p.interactiveUser === true));
assert.equal(prompts.at(-1).value, 'effective-native-human');
assert.equal(calls.at(-1)[1].identity, 'effective-native-human', 'push pins the displayed principal');
assert.equal(stored.size, 0, 'native defaults are not persisted as explicit user overrides');
assert.equal(inputs.length, 0);
const previewsBefore = previewCalls.length, syncsBefore = calls.length;
trusted = false;
inputs = ['remote-view', 'origin'];
await commands.get('sherpaAtomic.push')({ owner });
assert.equal(previewCalls.length, previewsBefore, 'untrusted workspace must not read local identity metadata');
assert.equal(calls.length, syncsBefore);
assert.match(errors.at(-1), /Trust this workspace/);
trusted = true;
provider.repositories.clear();
inputs = ['remote-view', 'origin'];
await commands.get('sherpaAtomic.push')({ owner });
assert.equal(previewCalls.length, previewsBefore, 'closed repository must not preview identities');
assert.equal(calls.length, syncsBefore);
console.log('SCM sync identity host smoke passed: push/pull forwarding, restart persistence, blank, cancellation and no privilege fallback.');
