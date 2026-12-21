import type { ChangeEvidence } from '../../src/shared/atomicEvidence';
import type { ReviewComparison, ReviewFileDiff, ReviewFinding, ReviewMeasurement } from '../../src/shared/review';
import { isVaultPath } from './changeNarrative';

const FILE_LEVEL_METRICS = new Set(['duplicated_tokens', 'public_surface', 'dependency_fan_out']);
const METRIC_LABELS: Record<string, string> = {
  dependency_fan_out: 'Declared dependencies',
  public_surface: 'Public exports',
  cyclomatic_complexity: 'Cyclomatic complexity',
  duplicated_tokens: 'Repeated code tokens',
  method_length: 'Function length',
  class_length: 'Class length',
  method_count: 'Method count',
  parameter_count: 'Parameters',
  nesting_depth: 'Nesting depth',
  class_complexity: 'Class complexity',
};
const METRIC_HELP: Record<string, string> = {
  method_length: 'Lines counted in this function by the native source-syntax convention.',
  class_length: 'Lines counted in this class by the native source-syntax convention.',
  method_count: 'Methods declared in this class.',
  parameter_count: 'Parameters accepted by this function.',
  nesting_depth: 'Depth of nested control flow. Inspect additional nesting for readability.',
  cyclomatic_complexity: 'Independent paths indicated by syntax, not a defect count or executed test coverage.',
  class_complexity: 'Source-syntax complexity aggregated for the class.',
  dependency_fan_out: 'Distinct declared dependency units, including local module paths.',
  public_surface: 'Declared public/exported units. Changes need compatibility inspection.',
  duplicated_tokens: 'Repeated changed token positions within the native comparison scope.',
};
const SHORT_METRIC: Record<string, string> = {
  method_length: 'lines', parameter_count: 'params', nesting_depth: 'nesting',
  cyclomatic_complexity: 'complexity', class_length: 'lines', method_count: 'methods', class_complexity: 'complexity',
};

const metricTitle = (id: string) => METRIC_LABELS[id] || id.replace(/_/g, ' ');
const describeVal = (m: ReviewMeasurement) => m.status === 'measured' ? String(m.value) : m.status === 'not_applicable' ? 'N/A' : 'Unavailable';
const isAbsent = (m: ReviewMeasurement) => m.status === 'not_applicable' && /file is absent|subject is not present/i.test(m.reason || '');

function subjectShortLabel(subject: string): string {
  const idx = subject.indexOf('#');
  if (idx < 0) return subject;
  let local = subject.slice(idx + 1);
  if (local.startsWith('function:')) local = local.slice(9);
  else if (local.startsWith('method:')) local = local.slice(7);
  else if (local.startsWith('class:')) local = local.slice(6);
  return local.replace(/:\d+$/, '');
}

function parseFindingLoc(loc: string): { path: string; startLine: number; endLine: number; side: 'before' | 'after' } | null {
  const m = /^(.+):(\d+)[–-](\d+)\s*\((before|after)\)$/.exec(loc.trim());
  return m ? { path: m[1], startLine: Number(m[2]), endLine: Number(m[3]), side: m[4] as 'before' | 'after' } : null;
}

type SubjectScope = {
  key: string; scope: 'function' | 'class'; label: string;
  startLine?: number; endLine?: number; side: 'before' | 'after';
  comparisons: ReviewComparison[];
  values: Record<string, { before?: number; after?: number; delta?: number }>;
  isAnonymous: boolean; growthScore: number; changedCount: number;
  deltaSummary: string; deltaTone: 'amber' | 'danger' | 'green' | 'muted';
};

type FileAnomaly = {
  id: string; rank: number; tone: 'high' | 'medium'; badge: string;
  metric: string; summary: string; why: string; definition: string;
  subject?: SubjectScope;
};

type FileModel = {
  path: string;
  findings: ReviewFinding[];
  fileComparisons: ReviewComparison[];
  subjects: SubjectScope[];
  anomalies: FileAnomaly[];
  diff?: ReviewFileDiff;
  canOpenDiff: boolean;
};

