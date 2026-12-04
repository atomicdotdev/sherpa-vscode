import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, realpath, rm, unlink, symlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { mock } from 'bun:test';
import { criterionHref } from '../src/shared/criterionReference.ts';

const disposable = () => ({ dispose() {} }), warnings = [], textDocuments = [], commands = [];
let execute = async () => {};
class Emitter { event = () => disposable(); fire() {} dispose() {} }
function uri(file, fragment = '') {
  return { scheme: 'file', fsPath: file, path: file, authority: '', query: '', fragment,
    toString: () => pathToFileURL(file).href + (fragment ? `#${fragment}` : ''),
    with: options => uri(file, options.fragment ?? fragment) };
}
const workspace = { textDocuments, workspaceFolders: [], isTrusted: true,
  getWorkspaceFolder: () => undefined, getConfiguration: () => ({ get: (_key, fallback) => fallback, inspect: () => undefined, update: async () => {} }),
  onDidChangeTextDocument: disposable, onDidCloseTextDocument: disposable, onDidSaveTextDocument: disposable,
};
mock.module('vscode', () => ({ EventEmitter: Emitter, Uri: { file: uri, parse: value => uri(new URL(value).pathname) },
  workspace, ColorThemeKind: { Light: 1, Dark: 2, HighContrast: 3, HighContrastLight: 4 },
  window: { activeColorTheme: { kind: 2 }, visibleTextEditors: [], tabGroups: { all: [] }, showWarningMessage: message => warnings.push(message),
    onDidChangeTextEditorSelection: disposable, onDidChangeActiveTextEditor: disposable, onDidChangeVisibleTextEditors: disposable },
  languages: { getDiagnostics: () => [], onDidChangeDiagnostics: disposable },
  extensions: { getExtension: () => undefined },
  commands: { executeCommand: async (...args) => { commands.push(args); return execute(...args); } },
  env: { appName: 'Catalyst' },
}));
const { resolveCriterionDestination } = await import('../src/extension/criterionNavigation.ts');
const { createPanelSessionController } = await import('../src/extension/panelSession.ts');
const { MarkdownWebviewProvider } = await import('../src/extension.ts');
const sourceUid = '01M8T17H8WWBA4Z0YQ3MF9WZ6P', reviewUid = '01M8S35CKZ3NC20XEBSR72VMGT', id = `${sourceUid}-ac-1`, reference = `urn:atomic:ac:${id}`;
const header = uid => `---\nentry_type: intent\nuid: ${uid}\nid: TEST::author::1\ntitle: Navigation fixture\nstatus: done\n---\n`;
const source = header(sourceUid) + `:::acceptance-criterion{#${id} status=met verifiedBy=fixture evidence=retained}\nOriginal criterion.\n:::\n`;
const review = header(reviewUid) + `:::task{#review-task status=done criteria=${reference}}\nInspect it.\n::review-card{intent=urn:atomic:intent:${sourceUid} criterion=${reference} card=pinned result=pin outcome=met}\n:::\n`;
const scratch = await realpath(await mkdtemp(join(tmpdir(), 'atomic-criterion-nav-')));
try {
  const sourceFile = join(scratch, '.vault/intents', sourceUid, 'intent.md'), reviewFile = join(scratch, '.vault/intents', reviewUid, 'intent.md');
  await mkdir(join(scratch, '.vault/intents', sourceUid), { recursive: true }); await mkdir(join(scratch, '.vault/intents', reviewUid), { recursive: true });
  await writeFile(sourceFile, source); await writeFile(reviewFile, review);
  const destination = await resolveCriterionDestination(uri(reviewFile), review, id);
  assert.equal(destination.uri.fsPath, sourceFile); assert.equal(destination.criterion, id);
  assert.equal(await readFile(sourceFile, 'utf8'), source); assert.equal(await readFile(reviewFile, 'utf8'), review);
  for (const invalid of [header(reviewUid) + `\`\`\`md\n${review.slice(header(reviewUid).length)}\`\`\`\n`, header(reviewUid) + reference]) {
    await assert.rejects(resolveCriterionDestination(uri(reviewFile), invalid, id), /not referenced/);
  }
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review, '../escape'), /valid criterion/);
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review.replace(`intent=urn:atomic:intent:${sourceUid}`, `intent=urn:atomic:intent:${reviewUid}`), id), /ambiguous/);
  const missing = header(sourceUid) + ':::why\nOnly an unsaved description.\n:::\n';
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review, id, () => missing), /no longer present/);
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review, id, () => source + source.slice(header(sourceUid).length)), /duplicate/);
  const alias = join(scratch, 'alias'); await symlink(scratch, alias);
  textDocuments.push({ uri: uri(join(alias, '.vault/intents', sourceUid, 'intent.md')), getText: () => missing });
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review, id), /no longer present/); textDocuments.splice(0);
  await unlink(sourceFile); await writeFile(join(scratch, 'outside.md'), source); await symlink(join(scratch, 'outside.md'), sourceFile);
  await assert.rejects(resolveCriterionDestination(uri(reviewFile), review, id), /safe existing/);
  await unlink(sourceFile); await writeFile(sourceFile, source);

  const messages = [], panel = { active: true, visible: true,
    webview: { postMessage: async message => { messages.push(message); return true; }, onDidReceiveMessage: disposable },
    onDidDispose: disposable, onDidChangeViewState: disposable, reveal() { this.reveals = (this.reveals || 0) + 1; } };
  let mutationCalls = 0;
  const document = { uri: uri(sourceFile), version: 1, lineCount: source.split('\n').length, getText: () => source, onDidChangeContent: disposable,
    applyReplacements: () => { mutationCalls++; }, replaceFull: () => { mutationCalls++; }, isSynchronized: false };
  const memory = { get: (_key, fallback) => fallback, update: async () => {} }, context = { subscriptions: [], workspaceState: memory, globalState: memory };
  const controller = createPanelSessionController({ panel, document, documentUri: document.uri, context, agentReviewHandoff: {},
    onExportDocument: async () => {}, getFindOptions: () => ({ wholeWord: false, caseSensitive: false }), setFindOptions: async () => {}, setOutlineVisible: async () => {},
    onPanelActivated() {}, onPanelViewStateChanged() {}, onPanelDisposed() {}, onOpenCriterion: async value => { commands.push(['criterion', value]); } });
  await controller.session.revealCriterion(reference); assert.equal(messages.length, 0);
  await controller.handleMessage({ type: 'ready' });
  assert.deepEqual(messages.map(m => m.type), ['init', 'revealCriterion']); assert.equal(messages[1].criterion, id);
  await controller.session.revealCriterion(id); assert.equal(messages.filter(m => m.type === 'revealCriterion').length, 2, 'Repeated clicks reveal again');
  await controller.handleMessage({ type: 'openLink', href: criterionHref(reference) }); assert.deepEqual(commands.pop(), ['criterion', id]);
  await controller.handleMessage({ type: 'openLink', href: 'atomic-criterion:%ZZ' }); assert.match(warnings.pop(), /invalid/);
  await controller.handleMessage({ type: 'criterionNavigationResult', criterion: id, found: false }); assert.match(warnings.pop(), /no longer available/);
  const racing = [], params = { panel, document, documentUri: document.uri, context, agentReviewHandoff: {}, onExportDocument: async () => {},
    getFindOptions: () => ({ wholeWord: false, caseSensitive: false }), setFindOptions: async () => {}, setOutlineVisible: async () => {}, onPanelActivated() {}, onPanelViewStateChanged() {}, onPanelDisposed() {} };
  let releaseInit;
  const racePanel = { ...panel, webview: { ...panel.webview, postMessage: message => { racing.push(message); return message.type === 'init' ? new Promise(resolve => { releaseInit = resolve; }) : Promise.resolve(true); } } };
  const race = createPanelSessionController({ ...params, panel: racePanel });
  const ready = race.handleMessage({ type: 'ready' }), first = race.session.revealCriterion(id), last = race.session.revealCriterion(`${sourceUid}-ac-2`);
  assert.equal(racing.filter(m => m.type === 'init').length, 1, 'Init is delivered once during concurrent reveal requests');
  releaseInit(true); await Promise.all([ready, first, last]);
  assert.deepEqual(racing.filter(m => m.type === 'revealCriterion').map(m => m.criterion), [`${sourceUid}-ac-2`]); race.dispose();
  let acceptsReveal = false;
  const retried = [], retryPanel = { ...panel, webview: { ...panel.webview, postMessage: async message => { retried.push(message); return message.type !== 'revealCriterion' || acceptsReveal; } } };
  const retry = createPanelSessionController({ ...params, panel: retryPanel });
  await retry.handleMessage({ type: 'ready' }); await retry.session.revealCriterion(id); acceptsReveal = true; await retry.handleMessage({ type: 'ready' });
  assert.equal(retried.filter(m => m.type === 'init').length, 1); assert.deepEqual(retried.filter(m => m.type === 'revealCriterion').map(m => m.criterion), [id, id]); retry.dispose();
  const provider = new MarkdownWebviewProvider(context, {});
  provider.panelSessions.set(panel, controller.session);
  const beforeCommands = commands.length; await provider.openCriterion(uri(sourceFile), id);
  assert.equal(panel.reveals, 1); assert.equal(commands.length, beforeCommands); assert.equal(mutationCalls, 0);
  await provider.openCriterion(uri(join(alias, '.vault/intents', sourceUid, 'intent.md')), id);
  assert.equal(panel.reveals, 2); assert.equal(commands.length, beforeCommands, 'Aliases reuse the same open target model');
  provider.panelSessions.delete(panel);
  const freshMessages = [], freshPanel = { ...panel, reveal() {}, webview: { ...panel.webview } };
  execute = async (name, target) => {
    if (name === 'sherpaIntent.open') provider.panelSessions.set(freshPanel, { ...controller.session, panel: freshPanel, documentUri: target, revealCriterion: async value => freshMessages.push(value) });
  };
  await provider.openCriterion(uri(sourceFile), id); assert.deepEqual(freshMessages, [id]);
  assert.equal(provider.pendingCriteria.size, 0);
  assert.equal(commands.at(-1)[0], 'sherpaIntent.open'); assert.equal(commands.at(-1)[1].fragment, '', 'Opening cannot create fragment-keyed duplicate documents');
  assert.equal(mutationCalls, 0); assert.equal(await readFile(sourceFile, 'utf8'), source); assert.equal(await readFile(reviewFile, 'utf8'), review);
  controller.dispose(); const count = messages.length; await controller.session.revealCriterion(id); assert.equal(messages.length, count);
  if (process.env.ATOMIC_CRITERION_REVIEW_DOCUMENT && process.env.ATOMIC_CRITERION_REFERENCE) {
    const file = await realpath(process.env.ATOMIC_CRITERION_REVIEW_DOCUMENT), text = await readFile(file, 'utf8');
    const db = join(dirname(dirname(dirname(dirname(file)))), '.atomic/atomic.redb');
    const digest = bytes => createHash('sha256').update(bytes).digest('hex'), beforeDb = digest(await readFile(db));
    const target = await resolveCriterionDestination(uri(file), text, process.env.ATOMIC_CRITERION_REFERENCE), targetBefore = await readFile(target.uri.fsPath);
    const again = await resolveCriterionDestination(uri(file), text, process.env.ATOMIC_CRITERION_REFERENCE);
    assert.equal(again.uri.fsPath, target.uri.fsPath); assert.equal(again.criterion, target.criterion);
    assert.equal(digest(await readFile(db)), beforeDb); assert.deepEqual(await readFile(target.uri.fsPath), targetBefore); assert.equal(await readFile(file, 'utf8'), text);
    console.log(JSON.stringify({ actualReview: file, target: target.uri.fsPath, criterion: target.criterion, unchangedDatabase: true, unchangedSourceAndReview: true }));
  }
  console.log('Criterion navigation passed: exact source anchors, declared canonical cross-intent links, dirty/alias/missing/duplicate/fenced/symlink guards, ready queue, repeated clicks, existing editor reuse and no source mutation.');
} finally { await rm(scratch, { recursive: true, force: true }); }
