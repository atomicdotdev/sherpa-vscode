import { describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { mountAtomicGraph } from '../webview/src/atomicGraphView.ts';
import { exactCost, renderServerInsights, shortCost, shortTokens } from '../webview/src/serverInsightsView.ts';
import { projectWork, usageSnapshot } from '../src/atomic/serverInsights.ts';
import { intentList, usageReport } from './serverInsightsFixture.mjs';

const project = { origin: 'https://acme.atomic.storage', audience: 'https://atomic.storage', workspace: 'platform', project: 'web-app' };
const viewSnapshot = (view = 'dev') => usageSnapshot(project, { scope: 'view', view }, usageReport(view), Date.UTC(2026, 11, 29, 9, 5));
const projectSnapshot = () => ({ ...usageSnapshot(project, { scope: 'project' }, usageReport(), Date.UTC(2026, 11, 29, 9, 5)), ...projectWork(intentList()) });
const ready = (snapshot, extra = {}) => ({ status: 'ready', snapshot, refreshing: false, ...extra });
const kpi = (card, name) => [...card.querySelectorAll(`[data-kpi="${name}"] span`)].map((item) => item.textContent);
const change = { kind: 'change', id: '01'.repeat(32), message: 'Recorded', authors: [], dependencies: [], signature: 'none',
  provenance: [], provenanceNotice: '', metadata: { status: 'available', usage: [], warnings: [], affectedPaths: [] } };

function mount() {
  const window = new Window(), root = window.document.createElement('div'), sent = [];
  window.document.body.append(root);
  const ui = mountAtomicGraph(root, (message) => sent.push(message));
  const state = (view, scope) => ui.receive({ type: 'state', state: { view, workingCopyView: 'dev', viewInfo: { name: view, scope, current: false } } });
  const insights = (target, value) => ui.receive({ type: 'serverInsights', target, state: value });
  return { root, ui, sent, state, insights, card: () => root.querySelector('.server-insights'), close: () => { ui.dispose(); window.happyDOM.abort(); } };
}

describe('Amounts', () => {
  test('cost is exact in the tooltip and never rounded up into a different amount', () => {
    expect(shortCost(0)).toBe('$0.00');
    expect(shortCost(9_999)).toBe('< $0.01');
    expect(shortCost(42_414)).toBe('$0.04');
    expect(shortCost(1_234_567_890)).toBe('$1,234.57');
    expect(exactCost(42_414)).toBe('$0.042414 USD');
    expect(exactCost(1_234_000_001)).toBe('$1,234.000001 USD');
    expect(shortTokens(1_945)).toBe('1,945');
    expect(shortTokens(70_945)).toBe('71k');
    expect(shortTokens(12_345_678)).toBe('12.3M');
    expect([shortTokens(999_499), shortTokens(999_500), shortTokens(999_950)]).toEqual(['999k', '1.0M', '1.0M']); // Never “1000k”.
  });
});

describe('The snapshot card', () => {
  test('a shared view: cost, tokens, changes and last activity, then activity and the top intents, models and tools', () => {
    const card = renderServerInsights(new Window().document, ready(viewSnapshot()));
    expect(card.querySelector('.server-insights-where').textContent).toBe('platform / web-app · view dev · acme.atomic.storage');
    expect(renderServerInsights(new Window().document, ready({ ...viewSnapshot(), identity: 'owner' })).querySelector('.server-insights-where').textContent)
      .toBe('platform / web-app · view dev · acme.atomic.storage · as owner');
    expect(card.querySelector('.server-insights-fresh').textContent).toMatch(/^Read \d\d:\d\d$/);
    expect(card.querySelectorAll('.hero-kpi')).toHaveLength(4);
    expect(kpi(card, 'cost')).toEqual(['Cost', '$1.24', '3 usage records']);
    expect(card.querySelector('[data-kpi="cost"] .hero-kpi-value').title).toBe('$1.242414 USD');
    expect(kpi(card, 'tokens')).toEqual(['Tokens', '71k', '61,500 in · 9,420 out']);
    expect(card.querySelector('[data-kpi="tokens"] .hero-kpi-value').title).toContain('15,200 cache read');
    expect(kpi(card, 'changes')).toEqual(['Changes', '12', '3 with recorded AI usage']);
    expect(kpi(card, 'last activity')).toEqual(['Last activity', '2026-12-29', '3 active days']);
    const days = [...card.querySelectorAll('.server-insights-day')];
    expect(days).toHaveLength(14);
    expect(days[0].title).toBe('2026-12-16: 0 changes, 0 with AI usage, $0.00');
    expect(days[0].querySelector('.server-insights-bar').style.height).toBe('2px'); // A quiet day is a baseline tick, not a bar.
    expect(days.slice(-3).map((day) => day.title)).toEqual(['2026-12-27: 4 changes, 1 with AI usage, $0.20', '2026-12-28: 2 changes, 0 with AI usage, $0.00',
      '2026-12-29: 6 changes, 2 with AI usage, $1.04']);
    expect(days.slice(-3).map((day) => day.querySelector('.server-insights-bar').style.height)).toEqual(['67%', '33%', '100%']);
    expect(days.slice(-3).map((day) => day.querySelector('.server-insights-bar-ai').style.height)).toEqual(['25%', '0%', '33%']);
    expect(card.querySelector('.server-insights-legend').textContent).toBe('14 days to 2026-12-29 (UTC) · changes per day · pink is the share with AI usage');
    const rows = (name) => [...card.querySelectorAll(`[data-list="${name}"] .server-insights-row`)].map((row) => row.textContent);
    expect(rows('intents')).toEqual(['TODO::owner::2 Sort the list$1.20', 'TODO::owner::1 Add a done command to the todo CLI$0.04']);
    expect(rows('models')).toEqual(['claude-opus-5$1.20', 'claude-haiku-4-5$0.04']);
    expect(rows('tools')).toEqual(['CLI: opencode$1.24']);
    expect(card.querySelector('.server-insights-across')).toBeNull();
  });

  test('the project: intents instead of last activity, their status, and no second total when it is the same', () => {
    const card = renderServerInsights(new Window().document, ready(projectSnapshot()));
    expect(card.querySelector('.server-insights-where').textContent).toBe('platform / web-app · default view dev · acme.atomic.storage');
    expect(kpi(card, 'intents')).toEqual(['Intents', '3', '1 in progress · 1 done']);
    expect(card.querySelector('[data-kpi="last activity"]')).toBeNull();
    expect([...card.querySelectorAll('[data-list="intents"] .server-insights-row-label')].map((row) => row.textContent)).toEqual([
      'TODO::owner::2 Sort the list · done', 'TODO::owner::1 Add a done command to the todo CLI · in progress', 'TODO::owner::3 Colour output · todo']);
    expect(card.querySelector('.server-insights-across')).toBeNull();
  });

  test('work that is not in the default view yet is called out, so a zero is not read as nothing happening', () => {
    const snapshot = { ...usageSnapshot(project, { scope: 'project' }, { ...usageReport(), total: {}, by_model: [], by_tool: [], by_intent: [] }, 0),
      ...projectWork(intentList()) };
    const card = renderServerInsights(new Window().document, ready(snapshot));
    expect(kpi(card, 'cost')).toEqual(['Cost', '$0.00', '0 usage records']);
    expect(card.querySelector('.server-insights-across').textContent)
      .toBe('Intents across every view: $1.24 over 3 sessions. The figures above count the default view only.');
  });

  test('usage that belongs to no intent does not make the default view look smaller than its own total', () => {
    // Default view: $10.00, of which $4.00 has no intent. Its intents cost $6.00, and so do the intents across every view.
    const cost = (micros) => ({ records: 1, cost_usd_micros: micros, tokens: {} });
    const report = { ...usageReport(), total: cost(10_000_000), by_intent: [{ key: 'WEB::1', title: 'One', usage: cost(6_000_000) }], unattributed: cost(4_000_000) };
    const same = { ...usageSnapshot(project, { scope: 'project' }, report, 0), ...projectWork([{ key: 'WEB::1', status: 'done', sessions: 2, usage: cost(6_000_000) }]) };
    expect(same.intentCostMicroUsd).toBe(6_000_000);
    expect(renderServerInsights(new Window().document, ready(same)).querySelector('.server-insights-across')).toBeNull();
    const more = { ...same, ...projectWork([{ key: 'WEB::1', status: 'done', sessions: 2, usage: cost(6_000_000) }, { key: 'WEB::2', status: 'in_progress', sessions: 1, usage: cost(1_500_000) }]) };
    expect(renderServerInsights(new Window().document, ready(more)).querySelector('.server-insights-across').textContent)
      .toBe('Intents across every view: $7.50 over 3 sessions. The figures above count the default view only.');
  });

  test('an empty view says so instead of showing empty lists', () => {
    const empty = usageSnapshot(project, { scope: 'view', view: 'dev' }, { view: 'dev', total: {}, coverage: { changes: 5 }, by_day: [] }, 0);
    const card = renderServerInsights(new Window().document, ready(empty));
    expect(card.querySelector('.server-insights-lists')).toBeNull();
    expect(card.querySelector('.server-insights-activity')).toBeNull();
    expect(card.querySelector('.server-insights-message').textContent).toBe('No AI usage is recorded on the server for this view yet.');
    expect(kpi(card, 'last activity')).toEqual(['Last activity', 'None', '0 active days']);
  });

  test('loading, refreshing, a failed refresh and unavailable each say what is happening', () => {
    const doc = new Window().document;
    expect(renderServerInsights(doc, { status: 'loading' }).textContent).toContain('Reading insights from the server…');
    expect(renderServerInsights(doc, ready(viewSnapshot(), { refreshing: true })).querySelector('.server-insights-fresh').textContent).toBe('Refreshing…');
    const failed = renderServerInsights(doc, ready(viewSnapshot(), { problem: 'The server could not be reached.' }));
    expect(failed.querySelector('.server-insights-problem').textContent).toBe('Could not refresh: The server could not be reached. Showing the last snapshot.');
    expect(kpi(failed, 'cost')[1]).toBe('$1.24');
    const off = renderServerInsights(doc, { status: 'unavailable', reason: 'no-remote', message: 'This project is not pushed to a server yet.' });
    expect(off.dataset.reason).toBe('no-remote');
    expect(off.querySelector('.server-insights-message').textContent).toBe('This project is not pushed to a server yet.');
    expect(off.querySelector('.hero-kpi')).toBeNull();
  });

  test('server text is shown as text, never as markup', () => {
    const report = usageReport();
    report.by_intent[0].title = '<img src=x onerror=alert(1)>';
    const card = renderServerInsights(new Window().document, ready(usageSnapshot(project, { scope: 'view', view: 'dev' }, report, 0)));
    expect(card.querySelector('img')).toBeNull();
    expect(card.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});

describe('Where the snapshot appears in the changes panel', () => {
  test('a shared view with no change selected shows it above the hint; a draft view never does', () => {
    const f = mount();
    f.state('dev', 'shared');
    f.insights({ scope: 'view', view: 'dev' }, { status: 'loading' });
    expect(f.card().dataset.status).toBe('loading');
    f.insights({ scope: 'view', view: 'dev' }, ready(viewSnapshot()));
    expect(f.root.querySelectorAll('.server-insights')).toHaveLength(1);
    expect(f.card().dataset.status).toBe('ready');
    expect(f.root.querySelector('main').lastElementChild.textContent).toBe('Expand this view in the left pane, then select a change hash.');
    f.state('feature', 'draft');
    f.insights({ scope: 'view', view: 'feature' }, ready(viewSnapshot('feature')));
    expect(f.card()).toBeNull();
    f.close();
  });

  test('a snapshot for something else, or one that arrives late, is not shown', () => {
    const f = mount();
    f.state('dev', 'shared');
    f.insights({ scope: 'view', view: 'main' }, ready(viewSnapshot('main')));
    f.insights({ scope: 'project' }, ready(projectSnapshot()));
    expect(f.card()).toBeNull();
    f.ui.receive({ type: 'selection', selection: change });
    f.insights({ scope: 'view', view: 'dev' }, ready(viewSnapshot())); // Late: the user already opened a change.
    expect(f.card()).toBeNull();
    expect(f.root.querySelector('.provenance-hero')).not.toBeNull();
    f.close();
  });

  test('the project page shows the project snapshot and Refresh asks for a new one', () => {
    const f = mount();
    f.ui.receive({ type: 'project', repository: 'web-app' });
    expect(f.root.querySelector('.command-heading').textContent).toBe('web-app · project');
    expect(f.root.querySelector('.overview-status').textContent).toBe('Read from the server this project is pushed to.');
    f.insights({ scope: 'view', view: 'dev' }, ready(viewSnapshot()));
    expect(f.card()).toBeNull();
    f.insights({ scope: 'project' }, ready(projectSnapshot()));
    expect(f.card().querySelector('[data-kpi="intents"]')).not.toBeNull();
    [...f.root.querySelectorAll('header button')].find((button) => button.textContent === 'Refresh').click();
    expect(f.sent).toEqual([{ action: 'refresh' }]);
    f.state('dev', 'shared'); // Clicking a view afterwards leaves the project page.
    expect(f.card()).toBeNull();
    expect(f.root.querySelector('.command-heading').textContent).toBe('dev · no change selected');
    f.close();
  });

  test('a snapshot does not disturb the interaction state of the panel', () => {
    const f = mount();
    f.ui.receive({ type: 'state', interactionRevision: 7, state: { view: 'dev', workingCopyView: 'dev', viewInfo: { name: 'dev', scope: 'shared', current: true } } });
    f.insights({ scope: 'view', view: 'dev' }, ready(viewSnapshot()));
    f.ui.receive({ type: 'selection', interactionRevision: 8, selection: change });
    expect(f.root.querySelector('header button[data-action="runReview"]')).not.toBeNull();
    f.close();
  });
});
