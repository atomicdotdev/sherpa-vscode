import { describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { actionDetail, mountAtomicGraph } from '../webview/src/atomicGraphView.ts';
import { computeTransitiveReduction } from '../webview/src/atomicIntentGraph.ts';
import { activityGroups, isVaultPath, recordedActivityCount, recordedElapsedMs, recordedRequest, recordedTestRuns, recordedWork } from '../webview/src/changeNarrative.ts';

const node = (id, kind, label = id, extra = {}) => ({ id, kind, label, loaded: true, ...extra });
const ledger = (nodes, extra = {}) => ({ available: true, schema: 'atomic.prov.graph.v1', nodes, edges: [],
  agent: 'OpenCode', session: 'session-1', planId: 'DEMO::lee::1', ...extra });
const change = (extra = {}) => ({ kind: 'change', id: '01'.repeat(32), message: 'Recorded change message',
  authors: ['Lee'], dependencies: [], signature: 'Signature present; not verified by this query',
  provenanceNotice: 'Recorded attribution, not independent proof.',
  provenance: [ledger([node('goal', 'goal', 'Add unit tests'), node('read', 'exploration', 'Read the test file'),
    node('edit', 'commitment', 'Extract formatter'), node('check', 'verification', 'Run tests', { durationMs: 422, detail: '{"command":"npm test"}' }),
    node('decision', 'decision', 'Keep each test focused on one behavior')])],
  metadata: { status: 'available', usage: [], warnings: [], affectedPaths: ['src/work.ts', '.vault/intents/work/intent.md'] },
  affectedPaths: ['src/work.ts', '.vault/intents/work/intent.md'], diffPaths: ['src/work.ts'], ...extra });
function setup(value = change()) {
  const window = new Window(), root = window.document.createElement('div'), sent = [];
  window.document.body.append(root);
  const ui = mountAtomicGraph(root, (message) => sent.push(message));
  ui.receive({ type: 'state', state: { view: 'feature', workingCopyView: 'main', draft: { intents: [
    { id: 'DEMO::lee::1', title: 'Work', body: ':::why\nTests matter.\n:::', canOpenSource: true } ] } } });
  ui.receive({ type: 'selection', selection: value });
  return { root, ui, sent, close: () => { ui.dispose(); window.happyDOM.abort(); } };
}

describe('Reference-led selected-change dashboard', () => {
  test('has the requested hierarchy with a recorded prompt and truthful trust states', () => {
    const f = setup();
    expect(f.root.querySelector('.hero-kicker').textContent).toBe('Intent');
    expect(f.root.querySelector('.request-title').textContent).toBe('Work');
    expect(f.root.querySelector('.request-text').textContent).toBe('Add unit tests');
    expect(f.root.querySelector('.request-card .change-message').textContent).toBe('Recorded change message');
    expect(f.root.querySelectorAll('.hero-kpi')).toHaveLength(4);
    expect(f.root.querySelectorAll('.telemetry-cell')).toHaveLength(5);
    expect(f.root.querySelectorAll('.provenance-tab')).toHaveLength(3);
    expect(f.root.querySelector('[data-viz="journey-history"] svg')).not.toBeNull();
    // Vertical duration bar chart + History/Step Detail master-detail split
    expect(f.root.querySelectorAll('[data-viz="journey-history"] g.duration-bar')).toHaveLength(5);
    expect(f.root.querySelector('.history-item.is-active')).not.toBeNull();
    expect(f.root.querySelector('.step-inspector .step-title')).not.toBeNull();
    // Clicking Next group advances the selected group bar and updates History + Step Detail
    const nextBtn = [...f.root.querySelectorAll('.group-nav-btn')].find((b) => b.textContent === 'Next group');
    nextBtn.click();
    expect(f.root.querySelector('.group-kicker').textContent).toContain('GROUP 3 OF 5');
    const runReviewBtn = f.root.querySelector('header button[data-action="runReview"]');
    expect(runReviewBtn.textContent).toBe('Run review');
    runReviewBtn.click();
    expect(f.sent).toEqual([{ action: 'runReview', id: '01'.repeat(32) }]);
    expect(f.root.querySelector('.trust-card').textContent).toContain('Signature present; not verified');
    expect(f.root.querySelector('.trust-card').textContent).toContain('Not run by this query');
    expect(f.root.querySelector('.trust-card').textContent).not.toContain('ready for review');
    expect(f.root.querySelector('.usage-cost .telemetry-value').textContent).toBe('Not recorded');
    expect(f.root.querySelector('.usage-scope').textContent).toContain('5 recorded activities');
    expect(f.root.querySelector('.recorded-decision').textContent).toContain('Keep each test focused');
    expect(f.root.querySelector('.recorded-decision').textContent).toContain('ledger step 5');
    f.close();
  });
  test('groups contiguous recorded kinds in order, never guesses tool phases or combines ledgers', () => {
    const value = change({ provenance: [ledger([node('a', 'execution', 'npm test'), node('b', 'execution', 'edit file'),
      node('c', 'exploration'), node('d', 'execution')]), ledger([node('e', 'execution')])] });
    const groups = activityGroups(value);
    expect(groups.map((group) => [group.label, group.nodes.map((item) => item.id)])).toEqual([
      ['Run tools', ['a', 'b']], ['Explore', ['c']], ['Run tools', ['d']], ['Run tools', ['e']] ]);
    expect(groups.map((group) => group.start)).toEqual([1, 3, 4, 1]);
    expect(recordedActivityCount(value)).toBe(5);
    expect(activityGroups(change({ provenance: [ledger([], { available: false })] }))).toEqual([]);
  });
  test('raw ledger retains every node in original order and toggles locally without host calls', () => {
    const f = setup();
    const raw = f.root.querySelector('.raw-ledger');
    const toggle = [...f.root.querySelectorAll('header button')].find((button) => button.textContent === 'Raw ledger');
    toggle.click();
    expect(raw.open).toBe(true);
    expect([...raw.querySelectorAll('.activity-row')].map((item) => item.dataset.nodeId)).toEqual(['goal', 'read', 'edit', 'check', 'decision']);
    expect(raw.textContent).toContain('422 ms');
    expect(f.sent).toEqual([]);
    toggle.click(); expect(raw.open).toBe(false);
    f.close();
  });
  test('file filters show only native returned paths and retain safe diff links', () => {
    const f = setup();
    f.root.querySelector('[data-tab="changed"]').click();
    f.root.querySelector('[data-filter="vault"]').click();
    expect(f.root.querySelectorAll('.changed-file-list .file-summary')).toHaveLength(1);
    expect(f.root.querySelector('.changed-file-list').textContent).toContain('.vault/intents/work/intent.md');
    expect(f.root.querySelector('.changed-file-list button')).toBeNull();
    f.root.querySelector('[data-filter="code"]').click();
    expect(f.root.querySelector('.changed-file-list').textContent).toContain('src/work.ts');
    expect(f.root.querySelector('[data-filter="code"]').getAttribute('aria-pressed')).toBe('true');
    f.root.querySelector('.changed-file-list button').click();
    expect(f.sent).toEqual([{ action: 'openDiff', id: '01'.repeat(32), path: 'src/work.ts' }]);
    expect(isVaultPath('.vaultish/test.ts')).toBe(false);
    f.close();
  });
  test('missing and multiple recorded goals are explicit, and messages never masquerade as prompts', () => {
    const value = change({ provenance: [] });
    const f = setup(value);
    expect(f.root.querySelector('.request-card h2').textContent).toContain('request unavailable');
    expect(f.root.querySelector('.request-title').textContent).toBe('Recorded change message');
    expect(f.root.querySelector('.provenance-frame').textContent).toContain('No agent phases inferred');
    expect(f.root.querySelector('.recorded-decision')).toBeNull();
    expect(recordedActivityCount(value)).toBeUndefined();
    expect(recordedRequest(value).primary).toBeUndefined();
    f.ui.receive({ type: 'selection', selection: change({ provenance: [], affectedPaths: undefined, metadata: undefined }) });
    expect(f.root.querySelector('.usage-scope').textContent).toContain('Paths unavailable');
    expect(f.root.querySelector('.usage-scope').textContent).not.toContain('0 returned paths');
    f.ui.receive({ type: 'selection', selection: change({ provenance: [ledger([node('a', 'goal', 'First'), node('b', 'goal', 'Second')])] }) });
    expect(f.root.querySelector('.request-text').textContent).toBe('First');
    expect(f.root.querySelector('.request-source').textContent).toContain('2 recorded goals');
    f.close();
  });
  test('escapes untrusted prompt/decision text and never fabricates trust from a verify activity', () => {
    const f = setup(change({ provenance: [ledger([node('g', 'goal', '<img src=x onerror=bad()>'),
      node('v', 'verification', 'SHACL passed; signature verified'), node('d', 'decision', '</p><script>bad()</script>')])] }));
    expect(f.root.querySelector('img, script')).toBeNull();
    expect(f.root.querySelector('.request-text').textContent).toContain('<img');
    expect(f.root.querySelector('.trust-state').textContent).toContain('verification incomplete');
    expect(f.root.querySelector('.trust-card').textContent).toContain('Not run by this query');
    f.close();
  });
  test('stale toolbar, filter and diff controls cannot act after invalidation or change selection', () => {
    const f = setup();
    const rawButton = [...f.root.querySelectorAll('header button')].find((button) => button.textContent === 'Raw ledger');
    const raw = f.root.querySelector('.raw-ledger'), diff = f.root.querySelector('.changed-file-list button');
    f.ui.receive({ type: 'selection', selection: change({ id: '02'.repeat(32) }) });
    rawButton.click(); diff.click(); expect(raw.open).toBe(false); expect(f.sent).toEqual([]);
    const newDiff = f.root.querySelector('.changed-file-list button');
    f.ui.receive({ type: 'invalidated' }); newDiff.click();
    expect(f.sent).toEqual([]); expect(f.root.querySelector('.dashboard-card')).toBeNull();
    f.close();
  });
  test('renders structured JSON provenance details as clean unescaped plain text', () => {
    const skillJson = JSON.stringify({ output_summary: '<skill_content name="code-intelligence">\n# Skill: code-intelligence\nUse atomic vault query code "pattern"' });
    const renderedSkill = actionDetail(skillJson);
    expect(renderedSkill).toContain('# Skill: code-intelligence');
    expect(renderedSkill).toContain('Use atomic vault query code "pattern"');
    expect(renderedSkill).not.toContain('{"output_summary"');
    expect(renderedSkill).not.toContain('\\n');
    expect(actionDetail(JSON.stringify({ reasoning_duration_ms: 8948, reasoning_text: 'Focus on durable memories.\n\nKeep them crisp.', text_length: 45 }))).toBe('Focus on durable memories.\n\nKeep them crisp.');
    expect(actionDetail(JSON.stringify({ target: 'src/App.tsx', tool: 'read' }))).toBe('read: src/App.tsx');
    expect(actionDetail(JSON.stringify({ status: 'ok', count: 3 }))).toBe('status: ok\ncount: 3');
  });
  test('surfaces verified intent attestation alongside an explicit Run/Continue review CTA', () => {
    const attested = setup(change({
      trustSummary: {
        intentId: 'DEMO::lee::1',
        intentTitle: 'Work',
        intentStatus: 'needs-review',
        signatureValid: true,
        sourceFresh: true,
        signerDid: 'did:atomic:TESTSIGNER',
        reviewStatus: 'none',
      },
    }));
    expect(attested.root.querySelector('.hero-badge-green').textContent).toBe('Intent attested');
    expect(attested.root.querySelector('.hero-badge-amber').textContent).toBe('Needs review');
    expect(attested.root.querySelector('.trust-cta-title').textContent).toContain('run a review to complete');
    expect(attested.root.querySelector('.trust-review-button').textContent).toBe('Run review to complete intent');
    expect(attested.root.querySelector('.trust-card').textContent).toContain('did:atomic:TESTSIGNER');
    expect(attested.root.querySelector('.trust-card').textContent).not.toContain('ready for review');
    attested.root.querySelector('.trust-review-button').click();
    expect(attested.sent).toEqual([{ action: 'runReview', id: '01'.repeat(32) }]);
    attested.close();

    const inProgress = setup(change({
      trustSummary: {
        intentId: 'DEMO::lee::1',
        signatureValid: true,
        sourceFresh: true,
        signerDid: 'did:atomic:TESTSIGNER',
        reviewStatus: 'in_progress',
        reviewId: 'DEMO::lee::2',
      },
    }));
    expect(inProgress.root.querySelector('.hero-badge-amber').textContent).toBe('Review in progress');
    expect(inProgress.root.querySelector('.trust-review-button').textContent).toBe('Continue review');
    inProgress.close();

    const unverifiedWithError = setup(change({
      trustSummary: {
        intentId: 'DEMO::lee::1',
        signatureValid: true,
        sourceFresh: true,
        signerDid: 'did:atomic:TESTSIGNER',
        reviewStatus: 'unverified',
        reviewId: 'DEMO::lee::28',
        reviewVerificationError: 'Invalid operation: review workflow: foreign review approval project <script>bad()</script>',
      },
    }));
    expect(unverifiedWithError.root.querySelector('.hero-badge-danger').textContent).toBe('Approval unverified');
    expect(unverifiedWithError.root.querySelector('.hero-badge-danger').title).toContain('foreign review approval project');
    expect(unverifiedWithError.root.querySelector('.trust-cta-title').textContent).toContain('approval verification failed');
    expect(unverifiedWithError.root.querySelector('.trust-review-button').textContent).toBe('Open review');
    expect(unverifiedWithError.root.querySelector('.trust-card').textContent).toContain('foreign review approval project');
    expect(unverifiedWithError.root.querySelector('.trust-card').textContent).not.toContain('Review in progress');
    expect(unverifiedWithError.root.querySelector('script')).toBeNull();
    unverifiedWithError.close();

    const unverifiedNoError = setup(change({
      trustSummary: {
        intentId: 'DEMO::lee::1',
        signatureValid: true,
        sourceFresh: true,
        signerDid: 'did:atomic:TESTSIGNER',
        reviewStatus: 'unverified',
        reviewId: 'DEMO::lee::28',
      },
    }));
    expect(unverifiedNoError.root.querySelector('.hero-badge-danger').textContent).toBe('Approval unverified');
    expect(unverifiedNoError.root.querySelector('.trust-cta-title').textContent).toContain('approval is not verified');
    expect(unverifiedNoError.root.querySelector('.trust-card').textContent).toContain('done (approval unverified)');
    unverifiedNoError.close();
  });
  test('renders vault-only changes inside the 2-column What changed workspace instead of legacy fallback', () => {
    const vaultOnly = setup(change({
      affectedPaths: ['.vault/intents/01M9XXZED22Z122VBV5YDPQJJH', '.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md'],
      diffPaths: ['.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md'],
      fileAnalysis: { findings: [], comparisons: [] },
      fileDiffs: [{
        path: '.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md',
        added: 2,
        removed: 0,
        hunks: [{ header: '@@ -0,0 +1,2 @@', lines: [{ type: 'add', newLine: 1, text: '---' }, { type: 'add', newLine: 2, text: 'kind: review' }] }],
      }],
    }));
    vaultOnly.root.querySelector('[data-tab="changed"]').click();
    expect(vaultOnly.root.querySelector('[data-viz="what-changed-workspace"]')).not.toBeNull();
    expect(vaultOnly.root.querySelector('.changed-card').hidden).toBe(true);
    expect(vaultOnly.root.querySelectorAll('.wc-file-item')).toHaveLength(1);
    expect(vaultOnly.root.querySelector('.wc-file-name').textContent).toBe('.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md');
    expect(vaultOnly.root.querySelector('[data-viz="wc-slop-triage"]')).toBeNull();
    expect(vaultOnly.root.querySelector('[data-viz="wc-file-diff"]').textContent).toContain('kind: review');
    vaultOnly.close();
  });
  test('opens full-screen semantic lineage graph in Transitive reduction mode and reveals all relationships on click', () => {
    // 1. Verify exact transitive reduction removes shortcut edges (c3 -> c1 when c3 -> c2 -> c1 exists)
    const reduced = computeTransitiveReduction(
      ['c3', 'c2', 'c1'],
      [
        { from: 'c3', to: 'c2', kind: 'directlyDependsOnChange' },
        { from: 'c2', to: 'c1', kind: 'directlyDependsOnChange' },
        { from: 'c3', to: 'c1', kind: 'directlyDependsOnChange' },
      ],
    );
    expect(reduced.map((e) => `${e.from}->${e.to}`)).toEqual(['c3->c2', 'c2->c1']);

    const sampleGraph = {
      intentId: 'DEMO::lee::1',
      root: 'urn:atomic:intent:root',
      scope: 'view_last_10_changes',
      viewName: 'feature',
      viewChangeIds: ['urn:atomic:change:2', 'urn:atomic:change:1'],
      selectedChangeId: 'urn:atomic:change:2',
      summaryTitle: 'feature · last 2 changes (DEMO::lee::1)',
      truncated: false,
      counts: { implementing: 1, recording: 0, dependency: 1, reviewed: 0 },
      notes: ['Transitive reduction shows the last 2 change records.'],
      nodes: [
        { id: 'urn:atomic:intent:root', type: 'atomic:FeatureIntent', types: ['atomic:FeatureIntent'], label: 'DEMO::lee::1', summary: 'Add unit tests' },
        { id: 'urn:atomic:change:2', type: 'atomic:Change', types: ['atomic:Change'], label: 'IYOGPUMGY5TC', summary: 'Recorded change', aiUsage: { costUsd: '0.93', model: 'gemini-4-neon', inputTokens: 1000, outputTokens: 200 } },
        { id: 'urn:atomic:change:1', type: 'atomic:Change', types: ['atomic:Change'], label: 'JL247KT5LUKE', summary: 'Earlier change' },
      ],
      edges: [
        { from: 'urn:atomic:change:2', to: 'urn:atomic:change:1', kind: 'directlyDependsOnChange' },
        { from: 'urn:atomic:change:2', to: 'urn:atomic:intent:root', kind: 'implementsIntent' },
      ],
    };
    const withGraph = setup(change({ intentGraph: sampleGraph }));
    expect(withGraph.root.querySelectorAll('.provenance-tab')).toHaveLength(3);
    expect(withGraph.root.querySelector('[data-tab="graph"]')).toBeNull();
    withGraph.root.querySelector('[data-action="openIntentGraph"]').click();
    expect(withGraph.sent).toContainEqual({ action: 'openIntentGraph', id: '01'.repeat(32), intentId: 'DEMO::lee::1' });

    // Standalone full-screen panel starts in Transitive reduction (changes only) and reveals relationships when selected
    withGraph.ui.receive({ type: 'intentGraph', graph: sampleGraph });
    const shell = withGraph.root.querySelector('[data-viz="intent-lineage-graph"]');
    expect(shell).not.toBeNull();
    expect(shell.dataset.graphMode).toBe('transitive_reduction');
    expect(withGraph.root.querySelector('.ig-stats').textContent).toContain('2 changes · 1 reduced edge');
    const select = withGraph.root.querySelector('#ig-node-select');
    select.value = 'urn:atomic:change:2';
    select.dispatchEvent(new select.ownerDocument.defaultView.Event('change'));
    expect(withGraph.root.querySelector('.ig-stats').textContent).toContain('2 changes + 1 relationships');
    expect(withGraph.root.querySelector('.ig-det-label').textContent).toBe('IYOGPUMGY5TC');
    expect(withGraph.root.querySelector('.ig-usage-card').textContent).toContain('$0.93 USD');
    withGraph.root.querySelectorAll('.ig-rel-btn')[1].click();
    expect(withGraph.root.querySelector('.ig-det-label').textContent).toBe('DEMO::lee::1');
    // Toggle to Full graph mode shows all nodes & edges
    withGraph.root.querySelector('[data-graph-mode="full"]').click();
    expect(shell.dataset.graphMode).toBe('full');
    expect(withGraph.root.querySelector('.ig-stats').textContent).toBe('3 nodes · 2 edges');
    withGraph.close();
  });
});

describe('Change summary header', () => {
  const at = Date.UTC(2026, 11, 21, 14, 0, 0);
  const session = (extra = {}) => change({
    message: 'You are working on intent DEMO::lee::1 in this repository: first d...',
    provenance: [ledger([
      node('goal', 'goal', 'You are working on intent DEMO::lee::1 in this repository: first declare the work, then add a count command.', { timestamp: at }),
      node('show', 'execution', 'atomic intent show', { timestamp: at + 6500, toolName: 'bash', durationMs: 250 }),
      node('edit', 'commitment', 'Edit todo.py', { timestamp: at + 20000, toolName: 'edit', durationMs: 150, detail: '{"file":"repo/todo.py","file_path":"/repo/todo.py","operation":"edit","tool":"edit"}' }),
      node('write', 'commitment', 'Create test_todo.py', { timestamp: at + 28000, toolName: 'write', durationMs: 150, detail: '{"file":"repo/test_todo.py","file_path":"/repo/test_todo.py","operation":"create","tool":"write"}' }),
      node('fail', 'verification', 'python3 -m unittest (failed)', { timestamp: at + 30000, toolName: 'bash', durationMs: 500, detail: '{"command":"python3 -m unittest","passed":false}' }),
      node('intent', 'commitment', 'Edit intent.md', { timestamp: at + 48000, toolName: 'edit', durationMs: 150, detail: '{"file":"work/intent.md","file_path":"/repo/.vault/intents/work/intent.md","operation":"edit","tool":"edit"}' }),
      node('pass', 'verification', 'python3 -m unittest (passed)', { timestamp: at + 61000, toolName: 'bash', durationMs: 500, detail: '{"command":"python3 -m unittest","passed":true}' }),
      node('reply', 'llm_response', 'Done', { timestamp: at + 72000 }),
    ])],
    ...extra });

  test('leads with the governing intent and keeps the recorded request one click away', () => {
    const f = setup(session());
    expect(f.root.querySelector('.hero-kicker').textContent).toBe('Intent');
    expect(f.root.querySelector('.request-title').textContent).toBe('Work');
    f.root.querySelector('.hero-intent').click();
    expect(f.sent).toEqual([{ action: 'openIntent', id: 'DEMO::lee::1' }]);
    const row = f.root.querySelector('.hero-request'), toggle = row.querySelector('.hero-row-toggle');
    expect(row.querySelector('.request-text').textContent).toContain('then add a count command.');
    expect(row.classList.contains('is-open')).toBe(false);
    expect(toggle.textContent).toBe('Show full request');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    expect(row.classList.contains('is-open')).toBe(true);
    expect(toggle.textContent).toBe('Show less');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(row.querySelector('.request-session').textContent).toBe('session-1');
    f.close();
  });
  test('without a recorded intent the change message is the title and is labelled as one', () => {
    const f = setup(session({ provenance: [ledger([node('goal', 'goal', 'Add a count command')], { planId: undefined })] }));
    expect(f.root.querySelector('.hero-kicker').textContent).toBe('Change message · intent not recorded');
    expect(f.root.querySelector('.request-title').textContent).toBe('You are working on intent DEMO::lee::1 in this repository: first d...');
    expect(f.root.querySelector('.hero-intent')).toBeNull();
    expect(f.root.querySelector('.request-text').textContent).toBe('Add a count command');
    f.close();
  });
  test('duration is the recorded span, never the sum of tool durations', () => {
    const value = session();
    expect(recordedElapsedMs(value)).toBe(72000);
    const f = setup(value);
    const kpis = Object.fromEntries([...f.root.querySelectorAll('.hero-kpi')].map((kpi) => [kpi.querySelector('.hero-kpi-label').textContent,
      { value: kpi.querySelector('.hero-kpi-value').textContent, note: kpi.querySelector('.hero-kpi-note')?.textContent }]));
    expect(Object.keys(kpis)).toEqual(['Cost', 'Duration', 'Steps', 'Files']);
    expect(kpis.Duration).toEqual({ value: '1m 12s', note: '1.7s inside tools' });
    expect(kpis.Steps).toEqual({ value: '8', note: '6 tool calls' });
    expect(kpis.Files).toEqual({ value: '2 paths', note: '1 in .vault' });
    f.close();
    expect(recordedElapsedMs(change())).toBeUndefined();
    const untimed = setup();
    const duration = [...untimed.root.querySelectorAll('.hero-kpi')].find((kpi) => kpi.querySelector('.hero-kpi-label').textContent === 'Duration');
    expect(duration.querySelector('.hero-kpi-value').textContent).toBe('Not recorded');
    expect(duration.querySelector('.hero-kpi-note').textContent).toBe('422 ms inside tools');
    untimed.close();
    const twoSessions = change({ provenance: [
      ledger([node('a', 'goal', 'First', { timestamp: at }), node('b', 'execution', 'Run', { timestamp: at + 10000, durationMs: 2000 })]),
      ledger([node('c', 'goal', 'Second', { timestamp: at + 3600000 }), node('d', 'execution', 'Run', { timestamp: at + 3605000 })], { session: 'session-2' })] });
    expect(recordedElapsedMs(twoSessions)).toBe(17000);
  });
  test('reports recorded test runs and never turns an unreported verify activity into a pass', () => {
    expect(recordedTestRuns(session())).toEqual({ runs: 2, failed: 1, lastPassed: true });
    const passed = setup(session());
    expect(passed.root.querySelector('.hero-tests').textContent).toBe('Tests passed in session · 2 runs, 1 failed earlier');
    expect(passed.root.querySelector('.hero-tests').classList.contains('hero-badge-green')).toBe(true);
    expect(passed.root.querySelector('.hero-review').textContent).toBe('Not reviewed yet');
    passed.close();
    const failing = session();
    failing.provenance[0].nodes = failing.provenance[0].nodes.filter((entry) => entry.id !== 'pass');
    expect(recordedTestRuns(failing)).toEqual({ runs: 1, failed: 1, lastPassed: false });
    const failed = setup(failing);
    expect(failed.root.querySelector('.hero-tests').textContent).toBe('Last test run failed · 1 run');
    expect(failed.root.querySelector('.hero-tests').classList.contains('hero-badge-amber')).toBe(true);
    failed.close();
    expect(recordedTestRuns(change())).toBeUndefined();
    const unreported = setup();
    expect(unreported.root.querySelector('.hero-tests')).toBeNull();
    unreported.close();
  });
  test('summarises what was recorded: files edited and written, the intent, and test runs', () => {
    expect(recordedWork(session())).toEqual({ edited: ['todo.py'], wrote: ['test_todo.py'], intent: true });
    const f = setup(session());
    expect(f.root.querySelector('.hero-outcome').textContent)
      .toBe('Recorded: edited todo.py, wrote test_todo.py, updated the intent, ran tests 2 times (last run passed).');
    f.close();
    const quiet = setup(change({ provenance: [ledger([node('goal', 'goal', 'Look around'), node('read', 'exploration', 'Read a file')])] }));
    expect(quiet.root.querySelector('.hero-outcome')).toBeNull();
    quiet.close();
    const many = session();
    many.provenance[0].nodes.push(...['a.py', 'b.py', 'c.py'].map((name) => node(name, 'commitment', `Edit ${name}`, { toolName: 'edit', detail: JSON.stringify({ path: name }) })));
    expect(recordedWork(many).edited).toEqual(['todo.py', 'a.py', 'b.py', 'c.py']);
    const windows = change({ provenance: [ledger([node('w', 'commitment', 'Edit', { toolName: 'edit', detail: JSON.stringify({ file_path: 'C:\\repo\\src\\cart.js' }) }),
      node('v', 'commitment', 'Edit', { toolName: 'edit', detail: JSON.stringify({ file_path: 'C:\\repo\\.vault\\intents\\work\\intent.md' }) })])] });
    expect(recordedWork(windows)).toEqual({ edited: ['cart.js'], wrote: [], intent: true });
    const wide = setup(many);
    expect(wide.root.querySelector('.hero-outcome').textContent).toContain('edited 4 files, wrote test_todo.py');
    wide.close();
  });
  test('usage is one line, with the recorded counters behind a toggle', () => {
    const usage = [{ index: 0, vendor: 'openrouter', model: 'anthropic/claude-haiku-4.5', tool: 'CLI: opencode', sessionId: 'session-1',
      tokens: { input: '121', output: '4362', total: '4483', cacheRead: '847577', cacheWrite: '44386', reasoning: '0' }, costMicroUsd: '162171' }];
    const f = setup(session({ metadata: { status: 'available', usage, warnings: [], affectedPaths: ['todo.py'] } }));
    expect(f.root.querySelector('.hero-run .hero-row-text').textContent)
      .toBe('opencode CLI · anthropic/claude-haiku-4.5 via openrouter · 896k tokens, 95% read from cache');
    expect(f.root.querySelector('.usage-cost-kpi .hero-kpi-value').textContent).toBe('$0.16');
    expect(f.root.querySelector('.usage-cost-kpi .hero-kpi-note').textContent).toBe('claude-haiku-4.5');
    const strip = f.root.querySelector('.draft-metrics'), toggle = f.root.querySelector('.hero-run .hero-row-toggle');
    expect(strip.hidden).toBe(true);
    expect(toggle.textContent).toBe('Token details');
    expect(toggle.getAttribute('aria-controls')).toBe(strip.id);
    toggle.click();
    expect(strip.hidden).toBe(false);
    expect(toggle.textContent).toBe('Hide token details');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(strip.querySelector('.usage-cost .telemetry-value').textContent).toBe('$0.162171 USD');
    f.close();
    const none = setup();
    expect(none.root.querySelector('.hero-run .hero-row-text').textContent).toBe('Usage not recorded');
    none.close();
  });
});
