import type { ChangeEvidence, ExplorerEvent, ExplorerState, EvidenceSelection, EvidenceNode, ProvenanceEvidence, GraphInteractionRequest, RecordedTokens } from '../../src/shared/atomicEvidence';
import { readAtomicWhy } from './helpers/atomicIntentDocument';
import { formatRecordedCost, formatTokens, summarizeRecordedUsage } from './recordedUsage';
import { displayChangeHash } from '../../src/shared/atomicHash';
import { mountBlastRadius } from './blastRadius';
import { plural } from './blastRadiusModel';
import { intentReferences } from '../../src/shared/changeIntentContext';
import { activityGroups, isVaultPath, recordedActivityCount, recordedElapsedMs, recordedRequest, recordedTestRuns, recordedWork } from './changeNarrative';
import { renderWhatChangedWorkspace } from './whatChangedWorkspace';
import { mountIntentGraph, type IntentGraphController } from './atomicIntentGraph';
import { renderServerInsights } from './serverInsightsView';
import { sameTarget, type ServerInsightsTarget } from '../../src/shared/serverInsights';

type DashboardTab = 'provenance' | 'changed' | 'trust';

function formatShortDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatRunTime(ms: number): string {
  if (ms <= 0) return 'Not recorded';
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${(ms / 1000).toFixed(1)}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function formatElapsed(ms: number): string {
  const safe = Math.max(0, ms);
  const mins = Math.floor(safe / 60000);
  const secs = (safe % 60000) / 1000;
  return `${String(mins).padStart(2, '0')}:${secs < 10 ? '0' : ''}${secs.toFixed(1)}`;
}

function formatShortCost(microUsd: string): string {
  const exact = formatRecordedCost(microUsd);
  const num = Number(exact.replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? `$${num.toFixed(2)}` : exact;
}

/** Tokens processed and the share read from cache, from the recorded counters (BigInt: no precision loss). */
function formatTokenSummary(tokens: RecordedTokens): string {
  const cacheRead = BigInt(tokens.cacheRead);
  const processed = BigInt(tokens.input) + BigInt(tokens.output) + cacheRead + BigInt(tokens.cacheWrite);
  const compact = processed >= 1000000n ? `${(Number(processed / 100000n) / 10).toFixed(1)}M`
    : processed >= 10000n ? `${(processed + 500n) / 1000n}k` : processed.toLocaleString('en-US');
  const share = processed > 0n ? (cacheRead * 200n + processed) / (processed * 2n) : 0n;
  return `${compact} tokens${cacheRead > 0n ? `, ${share}% read from cache` : ''}`;
}

type KindStyle = { fill: string; stroke: string; text: string; label: string; outline?: boolean };
function kindStyle(kind: string): KindStyle {
  if (kind === 'verification') return { fill: '#4ade80', stroke: '#4ade80', text: '#6ee7b7', label: 'Verify' };
  if (kind === 'commitment' || kind === 'patch_proposal') return { fill: '#ff0a8c', stroke: '#ff0a8c', text: '#ff8ec9', label: 'Implement' };
  if (kind === 'exploration') return { fill: '#d4df38', stroke: '#d4df38', text: '#e8f078', label: 'Explore' };
  if (kind === 'decision') return { fill: '#130a36', stroke: '#c4b9da', text: '#e9e2fb', label: 'Decision', outline: true };
  if (kind === 'goal') return { fill: '#7c7696', stroke: '#9f95bd', text: '#c4b9da', label: 'Request' };
  return { fill: '#f59e0b', stroke: '#f59e0b', text: '#ffd97d', label: 'Run tools' };
}

export type DetailSection = { label: string; value: string; compact?: boolean };

export function structuredStepDetails(node: EvidenceNode): DetailSection[] {
  const raw = node.detail;
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === 'string') return [{ label: 'DETAIL', value: value.trim() || raw }];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const record = value as Record<string, unknown>;
      const sections: DetailSection[] = [];
      if (typeof record.command === 'string' && record.command.trim()) {
        sections.push({ label: 'COMMAND', value: `$ ${record.command.trim()}`, compact: true });
      }
      if (typeof record.path === 'string' && record.path.trim()) {
        sections.push({ label: node.toolName === 'edit' ? 'FILE' : 'PATH', value: record.path.trim(), compact: true });
      }
      if (typeof record.target === 'string' && record.target.trim()) {
        sections.push({ label: 'TARGET', value: record.target.trim(), compact: true });
      }
      if (typeof record.reasoning_text === 'string' && record.reasoning_text.trim()) {
        sections.push({ label: 'REASONING', value: record.reasoning_text.trim() });
      }
      const outputKey = (['output_summary', 'output', 'content', 'summary', 'message', 'text'] as const).find(
        (k) => typeof record[k] === 'string' && (record[k] as string).trim().length > 0,
      );
      if (outputKey) {
        const text = (record[outputKey] as string).trim();
        const skillMatch = /^<skill_content\s+name="([^"]+)">/.exec(text);
        if (skillMatch && node.toolName === 'skill') {
          sections.push({ label: 'SKILL', value: skillMatch[1], compact: true });
          sections.push({ label: 'CONTENT', value: text });
        } else {
          sections.push({ label: outputKey === 'output_summary' ? (node.toolName === 'skill' ? 'CONTENT' : 'OUTPUT') : outputKey.toUpperCase(), value: text });
        }
      }
      if (Array.isArray(record.files) && record.files.length && record.files.every((f) => typeof f === 'string')) {
        sections.push({ label: 'FILES', value: (record.files as string[]).join('\n') });
      }
      if (sections.length) return sections;
      for (const [k, v] of Object.entries(record)) {
        if (v === null || v === undefined || v === '') continue;
        const label = k.replace(/_/g, ' ').toUpperCase();
        const text = typeof v === 'string' ? v.trim() : Array.isArray(v) ? v.map(String).join(', ') : typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v);
        sections.push({ label, value: text, compact: !text.includes('\n') && text.length < 120 });
      }
      if (sections.length) return sections;
    }
  } catch { /* Plain text fallback */ }
  return [{ label: 'DETAIL', value: raw }];
}

