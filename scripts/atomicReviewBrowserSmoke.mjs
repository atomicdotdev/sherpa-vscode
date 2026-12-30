// Built production bundle in Chromium with a VS Code API double. Reload destroys
// the actual document/React tree; only setState's serializable value survives.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import { findPdfBrowserExecutablePath } from '../src/export/browserDiscovery.ts';
import { admitDraftReview } from '../src/atomic/reviewSnapshot.ts';
import { reviewDashboardHtml } from '../src/atomic/reviewDashboard.ts';
import { reviewDisplay } from '../src/atomic/reviewDisplay.ts';
import { reviewEnvelope, denseReviewReport, reviewReport } from './reviewDashboardFixture.mjs';
import { findDraftReviews, reopenDraftReview } from '../src/atomic/reviewReuse.ts';
import { storedReview, reviewVault } from './reviewReuseFixture.mjs';
import { envelope, sourceClient, sourceReviewRecord } from './sourceReviewFixture.mjs';
import { findSourceReviews, inspectSourceReview, replayChangeReview, SourceReviewOpening } from '../src/atomic/sourceReview.ts';

const build = Bun.spawnSync(['bun', 'scripts/build-review.mjs'], { stdout: 'inherit', stderr: 'inherit' });
assert.equal(build.exitCode, 0);
const report = denseReviewReport(); report.warnings.push('<img src=x onerror=bad()>');
const snapshot = admitDraftReview(reviewEnvelope(report), report.selection.value);
let data = reviewDisplay(snapshot, '/repo', { openReview: false, chooseReview: false });
const server = Bun.serve({ hostname: '127.0.0.1', port: 0, async fetch(req) {
  const path = new URL(req.url).pathname;
  if (path === '/') return new Response(reviewDashboardHtml({ script: `${server.url}review.js`, style: `${server.url}review.css`, icons: `${server.url}codicon.css`, cspSource: server.url.origin }), { headers: { 'Content-Type': 'text/html' } });
  if (['/review.js', '/review.css', '/codicon.css', '/codicon.ttf'].includes(path)) return new Response(Bun.file(`dist/review${path}`));
  return new Response('not found', { status: 404 });
} });
const browser = await puppeteer.launch({ executablePath: await findPdfBrowserExecutablePath(), headless: true });
let phase = 'startup';
try {
  const page = await browser.newPage(), errors = [], consoleErrors = [], messages = [], csp = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  await page.exposeFunction('__post', message => { messages.push(message); return data; });
  await page.exposeFunction('__violation', message => { csp.push(message); });
  await page.evaluateOnNewDocument(() => {
    window.__acquisitions = 0; window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => { const message = `${e.violatedDirective}: ${e.blockedURI}`; window.__csp.push(message); window.__violation(message); });
    window.acquireVsCodeApi = () => {
      window.__acquisitions++;
      if (window.__acquisitions > 1) throw new Error('API acquired twice');
      return {
        getState: () => JSON.parse(localStorage.getItem('state') || 'null'),
        setState: value => { localStorage.setItem('state', JSON.stringify(value)); },
        postMessage: async message => { const result = await window.__post(message); if (message.type === 'review/ready') window.postMessage(result, '*'); },
      };
    };
  });
  const loaded = async () => { await page.waitForSelector('.review-intro h1'); await page.waitForFunction(() => !!document.querySelector('vscode-tabs')?.shadowRoot && !document.querySelector('vscode-tab-panel').hidden); };
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const select = async index => { await page.evaluate(index => document.querySelectorAll('vscode-tab-header')[index].click(), index); await page.waitForFunction(index => document.querySelector('vscode-tabs').selectedIndex === index && !document.querySelectorAll('vscode-tab-panel')[index].hidden, {}, index); await settle(); };
  const click = async selector => { await page.$eval(selector, el => typeof el.click === 'function' ? el.click() : el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); };
  const search = async (selector, term) => { await page.$eval(selector, (el, value) => { el.value = value; el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); }, term); };
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('state')));
  const visible = selector => page.$$eval(selector, els => els.filter(el => el.getClientRects().length > 0).length);
  await page.setViewport({ width: 1700, height: 1000 }); await page.goto(server.url.href); await loaded();
  // The editor injects its theme as inline custom properties on <html>, which outrank :root rules. A light theme must not reach the tabs of this dark page.
  const editorTheme = { '--vscode-panelTitle-inactiveForeground': '#616161', '--vscode-panelTitle-activeForeground': '#424242', '--vscode-foreground': '#616161', '--vscode-settings-headerBorder': '#e5e5e5' };
  await page.evaluate(theme => { for (const [name, value] of Object.entries(theme)) document.documentElement.style.setProperty(name, value); }, editorTheme);
  assert.deepEqual(await page.$eval('vscode-tab-header', (el, names) => names.map(name => getComputedStyle(el).getPropertyValue(name).trim()), Object.keys(editorTheme).slice(0, 3)),
    ['#c4b9da', '#f4eefe', '#f4eefe'], 'Tab colours must come from the page, not from the editor theme');
  await page.evaluate(theme => { for (const name of Object.keys(theme)) document.documentElement.style.removeProperty(name); }, editorTheme);
  if (process.env.ATOMIC_REVIEW_SCREENSHOT) { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: process.env.ATOMIC_REVIEW_SCREENSHOT, fullPage: true }); }
  assert.equal(await page.$eval('.review-intro h1', el => el.textContent), `Review ${snapshot.view}`);
  assert.equal(await page.$$eval('.source-tabs > vscode-tab-header', els => els.length), 4, 'Draft review must share the exact 4-tab Atomic Review layout');
  assert.ok(await page.$('[data-viz="summary-hero"]'), 'Draft review must render SummaryHero KPI strip');
  assert.equal(await page.$eval('.review-hero', el => getComputedStyle(el).borderTopColor), 'rgb(168, 28, 140)', 'Draft review hero must carry the canonical pink top border');
  assert.equal(await page.$eval('.review-stage-note', el => el.textContent.includes('does not create a review intent')), true);
  assert.ok(await page.$('#source-overview [data-viz="conformance-trace"]'), 'Draft review Overview must render ConformanceTrace');
  assert.ok(await page.$('#source-overview [data-viz="component-treemap"]'), 'Draft review Overview must render ComponentTreemap');
  await click('#scope-button');
  assert.equal(await page.$eval('#scope-panel', el => el.textContent.includes('<img src=x onerror=bad()>')), true);
  assert.equal(await page.evaluate(() => !!window.bad || !!document.querySelector('img, iframe, form')), false);
  await click('#scope-button');

  phase = 'responsive layout and themes';
  for (const width of [1700, 1200, 800, 360]) {
    await page.setViewport({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}`);
  }
  for (const theme of ['vscode-dark', 'vscode-light', 'vscode-high-contrast', 'vscode-high-contrast-light']) {
    await page.evaluate(theme => { document.body.className = theme; }, theme);
    assert.ok(await page.$eval('.review-hero', el => getComputedStyle(el).borderTopColor));
  }
  await page.setViewport({ width: 1200, height: 900 });
  phase = 'filters, disclosures and persistence';
  await select(1);
  assert.ok(await page.$('#source-audits [data-viz="slop-triage"]'), 'Draft review Audits tab must render SlopTriage');
  await click('[data-signal-detail="source-audit-rules"] > summary');
  await select(2);
  assert.ok(await page.$('#source-metrics'), 'Draft review Metrics tab must render MetricsTreemap & observations');
  await click('[data-signal-detail="source-all-observations"] > summary');
  await search('#source-metrics vscode-textfield', 'src');
  await click('#scope-button');
  await page.evaluate(() => window.scrollTo(0, 160));
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('state')).scopeOpen && JSON.parse(localStorage.getItem('state')).scroll.document >= 150);
  const before = await state();
  assert.equal(before.tab, 'metrics'); assert.equal(before.searches.metrics, 'src');
  assert.ok(before.expanded.includes('source-audit-rules')); assert.ok(before.expanded.includes('source-all-observations'));
  await page.reload();
  await page.waitForSelector('#source-metrics'); await page.waitForFunction(() => document.querySelector('vscode-tabs')?.selectedIndex === 2);
  await settle();
  const after = await state();
  assert.equal(after.tab, before.tab); assert.equal(after.scopeOpen, true); assert.deepEqual(after.filters, before.filters); assert.deepEqual(after.searches, before.searches);
  assert.deepEqual(after.expanded, before.expanded);
  assert.equal(await page.$eval('#source-metrics vscode-textfield', el => el.value), 'src');
  assert.ok(await page.evaluate(() => window.scrollY) >= 150);
  await select(1); assert.equal(await page.$eval('[data-signal-detail="source-audit-rules"]', el => el.open), true);
  assert.equal(await page.evaluate(() => window.__acquisitions), 1);
  assert.equal(await page.evaluate(() => typeof window.vscode), 'undefined');

  phase = 'keyboard and fixed host actions';
  await select(0);
  await page.$eval('vscode-tab-header', el => el.focus()); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('vscode-tabs').selectedIndex === 1);
  await click('#export-json');
  assert.deepEqual(messages.at(-1), { type: 'review/action', revision: data.revision, action: 'exportJson' });
  assert.equal(await page.$eval('#export-status', el => el.textContent.includes('native snapshot')), true);
  const currentTitle = await page.$eval('.review-intro h1', el => el.textContent);
  await page.evaluate(value => window.postMessage(value, '*'), { ...data, snapshot: { ...data.snapshot, json: '<script>bad()</script>' } });
  await settle(); assert.equal(await page.$eval('.review-intro h1', el => el.textContent), currentTitle);

  phase = 'corrupt and cross-scope state';
  for (const invalid of [{ ...before, scope: 'foreign' }, { ...before, revision: 'old' }, { version: 99 }, ['corrupt']]) {
    await page.evaluate(value => localStorage.setItem('state', JSON.stringify(value)), invalid);
    await page.reload(); await loaded(); assert.equal((await state()).tab, 'overview'); assert.deepEqual((await state()).expanded, []);
  }

  phase = 'empty and bounded display evidence';
  const empty = reviewReport(); empty.view_snapshot.analysis.checks = []; empty.view_snapshot.analysis.metrics = [];
  empty.view_snapshot.conformance.intents = []; empty.graph.criteria = []; delete empty.graph.risk;
  data = reviewDisplay(admitDraftReview(reviewEnvelope(empty), empty.selection.value), '/empty', { openReview: false, chooseReview: false });
  await page.reload(); await loaded();
  assert.match(await page.$eval('[data-viz="summary-hero"]', el => el.textContent), /0 checks/);
  await select(2); await click('[data-signal-detail="source-all-observations"] > summary');
  assert.match(await page.$eval('#source-metrics', el => el.textContent), /Unavailable values are not zero/);
  await select(3);
  assert.match(await page.$eval('#source-impact', el => el.textContent), /Blast radius is not established/);
  const large = reviewReport(); large.view_snapshot.paths.push(...Array.from({ length: 230 }, (_, i) => `src/extra-${i}.ts`));
  large.view_snapshot.analysis.checks[0].status = 'error';
  const largeSnapshot = admitDraftReview(reviewEnvelope(large), large.selection.value);
  data = reviewDisplay(largeSnapshot, '/large', { openReview: false, chooseReview: false });
  await page.reload(); await loaded();
  assert.ok(largeSnapshot.json.includes('src/extra-229.ts'));
  assert.match(await page.$eval('[data-viz="summary-hero"]', el => el.textContent), /1 err/);
  phase = 'invalid DTO rejected';
  await page.evaluate(value => window.postMessage({ ...value, snapshot: { ...value.snapshot, json: 'raw must never enter UI' } }, '*'), data);
  assert.equal(await page.$eval('.review-intro h1', el => el.textContent), `Review ${data.snapshot.view}`);
  phase = 'retained report and exact-export labels';
  const fixture = storedReview(), changed = reviewReport(); changed.view_snapshot.conformance.scope.current_inventory_hash = 'CHANGED';
  const current = admitDraftReview(reviewEnvelope(changed), changed.selection.value), lookup = await findDraftReviews(reviewVault([fixture]).client, current);
  data = reviewDisplay(reopenDraftReview(lookup.reviews[0], current, 4), '/repo', { openReview: true, chooseReview: true });
  await page.reload(); await loaded();
  assert.match(await page.$eval('.review-reuse', el => el.textContent), /Reusing TEST::review::1/);
  assert.match(await page.$eval('.review-reuse', el => el.textContent), /Evidence stale/);
  await click('#open-review'); await click('#choose-review'); await click('#export-json');
  assert.deepEqual(messages.slice(-3).map(m => m.action), ['openReview', 'chooseReview', 'exportJson']);
  assert.equal(await page.$eval('#export-status', el => el.textContent.includes('stored review evidence')), true);
  await click('#scope-button'); assert.match(await page.$eval('#scope-panel', el => el.textContent), /Exact stored atomic.review-workflow.v1/);
  await page.setViewport({ width: 360, height: 900 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  phase = 'completed source/change review';
  const source = sourceClient([sourceReviewRecord({ status: 'done' })]); source.pair.sourceStatus = 'done';
  const completed = (await findSourceReviews(source.client, source.pair))[0]; await inspectSourceReview(source.client, completed);
  data = reviewDisplay(completed.snapshot, '/source', { openReview: true, openIntent: true, chooseReview: false, beginReview: false, inspectChange: true, openLocation: true });
  await page.reload(); await page.waitForSelector('#source-overview'); await settle();
  assert.equal(await page.$$eval('.source-tabs > vscode-tab-header', els => els.length), 4, 'Source review must have exactly 4 tabs (Criteria tab removed)');
  assert.equal(await page.$('#source-criteria'), null, 'Criteria tab must be removed');
  assert.match(await page.$eval('.source-review', el => el.textContent), /Showing the completed review—not generating a new one/);
  assert.equal(await page.$('#begin-review'), null);
  assert.match(await page.$eval('.source-review .review-intro h1', el => el.textContent), /Extract the answer/);
  assert.equal(await page.$$eval('.source-review .review-score', els => els.length), 0, 'Workflow counters must not replace the review signals');
  assert.equal(await visible('#source-overview'), 1);
  assert.match(await page.$eval('[data-viz="summary-hero"]', el => el.textContent), /Unresolved expressions/i);
  assert.match(await page.$eval('[data-viz="summary-hero"]', el => el.textContent), /Unsupported language/i);
  assert.match(await page.$eval('#source-overview', el => el.textContent), /Component and file footprint/i);
  assert.equal(await page.$('#source-overview [data-viz="call-flow"]'), null, 'Direct-Call Blast Radius must not appear on Overview');
  await click('.brief-action');
  assert.deepEqual(messages.at(-1), { type: 'review/action', action: 'inspectChange', revision: data.revision });
  await page.$eval('vscode-tab-header', el => el.focus()); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('vscode-tabs').selectedIndex === 1); await select(0);
  for (const width of [1700, 1100, 700, 360]) { await page.setViewport({ width, height: 900 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Source overview overflow at ${width}`); }
  await select(1);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /2 completed \/ 3 checks/);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /1 skipped/);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /do not execute the test suite/);
  assert.match(await page.$eval('#source-audits [data-viz="slop-triage"]', el => el.textContent), /What stands out in this file/);
  assert.match(await page.$eval('#source-audits [data-viz="slop-triage"]', el => el.textContent), /No automated anti-slop findings or metric anomalies/);
  await select(2);
  assert.match(await page.$eval('#source-metrics [data-metric-name="dependency_fan_out"]', el => el.textContent), /\+1/);
  assert.match(await page.$eval('#source-metrics [data-metric-name="method_length"]', el => el.textContent), /New file/);
  assert.match(await page.$eval('#source-metrics [data-metric-name="duplicated_tokens"]', el => el.textContent), /0/);
  await click('[data-signal-detail="source-metric-gaps"] > summary');
  assert.match(await page.$eval('[data-signal-detail="source-metric-gaps"]', el => el.textContent), /Unsupported language/);
  await select(3);
  assert.match(await page.$eval('#source-impact', el => el.textContent), /Caller coverage is incomplete/);
  assert.match(await page.$eval('#source-impact', el => el.textContent), /not proof that no other code is affected/);
  assert.match(await page.$eval('#source-impact', el => el.textContent), /answer/);
  assert.ok(await page.$('#source-impact [data-viz="call-flow"] svg.viz-svg'), 'Blast radius tab renders Direct-Call SVG');
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /NO RESOLVED DIRECT CALLS SHOWN/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Source review at narrow width');
  await select(2); await search('#source-metrics vscode-textfield', 'dependencies');
  await page.reload(); await page.waitForSelector('#source-metrics'); await settle();
  assert.equal((await state()).tab, 'metrics');
  assert.equal((await state()).searches.metrics, 'dependencies');
  assert.ok((await state()).expanded.includes('source-metric-gaps'));
  await click('#open-review'); await click('#export-json');
  assert.deepEqual(messages.slice(-2).map(m => m.action), ['openReview', 'exportJson']);
  assert.equal(source.calls.some(c => ['prepare', 'open'].includes(c[0])), false);

  phase = 'atomic visual parity, contrast, anomalies, diff and call-flow interactivity';
  const richRecord = sourceReviewRecord({ status: 'in_progress' });
  const richReport = richRecord.detail.subject.report;
  const uid = source.pair.sourceUid;
  richReport.intents = [{
    id: source.pair.sourceId,
    frontmatter: { id: source.pair.sourceId, uid, title: 'Visual parity review fixture', status: 'needs-review', priority: 'high' },
    current_document_criteria_and_tasks: {
      '@id': `urn:atomic:intent:${uid}`,
      humanKey: source.pair.sourceId,
      title: 'Visual parity review fixture',
      status: 'needs-review',
      priority: 'high',
      why: 'Ensure visual review parity with strict WCAG AA contrast and XSS safety <script>bad()</script>.',
      hasTask: [
        { '@id': `urn:atomic:task:${uid}-1`, text: 'Extract answer logic', taskStatus: 'done', satisfies: [`urn:atomic:ac:${uid}-ac-1`], touchesFile: ['src/answer.ts'] },
        { '@id': `urn:atomic:task:${uid}-2`, text: 'Update CLI caller', taskStatus: 'open', satisfies: [], touchesFile: ['src/cli.ts'] },
      ],
    },
  }];
  richReport.graph.risk.model.profile = {
    name: 'balanced', broad_functions: 50, broad_files: 5, broad_components: 2,
    api_functions: 20, api_components: 3, api_growth: 10, propagation_callers: 25,
    propagation_files: 5, moderate_functions: 10, moderate_files: 5, moderate_callers: 5,
  };
  richReport.graph.risk.model.facts = {
    available: true, production_functions: 3, existing_production_functions: 1, test_support_functions: 0,
    signature_changes: 1, production_paths: ['src/answer.ts', 'src/cli.ts'], components: ['src'],
    existing_production_callers: 2, existing_caller_files: 1, outside_change_callers: 0,
    public_growth: 2, unresolved_references: 1, surface_measurements_complete: true, dependency_growth: null,
  };
  richReport.graph.risk.impact[0].changed_functions = [
    { id: 'src/answer.ts#answer', before: null, after: { path: 'src/answer.ts', start_line: 1, end_line: 55 }, change: 'added', signature_changed: false },
    { id: 'src/answer.ts#deep', before: null, after: { path: 'src/answer.ts', start_line: 72, end_line: 80 }, change: 'added', signature_changed: false },
    { id: 'src/cli.ts#run', before: { path: 'src/cli.ts', start_line: 1, end_line: 10 }, after: { path: 'src/cli.ts', start_line: 1, end_line: 14 }, change: 'modified', signature_changed: true },
    { id: 'src/cli.ts#helper', before: { path: 'src/cli.ts', start_line: 12, end_line: 18 }, after: null, change: 'removed', signature_changed: false },
    { id: 'src/answer.ts#helper', before: null, after: { path: 'src/answer.ts', start_line: 56, end_line: 62 }, change: 'added', signature_changed: false },
    { id: 'src/answer.ts#isolated', before: null, after: { path: 'src/answer.ts', start_line: 64, end_line: 70 }, change: 'added', signature_changed: false },
  ];
  richReport.graph.risk.impact[0].callers_before = [{
    caller: 'src/entry.ts#<module>', callee: 'src/cli.ts#run', binding: 'explicit_import',
    target_present: true, visibility_compatible: true, configuration_dependent: false,
    location: { path: 'src/entry.ts', start_line: 2, end_line: 2 }, declaration: { path: 'src/cli.ts', start_line: 1, end_line: 10 },
  }];
  richReport.graph.risk.impact[0].callers_after = [{
    caller: 'src/entry.ts#<module>', callee: 'src/cli.ts#run', binding: 'explicit_import',
    target_present: true, visibility_compatible: false, configuration_dependent: false,
    location: { path: 'src/entry.ts', start_line: 2, end_line: 2 }, declaration: { path: 'src/cli.ts', start_line: 1, end_line: 14 },
  }];
  richReport.graph.risk.impact[0].callees_after = [
    {
      caller: 'src/cli.ts#run', callee: 'src/answer.ts#answer', binding: 'explicit_import',
      target_present: true, visibility_compatible: true, configuration_dependent: false,
      location: { path: 'src/cli.ts', start_line: 4, end_line: 4 }, declaration: { path: 'src/answer.ts', start_line: 1, end_line: 55 },
    },
    {
      caller: 'src/answer.ts#answer', callee: 'src/answer.ts#deep', binding: 'same_file',
      target_present: true, visibility_compatible: true, configuration_dependent: false,
      location: { path: 'src/answer.ts', start_line: 18, end_line: 18 }, declaration: { path: 'src/answer.ts', start_line: 72, end_line: 80 },
    },
    {
      caller: 'src/answer.ts#deep', callee: 'src/lib.ts#format', binding: 'explicit_import',
      target_present: true, visibility_compatible: true, configuration_dependent: false,
      location: { path: 'src/answer.ts', start_line: 75, end_line: 75 }, declaration: { path: 'src/lib.ts', start_line: 1, end_line: 8 },
    },
  ];
  richReport.changes[0].diff = [
    'diff --git a/src/answer.ts b/src/answer.ts',
    '--- a/src/answer.ts',
    '+++ b/src/answer.ts',
    '@@ -1,2 +1,4 @@',
    ' // answer module',
    '+export function answer() { return 42; }',
    '-export const legacy = 0;',
    ' export const ok = true;',
  ].join('\n');
  richReport.changes[0].analysis.metrics.push(
    { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Complex function', delta: 5,
      before_location: { start_line: 1, end_line: 30 }, after_location: { start_line: 1, end_line: 55 },
      observation: { metric: 'cyclomatic_complexity', subject: 'src/answer.ts#function:heavy:1', before: { status: 'measured', value: 7 }, after: { status: 'measured', value: 12 } } },
    { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Deep nesting', delta: 2,
      before_location: { start_line: 1, end_line: 30 }, after_location: { start_line: 1, end_line: 55 },
      observation: { metric: 'nesting_depth', subject: 'src/answer.ts#function:heavy:1', before: { status: 'measured', value: 2 }, after: { status: 'measured', value: 4 } } },
    { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Inline callback', delta: null,
      before_location: null, after_location: { start_line: 10, end_line: 11 },
      observation: { metric: 'cyclomatic_complexity', subject: 'src/answer.ts#function:<anonymous@10:1>:10', before: { status: 'not_applicable', reason: 'File is absent in this revision' }, after: { status: 'measured', value: 1 } } },
    { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Duplicated tokens', delta: 40,
      before_location: { start_line: 1, end_line: 30 }, after_location: { start_line: 1, end_line: 55 },
      observation: { metric: 'duplicated_tokens', subject: 'src/answer.ts', before: { status: 'measured', value: 0 }, after: { status: 'measured', value: 40 } } },
  );
  const richClient = sourceClient([richRecord]);
  const richFound = (await findSourceReviews(richClient.client, richClient.pair))[0];
  data = reviewDisplay(richFound.snapshot, '/rich-visual', { openReview: true, openIntent: true, chooseReview: false, beginReview: false, inspectChange: true, openLocation: true, refreshAnalysis: true });
  await page.setViewport({ width: 1400, height: 950 });
  await page.reload(); await page.waitForSelector('#source-overview [data-viz="risk-gauges"]'); await settle();
  await click('#refresh-analysis');
  assert.deepEqual(messages.at(-1), { type: 'review/action', action: 'refreshAnalysis', revision: data.revision });

  // Verify exact Overview section order: Summary Hero (KPI strip above tabs) -> Intent Conformance -> Risk Gauges -> Component & File Footprint
  const orderOk = await page.evaluate(() => {
    const ids = ['summary-hero', 'intent-conformance', 'risk-gauges', 'component-treemap'];
    const els = ids.map(id => document.querySelector(`[data-viz="${id}"]`));
    if (els.some(e => !e)) return false;
    for (let i = 0; i < els.length - 1; i++) {
      if (!(els[i].compareDocumentPosition(els[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING)) return false;
    }
    return !document.querySelector('#source-overview [data-viz="call-flow"]');
  });
  assert.equal(orderOk, true, 'Overview tab must render sections in exact Atomic parity order without Call Flow');
  await page.setViewport({ width: 1920, height: 950 }); await settle();
  assert.equal(await page.$$eval('[data-viz="risk-gauges"] .risk-row[data-gauge]', els => els.length), 6, 'Risk policy lists its six measures as rows');
  const frames = await page.$$eval('[data-viz="risk-gauges"] .risk-row[data-gauge] .bullet', els => els.map(el => { const r = el.getBoundingClientRect(); return `${Math.round(r.left)}:${Math.round(r.width)}`; }));
  assert.equal(new Set(frames).size, 1, 'Every measure is drawn on one shared frame, even on ultrawide screens');
  await page.setViewport({ width: 1400, height: 950 }); await settle();
  assert.match(await page.$eval('[data-viz="intent-card"]', el => el.textContent), /<script>bad\(\)<\/script>/, 'XSS text rendered inertly');
  assert.equal(await page.evaluate(() => !!window.bad), false);
  assert.match(await page.$eval('[data-viz="risk-gauges"]', el => el.textContent), /Unavailable/, 'Unavailable gauge rendered as unknown, never 0');
  // Verify Traceability Open intent button emits openIntent action cleanly (Graph/Table toggle removed)
  assert.equal(await page.$('[data-viz="intent-conformance"] .trace-mode-toggle'), null);
  await click('#open-intent-webview');
  assert.deepEqual(messages.at(-1), { type: 'review/action', action: 'openIntent', revision: data.revision });

  // Verify canonical Atomic theme tokens and WCAG AA >= 4.5 contrast on pills, badges, anomaly cards, diff lines
  const themeCheck = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const parseRgb = str => {
      const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : [0, 0, 0, 1];
    };
    const lum = ([r, g, b]) => {
      const f = c => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const contrast = (fg, bg) => {
      const l1 = lum(fg), l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const pillChecks = Array.from(document.querySelectorAll('.kpi-pill, .badge')).map(el => {
      const cs = getComputedStyle(el);
      return { text: el.textContent.slice(0, 24), ratio: contrast(parseRgb(cs.color), parseRgb(cs.backgroundColor)) };
    });
    return {
      canvas: root.getPropertyValue('--canvas').trim(),
      paper: root.getPropertyValue('--paper').trim(),
      accent: root.getPropertyValue('--accent').trim(),
      minPillContrast: Math.min(...pillChecks.map(p => p.ratio)),
    };
  });
  assert.equal(themeCheck.canvas, '#07041a');
  assert.equal(themeCheck.paper, '#0c0726');
  assert.equal(themeCheck.accent, '#ff0a8c');
  assert.ok(themeCheck.minPillContrast >= 4.5, `Expected WCAG AA >= 4.5 contrast, got ${themeCheck.minPillContrast}`);

  // A light editor theme turns the whole page light. Every piece of HTML text is measured against what is painted behind it.
  await page.evaluate(() => { document.body.className = 'vscode-light'; });
  const lightCheck = await page.evaluate(() => {
    const parse = value => { const m = value.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
    const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const backdrop = el => {
      const layers = [];
      for (let node = el; node; node = node.parentElement || (node.getRootNode() instanceof ShadowRoot ? node.getRootNode().host : null)) {
        const style = getComputedStyle(node), color = parse(style.backgroundColor), gradient = style.backgroundImage.match(/rgba?\([^)]+\)/);
        if (gradient) layers.push(parse(gradient[0]));
        if (color && color.a > 0) layers.push(color);
        if (layers.at(-1)?.a === 1) break;
      }
      return layers.reverse().reduce((under, layer) => over(layer, under), { r: 255, g: 255, b: 255, a: 1 });
    };
    const weak = [];
    const walk = root => {
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) walk(el.shadowRoot);
        if (el instanceof SVGElement || !el.checkVisibility()) continue;
        const text = [...el.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent.trim()).join(' ').trim();
        const color = parse(getComputedStyle(el).color);
        if (!text || !color) continue;
        const behind = backdrop(el), ink = over(color, behind), [hi, lo] = [lum(ink), lum(behind)].sort((a, b) => b - a), ratio = (hi + 0.05) / (lo + 0.05);
        if (ratio < 4.5) weak.push(`${ratio.toFixed(2)} "${text.slice(0, 30)}" .${[...el.classList].join('.')}`);
      }
    };
    walk(document);
    return {
      canvas: getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim(),
      page: getComputedStyle(document.body).backgroundColor,
      scheme: getComputedStyle(document.documentElement).colorScheme,
      tab: getComputedStyle(document.querySelector('vscode-tab-header')).getPropertyValue('--vscode-panelTitle-inactiveForeground').trim(),
      chartText: getComputedStyle(document.querySelector('[data-viz="intent-conformance"] svg text')).fill,
      weak,
    };
  });
  assert.equal(lightCheck.canvas, '#f7f5fc');
  assert.equal(lightCheck.page, 'rgb(247, 245, 252)', 'A light editor theme gets a light page');
  assert.equal(lightCheck.scheme, 'light');
  assert.equal(lightCheck.tab, '#5b5475', 'Tabs follow the page theme, not the dark one');
  assert.notEqual(lightCheck.chartText, 'rgb(244, 238, 254)', 'Chart text follows the theme');
  assert.deepEqual(lightCheck.weak, [], 'Light theme text below WCAG AA 4.5:1');
  await page.evaluate(() => { document.body.className = ''; });

  // Interactive click on Overview footprint segment jumps to Audits + emits review/openLocation
  await click('#source-overview [data-viz="component-treemap"] .footprint-seg');
  await page.waitForFunction(() => document.querySelector('vscode-tabs').selectedIndex === 1);
  await settle();
  assert.equal(messages.at(-1).type, 'review/openLocation');

  // Audits tab: verify file sidebar (+add/-del), anomaly cards, Why? disclosure, Jump L..., Measurements dropdown (no <anonymous@...>), diff lines
  await click('#source-audits .file-nav-btn[data-file-path="src/answer.ts"]');
  await settle();
  assert.match(await page.$eval('#source-audits .file-nav-btn[data-file-path="src/answer.ts"]', el => el.textContent), /\+1/);
  assert.match(await page.$eval('#source-audits [data-viz="slop-triage"]', el => el.textContent), /Complexity/);
  assert.match(await page.$eval('#source-audits [data-viz="slop-triage"]', el => el.textContent), /Duplication/);
  assert.match(await page.$eval('#source-audits [data-viz="slop-triage"]', el => el.textContent), /Deep nesting/);
  await click('#source-audits [data-anomaly="Complexity"] button[aria-expanded]');
  assert.match(await page.$eval('#source-audits .anomaly-def', el => el.textContent), /distinct from F# findings/);
  const scopeOptions = await page.$$eval('#file-metric-scope option', opts => opts.map(o => o.textContent));
  assert.equal(scopeOptions.some(t => t.includes('<anonymous@')), false, 'Routine anonymous callback must be hidden');
  assert.ok(scopeOptions.some(t => t.includes('heavy')), 'Named method appears in Measurements dropdown');
  await page.select('#file-metric-scope', 'src/answer.ts#function:heavy:1');
  await settle();
  assert.ok((await page.$$('#source-audits .metric-stat-card')).length >= 2);
  // Selecting a method focuses its diff lines (.diff-add.highlight -> #12382b)
  assert.equal(await page.$eval('.diff-line.diff-add', el => getComputedStyle(el).backgroundColor), 'rgb(18, 56, 43)');
  await page.$eval('.focus-bar button:last-child', el => el.click());
  await settle();
  // Unfocused canonical diff colors & contrast
  const diffBg = await page.evaluate(() => ({
    add: getComputedStyle(document.querySelector('.diff-line.diff-add')).backgroundColor,
    del: getComputedStyle(document.querySelector('.diff-line.diff-del')).backgroundColor,
    hunk: getComputedStyle(document.querySelector('.diff-line.diff-hunk')).backgroundColor,
  }));
  assert.equal(diffBg.add, 'rgb(11, 38, 29)');
  assert.equal(diffBg.del, 'rgb(46, 16, 34)');
  assert.equal(diffBg.hunk, 'rgb(23, 14, 51)');
  await click('#source-audits [data-open-location="src/answer.ts"]');
  assert.equal(messages.at(-1).type, 'review/openLocation');
  assert.equal(messages.at(-1).path, 'src/answer.ts');

  // Blast radius tab: Focused Layered Direct-Call Graph SVG, clean layout (secondary impact details collapsed), stable coordinates, <module>, moved?, 1-hop focus + openLocation
  await select(3);
  await settle();
  assert.equal(await page.$eval('[data-signal-detail="source-risk-details"]', el => el.open), false, 'Risk drivers disclosure must start collapsed to keep Blast radius clean');
  assert.equal(await page.$('#source-impact [data-viz="call-flow-inspector"]'), null, 'Redundant default 3-column inspector must not render');
  assert.equal(await page.$('#source-impact [data-viz="call-flow-focus"]'), null, 'Focus strip must stay hidden until a node is explicitly clicked');
  assert.ok(await page.$('#source-impact [data-viz="blast-coverage"]'), 'v2 coverage caveat strip must render below the graph');
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CALLERS/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CHANGED · ENTRY/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CHANGED · CALLED \(1\)/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CHANGED · CALLED \(2\)/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CALLEES/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /top-level/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /module init/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /moved\?/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /NO RESOLVED DIRECT CALLS SHOWN \(1\)/);
  const coordsBeforeToggle = await page.$$eval('#source-impact [data-viz="call-flow"] g.svg-node', nodes =>
    Object.fromEntries(nodes.map(n => { const r = n.querySelector('rect.node-card'); return [n.dataset.nodeId, `${r.getAttribute('x')},${r.getAttribute('y')}`]; }))
  );
  await click('#source-impact [data-call-mode="before"]');
  await click('#source-impact [data-call-mode="broken"]');
  const coordsAfterToggle = await page.$$eval('#source-impact [data-viz="call-flow"] g.svg-node', nodes =>
    Object.fromEntries(nodes.map(n => { const r = n.querySelector('rect.node-card'); return [n.dataset.nodeId, `${r.getAttribute('x')},${r.getAttribute('y')}`]; }))
  );
  assert.deepEqual(coordsAfterToggle, coordsBeforeToggle, 'Call-flow node coordinates must stay stable across mode toggles');
  await click('#source-impact [data-call-mode="diff"]');
  await click('#source-impact [data-viz="call-flow"] g.svg-node[data-node-id="src/cli.ts#run"]');
  await settle();
  assert.equal(messages.at(-1).type, 'review/openLocation');
  assert.equal(messages.at(-1).path, 'src/cli.ts');
  assert.equal(messages.at(-1).line, 1);
  assert.equal(messages.at(-1).endLine, 14);
  assert.ok(await page.$('#source-impact [data-hop-mode="1hop"][aria-pressed="true"]'));
  assert.ok(await page.$('#source-impact [data-viz="call-flow-focus"]'), 'Clicking a node reveals compact focus strip inside graph card');
  // 1-hop focus dims 2-hop/callee nodes while keeping 1-hop neighbors active
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/answer.ts#answer"]', el => el.classList.contains('faded')), false);
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/answer.ts#deep"]', el => el.classList.contains('faded')), true);
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/lib.ts#format"]', el => el.classList.contains('faded')), true);
  // All hops unfades full connected chain while unrelated nodes stay faded
  await click('#source-impact [data-hop-mode="allhops"]');
  await settle();
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/answer.ts#deep"]', el => el.classList.contains('faded')), false);
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/lib.ts#format"]', el => el.classList.contains('faded')), false);
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/answer.ts#isolated"]', el => el.classList.contains('faded')), true);
  // Focus persists across switching tabs and returning to Blast radius
  await select(0); await select(3); await settle();
  assert.ok(await page.$('#source-impact [data-hop-mode="allhops"][aria-pressed="true"]'));
  // Show all unfades all nodes and preserves exact coordinates
  await click('#source-impact [data-hop-mode="all"]');
  await settle();
  assert.equal(await page.$eval('g.svg-node[data-node-id="src/answer.ts#isolated"]', el => el.classList.contains('faded')), false);
  const coordsAfterHops = await page.$$eval('#source-impact [data-viz="call-flow"] g.svg-node', nodes =>
    Object.fromEntries(nodes.map(n => { const r = n.querySelector('rect.node-card'); return [n.dataset.nodeId, `${r.getAttribute('x')},${r.getAttribute('y')}`]; }))
  );
  assert.deepEqual(coordsAfterHops, coordsBeforeToggle, 'Call-flow node coordinates must stay stable across hop toggles');
  await click('#source-impact [data-clear-focus="true"]');
  await settle();
  assert.equal(await page.$('#source-impact [data-hop-mode="1hop"]'), null);
  assert.equal(await page.$('#source-impact [data-viz="call-flow-focus"]'), null, 'Clearing focus hides focus strip');
  // Inline Refresh analysis button on Blast radius + same-scope live update preserves Blast radius tab
  await click('#source-impact [data-call-refresh="true"]');
  assert.deepEqual(messages.at(-1), { type: 'review/action', action: 'refreshAnalysis', revision: data.revision });
  const refreshed = structuredClone(data);
  refreshed.revision = 'f'.repeat(64);
  await page.evaluate(value => window.postMessage(value, '*'), refreshed);
  await settle();
  assert.equal(await page.$eval('vscode-tabs', el => el.selectedIndex), 3, 'Same-scope refresh must keep user on Blast radius tab');

  source.records.splice(0); source.pair.sourceStatus = 'needs-review';
  const sourcePreview = await new SourceReviewOpening().preview(source.client, 'preview', source.pair);
  data = reviewDisplay(sourcePreview.snapshot, '/source', { openReview: false, chooseReview: false, beginReview: true });
  await page.reload(); await page.waitForSelector('#begin-review');
  assert.match(await page.$eval('.source-review', el => el.textContent), /Read-only preview/);
  await click('#begin-review'); assert.deepEqual(messages.at(-1), { type: 'review/action', revision: data.revision, action: 'beginReview' });
  assert.equal(source.calls.some(c => c[0] === 'open'), false, 'Browser only requests a fixed host action');

  phase = 'read-only historical change review replay (closed PR mode)';
  const replaySnapshot = await replayChangeReview(
    { generateReview: async () => ({ report: envelope('atomic.review.report.v1', richReport) }) },
    source.pair.change,
    { pair: { ...source.pair, sourceStatus: 'done' } },
  );
  data = reviewDisplay(replaySnapshot, '/replay', { openReview: false, openIntent: true, chooseReview: false, beginReview: false, inspectChange: true, openLocation: true });
  await page.reload(); await page.waitForSelector('#source-overview'); await settle();
  assert.match(await page.$eval('.source-review', el => el.textContent), /Read-only replay/);
  assert.match(await page.$eval('.review-stage-note', el => el.textContent), /closed pull request/);
  assert.equal(await page.$('#begin-review'), null, 'Replay mode must never offer Start review');
  assert.equal(await page.$$eval('.source-tabs > vscode-tab-header', els => els.length), 4);
  await select(3); await settle();
  assert.ok(await page.$('#source-impact [data-viz="call-flow"] svg.viz-svg'), 'Replay Blast radius tab renders Call-Flow SVG');

  phase = 'small single-file change (baseline metrics & module-level blast radius)';
  const smallSnap = structuredClone(sourcePreview.snapshot);
  smallSnap.sourceReview.analysis.comparisons = [
    {
      path: 'src/index.ts',
      subject: 'src/index.ts',
      metric: 'dependency_fan_out',
      convention: 'source-syntax',
      before: { status: 'not_applicable', reason: 'File is absent before the change' },
      after: { status: 'measured', value: 0 },
      detail: '0 imports',
      afterLocation: { path: 'src/index.ts', startLine: 1, endLine: 2 },
    },
    {
      path: 'src/index.ts',
      subject: 'src/index.ts',
      metric: 'public_surface',
      convention: 'source-syntax',
      before: { status: 'not_applicable', reason: 'File is absent before the change' },
      after: { status: 'measured', value: 0 },
      detail: '0 exports',
      afterLocation: { path: 'src/index.ts', startLine: 1, endLine: 2 },
    },
    {
      path: 'src/index.ts',
      subject: 'src/index.ts',
      metric: 'duplicated_tokens',
      convention: 'source-syntax',
      before: { status: 'not_applicable', reason: 'File is absent before the change' },
      after: { status: 'measured', value: 0 },
      detail: '0 duplicated tokens',
      afterLocation: { path: 'src/index.ts', startLine: 1, endLine: 2 },
    },
  ];
  smallSnap.sourceReview.analysis.impact = {
    ...smallSnap.sourceReview.analysis.impact,
    functions: [],
    modulePaths: ['src/index.ts'],
    callersBefore: [],
    callersAfter: [],
    calleesAfter: [],
    checkedContracts: 0,
    compatibleContracts: 0,
    unresolved: 0,
    searchedAfter: 1,
    sourceSelectionComplete: true,
    issues: [],
    gaps: [],
  };
  data = reviewDisplay(smallSnap, '/small-change', { openReview: false, chooseReview: false, beginReview: true });
  await page.setViewport({ width: 1500, height: 1000 });
  await page.reload();
  await page.waitForSelector('.source-review');
  await settle();
  await select(2);
  assert.ok(await page.$('#source-metrics [data-viz="metrics-baseline"]'), 'Small change with 0-value measured metrics must render baseline Metrics card');
  assert.equal(await page.$$eval('#source-metrics .mb-card', els => els.length), 3);
  assert.match(await page.$eval('#source-metrics [data-viz="metrics-baseline"]', el => el.textContent), /0 threshold exceedances/);
  assert.match(await page.$eval('#source-metrics', el => el.textContent), /src\/index\.ts stays at baseline across 3 measured observations/);
  await select(3);
  assert.ok(await page.$('#source-impact [data-viz="call-flow-empty"]'), 'Zero-function module change must render framed module-level Blast Radius card');
  assert.match(await page.$eval('#source-impact', el => el.textContent), /Module-level change in src\/index\.ts/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow-empty"]', el => el.textContent), /0 changed functions/);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow-empty"]', el => el.textContent), /1 module file/);
  assert.equal(await page.$eval('[data-signal-detail="source-risk-details"]', el => el.open), false, 'Risk drivers disclosure stays collapsed below module-level card');
  for (const width of [1500, 360]) {
    await page.setViewport({ width, height: 900 });
    await settle();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Small-change Blast radius overflow at ${width}`);
  }
  await select(2);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Small-change Metrics overflow at 360');

  phase = 'wide multi-hop blast radius horizontal scroll & right-edge clearance';
  const wideSnap = structuredClone(smallSnap);
  const mkLoc = (path, line) => ({ path, startLine: line, endLine: line + 6 });
  const chainFns = [
    ['src/main.ts#handleKey', 'src/main.ts', 10],
    ['src/main.ts#commit', 'src/main.ts', 20],
    ['src/main.ts#paint', 'src/main.ts', 30],
    ['src/board.ts#renderApp', 'src/board.ts', 10],
    ['src/board.ts#renderBoard', 'src/board.ts', 20],
    ['src/board.ts#tileLabel', 'src/board.ts', 30],
  ];
  wideSnap.sourceReview.analysis.impact = {
    ...smallSnap.sourceReview.analysis.impact,
    functions: chainFns.map(([id, path, line]) => ({ id, change: 'added', signatureChanged: false, after: mkLoc(path, line) })),
    callersAfter: [
      { caller: 'src/main.ts#<module>', callee: 'src/main.ts#handleKey', location: mkLoc('src/main.ts', 1), declaration: mkLoc('src/main.ts', 10), binding: 'direct', targetPresent: true, visibilityCompatible: true },
      ...chainFns.slice(0, -1).map(([fromId, fromPath, fromLine], i) => ({
        caller: fromId,
        callee: chainFns[i + 1][0],
        location: mkLoc(fromPath, fromLine + 2),
        declaration: mkLoc(chainFns[i + 1][1], chainFns[i + 1][2]),
        binding: 'direct',
        targetPresent: true,
        visibilityCompatible: true,
      })),
      // Self-loop on rightmost column to verify right-edge viewBox clearance
      { caller: 'src/board.ts#tileLabel', callee: 'src/board.ts#tileLabel', location: mkLoc('src/board.ts', 33), declaration: mkLoc('src/board.ts', 30), binding: 'direct', targetPresent: true, visibilityCompatible: true },
    ],
    checkedContracts: 7,
  };
  data = reviewDisplay(wideSnap, '/wide-chain', { openReview: false, chooseReview: false, beginReview: true });
  await page.setViewport({ width: 1100, height: 900 });
  await page.reload();
  await page.waitForSelector('.source-review');
  await settle();
  await select(3);
  assert.match(await page.$eval('#source-impact [data-viz="call-flow"]', el => el.textContent), /CHANGED · CALLED \(5\)/, 'Multi-hop chain must expand past depth 2');
  const scrollMetrics = await page.evaluate(() => {
    const frame = document.querySelector('#source-impact .cf-svg-frame');
    const svg = frame.querySelector('svg.cf-svg');
    const vb = svg.viewBox.baseVal;
    const maxBBoxRight = Math.max(...[...svg.querySelectorAll('path, rect')].map(el => {
      const b = el.getBBox();
      return b.x + b.width;
    }));
    return {
      frameScrollW: frame.scrollWidth,
      frameClientW: frame.clientWidth,
      docScrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      vbWidth: vb.width,
      maxBBoxRight,
      hasScrollBar: !!document.querySelector('#source-impact [data-cf-scroll-bar="true"]'),
    };
  });
  assert.ok(scrollMetrics.frameScrollW > scrollMetrics.frameClientW, `Wide call-flow must scroll inside .cf-svg-frame (${scrollMetrics.frameScrollW} <= ${scrollMetrics.frameClientW})`);
  assert.equal(scrollMetrics.docScrollW <= scrollMetrics.innerW, true, 'Horizontal scrolling must never overflow documentElement');
  assert.ok(scrollMetrics.vbWidth >= scrollMetrics.maxBBoxRight, `SVG viewBox (${scrollMetrics.vbWidth}) must clear rightmost path/node (${scrollMetrics.maxBBoxRight})`);
  assert.equal(scrollMetrics.hasScrollBar, true, 'Scroll bar controls must appear when graph overflows frame');
  if (process.env.ATOMIC_WIDE_CALLFLOW_SCREENSHOT) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: process.env.ATOMIC_WIDE_CALLFLOW_SCREENSHOT, fullPage: true });
  }
  await page.setViewport({ width: 360, height: 900 });
  await settle();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Wide Blast radius must not overflow document at 360px');
  await page.setViewport({ width: 1500, height: 1000 });

  if (process.env.ATOMIC_REVIEW_JSON) {
    phase = 'actual native snapshot';
    const raw = await readFile(process.env.ATOMIC_REVIEW_JSON), value = JSON.parse(raw);
    data = reviewDisplay(admitDraftReview({ schema: 'atomic.review.report.v1', payload: raw }, value.selection.value), '/native', { openReview: false, chooseReview: false });
    await page.reload(); await loaded(); assert.equal(await page.$eval('.review-intro h1', el => el.textContent), `Review ${value.selection.value}`);
  }
  if (process.env.ATOMIC_SOURCE_REVIEW_SNAPSHOT) {
    phase = 'actual native completed source review';
    const native = JSON.parse(await readFile(process.env.ATOMIC_SOURCE_REVIEW_SNAPSHOT, 'utf8'));
    data = reviewDisplay(native, '/native-source-fixture', { openReview: true, chooseReview: false, beginReview: false });
    await page.reload(); await page.waitForSelector('#source-criteria'); await settle();
    assert.match(await page.$eval('.source-review', el => el.textContent), /Completed review/);
    assert.equal(await page.$('#begin-review'), null);
    await select(4); await click('[data-signal-detail="source:0"] > summary');
    assert.match(await page.$eval('[data-signal-detail="source:0"]', el => el.textContent), /Disposable fixture observed recorded answer/);
  }
  if (process.env.ATOMIC_ACTIONABLE_REVIEW_SNAPSHOT) {
    phase = 'actual actionable demo review';
    const native = JSON.parse(await readFile(process.env.ATOMIC_ACTIONABLE_REVIEW_SNAPSHOT, 'utf8'));
    data = reviewDisplay(native, '/actual-demo-read-only', { openReview: false, chooseReview: false, beginReview: true, inspectChange: true });
    await page.setViewport({ width: 1500, height: 1000 }); await page.reload(); await loaded(); await settle();
    assert.equal(await page.$eval('.source-intro h1', el => el.textContent), native.sourceReview.analysis.title);
    assert.match(await page.$eval('#source-overview', el => el.textContent), /Review imports and API changes/);
    assert.match(await page.$eval('#source-overview', el => el.textContent), /12 completed/);
    assert.match(await page.$eval('#source-overview', el => el.textContent), /18 skipped/);
    assert.match(await page.$eval('#source-overview', el => el.textContent), /src\/cli.ts/);
    if (process.env.ATOMIC_ACTIONABLE_REVIEW_SCREENSHOT) { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: process.env.ATOMIC_ACTIONABLE_REVIEW_SCREENSHOT, fullPage: true }); }
    await select(2);
    assert.match(await page.$eval('#source-metrics [data-metric-name="dependency_fan_out"]', el => el.textContent), /\+1/);
    assert.match(await page.$eval('#source-metrics', el => el.textContent), /formatGreeting/);
    await select(3); assert.match(await page.$eval('#source-impact', el => el.textContent), /2 unresolved/);
    await select(0); await page.setViewport({ width: 360, height: 900 }); await settle();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    if (process.env.ATOMIC_ACTIONABLE_REVIEW_NARROW_SCREENSHOT) await page.screenshot({ path: process.env.ATOMIC_ACTIONABLE_REVIEW_NARROW_SCREENSHOT, fullPage: true });
  }
  assert.deepEqual(csp, []); assert.deepEqual(await page.evaluate(() => window.__csp), []); assert.deepEqual(errors, []); assert.deepEqual(consoleErrors, []);
  console.log('Built React Review passed: actionable source overview, native audit/metric/impact calculations, original judgments, measured/zero/gap baselines, responsive/keyboard/remount behavior, fixed recorded-change actions, legacy dense regressions and CSP.');
} catch (error) { throw new Error(`Review browser phase: ${phase}`, { cause: error }); }
finally { await browser.close(); server.stop(true); }
