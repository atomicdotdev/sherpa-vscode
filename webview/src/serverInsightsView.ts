import type { ServerInsightsSnapshot, ServerInsightsState, ServerUsage, ServerUsageRow } from '../../src/shared/serverInsights';

const whole = (value: number) => value.toLocaleString('en-US');

/** Exact to the micro-dollar the server records; never rounded up into a different amount. */
export function exactCost(microUsd: number): string {
  return `$${whole(Math.floor(microUsd / 1_000_000))}.${String(microUsd % 1_000_000).padStart(6, '0')} USD`;
}
export function shortCost(microUsd: number): string {
  if (microUsd === 0) return '$0.00';
  if (microUsd < 10_000) return '< $0.01';
  return `$${(microUsd / 1_000_000).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function shortTokens(value: number): string {
  if (value >= 999_500) return `${(value / 1_000_000).toFixed(1)}M`; // 999,500 would round to “1000k”.
  if (value >= 10_000) return `${Math.round(value / 1000)}k`;
  return whole(value);
}
const plural = (value: number, one: string, many = `${one}s`) => `${whole(value)} ${value === 1 ? one : many}`;

/** Renders one snapshot, or why there is none. Returns a detached element; the caller places it. */
export function renderServerInsights(doc: Document, state: ServerInsightsState): HTMLElement {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
    const item = doc.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const card = el('section', undefined, 'server-insights dashboard-card');
  card.setAttribute('aria-label', 'Server insights');
  card.dataset.status = state.status;
  const head = el('div', undefined, 'server-insights-head');
  head.append(el('p', 'Server insights', 'section-kicker'));
  card.append(head);

  if (state.status === 'loading') {
    card.append(el('p', 'Reading insights from the server…', 'server-insights-message muted'));
    return card;
  }
  if (state.status === 'unavailable') {
    card.dataset.reason = state.reason;
    card.append(el('p', state.message, 'server-insights-message'));
    return card;
  }

  const snapshot = state.snapshot;
  const where = el('p', undefined, 'server-insights-where');
  where.append(el('span', `${snapshot.workspace} / ${snapshot.project}`, 'server-insights-project'),
    el('span', ` · ${snapshot.target.scope === 'project' ? `default view ${snapshot.view}` : `view ${snapshot.view}`} · ${snapshot.server}${snapshot.identity ? ` · as ${snapshot.identity}` : ''}`, 'muted'));
  const freshness = el('span', state.refreshing ? 'Refreshing…' : `Read ${new Date(snapshot.fetchedAt).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit' })}`, 'server-insights-fresh muted');
  freshness.setAttribute('role', 'status');
  head.append(where, freshness);
  if (state.problem) card.append(el('p', `Could not refresh: ${state.problem} Showing the last snapshot.`, 'server-insights-problem notice'));

  const kpis = el('div', undefined, 'server-insights-kpis');
  const kpi = (label: string, value: string, note: string, title?: string) => {
    const item = el('div', undefined, 'hero-kpi');
    item.dataset.kpi = label.toLowerCase();
    const number = el('span', value, 'hero-kpi-value');
    if (title) number.title = title;
    item.append(el('span', label, 'hero-kpi-label'), number, el('span', note, 'hero-kpi-note'));
    kpis.append(item);
  };
  const total = snapshot.total;
  kpi('Cost', shortCost(total.costMicroUsd), plural(total.records, 'usage record'), exactCost(total.costMicroUsd));
  // The server's own total, so this matches the dashboard for the same view.
  kpi('Tokens', shortTokens(total.tokens.total), `${whole(total.tokens.input)} in · ${whole(total.tokens.output)} out`,
    `${whole(total.tokens.input)} input · ${whole(total.tokens.output)} output · ${whole(total.tokens.reasoning)} reasoning · ${whole(total.tokens.cacheRead)} cache read · ${whole(total.tokens.cacheWrite)} cache write`);
  kpi('Changes', whole(snapshot.changes), `${whole(snapshot.aiChanges)} with recorded AI usage`);
  if (snapshot.work) {
    kpi('Intents', whole(snapshot.work.intents), `${whole(snapshot.work.inProgress)} in progress · ${whole(snapshot.work.done)} done`);
  } else {
    const active = snapshot.days.filter((day) => day.changes > 0);
    kpi('Last activity', active.length ? active[active.length - 1].date : 'None', plural(active.length, 'active day'));
  }
  card.append(kpis);

  if (snapshot.work && snapshot.work.usage.costMicroUsd > snapshot.intentCostMicroUsd) {
    // Intent work that is not in the default view yet is real spend. Compared like for like: intents
    // against intents, because the total above also counts usage that belongs to no intent.
    card.append(el('p', `Intents across every view: ${shortCost(snapshot.work.usage.costMicroUsd)} over ${plural(snapshot.work.sessions, 'session')}. The figures above count the default view only.`,
      'server-insights-across muted'));
  }

  if (snapshot.days.some((day) => day.changes > 0)) {
    const activity = el('div', undefined, 'server-insights-activity');
    activity.append(el('p', 'Activity', 'section-kicker'));
    const bars = el('div', undefined, 'server-insights-bars');
    bars.setAttribute('role', 'img');
    bars.setAttribute('aria-label', `Changes per day, ${snapshot.days[0].date} to ${snapshot.days[snapshot.days.length - 1].date}`);
    const peak = Math.max(...snapshot.days.map((day) => day.changes), 1);
    for (const day of snapshot.days) {
      const column = el('div', undefined, 'server-insights-day');
      column.title = `${day.date}: ${plural(day.changes, 'change')}, ${whole(day.aiChanges)} with AI usage, ${shortCost(day.usage.costMicroUsd)}`;
      const bar = el('span', undefined, 'server-insights-bar');
      bar.style.height = day.changes ? `${Math.max(8, Math.round((day.changes / peak) * 100))}%` : '2px';
      const ai = el('span', undefined, 'server-insights-bar-ai');
      ai.style.height = `${day.changes ? Math.round((Math.min(day.aiChanges, day.changes) / day.changes) * 100) : 0}%`;
      bar.append(ai); column.append(bar); bars.append(column);
    }
    activity.append(bars, el('p', `${snapshot.days.length} days to ${snapshot.days[snapshot.days.length - 1].date} (UTC) · changes per day · pink is the share with AI usage`,
      'server-insights-legend muted'));
    card.append(activity);
  }

  const lists = el('div', undefined, 'server-insights-lists');
  const list = (title: string, rows: { label: string; detail?: string; usage: ServerUsage }[]) => {
    if (!rows.length) return;
    const column = el('div', undefined, 'server-insights-list');
    column.dataset.list = title.toLowerCase();
    column.append(el('p', title, 'section-kicker'));
    for (const row of rows) {
      const line = el('p', undefined, 'server-insights-row');
      const name = el('span', row.label, 'server-insights-row-label');
      name.title = row.detail ? `${row.label} — ${row.detail}` : row.label;
      if (row.detail) name.append(el('span', ` ${row.detail}`, 'muted'));
      const cost = el('span', shortCost(row.usage.costMicroUsd), 'server-insights-row-cost');
      cost.title = `${exactCost(row.usage.costMicroUsd)} · ${whole(row.usage.tokens.total)} tokens`;
      line.append(name, cost); column.append(line);
    }
    lists.append(column);
  };
  const plain = (rows: ServerUsageRow[]) => rows.map((row) => ({ label: row.label, usage: row.usage }));
  list('Intents', snapshot.intents.map((row) => ({ label: row.key,
    detail: [row.title, row.status?.replace(/_/g, ' ')].filter(Boolean).join(' · ') || undefined, usage: row.usage })));
  list('Models', plain(snapshot.models));
  list('Tools', plain(snapshot.tools));
  if (lists.childElementCount) card.append(lists);
  else if (!total.records) card.append(el('p', 'No AI usage is recorded on the server for this view yet.', 'server-insights-message muted'));

  for (const note of snapshot.notes) card.append(el('p', note, 'server-insights-note muted'));
  return card;
}