/** A change-local provenance dashboard. Native tree navigation owns selection. */
export function mountAtomicGraph(root: HTMLElement, send: (message: unknown) => void): { receive(event: ExplorerEvent): void; dispose(): void } {
  const doc = root.ownerDocument;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
    const item = doc.createElement(tag); if (text !== undefined) item.textContent = text; if (className) item.className = className; return item;
  };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag: string, attrs: Record<string, string | number | undefined> = {}, text?: string) => {
    const node = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined) node.setAttribute(k, String(v));
    if (text !== undefined) node.textContent = text;
    return node;
  };
  let state: ExplorerState | undefined, selected: ChangeEvidence | undefined, interactive = false;
  let blast: ReturnType<typeof mountBlastRadius> | undefined;
  let intentGraphCtrl: IntentGraphController | undefined;
  let interactionRevision: number | undefined;
  // Set only while nothing is selected: a snapshot never replaces a change the user opened.
  let insightsTarget: ServerInsightsTarget | undefined, insightsSlot: HTMLElement | undefined;

  function interactionUsed(interaction: GraphInteractionRequest['interaction']) {
    if (interactionRevision === undefined || !Number.isSafeInteger(interactionRevision) || interactionRevision < 1) return;
    const message: GraphInteractionRequest = { action: 'graphInteraction', interaction, revision: interactionRevision };
    send(message);
  }

  const header = el('header', undefined, 'overview-toolbar');
  const heading = el('span', 'Atomic', 'command-heading');
  const headerActions = el('div', undefined, 'change-header-actions');
  const status = el('p', 'Select a change hash beneath a view in the left pane.', 'overview-status'); status.setAttribute('role', 'status');
  const main = el('main', undefined, 'view-overview');

  function button(label: string, run: () => void, className?: string) {
    const owner = state, change = selected;
    const item = el('button', label, className); item.type = 'button'; item.addEventListener('click', () => {
      if (label === 'Refresh' || interactive && state === owner && selected === change) run();
    }); return item;
  }
  function resetActions() { headerActions.replaceChildren(button('Refresh', () => send({ action: 'refresh' }), 'toolbar-button')); }
  resetActions(); header.append(heading, headerActions);
  root.replaceChildren(header, status, main);

  function line(parent: HTMLElement, text: string, className = '') { parent.append(el('p', text, `native-line ${className}`)); }
  function fact(parent: HTMLElement, label: string, value: string, className = '') {
    const row = el('dl', undefined, `native-fact ${className}`); row.append(el('dt', `${label}: `), el('dd', value)); parent.append(row);
  }
  function section(parent: HTMLElement, title: string, className = '') {
    const item = el('section', undefined, `native-section ${className}`);
    item.append(el('h2', title)); parent.append(item); return item;
  }
  function empty(message: string) { blast?.dispose(); blast = undefined; status.hidden = false; main.replaceChildren(el('p', message, 'native-line muted')); }

  function fileLink(change: ChangeEvidence, path: string): HTMLElement {
    const link = change.diffPaths?.includes(path) ? button(path, () => send({ action: 'openDiff', id: change.id, path })) : el('span', path);
    link.className = 'impact-path';
    link.title = change.diffPaths?.includes(path) ? 'Open recorded before/after diff in VS Code' : 'No reconstructable text diff available (directory, binary, oversized or missing revision).';
    if (link.tagName === 'BUTTON') link.setAttribute('aria-label', `Open diff for ${path}`);
    return link;
  }
  function fileRow(change: ChangeEvidence, symbol: string | undefined, path: string, info?: string): HTMLElement {
    const row = el('p', undefined, 'native-line native-indent file-summary');
    row.dataset.kind = symbol?.startsWith('📁') ? 'directory' : 'file';
    if (symbol !== undefined) { const mark = el('span', `${symbol} `, 'file-symbol'); mark.dataset.symbol = symbol; row.append(mark); }
    row.append(fileLink(change, path));
    if (info !== undefined) row.append(doc.createTextNode(' '), el('span', info, 'file-info muted'));
    return row;
  }

  function renderHeading(change: ChangeEvidence) {
    const short = el('code', displayChangeHash(change.id).slice(0, 12), 'hash-short');
    short.title = displayChangeHash(change.id);
    const date = change.recordedAt ? new Date(change.recordedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short',
      year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC' : 'Date not recorded';
    heading.replaceChildren(el('strong', state?.view || 'Atomic', 'view-name'), el('span', '/', 'breadcrumb-separator'),
      el('span', 'change', 'muted'), short, el('span', `${date} · ${change.authors.join(', ') || 'Author not recorded'}`, 'change-header-meta'));
  }

  function renderFacts(report: HTMLElement, change: ChangeEvidence) {
    fact(report, 'Author', change.authors.join(', ') || 'Not recorded');
    fact(report, 'Date', change.recordedAt ? change.recordedAt.replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC') : 'Not returned by native runtime', change.recordedAt ? '' : 'muted');
    const intentContext = change.intentContext;
    const typedContext = intentContext && intentContext.status !== 'unavailable' ? intentContext : undefined;
    const legacyPlans = intentContext ? [] : [...new Set(change.provenance.flatMap((ledger) => ledger.planId ? [ledger.planId] : []))];
    const planId = typedContext ? typedContext.planId : legacyPlans.length === 1 ? legacyPlans[0] : undefined;
    fact(report, 'Plan ID', planId || (typedContext?.status === 'ambiguous' || !typedContext && legacyPlans.length > 1 ? 'Ambiguous — see recorded references'
      : intentContext?.status === 'unavailable' ? 'Unavailable — native context could not be interpreted'
      : typedContext?.status === 'partial' ? 'Unresolved — lookup incomplete' : 'Not recorded in returned data'), planId ? 'change-plan-id' : 'change-plan-id muted');
    const source = typedContext?.plans.find((binding) => binding.planId === planId);
    if (source?.intent?.title) fact(report, 'Intent', `${source.intent.title} · current vault title`, 'change-intent-title');
    if (source) fact(report, 'Plan source', `${source.source === 'provenance_graph' ? 'Recorded provenance graph' : 'Recorded session turn'}${source.turnNumber != null ? ` ${source.turnNumber} (zero-based)` : ''}`, 'muted');
    if (typedContext?.status === 'partial') fact(report, 'Plan lookup', 'Partial — see plan/intent notes for coverage', 'muted');
    const associated = typedContext?.associatedIntents || [];
    if (associated.length) fact(report, 'Associated intent', `${associated.slice(0, 3).map((item) => item.intent?.id || `${item.path} (identity unavailable)`).join(', ')}${associated.length > 3 ? ` (+${associated.length - 3} more)` : ''} · intent document changed`, 'change-intent-associations');
    return { intentContext, typedContext, legacyPlans, planId };
  }

  function renderFiles(report: HTMLElement, change: ChangeEvidence) {
    const files = section(report, 'What changed', 'change-files');
    const graph = change.metadata?.graphSummary;
    const rows = el('div', undefined, 'changed-file-list');
    const nativeFiles = graph?.files || (change.affectedPaths || []).map((path) => ({ path, symbol: undefined, info: undefined }));
    const filters = el('div', undefined, 'file-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Filter changed paths');
    const controls: HTMLButtonElement[] = [];
    const show = (filter: 'all' | 'code' | 'vault') => {
      rows.replaceChildren();
      const visible = nativeFiles.filter((file) => filter === 'all' || (filter === 'vault') === isVaultPath(file.path));
      for (const file of visible) rows.append(fileRow(change, file.symbol, file.path, file.info));
      if (!visible.length) line(rows, 'No returned paths in this group.', 'muted');
      controls.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
    };
    for (const [key, label] of [['all', 'All'], ['code', 'Code & other'], ['vault', 'Vault']] as const) {
      const count = nativeFiles.filter((file) => key === 'all' || (key === 'vault') === isVaultPath(file.path)).length;
      const control = button(`${label} · ${count}`, () => show(key), 'file-filter'); control.dataset.filter = key;
      controls.push(control); filters.append(control);
    }
    files.append(filters);
    if (graph) {
      line(files, `Graph: +${graph.verticesAdded} vertices, ~${graph.edgesChanged} edges, ${graph.contentBytes} bytes`, 'graph-summary');
      const headerRow = el('p', `Files changed: ${graph.filesChanged}`, 'native-line'); files.append(headerRow);
      const directories = graph.files.filter((file) => file.symbol.startsWith('📁')).length;
      if (directories) headerRow.append(el('span', ` (${plural(graph.files.length - directories, 'file')} · ${plural(directories, 'directory', 'directories')})`, 'file-kinds muted'));
    } else {
      line(files, 'Graph summary unavailable. Use a compatible Atomic runtime and nodeatomic consumer.', 'muted');
      line(files, 'Affected paths (native graph counts unavailable):', 'muted');
    }
    files.append(rows); show('all');
  }

  function activityRow(node: EvidenceNode): HTMLElement {
    const row = el('div', undefined, 'activity-row'); row.dataset.nodeId = node.id; row.dataset.kind = node.kind;
    const mark = el('span', undefined, 'activity-mark'); mark.setAttribute('aria-hidden', 'true');
    const summary = el('p', undefined, 'activity-summary');
    summary.append(el('span', node.kind, 'activity-kind'), el('span', ' » ', 'activity-sep muted'), el('span', node.label, 'activity-label'));
    const meta = el('span', undefined, 'activity-meta');
    if (node.toolName) meta.append(el('span', ` [${node.toolName}]`, 'muted'));
    if (node.durationMs != null) meta.append(el('span', ` ${node.durationMs} ms`, 'activity-duration'));
    if (meta.childElementCount) summary.append(meta);
    row.append(mark, summary);
    const detail = node.detail ? actionDetail(node.detail, node.toolName) : '';
    if (detail === `$ ${node.label}`) row.dataset.command = 'true';
    else if (detail) row.append(el('pre', detail, 'activity-detail'));
    return row;
  }

  function ledgerNodeMetadata(node: EvidenceNode, ledger: ProvenanceEvidence): HTMLElement | undefined {
    const edges = ledger.edges.filter((edge) => edge.from === node.id || edge.to === node.id);
    if (!edges.length && node.durationMs == null) return undefined;
    const extra = el('div', undefined, 'ledger-node-meta');
    extra.append(el('p', `${node.id} · ${node.kind} » ${node.label}`, 'ledger-node-title muted'));
    if (node.durationMs != null) fact(extra, 'Duration', `${node.durationMs} ms`);
    if (edges.length) fact(extra, 'Recorded relationships', edges.map((edge) => `${edge.from} — ${edge.label} → ${edge.to}`).join('\n'));
    if (node.detail) extra.append(el('pre', node.detail, 'ledger-node-raw'));
    return extra;
  }

  function renderLedger(report: HTMLElement, change: ChangeEvidence) {
    const log = section(report, 'Change Ledger', 'provenance-log');
    for (const ledger of change.provenance) {
      if (!ledger.available) { line(log, ledger.reason || 'Ledger unavailable.', 'muted'); continue; }
      const info = el('div', undefined, 'native-indent ledger-facts'); log.append(info);
      fact(info, 'Session', ledger.session || 'Not recorded', 'native-value');
      fact(info, 'Agent', ledger.agent || 'Not recorded', 'native-value');
      fact(info, 'Plan ID', ledger.planId || 'Not recorded in this ledger', ledger.planId ? '' : 'muted');
      fact(info, 'Nodes', `${ledger.nodes.length}  Edges: ${ledger.edges.length}`);
      const actions = el('div', undefined, 'ledger-actions'); log.append(actions);
      const metadata = el('details', undefined, 'native-supplement ledger-metadata');
      metadata.append(el('summary', 'Recorded ledger metadata'));
      for (const node of ledger.nodes) {
        actions.append(activityRow(node));
        const extra = ledgerNodeMetadata(node, ledger);
        if (extra) metadata.append(extra);
      }
      if (ledger.raw) {
        const raw = el('details', undefined, 'raw-provenance'); raw.append(el('summary', 'Exact recorded ledger JSON'));
        raw.append(el('pre', ledger.raw, 'ledger-node-raw')); metadata.append(raw);
      }
      if (metadata.childElementCount > 1) log.append(metadata);
    }
    if (!change.provenance.length) line(log, 'No recorded ledger returned.', 'muted');
  }

  function renderHeroAndTelemetry(parent: HTMLElement, change: ChangeEvidence, planId: string | undefined, usage: ReturnType<typeof summarizeRecordedUsage>, totalDurationMs: number) {
    const { primary, count } = recordedRequest(change);
    const primaryIntent = intentReferences(change)[0];
    const intentRecord = primaryIntent ? state?.draft?.intents.find((entry) => entry.id === primaryIntent.id) : undefined;
    const intentDisplay = intentRecord?.id || primaryIntent?.identity?.id || planId;
    const intentTitle = (intentRecord?.title || primaryIntent?.identity?.title || '').trim();
    const messageTitle = change.message.split(/\r?\n/)[0];

    const hero = el('section', undefined, 'provenance-hero request-card dashboard-card');
    const heroMain = el('div', undefined, 'hero-main');
    const heroLeft = el('div', undefined, 'hero-left');
    const eyebrow = el('div', undefined, 'hero-eyebrow');
    // The title is the governing intent when one is recorded. A change message is never presented as the request.
    eyebrow.append(el('h2', intentTitle ? (primary ? 'Intent' : 'Intent · request unavailable')
      : primary ? 'Change message · intent not recorded' : 'Change message · request unavailable', 'hero-kicker'));
    if (intentDisplay) {
      eyebrow.append(intentRecord?.canOpenSource && primaryIntent
        ? button(intentDisplay, () => send({ action: 'openIntent', id: primaryIntent.id }), 'hero-intent')
        : el('span', intentDisplay, 'hero-intent'));
    }
    const tests = recordedTestRuns(change);
    if (tests) {
      const runs = plural(tests.runs, 'run');
      const badge = tests.lastPassed
        ? el('span', `Tests passed in session · ${runs}${tests.failed ? `, ${tests.failed} failed earlier` : ''}`, 'hero-tests hero-badge-green')
        : el('span', `Last test run failed · ${runs}`, 'hero-tests hero-badge-amber');
      badge.title = 'Recorded by the session. Not re-run or independently verified by this view.';
      eyebrow.append(badge);
    }
    const ts = change.trustSummary;
    if (ts) {
      if (ts.signatureValid && ts.sourceFresh) {
        eyebrow.append(el('span', 'Intent attested', 'hero-badge-green'));
      } else if (ts.signatureValid) {
        eyebrow.append(el('span', 'Attestation stale', 'hero-badge-amber'));
      } else {
        eyebrow.append(el('span', 'Intent unattested', 'hero-badge-amber'));
      }
      if (ts.reviewStatus === 'approved') {
        eyebrow.append(el('span', 'Review approved', 'hero-review hero-badge-green'));
      } else if (ts.reviewStatus === 'unverified') {
        const badge = el('span', 'Approval unverified', 'hero-review hero-badge-danger');
        badge.title = ts.reviewVerificationError
          ? `Review ${ts.reviewId || ''} is marked done, but native approval verification failed: ${ts.reviewVerificationError}`.trim()
          : `Review ${ts.reviewId || ''} is marked done, but no verified approval record matched in the repository review inventory.`.trim();
        eyebrow.append(badge);
      } else if (ts.reviewStatus === 'in_progress') {
        eyebrow.append(el('span', 'Review in progress', 'hero-review hero-badge-amber'));
      } else {
        eyebrow.append(el('span', 'Needs review', 'hero-review hero-badge-amber'));
      }
    } else {
      eyebrow.append(el('span', 'Not reviewed yet', 'hero-review hero-badge-amber'));
    }
    heroLeft.append(eyebrow);
    heroLeft.append(el('h1', intentTitle || messageTitle, 'request-title'));

    const work = recordedWork(change);
    const names = (verb: string, list: string[]) => !list.length ? undefined
      : list.length > 3 ? `${verb} ${list.length} files`
      : `${verb} ${list.length === 1 ? list[0] : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`}`;
    const recorded = [names('edited', work.edited), names('wrote', work.wrote), work.intent ? 'updated the intent' : undefined,
      tests ? `ran tests ${tests.runs === 1 ? 'once' : `${tests.runs} times`} (last run ${tests.lastPassed ? 'passed' : 'failed'})` : undefined]
      .filter((part): part is string => !!part);
    if (recorded.length) heroLeft.append(el('p', `Recorded: ${recorded.join(', ')}.`, 'hero-outcome'));

    const trimmedMsg = change.message.trim();
    const requestLabel = primary?.node.label.trim();
    const repeatsRequest = !!requestLabel && (trimmedMsg === requestLabel
      || (trimmedMsg.endsWith('...') && requestLabel.startsWith(trimmedMsg.slice(0, -3).trim())));
    // The message stays in the card for assistive technology and tests; it is shown only when it adds something.
    heroLeft.append(el('p', change.message, intentTitle && trimmedMsg && !repeatsRequest ? 'change-message hero-change-msg' : 'change-message sr-only'));

    const stepCount = recordedActivityCount(change);
    const toolCalls = change.provenance.filter((ledger) => ledger.available)
      .reduce((sum, ledger) => sum + ledger.nodes.filter((node) => !!node.toolName).length, 0);
    const fileCountStr = change.metadata?.graphSummary?.filesChanged;
    const filesValue = fileCountStr != null ? `${fileCountStr} changed`
      : change.affectedPaths ? `${change.affectedPaths.length} paths` : 'Unavailable';
    const vaultPaths = change.affectedPaths?.filter(isVaultPath).length ?? 0;
    const rec = change.metadata?.usage?.[0];
    const elapsedMs = recordedElapsedMs(change);

    const kpis = el('div', undefined, 'hero-kpis');
    const kpi = (label: string, value: string, note?: string, cls = '') => {
      const box = el('div', undefined, `hero-kpi ${cls}`);
      box.append(el('span', label, 'hero-kpi-label'), el('strong', value, 'hero-kpi-value'));
      if (note) box.append(el('span', note, 'hero-kpi-note'));
      return box;
    };
    kpis.append(
      kpi('Cost', usage.costMicroUsd != null ? formatShortCost(usage.costMicroUsd) : 'Not recorded', rec?.model.split('/').at(-1), 'usage-cost-kpi'),
      // Tool durations may overlap and leave out the time between tool calls, so their sum is only a note.
      kpi('Duration', elapsedMs != null ? formatRunTime(elapsedMs) : 'Not recorded',
        totalDurationMs > 0 ? `${formatShortDuration(totalDurationMs)} inside tools` : undefined),
      kpi('Steps', stepCount != null ? String(stepCount) : 'Unavailable', toolCalls ? plural(toolCalls, 'tool call') : undefined),
      kpi('Files', filesValue, vaultPaths ? `${vaultPaths} in .vault` : undefined),
    );
    heroMain.append(heroLeft, kpis);
    hero.append(heroMain);

    const rows = el('div', undefined, 'hero-rows');
    const toggle = (closed: string, open: string, apply: (isOpen: boolean) => void) => {
      const control = button(closed, () => {
        const isOpen = control.getAttribute('aria-expanded') !== 'true';
        control.setAttribute('aria-expanded', String(isOpen)); control.textContent = isOpen ? open : closed; apply(isOpen);
      }, 'hero-row-toggle');
      control.setAttribute('aria-expanded', 'false');
      return control;
    };
    if (primary) {
      const row = el('div', undefined, 'hero-row hero-request');
      const body = el('div', undefined, 'hero-row-body');
      body.append(el('p', primary.node.label, 'request-text hero-row-text'));
      const meta = el('p', undefined, 'hero-meta-line');
      if (primary.session) meta.append(el('span', primary.session, 'request-session'));
      if (count > 1) {
        if (meta.childNodes.length) meta.append(doc.createTextNode('  ·  '));
        meta.append(el('span', `${count} recorded goals`, 'request-source'));
      }
      if (meta.childNodes.length) body.append(meta);
      row.append(el('span', 'Request', 'hero-row-label'), body,
        toggle('Show full request', 'Show less', (isOpen) => row.classList.toggle('is-open', isOpen)));
      rows.append(row);
    }

    // 5-column Model / Vendor · Tool / Tokens / Cache / Exact Cost Telemetry Strip, behind the one-line summary
    const strip = el('section', undefined, 'telemetry-strip draft-metrics dashboard-card');
    strip.id = 'usage-details';
    strip.hidden = true;
    strip.setAttribute('aria-label', 'Attribution and recorded usage');
    const cell = (label: string, value: string, extraCls = '') => {
      const c = el('div', undefined, `telemetry-cell ${extraCls}`);
      c.append(el('span', label, 'telemetry-label'), el('strong', value, 'telemetry-value'));
      return c;
    };
    const toolName = rec ? `${rec.tool.replace(/^CLI:\s*/i, '')}${/^CLI:/i.test(rec.tool) ? ' CLI' : ''}` : '';
    const vendorTool = rec ? `${rec.vendor} · ${toolName}` : 'Not recorded';
    const tokensInOut = usage.totals ? `${formatTokens(usage.totals.input)} / ${formatTokens(usage.totals.output)}` : 'Not available';
    const cacheRW = usage.totals ? `${formatTokens(usage.totals.cacheRead)} / ${formatTokens(usage.totals.cacheWrite)}` : 'Not available';
    const exactCost = usage.costMicroUsd != null ? `${formatRecordedCost(usage.costMicroUsd)} USD` : 'Not recorded';
    strip.append(
      cell('Model', rec?.model || 'Not recorded'),
      cell('Vendor · Tool', vendorTool),
      cell('Tokens in / out', tokensInOut),
      cell('Cache read / write', cacheRW),
      cell('Exact cost', exactCost, 'usage-cost'),
    );
    // Keep concise scope text accessible for diagnostics/tests
    const fileScope = fileCountStr != null ? `${fileCountStr} ${fileCountStr === '1' ? 'file' : 'files'} (native count)`
      : change.affectedPaths ? plural(change.affectedPaths.length, 'returned path') : 'Paths unavailable';
    strip.append(el('span', `${fileScope} · ${stepCount == null ? 'Ledger unavailable' : plural(stepCount, 'recorded activity', 'recorded activities')}`, 'usage-scope sr-only'));
    if (rec?.tool) strip.append(el('span', `Tool: ${rec.tool}`, 'sr-only'));
    if (usage.totals) strip.append(el('span', `${formatTokens(usage.totals.cacheRead)} / ${formatTokens(usage.totals.cacheWrite)} / ${formatTokens(usage.totals.reasoning)} / ${formatTokens(usage.totals.total)}`, 'sr-only'));
    for (const record of change.metadata?.usage || []) {
      const parts = [record.vendor, record.model, record.tool, record.sessionId ? `Session: ${record.sessionId}` : '', record.requestId ? `Request ID: ${record.requestId}` : ''].filter(Boolean);
      strip.append(el('span', parts.join(' · '), 'recorded-usage sr-only'));
    }

    const run = el('div', undefined, 'hero-row hero-run');
    const runBody = el('div', undefined, 'hero-row-body');
    runBody.append(el('p', rec ? [toolName, `${rec.model} via ${rec.vendor}`, usage.totals ? formatTokenSummary(usage.totals) : ''].filter(Boolean).join(' · ')
      : 'Usage not recorded', 'hero-row-text'));
    const details = toggle('Token details', 'Hide token details', (isOpen) => { strip.hidden = !isOpen; });
    details.setAttribute('aria-controls', strip.id);
    run.append(el('span', 'Run', 'hero-row-label'), runBody, details);
    rows.append(run, strip);
    hero.append(rows);
    parent.append(hero);
  }

  function renderProvenanceTab(panel: HTMLElement, change: ChangeEvidence) {
    const groups = activityGroups(change);
    const totalSteps = groups.reduce((s, g) => s + g.nodes.length, 0);
    const totalDurationMs = groups.reduce((s, g) => s + g.nodes.reduce((a, n) => a + (n.durationMs ?? 0), 0), 0);

    if (!groups.length) {
      const emptyBox = el('section', undefined, 'provenance-frame');
      emptyBox.append(el('p', 'No supported activity ledger returned. No agent phases inferred.', 'muted'));
      panel.append(emptyBox);
      return;
    }

    // Compute per-node relative elapsed offset (cumulative durationMs so offsets match group spans cleanly)
    const nodeElapsed = new Map<string, number>();
    const groupStats = groups.map((g, idx) => {
      let dur = 0;
      for (const n of g.nodes) dur += n.durationMs ?? 0;
      return { g, idx, dur, startElapsed: 0, endElapsed: 0, style: kindStyle(g.kind) };
    });
    let runningMs = 0;
    for (const gs of groupStats) {
      gs.startElapsed = runningMs;
      for (const n of gs.g.nodes) {
        nodeElapsed.set(n.id, runningMs);
        runningMs += n.durationMs ?? 0;
      }
      gs.endElapsed = runningMs;
    }

    const frame = el('section', undefined, 'provenance-frame journey-card dashboard-card');
    frame.dataset.viz = 'journey-history';

    // Top chart section: "HOW THE AGENT GOT THERE / 23 groups, 298.9s. Bar height is time spent." + Legend
    const chartSection = el('div', undefined, 'duration-chart-section');
    const chartHead = el('div', undefined, 'duration-chart-head');
    const chartTitleWrap = el('div', undefined, 'duration-chart-titles');
    chartTitleWrap.append(
      el('h2', 'How the agent got there', 'section-kicker'),
      el('p', totalDurationMs > 0
        ? `${plural(groups.length, 'group')}, ${(totalDurationMs / 1000).toFixed(1)}s. Bar height is time spent.`
        : `${plural(groups.length, 'group')}, ${plural(totalSteps, 'step')}. Bar height is step count.`, 'duration-headline'),
    );

    const legendOrder = ['Request', 'Explore', 'Run tools', 'Implement', 'Verify', 'Decision'];
    const kindTotals = new Map<string, { label: string; style: KindStyle; steps: number }>();
    for (const gs of groupStats) {
      const prev = kindTotals.get(gs.style.label) || { label: gs.style.label, style: gs.style, steps: 0 };
      prev.steps += gs.g.nodes.length;
      kindTotals.set(gs.style.label, prev);
    }
    const legend = el('div', undefined, 'duration-legend');
    for (const name of legendOrder) {
      const entry = kindTotals.get(name);
      if (!entry) continue;
      const item = el('span', undefined, 'duration-legend-item');
      const sw = el('span', undefined, entry.style.outline ? 'duration-swatch is-outline' : 'duration-swatch');
      sw.style.backgroundColor = entry.style.outline ? 'transparent' : entry.style.fill;
      sw.style.borderColor = entry.style.stroke;
      item.append(sw, doc.createTextNode(`${entry.label} ${entry.steps}`));
      legend.append(item);
    }
    chartHead.append(chartTitleWrap, legend);
    chartSection.append(chartHead);

    // Vertical Bar Chart SVG
    const W = 1160, H = 136, PAD_X = 16, TOP = 26, BASE_Y = 108, MAX_BAR_H = BASE_Y - TOP;
    const svg = svgEl('svg', { class: 'viz-svg duration-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Agent execution duration bar chart across ${groups.length} chronological groups` });
    svg.append(svgEl('line', { x1: PAD_X, y1: BASE_Y, x2: W - PAD_X, y2: BASE_Y, stroke: '#ffffff24', 'stroke-width': 1 }));

    const useDuration = totalDurationMs > 0;
    const maxVal = Math.max(1, ...groupStats.map((gs) => (useDuration ? gs.dur : gs.g.nodes.length)));
    const slotW = (W - PAD_X * 2) / groups.length;
    const barW = Math.max(10, Math.min(44, slotW - 8));

    const barNodes: SVGElement[] = [];
    const barIndexes: SVGElement[] = [];

    // Default initial selected group: first Run tools / execution group (group 2 on train-tracks!) if >1 groups, else 0.
    const defaultGroup = groups.length > 1 && groups[0].kind === 'goal' ? 1 : 0;
    let selectedGroupIdx = defaultGroup;
    let selectedStepIdx = 0;

    // Group banner + Master-Detail split
    const groupBanner = el('div', undefined, 'group-banner');
    const groupMeta = el('div', undefined, 'group-banner-meta');
    const groupNav = el('div', undefined, 'group-banner-nav');
    const prevBtn = button('Prev group', () => selectGroup((selectedGroupIdx - 1 + groups.length) % groups.length), 'group-nav-btn');
    const nextBtn = button('Next group', () => selectGroup((selectedGroupIdx + 1) % groups.length), 'group-nav-btn');
    groupNav.append(prevBtn, nextBtn);
    groupBanner.append(groupMeta, groupNav);

    const split = el('div', undefined, 'history-split');
    const historyPane = el('div', undefined, 'history-pane');
    historyPane.append(el('div', 'History', 'pane-kicker'));
    const historyList = el('div', undefined, 'history-list');
    historyPane.append(historyList);

    const detailPane = el('div', undefined, 'step-inspector');
    split.append(historyPane, detailPane);

    function renderStepDetail() {
      const gs = groupStats[selectedGroupIdx];
      const node = gs.g.nodes[selectedStepIdx] || gs.g.nodes[0];
      if (!node) return;
      const stepNumber = gs.g.start + selectedStepIdx;
      const elapsed = nodeElapsed.get(node.id) ?? gs.startElapsed;
      detailPane.replaceChildren();

      const head = el('div', undefined, 'step-inspector-head');
      const headLeft = el('div', undefined, 'step-inspector-title-wrap');
      headLeft.append(
        el('div', `STEP ${stepNumber} OF ${totalSteps}  ·  ${formatElapsed(elapsed)}`, 'step-kicker'),
        el('h3', node.label, 'step-title'),
      );
      const headRight = el('div', undefined, 'step-inspector-badges');
      if (node.toolName) {
        const toolBadge = el('span', node.toolName.toUpperCase(), 'tool-badge');
        toolBadge.style.borderColor = gs.style.stroke;
        toolBadge.style.color = gs.style.text;
        headRight.append(toolBadge);
      }
      if (node.durationMs != null) {
        headRight.append(el('span', formatShortDuration(node.durationMs), 'step-duration-pill'));
      }
      head.append(headLeft, headRight);
      detailPane.append(head);

      const sections = structuredStepDetails(node);
      if (sections.length) {
        for (const sec of sections) {
          const box = el('div', undefined, 'detail-field');
          box.append(el('div', sec.label, 'detail-field-label'));
          const body = el('pre', sec.value, sec.compact ? 'detail-field-box is-compact' : 'detail-field-box');
          box.append(body);
          detailPane.append(box);
        }
      } else {
        detailPane.append(el('p', 'No additional structured detail recorded for this step.', 'muted detail-empty'));
      }
    }

    function renderHistoryList() {
      const gs = groupStats[selectedGroupIdx];
      historyList.replaceChildren();
      gs.g.nodes.forEach((node, idx) => {
        const stepNumber = gs.g.start + idx;
        const elapsed = nodeElapsed.get(node.id) ?? gs.startElapsed;
        const rowBtn = el('button', undefined, idx === selectedStepIdx ? 'history-item is-active' : 'history-item');
        rowBtn.type = 'button';
        rowBtn.dataset.nodeId = node.id;
        rowBtn.setAttribute('aria-current', String(idx === selectedStepIdx));

        const sw = el('span', undefined, gs.style.outline ? 'history-swatch is-outline' : 'history-swatch');
        sw.style.backgroundColor = gs.style.outline ? 'transparent' : gs.style.fill;
        sw.style.borderColor = gs.style.stroke;

        const textCol = el('span', undefined, 'history-item-body');
        textCol.append(
          el('span', node.label, 'history-item-title'),
          el('span', `#${stepNumber}${node.toolName ? ` · ${node.toolName}` : ''} · ${formatElapsed(elapsed)}`, 'history-item-meta'),
        );

        const dur = el('span', node.durationMs != null ? formatShortDuration(node.durationMs) : '', 'history-item-dur');
        rowBtn.append(sw, textCol, dur);
        rowBtn.addEventListener('click', () => {
          selectedStepIdx = idx;
          renderHistoryList();
          renderStepDetail();
        });
        historyList.append(rowBtn);
      });
    }

    function selectGroup(idx: number) {
      selectedGroupIdx = idx;
      selectedStepIdx = 0;
      barNodes.forEach((b, i) => b.classList.toggle('is-selected', i === idx));
      barIndexes.forEach((t, i) => t.classList.toggle('is-selected', i === idx));

      const gs = groupStats[idx];
      groupMeta.replaceChildren();
      groupMeta.append(
        el('div', `GROUP ${idx + 1} OF ${groups.length}  ·  ${formatElapsed(gs.startElapsed)} → ${formatElapsed(gs.endElapsed)}`, 'group-kicker'),
      );
      const titleRow = el('div', undefined, 'group-title-row');
      const sw = el('span', undefined, gs.style.outline ? 'duration-swatch is-outline' : 'duration-swatch');
      sw.style.backgroundColor = gs.style.outline ? 'transparent' : gs.style.fill;
      sw.style.borderColor = gs.style.stroke;
      const summaryText = `${gs.g.label} · ${plural(gs.g.nodes.length, 'step')}${gs.dur > 0 ? ` · ${formatShortDuration(gs.dur)}` : ''}`;
      titleRow.append(sw, el('strong', summaryText, 'group-title'));
      groupMeta.append(titleRow);

      prevBtn.disabled = groups.length <= 1;
      nextBtn.disabled = groups.length <= 1;
      renderHistoryList();
      renderStepDetail();
    }

    groupStats.forEach((gs, idx) => {
      const val = useDuration ? gs.dur : gs.g.nodes.length;
      // Perceptual power scale keeps both sub-second tool groups and long reasoning groups legible.
      const ratio = val > 0 ? Math.pow(val / maxVal, 0.45) : 0;
      const barH = val > 0 ? Math.max(5, Math.round(ratio * MAX_BAR_H)) : 4;
      const cx = PAD_X + idx * slotW + slotW / 2;
      const x = cx - barW / 2;
      const y = BASE_Y - barH;

      const g = svgEl('g', { class: 'svg-node is-clickable duration-bar' });
      g.dataset.groupIndex = String(idx);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `Group ${idx + 1}: ${gs.g.label}, ${plural(gs.g.nodes.length, 'step')}${gs.dur > 0 ? `, ${formatShortDuration(gs.dur)}` : ''}`);
      g.append(svgEl('title', {}, `Group ${idx + 1}: ${gs.g.label} · ${plural(gs.g.nodes.length, 'step')}${gs.dur > 0 ? ` · ${formatShortDuration(gs.dur)}` : ''}\n${gs.g.nodes[0].label}`));
      // Generous invisible hit area so even 4px short bars are effortless to click!
      g.append(svgEl('rect', { x: cx - slotW / 2, y: TOP - 10, width: slotW, height: BASE_Y - TOP + 34, fill: 'transparent' }));
      g.append(svgEl('rect', {
        class: 'node-card',
        x, y, width: barW, height: barH, rx: 2,
        fill: gs.style.outline ? '#130a36' : gs.style.fill,
        stroke: gs.style.stroke,
        'stroke-width': gs.style.outline ? 1.5 : 0.75,
      }));
      // Active underline bar indicator right under the baseline
      g.append(svgEl('rect', { class: 'bar-active-underline', x: x - 1, y: BASE_Y + 3, width: barW + 2, height: 2.5, rx: 1, fill: '#ff0a8c' }));
      const topLabel = useDuration ? (gs.dur > 0 ? formatShortDuration(gs.dur) : '') : `${gs.g.nodes.length}`;
      if (topLabel) {
        g.append(svgEl('text', { class: 'bar-dur-label', x: cx, y: y - 7, fill: '#c4b9da', 'font-size': 10, 'font-family': 'var(--atomic-mono)', 'text-anchor': 'middle' }, topLabel));
      }
      const idxText = svgEl('text', { class: 'bar-idx-label', x: cx, y: BASE_Y + 20, fill: '#9f95bd', 'font-size': 10.5, 'font-family': 'var(--atomic-mono)', 'text-anchor': 'middle' }, String(idx + 1));
      g.append(idxText);
      g.addEventListener('click', () => selectGroup(idx));
      g.addEventListener('keydown', (event) => {
        const e = event as KeyboardEvent;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectGroup(idx); }
      });
      barNodes.push(g);
      barIndexes.push(idxText);
      svg.append(g);
    });

    chartSection.append(svg);
    frame.append(chartSection, groupBanner, split);
    panel.append(frame);
    selectGroup(defaultGroup);
  }

  function renderTrust(parent: HTMLElement, change: ChangeEvidence, context: ReturnType<typeof renderFacts>) {
    const trust = section(parent, 'Can I trust it?', 'dashboard-card trust-card');
    const ts = change.trustSummary;
    const isAttestedFresh = !!ts?.signatureValid && ts.sourceFresh;
    const isAttestedStale = !!ts?.signatureValid && !ts.sourceFresh;
    const isApproved = ts?.reviewStatus === 'approved';
    const isUnverified = ts?.reviewStatus === 'unverified';
    const isInProgress = ts?.reviewStatus === 'in_progress';

    // 1. Primary Review-Completion Call-to-Action Banner
    const cta = el(
      'div',
      undefined,
      isApproved
        ? 'trust-cta-banner is-approved'
        : isUnverified
          ? 'trust-cta-banner is-danger'
          : isAttestedFresh
            ? 'trust-cta-banner is-attested'
            : 'trust-cta-banner',
    );
    const ctaBody = el('div', undefined, 'trust-cta-body');

    const badges = el('div', undefined, 'trust-cta-badges');
    if (ts) {
      badges.append(
        el(
          'span',
          isAttestedFresh ? 'INTENT ATTESTED · FRESH' : isAttestedStale ? 'INTENT ATTESTED · STALE' : 'INTENT UNATTESTED',
          isAttestedFresh ? 'wc-box-pill is-green' : 'wc-box-pill is-amber',
        ),
        el(
          'span',
          isApproved ? 'REVIEW APPROVED' : isUnverified ? 'APPROVAL UNVERIFIED' : isInProgress ? 'REVIEW IN PROGRESS' : 'REVIEW REQUIRED',
          isApproved ? 'wc-box-pill is-green' : isUnverified ? 'wc-box-pill is-danger' : 'wc-box-pill is-amber',
        ),
      );
      ctaBody.append(badges);
    }

    const headline = isApproved
      ? 'Intent attested & independently reviewed'
      : isUnverified
        ? (ts?.reviewVerificationError ? 'Review is done, but approval verification failed' : 'Review is done, but approval is not verified')
        : isAttestedFresh
          ? 'Intent is attested — run a review to complete it'
          : isAttestedStale
            ? 'Intent attestation is stale — review required to complete'
            : 'Run a review to verify & complete this intent';
    ctaBody.append(el('h3', headline, 'trust-cta-title'));

    const stateSummary = ts
      ? isApproved
        ? `Intent cryptographically attested · review ${ts.reviewId || ''} approved`.trim()
        : isUnverified
          ? (ts.reviewVerificationError
            ? `Review ${ts.reviewId || ''} is marked done · native approval inspection failed`.trim()
            : `Review ${ts.reviewId || ''} is marked done · no verified approval record found`.trim())
          : isAttestedFresh
            ? 'Intent cryptographically attested · independent review required to complete'
            : 'Intent attestation incomplete · independent review required'
      : 'Recorded evidence · verification incomplete';
    const stateLabel = el(
      'p',
      stateSummary,
      ts ? (isApproved ? 'trust-state is-green' : isUnverified ? 'trust-state is-danger' : 'trust-state is-attested') : 'trust-state',
    );
    ctaBody.append(stateLabel);

    const explanation = isApproved
      ? `The governing intent (${ts!.intentId}) carries a verified author signature and an independently verified review approval (${ts!.reviewId || 'approved'}).`
      : isUnverified
        ? (ts!.reviewVerificationError
          ? `Review ${ts!.reviewId || ''} is stored with status done, but native approval verification failed: ${ts!.reviewVerificationError}. Stored status alone does not establish verified approval.`.trim()
          : `Review ${ts!.reviewId || ''} is stored with status done, but no matching verified approval record was found in the repository review inventory. Stored status alone does not establish verified approval.`.trim())
        : isAttestedFresh && isInProgress
          ? `You can trust the recorded intent provenance — ${ts!.intentId} has a valid, fresh author signature. Review ${ts!.reviewId || ''} is in progress; open it to finish checking criteria and approve completion.`
          : isAttestedFresh
            ? `You can trust the recorded intent provenance — ${ts!.intentId} carries a valid, fresh author signature. Author attestation proves provenance, not independent acceptance; run a review to verify criteria and complete the intent.`
            : 'Recorded provenance and signatures are shown below. Run an Atomic review to evaluate blast radius, code risk, and acceptance criteria before completing this intent.';
    ctaBody.append(el('p', explanation, 'trust-cta-copy'));

    const actions = el('div', undefined, 'trust-actions');
    const reviewLabel = isApproved || isUnverified
      ? 'Open review'
      : isInProgress
        ? 'Continue review'
        : ts
          ? 'Run review to complete intent'
          : 'Run review';
    const reviewCta = button(reviewLabel, () => send({ action: 'runReview', id: change.id }), 'trust-review-button');
    reviewCta.dataset.action = 'runReview';
    reviewCta.setAttribute('aria-label', `Run Atomic review for change ${displayChangeHash(change.id).slice(0, 12)}`);
    actions.append(reviewCta);

    const secondaryActions = el('div', undefined, 'trust-secondary-actions');
    for (const reference of intentReferences(change)) {
      const intent = state?.draft?.intents.find((entry) => entry.id === reference.id);
      if (intent?.canOpenSource) {
        const open = button('Open linked intent', () => send({ action: 'openIntent', id: reference.id }), 'trust-secondary-btn');
        open.setAttribute('aria-label', `Open linked intent ${reference.id}`);
        open.title = reference.id;
        secondaryActions.append(open);
      }
      if (intent) {
        const inspect = button('Inspect stored attestation', () => send({ action: 'intent', id: reference.id }), 'trust-secondary-btn');
        inspect.setAttribute('aria-label', `Inspect stored attestation for ${reference.id}`);
        inspect.title = reference.id;
        secondaryActions.append(inspect);
      }
    }
    if (secondaryActions.childElementCount) actions.append(secondaryActions);
    cta.append(ctaBody, actions);
    trust.append(cta);

    // 2. 2×2 Trust Verification Grid
    const grid = el('div', undefined, 'trust-grid');
    const card = (kicker: string, pill: string, pillTone: 'green' | 'amber' | 'danger' | 'violet' | 'muted', value: string, detail: string, mono = false) => {
      const box = el('article', undefined, `trust-card-item is-${pillTone}`);
      const head = el('div', undefined, 'trust-card-item-head');
      head.append(el('span', kicker, 'section-kicker'), el('span', pill, `trust-pill is-${pillTone}`));
      box.append(
        head,
        el('div', value, mono ? 'trust-card-value is-mono' : 'trust-card-value'),
        el('p', detail, 'trust-card-detail'),
      );
      grid.append(box);
    };

    card(
      'Governing intent',
      isAttestedFresh ? 'VERIFIED · FRESH' : isAttestedStale ? 'SIGNED · STALE' : context.planId ? 'RECORDED' : 'UNRESOLVED',
      isAttestedFresh ? 'green' : isAttestedStale ? 'amber' : context.planId ? 'violet' : 'muted',
      ts?.intentId || context.planId || 'No single governing intent',
      ts?.intentTitle
        ? `${ts.intentTitle}${ts.intentStatus ? ` · status: ${ts.intentStatus}` : ''}`
        : context.planId
          ? 'Governing intent ID recorded in provenance. Inspect stored attestation to verify signature.'
          : 'See recorded references and associations below.',
      true,
    );

    card(
      'Intent attestation',
      isAttestedFresh ? 'SIGNATURE VALID' : isAttestedStale ? 'SOURCE MODIFIED' : 'NOT VERIFIED',
      isAttestedFresh ? 'green' : 'amber',
      ts?.signerDid || 'Signer trust unknown',
      isAttestedFresh
        ? 'Stored Data Integrity proof verified against the current intent document. Establishes author provenance — not independent approval.'
        : isAttestedStale
          ? 'Stored signature verified for an earlier revision, but the current intent document has changed since signing.'
          : 'Unknown · not established by this view.',
      !!ts?.signerDid,
    );

    card(
      'Independent review',
      isApproved ? 'APPROVED' : isUnverified ? 'UNVERIFIED' : isInProgress ? 'IN PROGRESS' : 'REQUIRED',
      isApproved ? 'green' : isUnverified ? 'danger' : 'amber',
      isApproved
        ? `${ts!.reviewId || 'Review'} · verified approval`
        : isUnverified
          ? `${ts!.reviewId || 'Review'} · done (approval unverified)`
          : isInProgress
            ? `${ts!.reviewId || 'Review'} · awaiting approval`
            : 'No completed review yet',
      isApproved
        ? 'Independent review approval signature verified in the repository review inventory.'
        : isUnverified
          ? (ts!.reviewVerificationError
            ? `Native approval verification failed: ${ts!.reviewVerificationError}`
            : 'The review intent is marked done, but no verified approval signature matched in the repository review inventory.')
          : isInProgress
            ? 'A review exists for this change and governing intent, but has not been approved and published yet.'
            : 'Run an Atomic review to inspect blast radius, code risk, and acceptance criteria and sign completion.',
      isApproved || isUnverified || isInProgress,
    );

    card(
      'Change signature & SHACL',
      'NOT RUN IN VIEW',
      'muted',
      change.signature,
      'SHACL validation: Not run by this query. Recorded verification commands are not independent conformance results.',
      false,
    );

    trust.append(grid);
    return trust;
  }

  function renderNotes(report: HTMLElement, change: ChangeEvidence, context: ReturnType<typeof renderFacts>, usage: ReturnType<typeof summarizeRecordedUsage>) {
    const { intentContext, typedContext, legacyPlans, planId } = context;
    const supplement = el('details', undefined, 'native-supplement'); supplement.append(el('summary', 'Plan, intent & verification notes')); report.append(supplement);
    const intentSection = section(supplement, 'Plan & intent', 'linked-intent');
    const ambiguous = typedContext?.status === 'ambiguous' || !typedContext && legacyPlans.length > 1;
    line(intentSection, ambiguous ? 'Multiple recorded governing plan references were returned; no single plan was selected.'
      : intentContext?.status === 'unavailable' ? 'Native plan-resolution data is unsupported or does not match this change. No governing identity was inferred.'
      : typedContext?.status === 'partial' ? 'Plan/intent lookup is incomplete. Known recorded declarations and associations are shown below.'
      : typedContext?.status === 'missing' ? 'No governing plan_id was found in the returned change/turn records. Intent-document associations are separate from governing declarations.'
      : planId ? 'A governing plan_id is recorded. Its presence is not a validation or signature result.'
      : 'Native plan-resolution metadata is unavailable, and no plan_id is present in the returned ledgers. This is not a validation failure.',
      ambiguous ? 'notice intent-link-ambiguous' : 'intent-link-status');
    for (const binding of typedContext?.plans || []) {
      fact(intentSection, 'Recorded plan_id', binding.planId);
      fact(intentSection, 'Recorded source', `${binding.source} · session ${binding.sessionId}${binding.turnNumber != null ? ` · turn ${binding.turnNumber} (zero-based)` : ''}`, 'muted');
      fact(intentSection, 'Provenance', displayChangeHash(binding.provenanceHash), 'muted');
    }
    for (const reference of intentReferences(change)) {
      const { id } = reference;
      const intent = state?.draft?.intents.find((item) => item.id === id);
      intentSection.append(el('h3', intent?.title || reference.identity?.title || id)); fact(intentSection, 'Intent', id);
      if (reference.identity?.uid) fact(intentSection, 'Intent UID', reference.identity.uid, 'muted');
      fact(intentSection, 'Relationship', [reference.governing ? 'Recorded governing plan reference' : '', reference.edited ? 'Intent document changed by this change (not itself a governing declaration)' : ''].filter(Boolean).join('; '));
      for (const association of typedContext?.associatedIntents.filter((item) => item.intent?.id === id) || []) {
        fact(intentSection, 'Intent document', association.path, 'muted');
        if (association.commitmentNodeIds.length) fact(intentSection, 'Causal edit evidence', `${association.commitmentNodeIds.join(', ')} — committed_via → ${association.patchNodeIds.join(', ')}`, 'muted');
      }
      let why = ''; try { if (intent?.body) why = readAtomicWhy(intent.body); } catch { /* Never infer rationale. */ }
      line(intentSection, why || 'Intent rationale unavailable.', 'intent-why');
      if (intent?.notice) line(intentSection, intent.notice, 'notice');
      const links = el('p', undefined, 'native-line supplement-actions');
      if (intent?.canOpenSource) links.append(button('Open linked intent', () => send({ action: 'openIntent', id })), doc.createTextNode('  '));
      if (intent) links.append(button('Inspect stored attestation', () => send({ action: 'intent', id })));
      if (links.childElementCount) intentSection.append(links);
    }
    for (const association of typedContext?.associatedIntents.filter((item) => !item.intent) || []) fact(intentSection, 'Associated document', `${association.path} (current intent identity unavailable)`);
    if (intentContext) {
      line(intentSection, intentContext.context, 'muted');
      intentContext.warnings.forEach((warning) => line(intentSection, warning, 'notice'));
    }
    const notes = section(supplement, 'Verification notes');
    line(notes, 'SHACL validation: not run by this query. Repository-wide 1:1 uniqueness: not checked. Missing metadata is not a validation failure.', 'muted shacl-status');
    fact(notes, 'Signature', change.signature);
    line(notes, change.provenanceNotice, 'muted');
    usage.warnings.forEach((warning) => line(notes, warning, 'notice'));
  }

  function renderChange(change: ChangeEvidence) {
    blast?.dispose(); intentGraphCtrl?.destroy(); intentGraphCtrl = undefined; main.replaceChildren(); status.hidden = true;
    header.hidden = false;
    const owner = state;
    renderHeading(change);
    const report = el('article', undefined, 'change-detail'); main.append(report);

    const facts = el('details', undefined, 'native-supplement change-record-facts'); facts.append(el('summary', 'Recorded change identity & dependencies'));
    line(facts, displayChangeHash(change.id), 'muted change-hash');
    const context = renderFacts(facts, change);
    line(facts, `Dependencies: ${change.dependencies.length}`);
    for (const hash of change.dependencies) line(facts, displayChangeHash(hash), 'dependency-hash');

    const usage = summarizeRecordedUsage([change]);
    const groups = activityGroups(change);
    const totalDurationMs = groups.reduce((s, g) => s + g.nodes.reduce((a, n) => a + (n.durationMs ?? 0), 0), 0);

    // 1. Hero Banner + 2. 5-Column Telemetry Strip
    renderHeroAndTelemetry(report, change, context.planId, usage, totalDurationMs);

    // 3. Horizontal Tabs: Provenance | What changed <N> | Trust
    const fileCount = change.metadata?.graphSummary?.filesChanged ?? String(change.affectedPaths?.length ?? 0);
    const graphIntentId = change.intentGraph?.nodes.length ? change.intentGraph.intentId : undefined;
    const tabBar = el('nav', undefined, 'provenance-tabs');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'Change detail views');

    const panels: Record<DashboardTab, HTMLElement> = {
      provenance: el('section', undefined, 'tab-panel'),
      changed: el('section', undefined, 'tab-panel'),
      trust: el('section', undefined, 'tab-panel'),
    };
    const tabBtns: Partial<Record<DashboardTab, HTMLButtonElement>> = {};
    const activeTabs: DashboardTab[] = ['provenance', 'changed', 'trust'];

    const activateTab = (tab: DashboardTab) => {
      for (const key of activeTabs) {
        const active = key === tab;
        panels[key].hidden = !active;
        tabBtns[key]?.setAttribute('aria-selected', String(active));
        tabBtns[key]?.setAttribute('tabindex', active ? '0' : '-1');
      }
    };

    const tabSpecs: [DashboardTab, string, string?][] = [
      ['provenance', 'Provenance'],
      ['changed', 'What changed', fileCount],
      ['trust', 'Trust'],
    ];
    for (const [key, label, count] of tabSpecs) {
      const btn = button(label, () => activateTab(key), 'provenance-tab');
      btn.dataset.tab = key;
      btn.setAttribute('role', 'tab');
      if (count !== undefined) btn.append(doc.createTextNode(' '), el('span', count, 'tab-count'));
      tabBtns[key] = btn;
      tabBar.append(btn);
    }
    report.append(tabBar, panels.provenance, panels.changed, panels.trust);

    // Tab 1: Provenance (Duration Bar Chart + Group Banner + History/Step Detail Split)
    renderProvenanceTab(panels.provenance, change);

    // Tab 2: What changed (2-column FILES + Triage + Measurements + Unified Diff workspace) + Blast Radius
    const hasWorkspace = renderWhatChangedWorkspace(
      panels.changed,
      change,
      () => interactive && state === owner && selected === change,
      (path, line, endLine) => send({
        action: 'openDiff',
        id: change.id,
        path,
        ...(line !== undefined ? { line } : {}),
        ...(endLine !== undefined ? { endLine } : {}),
      }),
    );
    const changed = el('div', undefined, 'dashboard-card changed-card'); panels.changed.append(changed);
    if (hasWorkspace) changed.hidden = true;
    else renderFiles(changed, change);
    blast = mountBlastRadius(changed, change, () => interactive && state === owner && selected === change,
      (path) => send({ action: 'openDiff', id: change.id, path }), interactionUsed);

    // Tab 3: Trust
    const trust = renderTrust(panels.trust, change, context);
    const decisions = change.provenance.filter((ledger) => ledger.available).flatMap((ledger) =>
      ledger.nodes.map((node, index) => ({ node, step: index + 1 })).filter(({ node }) => node.kind === 'decision'));
    const decision = decisions.at(-1);
    if (decision) {
      const decisionDetails = el('details', undefined, 'native-supplement decision-disclosure');
      decisionDetails.append(el('summary', `Recorded decision · ledger step ${decision.step}`));
      const quote = el('blockquote', undefined, 'recorded-decision');
      quote.append(el('p', `Recorded decision · ledger step ${decision.step}`, 'decision-label'), el('p', decision.node.label));
      if (decision.node.detail) quote.append(el('pre', actionDetail(decision.node.detail), 'decision-detail'));
      decisionDetails.append(quote);
      trust.append(decisionDetails);
    }
    trust.append(facts);
    renderNotes(trust, change, context, usage);

    // Raw ledger drawer (toggled solely by the header Raw ledger button; hidden when closed)
    const raw = el('details', undefined, 'raw-ledger native-supplement');
    raw.hidden = true;
    raw.append(el('summary', 'Raw ledger · all recorded activities & relationships'));
    report.append(raw); renderLedger(raw, change);

    // Top bar actions
    const rawButton = button('Raw ledger', () => {
      raw.open = !raw.open;
      raw.hidden = !raw.open;
      if (raw.open) raw.scrollIntoView?.({ block: 'start' });
    }, 'toolbar-button ghost-action');
    rawButton.setAttribute('aria-expanded', 'false');
    raw.addEventListener('toggle', () => {
      rawButton.setAttribute('aria-expanded', String(raw.open));
      if (!raw.open) raw.hidden = true;
    });

    const graphButton = button('Open change graph', () => {
      if (graphIntentId) {
        send({ action: 'openIntentGraph', id: change.id, intentId: graphIntentId });
        return;
      }
      activateTab('changed');
      changed.hidden = false;
      const toggle = changed.querySelector<HTMLButtonElement>('.blast-graph-toggle');
      if (toggle?.getAttribute('aria-expanded') !== 'true') toggle?.click();
      changed.querySelector('.blast-graph')?.scrollIntoView?.({ block: 'start' });
    }, 'toolbar-button primary-action');
    graphButton.dataset.action = 'openIntentGraph';

    const reviewButton = button('Run review', () => send({ action: 'runReview', id: change.id }), 'toolbar-button review-action');
    reviewButton.dataset.action = 'runReview';
    reviewButton.title = 'Open Atomic Visual Review evaluation for this recorded change';

    headerActions.replaceChildren(rawButton, graphButton, reviewButton, button('Refresh', () => send({ action: 'refresh' }), 'toolbar-button refresh-action'));
    activateTab('provenance');
  }

  function renderAttestation(selection: Extract<EvidenceSelection, { kind: 'intent' }>) {
    main.querySelector('.stored-attestation')?.remove();
    const item = section(main, 'Stored intent attestation', 'stored-attestation');
    fact(item, 'Intent', selection.id); fact(item, 'Historical signature', selection.signature);
    fact(item, 'Stored-source freshness', selection.source); fact(item, 'Signer', selection.signer);
    fact(item, 'Signer trust', selection.trust); fact(item, 'Current editor buffer', selection.buffer);
    if (selection.reason) fact(item, 'Backend explanation', selection.reason);
    if (selection.canOpenSigned) item.append(button('Open exact stored signed document (read-only)', () => send({ action: 'openSigned' })));
  }

  return {
    dispose() { blast?.dispose(); intentGraphCtrl?.destroy(); intentGraphCtrl = undefined; interactive = false; state = undefined; selected = undefined; },
    receive(event) {
      if (event.type === 'serverInsights') {
        // Arrives on its own schedule; it must not disturb the interaction state of what is on screen.
        if (insightsTarget && insightsSlot?.isConnected && !selected && sameTarget(event.target, insightsTarget)) {
          insightsSlot.replaceChildren(renderServerInsights(doc, event.state));
        }
        return;
      }
      interactionRevision = event.interactionRevision;
      insightsTarget = undefined; insightsSlot = undefined;
      if (event.type === 'project') {
        blast?.dispose(); blast = undefined; intentGraphCtrl?.destroy(); intentGraphCtrl = undefined;
        header.hidden = false; state = undefined; selected = undefined; interactive = true; main.inert = false;
        resetActions(); heading.replaceChildren(el('strong', event.repository, 'view-name'), el('span', ' · project', 'muted'));
        status.hidden = false; status.textContent = 'Read from the server this project is pushed to.';
        insightsTarget = { scope: 'project' }; insightsSlot = el('div', undefined, 'server-insights-slot');
        main.replaceChildren(insightsSlot);
      } else if (event.type === 'intentGraph') {
        blast?.dispose(); intentGraphCtrl?.destroy(); intentGraphCtrl = undefined;
        header.hidden = true; status.hidden = true; main.inert = false;
        intentGraphCtrl = mountIntentGraph(main, event.graph, { standalone: true });
      } else if (event.type === 'state') {
        header.hidden = false;
        state = event.state; selected = undefined; interactive = true; main.inert = false;
        resetActions(); heading.replaceChildren(el('strong', state.view, 'view-name'), el('span', ' · no change selected', 'muted'));
        status.textContent = `Inspecting only · working copy: ${state.workingCopyView}`;
        empty('Expand this view in the left pane, then select a change hash.');
        if (state.viewInfo?.scope === 'shared') {
          // A shared view's numbers are settled; a draft's are still moving and are not shown.
          insightsTarget = { scope: 'view', view: state.view }; insightsSlot = el('div', undefined, 'server-insights-slot');
          main.prepend(insightsSlot);
        }
      } else if (event.type === 'selection') {
        if (!state) return;
        interactive = true; main.inert = false;
        if (event.selection.kind === 'change') { selected = event.selection; renderChange(selected); }
        else renderAttestation(event.selection);
      } else if (event.type === 'busy') {
        interactive = false; main.inert = true; status.hidden = false; status.textContent = event.label;
        if (event.label !== 'Reading stored attestation…') { selected = undefined; empty(event.label); }
      } else {
        interactive = false; selected = undefined; main.inert = false;
        resetActions();
        const message = event.type === 'invalidated' ? 'Repository state changed. Select the change again or refresh.' : event.message;
        status.textContent = message; empty(message);
      }
    }
  };
}