function buildFileModels(change: ChangeEvidence): FileModel[] {
  const analysis = change.fileAnalysis;
  const diffsByPath = new Map((change.fileDiffs || []).map((d) => [d.path, d]));
  const defsByMetric = new Map((analysis?.metricDefinitions || []).map((d) => [d.metric, d]));
  const diffSet = new Set(change.diffPaths || []);
  const graphFiles = change.metadata?.graphSummary?.files || [];
  const dirPaths = new Set(graphFiles.filter((f) => f.symbol.startsWith('📁')).map((f) => f.path));

  const codePaths = [...new Set([
    ...(change.diffPaths || []).filter((p) => !isVaultPath(p) && !dirPaths.has(p)),
    ...(change.affectedPaths || []).filter((p) => !isVaultPath(p) && !dirPaths.has(p)),
    ...(analysis?.comparisons || []).map((m) => m.path).filter((p) => !isVaultPath(p)),
  ])];

  // For vault-only changes (e.g. review/intent/memory commits), include non-directory .vault/ file paths
  // so the modern 2-column What changed workspace still renders cleanly instead of falling back to legacy view.
  const allVaultCandidates = codePaths.length ? [] : [...new Set([
    ...(change.fileDiffs || []).map((d) => d.path).filter((p) => !dirPaths.has(p)),
    ...(change.diffPaths || []).filter((p) => !dirPaths.has(p)),
    ...(change.affectedPaths || []).filter((p) => !dirPaths.has(p)),
  ])];
  const vaultPaths = allVaultCandidates.filter((p) => !allVaultCandidates.some((other) => other !== p && other.startsWith(`${p}/`)));
  const targetPaths = codePaths.length ? codePaths : vaultPaths;

  const models: FileModel[] = targetPaths.map((filePath) => {
    const fileFindings = (analysis?.findings || []).filter((f) => f.locations.some((l) => parseFindingLoc(l)?.path === filePath));
    const comps = (analysis?.comparisons || []).filter((m) => m.path === filePath);
    const fileComparisons: ReviewComparison[] = [];
    const bySubject = new Map<string, { key: string; scope: 'function' | 'class'; label: string; startLine?: number; endLine?: number; side: 'before' | 'after'; comparisons: ReviewComparison[] }>();

    for (const m of comps) {
      if (FILE_LEVEL_METRICS.has(m.metric) || !m.subject.includes('#')) {
        fileComparisons.push(m);
        continue;
      }
      if (/#<(Function|Class|File)>$/.test(m.subject)) continue;
      if (!bySubject.has(m.subject)) {
        const loc = m.afterLocation || m.beforeLocation;
        const local = m.subject.slice(m.subject.indexOf('#') + 1);
        bySubject.set(m.subject, {
          key: m.subject,
          scope: local.startsWith('class:') ? 'class' : 'function',
          label: subjectShortLabel(m.subject),
          startLine: loc?.startLine,
          endLine: loc?.endLine ?? loc?.startLine,
          side: m.afterLocation ? 'after' : 'before',
          comparisons: [],
        });
      }
      bySubject.get(m.subject)!.comparisons.push(m);
    }

    const subjectsAll: SubjectScope[] = [...bySubject.values()].map((sub) => {
      sub.comparisons.sort((x, y) => x.metric.localeCompare(y.metric));
      let growthScore = 0, changedCount = 0, isNew = false, isRemoved = false;
      const deltaParts: string[] = [];
      const values: SubjectScope['values'] = {};
      for (const m of sub.comparisons) {
        const before = m.before.status === 'measured' ? m.before.value : undefined;
        const after = m.after.status === 'measured' ? m.after.value : undefined;
        values[m.metric] = { before, after, delta: m.delta };
        const shortName = SHORT_METRIC[m.metric] || m.metric.replace(/_/g, ' ');
        if (typeof m.delta === 'number' && m.delta !== 0) {
          changedCount++;
          if (m.delta > 0) growthScore += m.delta;
          deltaParts.push(`${m.delta > 0 ? '+' : ''}${m.delta} ${shortName}`);
        } else if (isAbsent(m.before) && after !== undefined) {
          changedCount++; isNew = true;
        } else if (isAbsent(m.after) && before !== undefined) {
          changedCount++; isRemoved = true;
        }
      }
      const deltaSummary = deltaParts.length ? deltaParts.slice(0, 2).join(', ') : isNew ? 'new' : isRemoved ? 'removed' : '';
      const deltaTone: SubjectScope['deltaTone'] = deltaParts.length ? (growthScore > 0 ? 'amber' : 'green') : isNew ? 'green' : isRemoved ? 'danger' : 'muted';
      return { ...sub, values, isAnonymous: sub.label.includes('<anonymous@'), growthScore, changedCount, deltaSummary, deltaTone };
    });

    const subjects = subjectsAll.filter((sub) => {
      if (!sub.isAnonymous) return true;
      const cc = sub.values.cyclomatic_complexity?.after ?? 0;
      const nd = sub.values.nesting_depth?.after ?? 0;
      const len = sub.values.method_length?.after ?? 0;
      const pc = sub.values.parameter_count?.after ?? 0;
      return cc > 10 || nd >= 4 || len >= 40 || pc >= 6;
    }).sort((x, y) => y.growthScore - x.growthScore || y.changedCount - x.changedCount || (x.startLine ?? 0) - (y.startLine ?? 0) || x.label.localeCompare(y.label));

    fileComparisons.sort((x, y) => x.metric.localeCompare(y.metric));
    const defOf = (metric: string) => {
      const d = defsByMetric.get(metric);
      return d ? `${d.definition} ${d.interpretation}` : (METRIC_HELP[metric] || 'Native source-syntax measurement.');
    };

    const anomalies: FileAnomaly[] = [];
    for (const m of fileComparisons) {
      const after = m.after.status === 'measured' ? m.after.value : undefined;
      const d = m.delta;
      const isNew = isAbsent(m.before) && after !== undefined;
      if (m.metric === 'duplicated_tokens' && after !== undefined && after > 0) {
        anomalies.push({ id: `${filePath}:dup`, rank: after >= 80 ? 0 : 1, tone: after >= 80 ? 'high' : 'medium', badge: 'DUPLICATION', metric: m.metric,
          summary: `${after} duplicated tokens in changed code`, why: 'Repeated token windows often indicate copy-pasted helpers instead of reusing existing utilities.', definition: defOf(m.metric) });
      } else if (m.metric === 'public_surface' && after !== undefined && ((d !== undefined && d >= 5) || (isNew && after >= 15))) {
        anomalies.push({ id: `${filePath}:api`, rank: 3, tone: 'medium', badge: 'API SPRAWL', metric: m.metric,
          summary: d !== undefined && d >= 5 ? `Public surface grew by +${d} (now ${after} exports)` : `Large public surface: ${after} exported bindings`,
          why: 'Wide exported surfaces enlarge the compatibility contract. Verify internal helpers are not unnecessarily exported.', definition: defOf(m.metric) });
      } else if (m.metric === 'dependency_fan_out' && after !== undefined && ((d !== undefined && d >= 4) || after >= 15)) {
        anomalies.push({ id: `${filePath}:dep`, rank: 3, tone: 'medium', badge: 'COUPLING', metric: m.metric,
          summary: d !== undefined && d >= 4 ? `Dependencies grew by +${d} (now ${after})` : `High dependency fan-out: ${after} imports`,
          why: 'Many imports increase change coupling and hallucinated-dependency risk. Confirm every import is needed.', definition: defOf(m.metric) });
      }
    }
    for (const sub of subjects) {
      const v = sub.values;
      const cc = v.cyclomatic_complexity;
      if (cc?.after !== undefined && (cc.after > 10 || (cc.delta !== undefined && cc.delta >= 4))) {
        anomalies.push({ id: `${sub.key}:cc`, rank: cc.after >= 15 ? 0 : 1, tone: cc.after >= 15 ? 'high' : 'medium', badge: 'COMPLEXITY', metric: 'cyclomatic_complexity',
          summary: `${sub.label}: cyclomatic complexity ${cc.after}${cc.delta ? ` (${cc.delta > 0 ? '+' : ''}${cc.delta})` : ''}`,
          why: 'High branching concentration (CC > 10) signals complexity erosion or defensive bloat. Verify every branch is needed.', definition: defOf('cyclomatic_complexity'), subject: sub });
      }
      const nd = v.nesting_depth;
      if (nd?.after !== undefined && (nd.after >= 4 || (nd.delta !== undefined && nd.delta >= 2 && nd.after >= 3))) {
        anomalies.push({ id: `${sub.key}:nd`, rank: nd.after >= 5 ? 0 : 2, tone: nd.after >= 5 ? 'high' : 'medium', badge: 'DEEP NESTING', metric: 'nesting_depth',
          summary: `${sub.label}: nesting depth ${nd.after}${nd.delta ? ` (${nd.delta > 0 ? '+' : ''}${nd.delta})` : ''}`,
          why: 'Deep control-flow nesting obscures unhappy paths and error handling. Consider early returns or flattening.', definition: defOf('nesting_depth'), subject: sub });
      }
      const len = v.method_length;
      if (len?.after !== undefined && (len.after >= 50 || (len.delta !== undefined && len.delta >= 25))) {
        anomalies.push({ id: `${sub.key}:len`, rank: len.after >= 100 ? 1 : 2, tone: len.after >= 100 ? 'high' : 'medium', badge: 'LONG FUNCTION', metric: 'method_length',
          summary: `${sub.label}: ${len.after} code lines${len.delta ? ` (${len.delta > 0 ? '+' : ''}${len.delta})` : ''}`,
          why: 'Long function bodies increase review burden and often bundle unrelated responsibilities.', definition: defOf('method_length'), subject: sub });
      }
      const pc = v.parameter_count;
      if (pc?.after !== undefined && (pc.after >= 6 || (pc.delta !== undefined && pc.delta >= 3))) {
        anomalies.push({ id: `${sub.key}:pc`, rank: 3, tone: 'medium', badge: 'WIDE SIGNATURE', metric: 'parameter_count',
          summary: `${sub.label}: ${pc.after} parameters${pc.delta ? ` (${pc.delta > 0 ? '+' : ''}${pc.delta})` : ''}`,
          why: 'Many positional parameters make call sites fragile. Confirm all inputs belong together.', definition: defOf('parameter_count'), subject: sub });
      }
      const clsCc = v.class_complexity;
      if (clsCc?.after !== undefined && clsCc.after >= 30) {
        anomalies.push({ id: `${sub.key}:cls`, rank: 2, tone: 'medium', badge: 'GOD CLASS', metric: 'class_complexity',
          summary: `${sub.label}: aggregate class complexity ${clsCc.after}`,
          why: 'Cumulative complexity concentrated inside one class makes safe modification harder.', definition: defOf('class_complexity'), subject: sub });
      }
    }
    anomalies.sort((x, y) => x.rank - y.rank || x.summary.localeCompare(y.summary));
    return { path: filePath, findings: fileFindings, fileComparisons, subjects, anomalies, diff: diffsByPath.get(filePath), canOpenDiff: diffSet.has(filePath) };
  });

  models.sort((x, y) => y.findings.length - x.findings.length || y.anomalies.length - x.anomalies.length || ((y.diff?.added ?? 0) + (y.diff?.removed ?? 0)) - ((x.diff?.added ?? 0) + (x.diff?.removed ?? 0)) || x.path.localeCompare(y.path));
  return models;
}

export function renderWhatChangedWorkspace(
  container: HTMLElement,
  change: ChangeEvidence,
  isActive: () => boolean,
  openDiff: (path: string, line?: number, endLine?: number) => void,
): boolean {
  const models = buildFileModels(change);
  if (!models.length || (!change.fileAnalysis && !change.fileDiffs?.length)) return false;

  const doc = container.ownerDocument;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
    const item = doc.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const btn = (text: string, onClick: () => void, className?: string) => {
    const item = el('button', text, className);
    item.type = 'button';
    item.addEventListener('click', () => { if (isActive()) onClick(); });
    return item;
  };

  let selectedPath = models[0].path;
  let metricScope = '__file__';
  let focusRange: { startLine: number; endLine: number; side: 'before' | 'after'; label: string } | null = null;
  const openWhy = new Set<string>();

  const workspace = el('div', undefined, 'wc-workspace');
  workspace.dataset.viz = 'what-changed-workspace';

  const sidebar = el('aside', undefined, 'wc-sidebar');
  sidebar.setAttribute('aria-label', 'Changed code files');
  const mainPane = el('div', undefined, 'wc-main');
  workspace.append(sidebar, mainPane);
  container.append(workspace);

  function renderSidebar() {
    sidebar.replaceChildren();
    const head = el('div', undefined, 'wc-sidebar-head');
    head.append(el('span', 'Files', 'section-kicker'), el('span', String(models.length), 'wc-count-box'));
    sidebar.append(head);

    const list = el('div', undefined, 'wc-file-list');
    for (const m of models) {
      const item = el('button', undefined, m.path === selectedPath ? 'wc-file-item is-active' : 'wc-file-item');
      item.type = 'button';
      item.dataset.filePath = m.path;
      item.setAttribute('aria-current', String(m.path === selectedPath));
      item.append(el('span', m.path, 'wc-file-name'));

      const sub = el('span', undefined, 'wc-file-sub');
      if (isVaultPath(m.path)) {
        sub.append(el('span', 'vault file', 'wc-sub-muted'));
      } else if (m.findings.length) {
        sub.append(el('span', m.findings.map((f) => `F${f.number}`).join(', '), 'wc-sub-danger'));
      } else if (m.anomalies.length) {
        sub.append(el('span', `${m.anomalies.length} ${m.anomalies.length === 1 ? 'anomaly' : 'anomalies'}`, 'wc-sub-amber'));
      } else {
        sub.append(el('span', 'no slop signals', 'wc-sub-muted'));
      }
      if (m.diff) {
        sub.append(
          el('span', ' · ', 'wc-sub-muted'),
          el('span', `+${m.diff.added}`, 'file-stat-add'),
          doc.createTextNode(' '),
          el('span', `-${m.diff.removed}`, 'file-stat-del'),
        );
      }
      item.append(sub);
      item.addEventListener('click', () => {
        if (!isActive()) return;
        selectedPath = m.path;
        metricScope = '__file__';
        focusRange = null;
        renderSidebar();
        renderMain();
      });
      list.append(item);
    }
    sidebar.append(list);
  }

  function renderMetricGrid(comparisons: ReviewComparison[]): HTMLElement {
    const grid = el('div', undefined, 'wc-metric-grid');
    for (const m of comparisons) {
      const changed = (typeof m.delta === 'number' && m.delta !== 0) || (isAbsent(m.before) && m.after.status === 'measured') || (isAbsent(m.after) && m.before.status === 'measured');
      const card = el('article', undefined, changed ? 'wc-metric-box is-changed' : 'wc-metric-box');
      card.append(el('span', metricTitle(m.metric).toUpperCase(), 'wc-metric-label'));
      const row = el('div', undefined, 'wc-metric-row');
      const val = el('span', undefined, 'wc-metric-val');
      val.append(doc.createTextNode(describeVal(m.before)), el('span', ' → ', 'wc-arrow'), doc.createTextNode(describeVal(m.after)));
      row.append(val);
      if (typeof m.delta === 'number' && m.delta !== 0) {
        row.append(el('span', m.delta > 0 ? `+${m.delta}` : String(m.delta), m.delta > 0 ? 'wc-delta-bad' : 'wc-delta-good'));
      } else if (isAbsent(m.before) && m.after.status === 'measured') {
        row.append(el('span', 'new', 'wc-delta-good'));
      } else if (isAbsent(m.after) && m.before.status === 'measured') {
        row.append(el('span', 'removed', 'wc-delta-bad'));
      }
      card.append(row);
      grid.append(card);
    }
    return grid;
  }

  function scrollToDiffHighlight(diffEl: HTMLElement) {
    const win = doc.defaultView;
    const run = () => {
      const target = diffEl.querySelector<HTMLElement>('.highlight');
      if (!target) return;
      diffEl.scrollTop = Math.max(0, target.offsetTop - diffEl.offsetTop - Math.floor(diffEl.clientHeight / 3));
    };
    if (win?.requestAnimationFrame) win.requestAnimationFrame(run);
    else run();
  }

  function renderMain() {
    mainPane.replaceChildren();
    const m = models.find((entry) => entry.path === selectedPath) || models[0];
    if (!m) return;

    // 1. Header: RECORDED DIFF + file path + +add -del + Open in editor
    const head = el('div', undefined, 'wc-file-head');
    const headLeft = el('div', undefined, 'wc-file-head-left');
    headLeft.append(el('span', 'Recorded diff', 'section-kicker'));
    const titleRow = el('div', undefined, 'wc-file-title-row');
    titleRow.append(el('h2', m.path, 'wc-file-title'));
    if (m.diff) {
      titleRow.append(
        el('span', `+${m.diff.added}`, 'wc-head-add'),
        el('span', `-${m.diff.removed}`, 'wc-head-del'),
      );
    }
    headLeft.append(titleRow);
    head.append(headLeft);

    if (m.canOpenDiff) {
      const openBtn = btn('Open in editor', () => openDiff(m.path, focusRange?.startLine, focusRange?.endLine), 'wc-editor-btn impact-path');
      openBtn.setAttribute('aria-label', `Open diff for ${m.path}`);
      head.append(openBtn);
    }
    mainPane.append(head);

    // 2. WHAT STANDS OUT IN THIS FILE card (source code files only; never claim code anti-slop ran on .vault/ metadata)
    if (change.fileAnalysis && !isVaultPath(m.path)) {
      const triage = el('section', undefined, 'wc-card');
      triage.dataset.viz = 'wc-slop-triage';
      const tHead = el('div', undefined, 'wc-card-head');
      tHead.append(el('span', 'What stands out in this file', 'section-kicker'));
      const pills = el('div', undefined, 'wc-pill-row');
      pills.append(
        el('span', `${m.findings.length} ANTI-SLOP ${m.findings.length === 1 ? 'FINDING' : 'FINDINGS'}`, m.findings.length ? 'wc-box-pill is-danger' : 'wc-box-pill is-green'),
        el('span', `${m.anomalies.length} ${m.anomalies.length === 1 ? 'ANOMALY' : 'ANOMALIES'}`, m.anomalies.length ? 'wc-box-pill is-amber' : 'wc-box-pill is-green'),
      );
      tHead.append(pills);
      triage.append(tHead);

      if (!m.findings.length && !m.anomalies.length) {
        const clean = el('div', undefined, 'wc-clean-banner');
        clean.append(
          el('strong', 'No automated anti-slop findings or metric anomalies'),
          el('span', `Checked ${m.subjects.length} named ${m.subjects.length === 1 ? 'callable' : 'callables'} — no swallowed errors, copy-paste clones, complexity erosion (CC > 10), or deep nesting (≥ 4) detected.`),
        );
        triage.append(clean);
      } else {
        const list = el('div', undefined, 'wc-anomaly-list');
        for (const f of m.findings) {
          const row = el('article', undefined, 'wc-anomaly-row');
          const body = el('div', undefined, 'wc-anomaly-body');
          const h = el('div', undefined, 'wc-anomaly-head');
          h.append(el('span', `F${f.number} · ${f.severity.toUpperCase()}`, 'wc-solid-badge is-high'), el('strong', f.summary, 'wc-anomaly-summary'));
          body.append(h, el('p', f.correction, 'wc-anomaly-why'));
          const actions = el('div', undefined, 'wc-anomaly-actions');
          const loc = f.locations.map(parseFindingLoc).find((l) => l && l.path === m.path);
          if (loc) {
            actions.append(btn(`Jump L${loc.startLine}`, () => {
              focusRange = { startLine: loc.startLine, endLine: loc.endLine, side: loc.side, label: `F${f.number}` };
              renderMain();
            }, 'wc-jump-btn'));
          }
          row.append(body, actions);
          list.append(row);
        }
        for (const a of m.anomalies.slice(0, 8)) {
          const row = el('article', undefined, 'wc-anomaly-row');
          row.dataset.anomaly = a.badge;
          const body = el('div', undefined, 'wc-anomaly-body');
          const h = el('div', undefined, 'wc-anomaly-head');
          h.append(el('span', a.badge, a.tone === 'high' ? 'wc-solid-badge is-high' : 'wc-solid-badge is-medium'), el('strong', a.summary, 'wc-anomaly-summary'));
          body.append(h, el('p', a.why, 'wc-anomaly-why'));
          if (openWhy.has(a.id)) {
            const def = el('p', `${metricTitle(a.metric)} (review signal, distinct from F# findings): ${a.definition}`, 'wc-anomaly-def');
            body.append(def);
          }
          const actions = el('div', undefined, 'wc-anomaly-actions');
          if (a.subject?.startLine) {
            const sub = a.subject;
            actions.append(btn(`Jump L${sub.startLine}`, () => {
              metricScope = sub.key;
              focusRange = { startLine: sub.startLine!, endLine: sub.endLine ?? sub.startLine!, side: sub.side, label: sub.label };
              renderMain();
            }, 'wc-jump-btn'));
          }
          const whyBtn = btn('Why?', () => {
            if (openWhy.has(a.id)) openWhy.delete(a.id); else openWhy.add(a.id);
            renderMain();
          }, 'wc-why-btn');
          whyBtn.setAttribute('aria-expanded', String(openWhy.has(a.id)));
          actions.append(whyBtn);
          row.append(body, actions);
          list.append(row);
        }
        triage.append(list);
      }
      mainPane.append(triage);

      // 3. MEASUREMENTS card
      if (m.fileComparisons.length || m.subjects.length) {
        const activeScope = metricScope !== '__file__' && m.subjects.some((s) => s.key === metricScope) ? metricScope : '__file__';
        const changedMethods = m.subjects.filter((s) => s.changedCount > 0);
        const fileChangedCount = m.fileComparisons.filter((c) => (typeof c.delta === 'number' && c.delta !== 0) || (isAbsent(c.before) && c.after.status === 'measured') || (isAbsent(c.after) && c.before.status === 'measured')).length;

        const meas = el('section', undefined, 'wc-card');
        meas.dataset.viz = 'wc-measurements';
        const mHead = el('div', undefined, 'wc-meas-head');
        const lbl = el('label', 'Measurements', 'section-kicker');
        lbl.htmlFor = 'wc-metric-select';
        const select = el('select', undefined, 'wc-metric-select');
        select.id = 'wc-metric-select';

        const fileOpt = el('option', `File overview — ${m.path.split('/').pop()}${fileChangedCount ? ` (${fileChangedCount} changed)` : ''}`);
        fileOpt.value = '__file__';
        select.append(fileOpt);
        for (const sub of m.subjects) {
          const prefix = sub.scope === 'class' ? 'class' : 'fn';
          const lines = sub.startLine ? ` (L${sub.startLine}${sub.endLine && sub.endLine !== sub.startLine ? `–${sub.endLine}` : ''})` : '';
          const opt = el('option', `${prefix} ${sub.label}${lines}${sub.deltaSummary ? ` · ${sub.deltaSummary}` : ''}`);
          opt.value = sub.key;
          select.append(opt);
        }
        select.value = activeScope;
        select.addEventListener('change', () => {
          if (!isActive()) return;
          metricScope = select.value;
          const sub = m.subjects.find((s) => s.key === metricScope);
          focusRange = sub?.startLine ? { startLine: sub.startLine, endLine: sub.endLine ?? sub.startLine, side: sub.side, label: sub.label } : null;
          renderMain();
        });

        const summarySpan = el('span', `${m.subjects.length} ${m.subjects.length === 1 ? 'method' : 'methods'} · ${changedMethods.length} changed`, 'wc-meas-summary');
        mHead.append(lbl, select, summarySpan);
        meas.append(mHead);

        const body = el('div', undefined, 'wc-meas-body');
        if (activeScope === '__file__') {
          if (m.fileComparisons.length) body.append(renderMetricGrid(m.fileComparisons));
          else body.append(el('p', 'No file-level metrics recorded. Choose a method above to inspect its measurements.', 'muted'));
        } else {
          const sub = m.subjects.find((s) => s.key === activeScope);
          if (sub) body.append(renderMetricGrid(sub.comparisons));
        }

        if (changedMethods.length) {
          const strip = el('div', undefined, 'wc-changed-methods');
          strip.append(el('span', 'Changed methods', 'section-kicker'));
          for (const sub of changedMethods.slice(0, 8)) {
            const chip = el('button', undefined, activeScope === sub.key ? 'wc-method-chip is-active' : 'wc-method-chip');
            chip.type = 'button';
            chip.append(el('span', sub.label, 'wc-method-name'));
            if (sub.deltaSummary) {
              chip.append(el('span', ' · ', 'muted'), el('span', sub.deltaSummary, `wc-chip-${sub.deltaTone}`));
            }
            chip.addEventListener('click', () => {
              if (!isActive()) return;
              metricScope = sub.key;
              focusRange = sub.startLine ? { startLine: sub.startLine, endLine: sub.endLine ?? sub.startLine, side: sub.side, label: sub.label } : null;
              renderMain();
            });
            strip.append(chip);
          }
          body.append(strip);
        }
        meas.append(body);
        mainPane.append(meas);
      }
    }

    // 4. UNIFIED FILE DIFF card
    if (m.diff && m.diff.hunks.length) {
      const diffCard = el('section', undefined, 'wc-card');
      diffCard.dataset.viz = 'wc-file-diff';
      const dHead = el('div', undefined, 'wc-card-head');
      dHead.append(el('span', 'Unified file diff', 'section-kicker'));
      const dStats = el('div', undefined, 'wc-diff-stats');
      dStats.append(el('span', `+${m.diff.added}`, 'file-stat-add'), doc.createTextNode(' '), el('span', `-${m.diff.removed}`, 'file-stat-del'));
      dHead.append(dStats);
      diffCard.append(dHead);

      const code = el('div', undefined, 'wc-diff-code');
      code.setAttribute('aria-label', `Unified file diff for ${m.path}`);
      for (const hunk of m.diff.hunks) {
        const hRow = el('div', undefined, 'source-line diff-line diff-hunk');
        hRow.append(el('span', '', 'diff-num'), el('span', '', 'diff-num'), el('span', '', 'diff-marker'), el('span', hunk.header, 'line-text'));
        code.append(hRow);
        for (const line of hunk.lines) {
          const cls = line.type === 'add' ? 'diff-add' : line.type === 'del' ? 'diff-del' : 'diff-ctx';
          const ln = focusRange?.side === 'before' ? line.oldLine : line.newLine;
          const isHl = !!focusRange && ln !== undefined && ln >= focusRange.startLine && ln <= focusRange.endLine;
          const row = el('div', undefined, `source-line diff-line ${cls}${isHl ? ' highlight' : ''}`);
          row.append(
            el('span', line.oldLine !== undefined ? String(line.oldLine) : '', 'diff-num'),
            el('span', line.newLine !== undefined ? String(line.newLine) : '', 'diff-num'),
            el('span', line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' ', 'diff-marker'),
            el('span', line.text || ' ', 'line-text'),
          );
          code.append(row);
        }
      }
      diffCard.append(code);
      mainPane.append(diffCard);
      if (focusRange) scrollToDiffHighlight(code);
    }
  }

  renderSidebar();
  renderMain();
  return true;
}
