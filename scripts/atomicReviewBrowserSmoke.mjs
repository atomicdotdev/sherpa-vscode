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
import { sourceClient, sourceReviewRecord } from './sourceReviewFixture.mjs';
import { findSourceReviews, inspectSourceReview, SourceReviewOpening } from '../src/atomic/sourceReview.ts';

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
  const page = await browser.newPage(), errors = [], messages = [], csp = [];
  page.on('pageerror', e => errors.push(e.message));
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
  const click = async selector => { await page.$eval(selector, el => el.click()); };
  const search = async (selector, term) => { await page.$eval(selector, (el, value) => { el.value = value; el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); }, term); };
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('state')));
  const visible = selector => page.$$eval(selector, els => els.filter(el => el.getClientRects().length > 0).length);
  await page.setViewport({ width: 1700, height: 1000 }); await page.goto(server.url.href); await loaded();
  if (process.env.ATOMIC_REVIEW_SCREENSHOT) { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: process.env.ATOMIC_REVIEW_SCREENSHOT, fullPage: true }); }
  assert.equal(await page.$eval('.review-intro h1', el => el.textContent), `Review ${snapshot.view}`);
  assert.equal(await page.$$eval('.review-score', els => els.length), 4);
  assert.equal(await page.$$eval('.metric-card', els => els.length), 10);
  assert.equal(await page.$eval('.metric-gaps', el => el.open), false);
  const metricsOrder = await page.evaluate(() => !!(document.querySelector('.metric-grid').compareDocumentPosition(document.querySelector('.metric-gaps')) & Node.DOCUMENT_POSITION_FOLLOWING));
  assert.equal(metricsOrder, true);
  assert.equal(await visible('.audit-overview .audit-rule'), 6);
  assert.equal(await visible('[data-path-browser="overview-paths"] .recorded-path'), 9);
  assert.equal(await page.$eval('.metric-coverage', el => el.textContent.includes('80 not measured')), true);
  assert.equal(await page.$eval('.approval-row', el => el.textContent.includes('does not create a review intent')), true);
  await click('[data-disclosure="warnings"] > summary');
  assert.equal(await page.$eval('[data-disclosure="warnings"]', el => el.textContent.includes('<img src=x onerror=bad()>')), true);
  assert.equal(await page.evaluate(() => !!window.bad || !!document.querySelector('img, iframe, form')), false);

  phase = 'responsive layout and themes';
  for (const [width, columns] of [[1700, 3], [1200, 2], [800, 1], [360, 1]]) {
    await page.setViewport({ width, height: 900 });
    assert.equal(await page.$eval('.review-overview-grid', el => getComputedStyle(el).gridTemplateColumns.split(' ').length), columns);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}`);
  }
  for (const theme of ['vscode-dark', 'vscode-light', 'vscode-high-contrast', 'vscode-high-contrast-light']) {
    await page.evaluate(theme => { document.body.className = theme; }, theme);
    assert.notEqual(await page.$eval('.badge.success', el => getComputedStyle(el).color), await page.$eval('.badge.purple', el => getComputedStyle(el).color));
  }
  await page.setViewport({ width: 1200, height: 900 });
  phase = 'filters, disclosures and persistence';
  await click('[data-path-browser="overview-paths"] [data-filter="vault"]');
  await search('[data-path-browser="overview-paths"] vscode-textfield', 'intent');
  assert.ok(await visible('[data-path-browser="overview-paths"] .recorded-path') > 0);
  await click('[data-disclosure="metric:0"] > summary');
  await click('[data-disclosure="metric-gaps"] > summary');
  await select(1); await click('[data-audit-panel="audit"] [data-filter="not-run"]');
  await select(2); await search('.criteria-controls vscode-textfield', 'criterion');
  await click('[data-disclosure="criterion:0"] > summary');
  await settle();
  await page.$eval('.criteria-list', el => { el.scrollTop = 180; el.dispatchEvent(new Event('scroll', { bubbles: true })); });
  await click('#scope-button');
  await page.evaluate(() => window.scrollTo(0, 160));
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('state')).scopeOpen && JSON.parse(localStorage.getItem('state')).scroll.document >= 150);
  const before = await state();
  assert.equal(before.tab, 'conformance'); assert.equal(before.searches.criteria, 'criterion'); assert.equal(before.filters.audit, 'not-run');
  assert.ok(before.expanded.includes('metric:0')); assert.ok(before.expanded.includes('criterion:0')); assert.ok(before.scroll['criteria:scroll'] > 0);
  await page.reload();
  await page.waitForSelector('.criteria-controls'); await page.waitForFunction(() => document.querySelector('vscode-tabs')?.selectedIndex === 2);
  await settle();
  const after = await state();
  assert.equal(after.tab, before.tab); assert.equal(after.scopeOpen, true); assert.deepEqual(after.filters, before.filters); assert.deepEqual(after.searches, before.searches);
  assert.deepEqual(after.expanded, before.expanded);
  assert.equal(await page.$eval('.criteria-controls vscode-textfield', el => el.value), 'criterion');
  assert.ok(await page.$eval('.criteria-list', el => el.scrollTop) >= 170);
  assert.ok(await page.evaluate(() => window.scrollY) >= 150);
  await select(0); assert.equal(await page.$eval('[data-disclosure="metric:0"]', el => el.open), true);
  assert.equal(await page.$eval('[data-path-browser="overview-paths"] vscode-textfield', el => el.value), 'intent');
  assert.equal(await page.evaluate(() => window.__acquisitions), 1);
  assert.equal(await page.evaluate(() => typeof window.vscode), 'undefined');

  phase = 'keyboard and fixed host actions';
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
  assert.equal(await page.$eval('.coverage-prompt', el => el.textContent.includes('No audit checks completed')), true);
  assert.equal(await page.$eval('.metrics-panel', el => el.textContent.includes('Unavailable values are not zero')), true);
  await select(2); assert.equal(await page.$eval('.criteria-browser', el => el.textContent.includes('None were inferred from shared paths')), true);
  const large = reviewReport(); large.view_snapshot.paths.push(...Array.from({ length: 230 }, (_, i) => `src/extra-${i}.ts`));
  large.view_snapshot.analysis.checks[0].status = 'error';
  const largeSnapshot = admitDraftReview(reviewEnvelope(large), large.selection.value);
  data = reviewDisplay(largeSnapshot, '/large', { openReview: false, chooseReview: false });
  await page.reload(); await loaded();
  assert.equal(await page.$$eval('[data-path-browser="overview-paths"] .recorded-path', els => els.length), 200);
  assert.equal(await page.$eval('[data-path-browser="overview-paths"]', el => el.textContent.includes('Showing 200 of')), true);
  assert.ok(largeSnapshot.json.includes('src/extra-229.ts'));
  assert.equal(await visible('.audit-overview .audit-rule.danger'), 1);
  await search('[data-path-browser="overview-paths"] vscode-textfield', 'nonexistent');
  assert.equal(await visible('[data-path-browser="overview-paths"] .recorded-path'), 0);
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
  data = reviewDisplay(completed.snapshot, '/source', { openReview: true, chooseReview: false, beginReview: false, inspectChange: true });
  await page.reload(); await page.waitForSelector('#source-criteria'); await settle();
  assert.match(await page.$eval('.source-review', el => el.textContent), /Showing the completed review—not generating a new one/);
  assert.equal(await page.$('#begin-review'), null);
  assert.match(await page.$eval('.source-review .review-intro h1', el => el.textContent), /Extract the answer/);
  assert.equal(await page.$$eval('.source-review .review-score', els => els.length), 0, 'Workflow counters must not replace the review signals');
  assert.equal(await visible('#source-overview'), 1);
  assert.match(await page.$eval('#source-overview', el => el.textContent), /Metric calculations/);
  assert.match(await page.$eval('#source-overview', el => el.textContent), /Declared dependencies/);
  assert.match(await page.$eval('#source-overview', el => el.textContent), /Blast radius/);
  assert.match(await page.$eval('#source-overview', el => el.textContent), /unresolved/);
  await click('.brief-action vscode-button');
  assert.deepEqual(messages.at(-1), { type: 'review/action', action: 'inspectChange', revision: data.revision });
  await page.$eval('vscode-tab-header', el => el.focus()); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('vscode-tabs').selectedIndex === 1); await select(0);
  for (const width of [1700, 1100, 700, 360]) { await page.setViewport({ width, height: 900 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Source overview overflow at ${width}`); }
  await select(1);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /2 completed \/ 3 checks/);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /1 skipped/);
  assert.match(await page.$eval('#source-audits', el => el.textContent), /do not execute the test suite/);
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
  await select(4); await click('[data-signal-detail="source:0"] > summary');
  assert.match(await page.$eval('[data-signal-detail="source:0"]', el => el.textContent), /Observed the recorded implementation/);
  assert.match(await page.$eval('[data-signal-detail="source:0"]', el => el.textContent), /Recorded source returns 42/);
  await search('#source-criteria vscode-textfield', 'answer');
  await click('[data-signal-detail="source-result:0"] > summary');
  assert.match(await page.$eval('[data-signal-detail="source-result:0"]', el => el.textContent), /large integer: see exact JSON export/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Source review at narrow width');
  await select(2); await search('#source-metrics vscode-textfield', 'dependencies');
  await page.reload(); await page.waitForSelector('#source-metrics'); await settle();
  assert.equal((await state()).tab, 'metrics'); assert.equal((await state()).searches.source, 'answer');
  assert.equal((await state()).searches.metrics, 'dependencies');
  assert.ok((await state()).expanded.includes('source:0'));
  await click('#open-review'); await click('#export-json');
  assert.deepEqual(messages.slice(-2).map(m => m.action), ['openReview', 'exportJson']);
  assert.equal(source.calls.some(c => ['prepare', 'open'].includes(c[0])), false);
  source.records.splice(0); source.pair.sourceStatus = 'needs-review';
  const sourcePreview = await new SourceReviewOpening().preview(source.client, 'preview', source.pair);
  data = reviewDisplay(sourcePreview.snapshot, '/source', { openReview: false, chooseReview: false, beginReview: true });
  await page.reload(); await page.waitForSelector('#begin-review');
  assert.match(await page.$eval('.source-review', el => el.textContent), /Read-only preview/);
  await click('#begin-review'); assert.deepEqual(messages.at(-1), { type: 'review/action', revision: data.revision, action: 'beginReview' });
  assert.equal(source.calls.some(c => c[0] === 'open'), false, 'Browser only requests a fixed host action');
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
  assert.deepEqual(csp, []); assert.deepEqual(await page.evaluate(() => window.__csp), []); assert.deepEqual(errors, []);
  console.log('Built React Review passed: actionable source overview, native audit/metric/impact calculations, original judgments, measured/zero/gap baselines, responsive/keyboard/remount behavior, fixed recorded-change actions, legacy dense regressions and CSP.');
} catch (error) { throw new Error(`Review browser phase: ${phase}`, { cause: error }); }
finally { await browser.close(); server.stop(true); }