/** Display structured JSON provenance details as clean unescaped plain text. */
export function actionDetail(detail: string, tool?: string): string {
  try {
    const value: unknown = JSON.parse(detail);
    if (typeof value === 'string') return value.trim() || detail;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const record = value as Record<string, unknown>;
      if (typeof record.command === 'string') {
        const extra = typeof record.output_summary === 'string' && record.output_summary.trim() ? `\n\n${record.output_summary.trim()}` : '';
        return `$ ${record.command}${extra}`;
      }
      if (typeof record.reasoning_text === 'string' && record.reasoning_text.trim()) {
        return record.reasoning_text.trim();
      }
      for (const key of ['output_summary', 'output', 'summary', 'message', 'text', 'content']) {
        const text = record[key];
        if (typeof text === 'string' && text.trim()) return text.trim();
      }
      if (typeof record.path === 'string') return `${tool === 'edit' ? 'edit: ' : ''}${record.path}`;
      if (typeof record.target === 'string') {
        const prefix = typeof record.tool === 'string' && record.tool ? `${record.tool}: ` : '';
        return `${prefix}${record.target}`;
      }
      const files = record.files;
      if (Array.isArray(files) && files.length && files.every((file) => typeof file === 'string')) return files.join('\n');
      const lines = Object.entries(record)
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => {
          const label = k.replace(/_/g, ' ');
          if (typeof v === 'string') return v.includes('\n') ? `${label}:\n${v}` : `${label}: ${v}`;
          if (Array.isArray(v) && v.every((item) => typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean')) {
            return `${label}: ${v.join(', ')}`;
          }
          return `${label}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`;
        });
      if (lines.length) return lines.join('\n');
    }
  } catch { /* Plain-text details are already display-ready. */ }
  return detail;
}
