// Host-module smoke with a VS Code API double; not an Electron/installed-extension test.
// Everything below the VS Code API is real: the extension starts a real process for the Atomic CLI
// (a stand-in that signs with a real Ed25519 key) and makes real HTTP requests to a local server
// that verifies the token the way Atomic Storage does before answering.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { chmod, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mock } from 'bun:test';
import { base32, intentList, usageReport, verifyToken } from './serverInsightsFixture.mjs';

const scratch = await mkdtemp(join(tmpdir(), 'sherpa-insights-'));
const commands = new Map(), panels = [], telemetry = [];
let provider, trusted = true;
const disposable = () => ({ dispose() {} });
class EventEmitter { event = () => disposable(); fire() {} dispose() {} }
// Adoption events are counted by name only; the smoke records which ones the host counts, in order.
mock.module('../src/telemetry.ts', () => ({ trackTelemetry: (event) => { telemetry.push(event); }, initializeTelemetry() {} }));
/** The events counted since `mark`, once the host has had a turn to count them. */
const counted = async (mark) => { await new Promise((resolve) => setTimeout(resolve, 20)); return telemetry.slice(mark); };
mock.module('vscode', () => ({
  EventEmitter, ThemeIcon: class { constructor(id) { this.id = id; } }, TreeItemCollapsibleState: { Expanded: 2, Collapsed: 1 }, ViewColumn: { Active: 1, Beside: 2 },
  Uri: { file: (fsPath) => ({ fsPath }), joinPath: (base, ...parts) => ({ fsPath: [base.fsPath, ...parts].join('/') }) },
  commands: { registerCommand: (id, handler) => { commands.set(id, handler); return disposable(); }, executeCommand: async () => {} },
  workspace: { get isTrusted() { return trusted; }, workspaceFolders: [], onDidChangeWorkspaceFolders: disposable, onDidGrantWorkspaceTrust: disposable },
  window: {
    createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }),
    registerTreeDataProvider: (_id, value) => { provider = value; return disposable(); }, showErrorMessage: (message) => { throw new Error(message); },
    createWebviewPanel: () => {
      let receive; const events = [], waiting = [];
      const panel = { title: '', visible: true, holdNextProject: false, releaseProject: undefined, reveal() {}, dispose() {}, onDidDispose: () => disposable(), events,
        webview: { asWebviewUri: (uri) => uri.fsPath, cspSource: 'vscode-webview:',
          onDidReceiveMessage: (handler) => { receive = handler; return disposable(); },
          postMessage: (event) => {
            events.push(event); waiting.splice(0).forEach((check) => check());
            if (event.type === 'project' && panel.holdNextProject) {
              panel.holdNextProject = false;
              const { promise, resolve } = Promise.withResolvers();
              panel.releaseProject = () => resolve(true);
              return promise;
            }
            return Promise.resolve(true);
          } },
        receive: (message) => receive(message),
        /** Resolves with the first event at or after `from` that matches. */
        next: (match, from = 0) => new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(`no matching event; saw ${JSON.stringify(events.slice(from).map((e) => [e.type, e.state?.status]))}`)), 5000);
          const check = () => {
            const found = events.slice(from).find(match);
            if (found) { clearTimeout(timer); resolve(found); } else waiting.push(check);
          };
          check();
        }) };
      panels.push(panel); return panel;
    }
  }
}));

try {
  // A stand-in Atomic installation: the CLI beside the library the runtime resolver points at.
  const runtime = join(scratch, 'runtime'), extension = join(scratch, 'extension');
  await mkdir(runtime, { recursive: true }); await mkdir(join(extension, 'dist', 'nodeatomic'), { recursive: true });
  await writeFile(join(runtime, 'libatomic.dylib'), '');
  const cliLog = join(scratch, 'cli.log');
  await writeFile(join(runtime, 'atomic'), `#!${process.execPath}
const { generateKeyPairSync, createPrivateKey, sign } = require('node:crypto');
const fs = require('node:fs'), path = require('node:path');
const keyFile = path.join(__dirname, 'owner.key');
if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, generateKeyPairSync('ed25519').privateKey.export({ format: 'pem', type: 'pkcs8' }));
const privateKey = createPrivateKey(fs.readFileSync(keyFile));
const raw = require('node:crypto').createPublicKey(privateKey).export({ format: 'der', type: 'spki' }).subarray(-32);
${base32.toString()}
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(cliLog)}, JSON.stringify({ args, cwd: process.cwd() }) + '\\n');
if (args[0] === 'identity' && args[1] === 'show' && args[2] === 'owner') {
  console.log(JSON.stringify({ name: 'owner', type: 'user', is_expired: false, public_key: base32(raw) }));
} else if (args[0] === 'identity' && args[1] === 'sign' && args[args.indexOf('--identity') + 1] === 'owner') {
  const input = fs.readFileSync(0);
  console.log(JSON.stringify({ alg: 'ed25519', identity: 'owner', public_key: base32(raw), signature: sign(null, input, privateKey).toString('base64') }));
} else { console.error("✗ Identity not found"); process.exit(3); }
`);
  await chmod(join(runtime, 'atomic'), 0o755);
  await writeFile(join(extension, 'dist', 'nodeatomic', 'index.mjs'),
    `export const resolveRuntime = () => ({ path: ${JSON.stringify(join(runtime, 'libatomic.dylib'))} });\nexport const openRepository = async () => { throw new Error('not used'); };\n`);

  // A stand-in server: answers only a correctly signed, unexpired token, like Atomic Storage.
  const requests = [];
  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const entry = { path: url.pathname + url.search };
    requests.push(entry);
    const send = (status, body) => { response.writeHead(status, { 'content-type': 'application/json' }); response.end(JSON.stringify(body)); };
    try { entry.token = verifyToken(/^Bearer (.+)$/.exec(request.headers.authorization ?? '')?.[1]); }
    catch { send(401, { code: 'UNAUTHORIZED', message: 'Insights are read with an identity: send its Bearer token' }); return; }
    if (url.pathname === '/workspaces/platform/projects/web-app/usage') send(200, { success: true, data: usageReport(url.searchParams.get('view') ?? 'dev') });
    else if (url.pathname === '/workspaces/platform/projects/web-app/intents') send(200, { success: true, data: intentList() });
    else send(404, { code: 'PROJECT_NOT_FOUND', message: 'Not found.' });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  const { registerAtomicSourceControl } = await import('../src/atomic/sourceControl.ts');
  const { RepositorySession } = await import('../src/atomic/model.ts');
  registerAtomicSourceControl({ subscriptions: [], extensionUri: { fsPath: extension }, extensionPath: extension });

  const views = { views: [{ name: 'dev', scope: 2, current: true, changeCount: 12 },
    { name: 'draft-feature', scope: 1, changeCount: 13, ownChangeCount: 1, inheritedChangeCount: 12, parent: 'dev' }] };
  const previews = [];
  let remotes = [{ name: 'origin', url: `${origin}/workspaces/platform/projects/web-app/code`, default: true }];
  const client = { status: async () => ({ view: 'dev', files: [] }), views: { list: async () => views },
    log: async () => ({ entries: [] }), vault: {}, remotes: { list: async () => ({ remotes }) },
    previewSyncIdentity: async (options) => { previews.push(options); return { identityName: 'owner', status: 'available', interactiveUser: true }; } };
  const session = new RepositorySession(join(scratch, 'web-app'), client); session.status = { view: 'dev', files: [] }; session.views = views;
  await mkdir(session.root);
  const owner = { session, scm: {}, tracked: {}, untracked: {}, watcher: disposable() };
  provider.repositories.set(session.root, owner);

  // 1. Clicking the project opens its page and reads the project snapshot.
  const projectNode = provider.getChildren()[0];
  assert.equal(projectNode.command.command, 'sherpaAtomic.openProject');
  assert.match(projectNode.tooltip, /insights/);
  await commands.get(projectNode.command.command)(...projectNode.command.arguments);
  assert.equal(panels.length, 1);
  const panel = panels[0];
  panel.receive({ action: 'ready' });
  const ready = (target) => (event) => event.type === 'serverInsights' && event.state.status === 'ready' && !event.state.refreshing
    && JSON.stringify(event.target) === JSON.stringify(target);
  const project = await panel.next(ready({ scope: 'project' }));
  assert.deepEqual(panel.events.slice(0, 2).map((event) => [event.type, event.state?.status]), [['project', undefined], ['serverInsights', 'loading']]);
  assert.equal(panel.events[0].repository, 'web-app'); assert.equal(panel.title, 'Atomic Project: web-app');
  assert.equal(project.state.snapshot.total.costMicroUsd, 1_242_414);
  assert.deepEqual(await counted(0), ['sherpa.project_opened', 'sherpa.project_insights_opened']);
  assert.deepEqual(project.state.snapshot.work, { intents: 3, inProgress: 1, done: 1, sessions: 3,
    usage: { records: 3, costMicroUsd: 1_242_414, tokens: { input: 61_500, output: 9_420, reasoning: 0, cacheRead: 0, cacheWrite: 0, total: 70_920 } } });
  assert.deepEqual(requests.map((request) => request.path).sort(), ['/workspaces/platform/projects/web-app/intents?all_views=true', '/workspaces/platform/projects/web-app/usage']);
  assert.deepEqual(previews, [{ remote: 'origin', interactiveUser: true }]);
  // The token the server accepted: signed by the CLI's key, for this server, five minutes long.
  const { header, claims } = requests[0].token;
  assert.equal(claims.sub, header.kid); assert.equal(claims.aud, origin); assert.equal(claims.exp - claims.iat, 300);
  // Nothing sensitive reaches the webview.
  assert.ok(!JSON.stringify(panel.events).includes(header.kid)); assert.ok(!/Bearer|eyJ/.test(JSON.stringify(panel.events)));
  // The CLI was the one beside the selected runtime, run in the repository, once per command.
  const { readFile } = await import('node:fs/promises');
  const cliCalls = async () => (await readFile(cliLog, 'utf8')).trim().split('\n').map((line) => JSON.parse(line));
  const { realpath } = await import('node:fs/promises');
  assert.deepEqual((await cliCalls()).map((call) => call.args.slice(0, 2).join(' ')), ['identity show', 'identity sign']);
  assert.equal(await realpath((await cliCalls())[0].cwd), await realpath(session.root));

  // 2. Clicking a shared view shows that view's snapshot; the token is reused (no new process).
  const viewNodes = projectNode.children.find((node) => node.label === 'Views').children;
  const shared = viewNodes.find((node) => node.label === 'dev'), draft = viewNodes.find((node) => node.label === 'draft-feature');
  let from = panel.events.length, mark = telemetry.length;
  await commands.get(shared.command.command)(...shared.command.arguments);
  const view = await panel.next(ready({ scope: 'view', view: 'dev' }), from);
  assert.deepEqual(await counted(mark), ['sherpa.history_opened', 'sherpa.view_insights_opened']);
  const order = panel.events.slice(from).map((event) => event.type);
  assert.ok(order.indexOf('state') !== -1 && order.indexOf('state') < order.indexOf('serverInsights'), `state must precede the snapshot: ${order}`);
  assert.equal(view.state.snapshot.view, 'dev'); assert.equal(view.state.snapshot.work, undefined);
  assert.equal(requests.at(-1).path, '/workspaces/platform/projects/web-app/usage?view=dev');
  assert.equal((await cliCalls()).length, 2);
  assert.equal(panel.title, 'Atomic Changes: dev');

  // 3. A draft view never asks the server.
  from = panel.events.length; mark = telemetry.length; const before = requests.length;
  await commands.get(draft.command.command)(...draft.command.arguments);
  await panel.next((event) => event.type === 'state' && event.state.view === 'draft-feature', from);
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.equal(requests.length, before); assert.ok(!panel.events.slice(from).some((event) => event.type === 'serverInsights'));
  assert.deepEqual(await counted(mark), ['sherpa.history_opened']);

  // 4. Coming back within a minute is answered from memory; Refresh asks the server again.
  from = panel.events.length; mark = telemetry.length;
  await commands.get(shared.command.command)(...shared.command.arguments);
  await panel.next(ready({ scope: 'view', view: 'dev' }), from);
  assert.equal(requests.length, before);
  assert.ok(!panel.events.slice(from).some((event) => event.type === 'serverInsights' && event.state.status === 'loading'));
  assert.deepEqual(await counted(mark), ['sherpa.history_opened', 'sherpa.view_insights_opened']);
  from = panel.events.length; mark = telemetry.length;
  panel.receive({ action: 'refresh' });
  await panel.next((event) => event.type === 'serverInsights' && event.state.status === 'ready' && event.state.refreshing, from);
  await panel.next(ready({ scope: 'view', view: 'dev' }), from);
  assert.equal(requests.length, before + 1);
  // The numbers already on screen while the newer ones are read do not count; the newly read ones do, once.
  assert.deepEqual(await counted(mark), ['sherpa.insights_refreshed']);

  // 5. Refresh on the project page stays on the project page.
  from = panel.events.length; mark = telemetry.length;
  await commands.get(projectNode.command.command)(...projectNode.command.arguments);
  await panel.next(ready({ scope: 'project' }), from);
  assert.deepEqual(await counted(mark), ['sherpa.project_opened', 'sherpa.project_insights_opened']);
  from = panel.events.length; mark = telemetry.length; const beforeProject = requests.length;
  panel.receive({ action: 'refresh' });
  await panel.next(ready({ scope: 'project' }), from + 1);
  assert.equal(requests.length, beforeProject + 2);
  assert.deepEqual(await counted(mark), ['sherpa.insights_refreshed']);
  mark = telemetry.length;
  assert.ok(!panel.events.slice(from).some((event) => event.type === 'state' || event.type === 'busy'), 'the project page must not turn into a view');
  // A repository refresh in the background must not replace the project page either.
  from = panel.events.length; owner.graph.invalidate();
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.deepEqual(panel.events.slice(from), []);

  // After a push the snapshot on screen is read again without a click, and not from memory.
  from = panel.events.length; const beforePush = requests.length;
  owner.insights.invalidate(); owner.graph.serverChanged();
  await panel.next(ready({ scope: 'project' }), from);
  assert.equal(requests.length, beforePush + 2);
  // Neither a background refresh nor a re-read after a push is something the person did.
  assert.deepEqual(await counted(mark), []);
  // With a draft view on screen there is no snapshot, so a push asks the server nothing.
  from = panel.events.length;
  await commands.get(draft.command.command)(...draft.command.arguments);
  await panel.next((event) => event.type === 'state' && event.state.view === 'draft-feature', from);
  from = panel.events.length; const beforeDraftPush = requests.length;
  owner.insights.invalidate(); owner.graph.serverChanged();
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.equal(requests.length, beforeDraftPush); assert.deepEqual(panel.events.slice(from), []);

  // Clicking the repository and then a draft view before the project postMessage ack resolves must not
  // start project insights or leave a project target behind for the next push to refresh.
  panel.holdNextProject = true;
  from = panel.events.length; const beforeSlowAck = requests.length, beforeSlowTelemetry = telemetry.length;
  await commands.get(projectNode.command.command)(...projectNode.command.arguments);
  await new Promise((resolve) => setTimeout(resolve, 30));
  await commands.get(draft.command.command)(...draft.command.arguments);
  await panel.next((event) => event.type === 'state' && event.state.view === 'draft-feature', from);
  panel.releaseProject();
  await new Promise((resolve) => setTimeout(resolve, 100));
  owner.insights.invalidate(); owner.graph.serverChanged();
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.equal(requests.length, beforeSlowAck, 'a draft view must not fetch insights after an abandoned project page');
  assert.ok(!panel.events.slice(from).some((event) => event.type === 'serverInsights' && event.target?.scope === 'project'));
  assert.ok(!telemetry.slice(beforeSlowTelemetry).includes('sherpa.project_opened'));

  // 6. A remote that is not a project on a server says so and sends nothing.
  remotes = [{ name: 'origin', url: 'https://github.com/acme/web-app.git' }];
  from = panel.events.length; mark = telemetry.length; const beforeRemote = requests.length;
  await commands.get(shared.command.command)(...shared.command.arguments);
  const unavailable = await panel.next((event) => event.type === 'serverInsights' && event.state.status === 'unavailable', from);
  assert.equal(unavailable.state.reason, 'not-a-project'); assert.equal(requests.length, beforeRemote);
  // The view opened, but no insights were shown: only the view is counted.
  assert.deepEqual(await counted(mark), ['sherpa.history_opened']);

  // 7. An untrusted workspace reads nothing.
  remotes = [{ name: 'origin', url: `${origin}/workspaces/platform/projects/web-app/code`, default: true }];
  trusted = false; from = panel.events.length; mark = telemetry.length;
  await assert.rejects(async () => commands.get(projectNode.command.command)(...projectNode.command.arguments), /Trust this workspace/);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(requests.length, beforeRemote); assert.deepEqual(panel.events.slice(from), []);
  assert.deepEqual(await counted(mark), []);

  server.close();
  console.log(`Server-insights host smoke passed: project and shared-view snapshots over real HTTP with a CLI-signed token (${requests.length} requests, ${(await cliCalls()).length} CLI calls), draft views silent, memory and Refresh, untrusted workspace silent.`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
