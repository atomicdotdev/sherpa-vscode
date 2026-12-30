import type {
  ReviewComparison, ReviewDisplay, ReviewFileDiff, ReviewFinding,
  ReviewIntentCard, ReviewLocation, UnsupportedLanguageSummary,
} from '../../../../src/shared/review';
import { metricHelp, metricLabel } from '../reviewInsights';

export const clip = (text: string, max: number): string => {
  const s = String(text || '');
  return s.length <= max ? s : `${s.slice(0, Math.max(1, max - 1))}…`;
};

export const titleCase = (text: string): string => {
  const s = String(text || '').replace(/_/g, ' ');
  return s ? s[0].toUpperCase() + s.slice(1) : '';
};

export const shortPath = (filePath: string): string => {
  const parts = filePath.split('/');
  return parts.length <= 2 ? filePath : `…/${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
};

export const isVaultPath = (p: string): boolean => p.startsWith('.vault/') || p.includes('/.vault/');

export function componentOf(filePath: string): string {
  const parts = filePath.split('/').filter(Boolean);
  if (parts.length <= 1) return 'root';
  if (['src', 'lib', 'app', 'packages', 'crates', 'webview', 'scripts', 'test', 'tests'].includes(parts[0]) && parts.length >= 3) {
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0];
}

export function isTestSupport(filePath: string, symbolId = ''): boolean {
  const lower = `${filePath} ${symbolId}`.toLowerCase();
  return /(^|\/)(test|tests|__tests__|spec|specs|fixtures?|mocks?|benches?)(\/|$)|\.(test|spec)\.[^.]+$/.test(lower);
}

export function subjectShortLabel(subject: string): string {
  const idx = subject.indexOf('#');
  if (idx < 0) return subject;
  let local = subject.slice(idx + 1);
  if (local.startsWith('function:')) local = local.slice(9);
  else if (local.startsWith('method:')) local = local.slice(7);
  else if (local.startsWith('class:')) local = local.slice(6);
  return local.replace(/:\d+$/, '');
}

export function parseFindingLocation(loc: string): { path: string; startLine: number; endLine: number; side: 'before' | 'after' } | null {
  const m = /^(.+):(\d+)[–-](\d+)\s*\((before|after)\)$/.exec(loc.trim());
  if (!m) return null;
  return { path: m[1], startLine: Number(m[2]), endLine: Number(m[3]), side: m[4] as 'before' | 'after' };
}

export type Bucket = { key: string; label: string; count: number; tone: 'danger' | 'amber' | 'green' | 'violet' | 'muted' };

export type HeroModel = {
  mode: string;
  filesCount: number;
  findingsTotal: number;
  severityBuckets: Bucket[];
  checkBuckets: Bucket[];
  criterionBuckets: Bucket[];
  riskRating?: string;
  riskCoverage?: string;
  unresolvedReferences?: number;
  unsupportedLanguages?: UnsupportedLanguageSummary;
};

const analysisOf = (s: ReviewDisplay) => s.sourceReview?.analysis ?? s.analysis;

export function buildHeroModel(s: ReviewDisplay): HeroModel {
  const sr = s.sourceReview;
  const a = analysisOf(s);
  const codePaths = s.paths.filter(p => !isVaultPath(p));

  const sevMap: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const f of s.findings) {
    if (f.severity in sevMap) sevMap[f.severity]++;
  }
  const severityBuckets: Bucket[] = [
    { key: 'critical', label: 'Critical', count: sevMap.critical, tone: 'danger' },
    { key: 'high', label: 'High', count: sevMap.high, tone: 'danger' },
    { key: 'medium', label: 'Medium', count: sevMap.medium, tone: 'amber' },
    { key: 'low', label: 'Low', count: sevMap.low, tone: 'violet' },
    { key: 'info', label: 'Info', count: sevMap.info, tone: 'muted' },
  ];

  const auditChecks = s.checks.filter(c => c.rule !== 'recorded-baseline');
  const checkBuckets: Bucket[] = [
    { key: 'completed', label: 'Completed', count: auditChecks.filter(c => c.status === 'completed').length, tone: 'green' },
    { key: 'skipped', label: 'Skipped', count: auditChecks.filter(c => c.status === 'skipped').length, tone: 'amber' },
    { key: 'error', label: 'Errors', count: auditChecks.filter(c => c.status === 'error').length, tone: 'danger' },
  ];

  let critMet = 0, critUnmet = 0, critPending = 0;
  if (sr && sr.stage !== 'replay') {
    const byCrit = new Map<string, string[]>();
    for (const card of sr.cards) {
      const list = byCrit.get(card.criterion) || [];
      list.push(card.outcome);
      byCrit.set(card.criterion, list);
    }
    for (const c of sr.criteria) {
      const outcomes = byCrit.get(c.id) || [];
      if (outcomes.includes('unmet')) critUnmet++;
      else if (outcomes.length > 0 && outcomes.every(o => o === 'met')) critMet++;
      else critPending++;
    }
  } else {
    for (const c of s.criteria) {
      if (c.assessment === 'unmet') critUnmet++;
      else if (c.declared === 'met') critMet++;
      else critPending++;
    }
  }
  const criterionBuckets: Bucket[] = [
    { key: 'unmet', label: 'Review unmet', count: critUnmet, tone: 'danger' },
    { key: 'unknown', label: 'Unverified / pending', count: critPending, tone: 'amber' },
    { key: 'met', label: sr?.reviewStatus === 'done' ? 'Assessed met' : 'Declared / assessed met', count: critMet, tone: sr?.reviewStatus === 'done' ? 'green' : 'violet' },
  ];

  return {
    mode: sr ? 'change' : s.parent ? 'view_comparison' : 'snapshot',
    filesCount: codePaths.length || s.paths.length,
    findingsTotal: s.findings.length,
    severityBuckets,
    checkBuckets,
    criterionBuckets,
    riskRating: a?.riskStatus === 'available' || s.risk.rating !== 'unknown' ? s.risk.rating : undefined,
    riskCoverage: a?.riskStatus === 'available' || s.risk.coverage !== 'unavailable' ? s.risk.coverage : undefined,
    unresolvedReferences: a?.impact?.unresolved ?? a?.riskModel?.facts.unresolvedReferences,
    unsupportedLanguages: a?.unsupportedLanguages,
  };
}

export type TraceIntentNode = {
  id: string; humanKey: string; title: string; description?: string; status: string; priority?: string; approved: boolean;
};
export type TraceCriterionNode = { id: string; shortLabel: string; intentId: string; text: string; outcome: 'met' | 'unmet' | 'pending' };
export type TraceTaskNode = { id: string; shortLabel: string; uidShort: string; label: string; text: string; status: string; intentId: string; criterionId?: string };
export type TraceFileNode = { id: string; path: string; writtenBy: string[]; taskIds: string[]; shared: boolean };
export type TraceFindingNode = { id: string; number: number; summary: string; severity: string; path?: string; line?: number };
export type TraceEdge = { from: string; to: string; kind: 'declares' | 'declares_task' | 'satisfied_by' | 'task_file' | 'in_file' | 'assesses_unmet' | 'related_not_verdict' };

export type ConformanceTraceModel = {
  intentCard: ReviewIntentCard;
  intents: TraceIntentNode[];
  criteria: TraceCriterionNode[];
  tasks: TraceTaskNode[];
  files: TraceFileNode[];
  findings: TraceFindingNode[];
  edges: TraceEdge[];
  tracedCriteriaCount: number;
  overlappingFiles: TraceFileNode[];
  omittedCriteria: number;
  omittedTasks: number;
  omittedFiles: number;
  omittedFindings: number;
};

const MAX_TRACE = 16;

export function buildConformanceTraceModel(s: ReviewDisplay): ConformanceTraceModel | null {
  const sr = s.sourceReview;
  const a = analysisOf(s);
  const hasSourceIntent = Boolean(sr && (sr.sourceUid || sr.sourceId || sr.criteria.length));
  if (!hasSourceIntent && !s.intents.length && !s.criteria.length && !(a?.tasks.length)) return null;

  const intentId = hasSourceIntent && sr
    ? (a?.intentCard?.id || `urn:atomic:intent:${sr.sourceUid}`)
    : (a?.intentCard?.id || (s.intents[0] ? s.intents[0].id : `view:${s.view}`));
  const intentCard: ReviewIntentCard = a?.intentCard || (hasSourceIntent && sr ? {
    id: intentId,
    humanKey: sr.sourceId,
    title: a?.title || `Review ${sr.sourceId}`,
    status: sr.sourceStatus,
  } : s.intents.length === 1 ? {
    id: s.intents[0].id,
    humanKey: s.intents[0].id,
    title: s.intents[0].title,
    status: s.intents[0].status,
  } : {
    id: `view:${s.view}`,
    humanKey: s.view,
    title: s.parent ? `${s.view} vs ${s.parent}` : `Draft view ${s.view}`,
    status: `${s.intents.length} ${s.intents.length === 1 ? 'intent' : 'intents'}`,
  });

  const intents: TraceIntentNode[] = hasSourceIntent && sr ? [{
    id: intentCard.id,
    humanKey: intentCard.humanKey,
    title: intentCard.title,
    description: intentCard.description,
    status: intentCard.status,
    priority: intentCard.priority,
    approved: sr.signature === 'verified',
  }] : s.intents.length ? s.intents.slice(0, MAX_TRACE).map(intent => ({
    id: intent.id,
    humanKey: intent.id,
    title: intent.title,
    status: intent.status,
    approved: false,
  })) : [{
    id: intentCard.id,
    humanKey: intentCard.humanKey,
    title: intentCard.title,
    description: intentCard.description,
    status: intentCard.status,
    priority: intentCard.priority,
    approved: false,
  }];

  const intentIdSet = new Set(intents.map(i => i.id));
  const fallbackIntentId = intents[0].id;
  const resolveIntentForCriterion = (rawIntent: string): string => {
    if (intentIdSet.has(rawIntent)) return rawIntent;
    const matched = intents.find(i => i.humanKey === rawIntent || rawIntent.endsWith(i.id));
    return matched ? matched.id : fallbackIntentId;
  };

  let allCriteria: TraceCriterionNode[];
  if (sr && sr.stage !== 'replay') {
    const cardByCrit = new Map<string, ('pending' | 'met' | 'unmet')[]>();
    for (const card of sr.cards) {
      const arr = cardByCrit.get(card.criterion) || [];
      arr.push(card.outcome);
      cardByCrit.set(card.criterion, arr);
    }
    allCriteria = sr.criteria.map((c, idx) => {
      const outcomes = cardByCrit.get(c.id) || [];
      const outcome: TraceCriterionNode['outcome'] = outcomes.includes('unmet') ? 'unmet' : (outcomes.length > 0 && outcomes.every(o => o === 'met')) ? 'met' : 'pending';
      return { id: c.id, shortLabel: `C${idx + 1}`, intentId: fallbackIntentId, text: c.text, outcome };
    });
  } else {
    allCriteria = s.criteria.map((c, idx) => {
      const outcome: TraceCriterionNode['outcome'] = c.assessment === 'unmet' ? 'unmet' : c.declared === 'met' ? 'met' : 'pending';
      return { id: c.id, shortLabel: `C${idx + 1}`, intentId: resolveIntentForCriterion(c.intent), text: c.text, outcome };
    });
  }

  const omittedCriteria = Math.max(0, allCriteria.length - MAX_TRACE);
  const criteria = allCriteria.slice(0, MAX_TRACE);
  const visibleCriteria = new Set(criteria.map(c => c.id));

  const edges: TraceEdge[] = [];
  for (const c of criteria) {
    edges.push({ from: c.intentId, to: c.id, kind: 'declares' });
  }

  const resolveSatisfies = (sat: string): string | undefined => {
    if (visibleCriteria.has(sat)) return sat;
    const short = sat.split(':').at(-1) || sat;
    const suffix = `-${short}`;
    return criteria.find(c => c.id === sat || c.id.split(':').at(-1) === short || c.id.endsWith(suffix))?.id;
  };

  const rawTasks = a?.tasks || [];
  const omittedTasks = Math.max(0, rawTasks.length - MAX_TRACE);
  const tasks: TraceTaskNode[] = [];
  const fileSet = new Set<string>();
  const taskFilePairs: [string, string, string][] = [];
  const taskIdsWithFiles = new Set<string>();
  const criteriaToTaskIds = new Map<string, Set<string>>();

  for (let i = 0; i < Math.min(rawTasks.length, MAX_TRACE); i++) {
    const t = rawTasks[i];
    const shortLabel = `T${i + 1}`;
    const rawUid = t.id.split(':').at(-1) || t.id;
    const uidShort = rawUid.length > 20 ? `${rawUid.slice(0, 18)}…` : rawUid;
    const matchedCids = t.satisfies.map(resolveSatisfies).filter((id): id is string => !!id);
    const taskIntentId = intentIdSet.has(t.label) ? t.label : fallbackIntentId;
    tasks.push({ id: t.id, shortLabel, uidShort, label: t.label, text: t.text, status: t.status, intentId: taskIntentId, criterionId: matchedCids[0] });
    if (!matchedCids.length) {
      edges.push({ from: taskIntentId, to: t.id, kind: 'declares_task' });
    } else {
      for (const cid of new Set(matchedCids)) {
        edges.push({ from: cid, to: t.id, kind: 'satisfied_by' });
        const set = criteriaToTaskIds.get(cid) || new Set<string>();
        set.add(t.id);
        criteriaToTaskIds.set(cid, set);
      }
    }
    // Strict task -> touchesFile links only (never blast all files onto every task/criterion).
    for (const f of t.files) {
      if (isVaultPath(f)) continue;
      fileSet.add(f);
      taskIdsWithFiles.add(t.id);
      taskFilePairs.push([t.id, shortLabel, f]);
    }
  }

  // If no tasks declared files, surface explicit criterion anchor paths (non-vault) or finding files.
  if (!rawTasks.length && sr) {
    for (const c of sr.criteria) {
      for (const anchor of c.anchors) {
        if (s.paths.includes(anchor) && !isVaultPath(anchor)) fileSet.add(anchor);
      }
    }
  }

  const linkedFindings: TraceFindingNode[] = [];
  for (const f of s.findings) {
    const locs = f.locations.map(parseFindingLocation).filter((x): x is NonNullable<typeof x> => !!x);
    for (const loc of locs) {
      if (!isVaultPath(loc.path)) fileSet.add(loc.path);
    }
    linkedFindings.push({
      id: `finding:F${f.number}`,
      number: f.number,
      summary: f.summary,
      severity: f.severity,
      path: locs[0]?.path,
      line: locs[0]?.startLine,
    });
  }

  const writersByPath = new Map<string, { shortLabels: string[]; taskIds: string[] }>();
  for (const [tid, shortLabel, fpath] of taskFilePairs) {
    const entry = writersByPath.get(fpath) || { shortLabels: [], taskIds: [] };
    if (!entry.taskIds.includes(tid)) {
      entry.taskIds.push(tid);
      entry.shortLabels.push(shortLabel);
    }
    writersByPath.set(fpath, entry);
  }

  const sortedFiles = [...fileSet].sort((x, y) => {
    const wx = writersByPath.get(x)?.taskIds.length ?? 0;
    const wy = writersByPath.get(y)?.taskIds.length ?? 0;
    return Number(wy >= 2) - Number(wx >= 2) || x.localeCompare(y);
  });
  const omittedFiles = Math.max(0, sortedFiles.length - MAX_TRACE);
  const files: TraceFileNode[] = sortedFiles.slice(0, MAX_TRACE).map(p => {
    const w = writersByPath.get(p);
    const writtenBy = w?.shortLabels || [];
    const taskIds = w?.taskIds || [];
    return { id: `trace-file:${p}`, path: p, writtenBy, taskIds, shared: writtenBy.length >= 2 };
  });
  const visibleFiles = new Set(files.map(f => f.path));

  const seenTaskFile = new Set<string>();
  for (const [tid, , fpath] of taskFilePairs) {
    const k = `${tid}\0${fpath}`;
    if (!visibleFiles.has(fpath) || seenTaskFile.has(k)) continue;
    seenTaskFile.add(k);
    edges.push({ from: tid, to: `trace-file:${fpath}`, kind: 'task_file' });
  }

  const omittedFindings = Math.max(0, linkedFindings.length - MAX_TRACE);
  const findings = linkedFindings.slice(0, MAX_TRACE);
  const visibleFindings = new Set(findings.map(f => f.id));

  for (const f of s.findings) {
    const fid = `finding:F${f.number}`;
    if (!visibleFindings.has(fid)) continue;
    const seenPaths = new Set<string>();
    for (const loc of f.locations.map(parseFindingLocation).filter((x): x is NonNullable<typeof x> => !!x)) {
      if (visibleFiles.has(loc.path) && !seenPaths.has(loc.path)) {
        seenPaths.add(loc.path);
        edges.push({ from: `trace-file:${loc.path}`, to: fid, kind: 'in_file' });
      }
    }
  }

  const tracedCriteriaCount = criteria.filter(c => {
    const linked = criteriaToTaskIds.get(c.id);
    if (!linked?.size) return false;
    for (const tid of linked) {
      if (taskIdsWithFiles.has(tid)) return true;
    }
    return false;
  }).length;

  const overlappingFiles = files
    .filter(f => f.shared)
    .sort((x, y) => y.writtenBy.length - x.writtenBy.length || x.path.localeCompare(y.path));

  return {
    intentCard, intents, criteria, tasks, files, findings, edges,
    tracedCriteriaCount, overlappingFiles,
    omittedCriteria, omittedTasks, omittedFiles, omittedFindings,
  };
}

export type RiskGauge = {
  id: string; label: string; unit: string;
  value?: number; moderate?: number; high?: number;
  status: 'low' | 'medium' | 'high' | 'unavailable';
  note: string;
};

export function buildRiskGaugesModel(s: ReviewDisplay): { profileName: string; gauges: RiskGauge[] } | null {
  const rm = analysisOf(s)?.riskModel;
  if (!rm) return null;
  const { profile, facts } = rm;
  const mk = (id: string, label: string, unit: string, value: number | undefined, moderate: number | undefined, high: number | undefined, note: string): RiskGauge => {
    const status: RiskGauge['status'] = value === undefined ? 'unavailable'
      : (high !== undefined && value >= high) ? 'high'
      : (moderate !== undefined && value >= moderate) ? 'medium'
      : 'low';
    return { id, label, unit, value, moderate, high, status, note };
  };

  const publicChurn = facts.publicChurn ?? facts.publicGrowth;
  const existingFn = facts.existingProductionFunctions ?? 0;
  const testFn = facts.testSupportFunctions ?? 0;
  const outsideCallers = facts.outsideChangeCallers ?? 0;
  const sigChanges = facts.signatureChanges ?? 0;

  return {
    profileName: profile.name || 'default',
    gauges: [
      mk(
        'production-functions', 'Changed production functions', 'functions',
        facts.productionFunctions, profile.moderateFunctions, profile.broadFunctions,
        `${existingFn} modified existing, ${testFn} test/support excluded`,
      ),
      mk(
        'production-files', 'Touched production files', 'files',
        facts.productionPathsCount, profile.moderateFiles, profile.broadFiles,
        `${facts.componentsCount} component(s) touched`,
      ),
      mk(
        'components', 'Touched components', 'components',
        facts.componentsCount, 2, Math.max(profile.broadComponents, profile.apiComponents),
        facts.components?.length ? facts.components.join(', ') : `${facts.componentsCount} production component(s)`,
      ),
      mk(
        'existing-callers', 'Production consumers of modified declarations', 'callers',
        facts.existingProductionCallers, profile.moderateCallers, profile.propagationCallers,
        `${facts.existingCallerFiles} caller file(s), ${outsideCallers} outside changed files`,
      ),
      mk(
        'public-churn', 'Declared public surface churn', 'units',
        publicChurn, 1, profile.apiGrowth,
        publicChurn !== undefined ? `${sigChanges} modified production signature(s)` : 'Surface measurements unavailable for part of scope',
      ),
      mk(
        'dependency-growth', 'Declared dependency fan-out growth', 'units',
        facts.dependencyGrowth, 1, undefined,
        facts.dependencyGrowth !== undefined ? 'Sum of positive module fan-out deltas' : 'Dependency measurements unavailable',
      ),
    ],
  };
}

export type BulletGeometry = { below: number; moderate: number; high: number; position?: number; labels: { at: number; text: string }[] };

/** Every measure shares one frame, so the markers compare down a column: the moderate line sits at 40% of the bar
 * and the high line at 80%, whatever the thresholds are. A value keeps its proportion inside its own band. */
export function bulletGeometry(g: RiskGauge): BulletGeometry {
  const { moderate: m, high: h, value: v } = g;
  const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
  if (h !== undefined && (m === undefined || h <= m)) {
    // One threshold for both levels: there is no moderate band.
    return { below: 80, moderate: 0, high: 20, labels: [{ at: 80, text: String(h) }],
      position: v === undefined ? undefined : round(v < h ? v / h * 80 : 80 + (v - h) / h * 20) };
  }
  if (m !== undefined && h !== undefined) {
    return { below: 40, moderate: 40, high: 20, labels: [{ at: 40, text: String(m) }, { at: 80, text: String(h) }],
      position: v === undefined ? undefined : round(v < m ? v / m * 40 : v < h ? 40 + (v - m) / (h - m) * 40 : 80 + (v - h) / h * 20) };
  }
  if (m !== undefined) {
    // The policy has no high threshold: the moderate band runs to the end.
    return { below: 40, moderate: 60, high: 0, labels: [{ at: 40, text: String(m) }],
      position: v === undefined ? undefined : round(v < m ? v / m * 40 : 40 + (v - m) / m * 60) };
  }
  return { below: 100, moderate: 0, high: 0, labels: [], position: undefined };
}

/** Measures that crossed a line first, then the rest in their recorded order. */
export function sortGaugesForReview(gauges: RiskGauge[]): RiskGauge[] {
  const rank: Record<RiskGauge['status'], number> = { high: 0, medium: 1, low: 2, unavailable: 3 };
  return gauges.map((gauge, index) => ({ gauge, index })).sort((a, b) => rank[a.gauge.status] - rank[b.gauge.status] || a.index - b.index).map(entry => entry.gauge);
}

export type RiskReason = { id: string; level: string; title: string; reason: string; specifics?: string; tab?: 'audits' | 'metrics' | 'impact'; action?: string };

const riskRuleCopy: Record<string, { title: string; tab: RiskReason['tab']; action: string }> = {
  'risk.consumer-review': { title: 'Existing callers depend on what changed', tab: 'impact', action: 'See callers in Blast radius' },
  'risk.dependency-growth': { title: 'Declared dependencies grew', tab: 'metrics', action: 'See the measurement in Metrics' },
  'risk.module-contract-change': { title: 'Imports or module-level declarations changed', tab: 'audits', action: 'Open the diff in Audits' },
  'risk.public-contract-churn': { title: 'Public surface changed', tab: 'metrics', action: 'See the measurement in Metrics' },
};
const listed = (items: string[], limit = 3) => items.length > limit ? `${items.slice(0, limit).join(', ')} and ${items.length - limit} more` : items.join(', ');

/** Why the risk rating is what it is: the rules the backend reports as triggered, in its order and with its own reason.
 * Specifics are added only from recorded callers and measurements. An unknown rule is shown by its id, never dropped. */
export function buildRiskReasonsModel(s: ReviewDisplay): RiskReason[] {
  const a = analysisOf(s);
  if (!a?.drivers?.length) return [];
  return a.drivers.map(driver => {
    const copy = riskRuleCopy[driver.id];
    let specifics: string | undefined;
    if (driver.id === 'risk.consumer-review') {
      const callers = [...new Set((a.impact?.callersAfter || []).map(c => c.caller.split('#')[0]).filter(Boolean))];
      if (callers.length) specifics = `Callers: ${listed(callers)}`;
    } else if (driver.id === 'risk.dependency-growth') {
      const grown = (a.comparisons || []).filter(c => c.metric === 'dependency_fan_out' && c.before.status === 'measured' && c.after.status === 'measured'
        && typeof c.before.value === 'number' && typeof c.after.value === 'number' && c.after.value > c.before.value)
        .map(c => ({ text: `${c.path}: ${c.before.value} to ${c.after.value}`, delta: (c.after.value as number) - (c.before.value as number) }));
      // Shown only when these measurements add up to the growth the rule counted, so the two never disagree.
      const counted = a.riskModel?.facts.dependencyGrowth;
      if (grown.length && counted !== undefined && grown.reduce((sum, g) => sum + g.delta, 0) === counted) specifics = listed(grown.map(g => g.text));
    }
    const plain = driver.id.replace(/^risk\./, '').replace(/[-_]+/g, ' ').trim();
    return { id: driver.id, level: driver.level, title: copy?.title || (plain ? plain[0].toUpperCase() + plain.slice(1) : driver.id),
      reason: driver.reason, specifics, tab: copy?.tab, action: copy?.action };
  });
}

/** Changed code files that no task links to. The vault and excluded paths are not code and are left out. */
export function unlinkedChangedFiles(s: ReviewDisplay, linkedPaths: string[]): { path: string; added: number; removed: number }[] {
  const skip = new Set([...(s.excludedPaths || []), ...linkedPaths]);
  return (analysisOf(s)?.fileDiffs || [])
    .filter(diff => !skip.has(diff.path) && diff.path !== '.vault' && !diff.path.startsWith('.vault/'))
    .map(diff => ({ path: diff.path, added: diff.added, removed: diff.removed }));
}

export type TreemapTile = {
  path: string; label: string; component: string; status: string;
  weight: number; findingsCount: number; maxSeverity: string; changedFunctions: number;
  added?: number; removed?: number; linesChanged?: number;
};

export type TreemapModel = {
  componentCount: number;
  components: string[];
  totalFiles: number;
  totalLinesChanged: number;
  omittedFiles: number;
  tiles: TreemapTile[];
};

const SEV_RANK: Record<string, number> = { info: 1, low: 2, medium: 3, high: 4, critical: 5 };
const MAX_TREEMAP_FILES = 24;

export function buildTreemapModel(s: ReviewDisplay): TreemapModel | null {
  const a = analysisOf(s);
  const files = new Map<string, { status: string; codeLines: number; obsCount: number; findingsCount: number; maxSev: number; maxSevName: string; changedFunctions: number; added?: number; removed?: number }>();
  const touch = (p: string) => {
    let acc = files.get(p);
    if (!acc) { acc = { status: 'modified', codeLines: 0, obsCount: 0, findingsCount: 0, maxSev: 0, maxSevName: 'none', changedFunctions: 0 }; files.set(p, acc); }
    return acc;
  };
  for (const p of s.paths) {
    if (!isVaultPath(p)) touch(p);
  }
  for (const diff of a?.fileDiffs || []) {
    if (isVaultPath(diff.path)) continue;
    const acc = touch(diff.path);
    acc.added = diff.added;
    acc.removed = diff.removed;
  }
  for (const m of a?.comparisons || []) {
    if (isVaultPath(m.path)) continue;
    const acc = touch(m.path);
    acc.obsCount++;
    if (m.before.status === 'not_applicable' && /file is absent/i.test(m.before.reason || '') && m.after.status === 'measured') acc.status = 'added';
    else if (m.after.status === 'not_applicable' && /file is absent/i.test(m.after.reason || '') && m.before.status === 'measured') acc.status = 'removed';
    if (m.metric === 'method_length' || m.metric === 'class_length') {
      const v = m.after.status === 'measured' ? (m.after.value ?? 0) : m.before.status === 'measured' ? (m.before.value ?? 0) : 0;
      acc.codeLines += v;
    }
  }
  for (const f of s.findings) {
    const rank = SEV_RANK[f.severity] || 1;
    const seen = new Set<string>();
    for (const loc of f.locations.map(parseFindingLocation).filter((x): x is NonNullable<typeof x> => !!x)) {
      if (isVaultPath(loc.path) || seen.has(loc.path)) continue;
      seen.add(loc.path);
      const acc = touch(loc.path);
      acc.findingsCount++;
      if (rank > acc.maxSev) { acc.maxSev = rank; acc.maxSevName = f.severity; }
    }
  }
  for (const fn of a?.impact?.functions || []) {
    const loc = fn.after || fn.before;
    if (loc && !isVaultPath(loc.path)) touch(loc.path).changedFunctions++;
  }
  if (!files.size) return null;
  let totalLinesChanged = 0;
  const rawTiles: TreemapTile[] = [...files.entries()].map(([p, acc]) => {
    const comp = componentOf(p);
    const linesChanged = acc.added !== undefined && acc.removed !== undefined ? acc.added + acc.removed : undefined;
    if (linesChanged !== undefined) totalLinesChanged += linesChanged;
    const weight = linesChanged !== undefined && linesChanged > 0
      ? linesChanged
      : acc.codeLines > 0
        ? acc.codeLines
        : Math.max(1, acc.obsCount) * 10 + acc.findingsCount * 15;
    return {
      path: p,
      label: shortPath(p),
      component: comp,
      status: acc.status,
      weight,
      findingsCount: acc.findingsCount,
      maxSeverity: acc.maxSevName,
      changedFunctions: acc.changedFunctions,
      ...(acc.added !== undefined ? { added: acc.added } : {}),
      ...(acc.removed !== undefined ? { removed: acc.removed } : {}),
      ...(linesChanged !== undefined ? { linesChanged } : {}),
    };
  });

  // Group components by total weight descending so largest component leads the stacked bar cleanly.
  const compWeight = new Map<string, number>();
  for (const t of rawTiles) compWeight.set(t.component, (compWeight.get(t.component) ?? 0) + t.weight);
  const components = [...compWeight.keys()].sort((aComp, bComp) => (compWeight.get(bComp) ?? 0) - (compWeight.get(aComp) ?? 0) || aComp.localeCompare(bComp));
  const compOrder = new Map(components.map((c, idx) => [c, idx]));

  const tiles = rawTiles.sort((x, y) =>
    (compOrder.get(x.component) ?? 99) - (compOrder.get(y.component) ?? 99)
    || y.weight - x.weight
    || y.changedFunctions - x.changedFunctions
    || x.path.localeCompare(y.path));
  const totalFiles = tiles.length;
  return {
    componentCount: components.length,
    components,
    totalFiles,
    totalLinesChanged,
    omittedFiles: Math.max(0, totalFiles - MAX_TREEMAP_FILES),
    tiles: tiles.slice(0, MAX_TREEMAP_FILES),
  };
}

export function squarifyTreemap<T extends { weight: number }>(items: T[], x: number, y: number, w: number, h: number): { item: T; x: number; y: number; w: number; h: number }[] {
  const rects: { item: T; x: number; y: number; w: number; h: number }[] = [];
  const total = items.reduce((s, it) => s + Math.max(1, it.weight), 0);
  if (!total || w <= 0 || h <= 0) return rects;
  const scaled = items.map(it => ({ item: it, area: (Math.max(1, it.weight) / total) * w * h }));
  let rx = x, ry = y, rw = w, rh = h, idx = 0;
  while (idx < scaled.length) {
    const horizontal = rw >= rh;
    const side = horizontal ? rh : rw;
    let row = [scaled[idx++]], rowArea = row[0].area;
    const worst = (arr: typeof row, area: number) => {
      const s2 = side * side;
      let maxR = 0;
      for (const it of arr) {
        const r = Math.max((s2 * it.area) / (area * area), (area * area) / (s2 * it.area));
        if (r > maxR) maxR = r;
      }
      return maxR;
    };
    while (idx < scaled.length) {
      const next = scaled[idx];
      const nextRow = [...row, next];
      const nextArea = rowArea + next.area;
      if (worst(nextRow, nextArea) <= worst(row, rowArea)) { row = nextRow; rowArea = nextArea; idx++; }
      else break;
    }
    const thickness = side > 0 ? rowArea / side : 0;
    let offset = 0;
    for (const it of row) {
      const len = thickness > 0 ? it.area / thickness : 0;
      if (horizontal) rects.push({ item: it.item, x: rx, y: ry + offset, w: thickness, h: len });
      else rects.push({ item: it.item, x: rx + offset, y: ry, w: len, h: thickness });
      offset += len;
    }
    if (horizontal) { rx += thickness; rw = Math.max(0, rw - thickness); }
    else { ry += thickness; rh = Math.max(0, rh - thickness); }
  }
  return rects;
}

export type MetricDeltaRow = {
  subject: string; path: string; line?: number;
  before?: number; after?: number; delta?: number;
  status: 'delta' | 'new' | 'removed' | 'unavailable';
};
export type MetricDeltaSeries = {
  metricId: string; title: string; unit: string;
  totalRows: number; changedRows: number; unavailableRows: number; omittedRows: number;
  rows: MetricDeltaRow[];
};

const MAX_METRIC_ROWS = 12;
const METRIC_UNIT: Record<string, string> = {
  method_length: 'lines', class_length: 'lines', duplicated_tokens: 'tokens',
};

export function buildMetricDeltaSeries(s: ReviewDisplay): MetricDeltaSeries[] {
  const a = analysisOf(s);
  if (!a || !a.comparisons.length) return [];
  const byMetric = new Map<string, ReviewComparison[]>();
  for (const m of a.comparisons) {
    const arr = byMetric.get(m.metric) || [];
    arr.push(m);
    byMetric.set(m.metric, arr);
  }
  const series: MetricDeltaSeries[] = [];
  for (const [metricId, items] of byMetric.entries()) {
    const def = a.metricDefinitions?.find(d => d.metric === metricId);
    let changedRows = 0, unavailableRows = 0;
    const rows: MetricDeltaRow[] = items.map(m => {
      const before = m.before.status === 'measured' ? m.before.value : undefined;
      const after = m.after.status === 'measured' ? m.after.value : undefined;
      const beforeAbsent = m.before.status === 'not_applicable';
      const afterAbsent = m.after.status === 'not_applicable';
      let status: MetricDeltaRow['status'];
      if (typeof m.delta === 'number') {
        if (m.delta !== 0) changedRows++;
        status = 'delta';
      } else if (beforeAbsent && after !== undefined) {
        changedRows++; status = 'new';
      } else if (afterAbsent && before !== undefined) {
        changedRows++; status = 'removed';
      } else {
        unavailableRows++; status = 'unavailable';
      }
      return {
        subject: subjectShortLabel(m.subject),
        path: m.path,
        line: m.afterLocation?.startLine ?? m.beforeLocation?.startLine,
        before, after, delta: m.delta, status,
      };
    });
    const score = (r: MetricDeltaRow): [number, number] => {
      if (r.status === 'delta' && r.delta) return [0, -Math.abs(r.delta)];
      if (r.status === 'new') return [1, -(r.after ?? 0)];
      if (r.status === 'removed') return [2, -(r.before ?? 0)];
      if (r.status === 'delta') return [3, -(r.after ?? 0)];
      return [4, 0];
    };
    rows.sort((x, y) => {
      const [sx0, sx1] = score(x), [sy0, sy1] = score(y);
      return sx0 - sy0 || sx1 - sy1 || x.path.localeCompare(y.path) || x.subject.localeCompare(y.subject);
    });
    const totalRows = rows.length;
    series.push({
      metricId,
      title: def?.title || metricLabel(metricId),
      unit: def?.unit || METRIC_UNIT[metricId] || 'count',
      totalRows,
      changedRows,
      unavailableRows,
      omittedRows: Math.max(0, totalRows - MAX_METRIC_ROWS),
      rows: rows.slice(0, MAX_METRIC_ROWS),
    });
  }
  series.sort((x, y) => y.changedRows - x.changedRows || y.totalRows - x.totalRows || x.metricId.localeCompare(y.metricId));
  return series;
}

/* Audits (Anti-Slop) file triage, metric scopes, and deterministic anomaly detectors */
export type MetricSubjectScope = {
  key: string; scope: 'function' | 'class'; label: string;
  startLine?: number; endLine?: number; side: 'before' | 'after';
  comparisons: ReviewComparison[];
  values: Record<string, { before?: number; after?: number; delta?: number }>;
  isAnonymous: boolean; growthScore: number; changedCount: number; deltaSummary: string;
};

export type FileAnomaly = {
  id: string; rank: number; tone: 'high' | 'medium'; badge: string;
  metric: string; summary: string; why: string; definition: string;
  subject?: MetricSubjectScope;
};

export type FileTriageEntry = {
  path: string;
  findings: ReviewFinding[];
  fileComparisons: ReviewComparison[];
  subjects: MetricSubjectScope[];
  anomalies: FileAnomaly[];
  diff?: ReviewFileDiff;
};

const FILE_LEVEL_METRICS = new Set(['duplicated_tokens', 'public_surface', 'dependency_fan_out']);
const SHORT_METRIC: Record<string, string> = {
  method_length: 'lines', parameter_count: 'params', nesting_depth: 'nesting',
  cyclomatic_complexity: 'complexity', class_length: 'lines', method_count: 'methods', class_complexity: 'complexity',
};

const isAbsentMeasurement = (m: ReviewComparison['before']): boolean =>
  m.status === 'not_applicable' && /file is absent|subject is not present/i.test(m.reason || '');

export function buildFileTriageEntries(s: ReviewDisplay): FileTriageEntry[] {
  const a = analysisOf(s);
  const diffsByPath = new Map((a?.fileDiffs || []).map(d => [d.path, d]));
  const defsByMetric = new Map((a?.metricDefinitions || []).map(d => [d.metric, d]));
  const paths = [...new Set([
    ...s.paths.filter(p => !isVaultPath(p)),
    ...(a?.comparisons || []).map(m => m.path).filter(p => !isVaultPath(p)),
    ...s.findings.flatMap(f => f.locations.map(parseFindingLocation).filter((x): x is NonNullable<typeof x> => !!x).map(l => l.path)).filter(p => !isVaultPath(p)),
  ])];

  const entries: FileTriageEntry[] = paths.map(filePath => {
    const fileFindings = s.findings.filter(f => f.locations.some(l => parseFindingLocation(l)?.path === filePath));
    const comps = (a?.comparisons || []).filter(m => m.path === filePath);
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

    const subjectsAll: MetricSubjectScope[] = [...bySubject.values()].map(sub => {
      sub.comparisons.sort((x, y) => x.metric.localeCompare(y.metric));
      let growthScore = 0, changedCount = 0, isNew = false, isRemoved = false;
      const deltaParts: string[] = [];
      const values: MetricSubjectScope['values'] = {};
      for (const m of sub.comparisons) {
        const before = m.before.status === 'measured' ? m.before.value : undefined;
        const after = m.after.status === 'measured' ? m.after.value : undefined;
        const delta = m.delta;
        values[m.metric] = { before, after, delta };
        const shortName = SHORT_METRIC[m.metric] || m.metric.replace(/_/g, ' ');
        if (typeof delta === 'number' && delta !== 0) {
          changedCount++;
          if (delta > 0) growthScore += delta;
          deltaParts.push(`${delta > 0 ? '+' : ''}${delta} ${shortName}`);
        } else if (isAbsentMeasurement(m.before) && after !== undefined) {
          changedCount++; isNew = true;
        } else if (isAbsentMeasurement(m.after) && before !== undefined) {
          changedCount++; isRemoved = true;
        }
      }
      return {
        ...sub,
        values,
        isAnonymous: sub.label.includes('<anonymous@'),
        growthScore,
        changedCount,
        deltaSummary: deltaParts.length ? deltaParts.slice(0, 2).join(', ') : isNew ? 'new' : isRemoved ? 'removed' : '',
      };
    });

    // Hide routine <anonymous@...> callbacks unless they cross a notable anomaly threshold.
    const subjects = subjectsAll.filter(sub => {
      if (!sub.isAnonymous) return true;
      const cc = sub.values.cyclomatic_complexity?.after ?? 0;
      const nd = sub.values.nesting_depth?.after ?? 0;
      const len = sub.values.method_length?.after ?? 0;
      const pc = sub.values.parameter_count?.after ?? 0;
      return cc > 10 || nd >= 4 || len >= 40 || pc >= 6;
    }).sort((x, y) => y.growthScore - x.growthScore || y.changedCount - x.changedCount || (x.startLine ?? 0) - (y.startLine ?? 0) || x.label.localeCompare(y.label));

    fileComparisons.sort((x, y) => x.metric.localeCompare(y.metric));

    const defOf = (metric: string): string => {
      const d = defsByMetric.get(metric);
      return d ? `${d.definition} ${d.interpretation}` : (metricHelp[metric] || 'Native source-syntax measurement.');
    };

    const anomalies: FileAnomaly[] = [];
    for (const m of fileComparisons) {
      const after = m.after.status === 'measured' ? m.after.value : undefined;
      const d = m.delta;
      const isNew = isAbsentMeasurement(m.before) && after !== undefined;
      if (m.metric === 'duplicated_tokens' && after !== undefined && after > 0) {
        anomalies.push({
          id: `${filePath}:dup`, rank: after >= 80 ? 0 : 1, tone: after >= 80 ? 'high' : 'medium', badge: 'Duplication',
          metric: m.metric, summary: `${after} duplicated tokens in changed code`,
          why: 'Repeated token windows often indicate copy-pasted helpers instead of reusing existing utilities.',
          definition: defOf(m.metric),
        });
      } else if (m.metric === 'public_surface' && after !== undefined && ((d !== undefined && d >= 5) || (isNew && after >= 15))) {
        anomalies.push({
          id: `${filePath}:api`, rank: 3, tone: 'medium', badge: 'API sprawl',
          metric: m.metric, summary: d !== undefined && d >= 5 ? `Public surface grew by +${d} (now ${after} exports)` : `Large public surface: ${after} exported bindings`,
          why: 'Wide exported surfaces enlarge the compatibility contract. Verify internal helpers are not unnecessarily exported.',
          definition: defOf(m.metric),
        });
      } else if (m.metric === 'dependency_fan_out' && after !== undefined && ((d !== undefined && d >= 4) || after >= 15)) {
        anomalies.push({
          id: `${filePath}:dep`, rank: 3, tone: 'medium', badge: 'Coupling',
          metric: m.metric, summary: d !== undefined && d >= 4 ? `Dependencies grew by +${d} (now ${after})` : `High dependency fan-out: ${after} imports`,
          why: 'Many imports increase change coupling and hallucinated-dependency risk. Confirm every import is needed.',
          definition: defOf(m.metric),
        });
      }
    }

    for (const sub of subjects) {
      const v = sub.values;
      const cc = v.cyclomatic_complexity;
      if (cc?.after !== undefined && (cc.after > 10 || (cc.delta !== undefined && cc.delta >= 4))) {
        anomalies.push({
          id: `${sub.key}:cc`, rank: cc.after >= 15 ? 0 : 1, tone: cc.after >= 15 ? 'high' : 'medium', badge: 'Complexity',
          metric: 'cyclomatic_complexity',
          summary: `${sub.label}: cyclomatic complexity ${cc.after}${cc.delta ? ` (${cc.delta > 0 ? '+' : ''}${cc.delta})` : ''}`,
          why: 'High branching concentration (CC > 10) signals complexity erosion or defensive bloat — verify every branch is needed.',
          definition: defOf('cyclomatic_complexity'), subject: sub,
        });
      }
      const nd = v.nesting_depth;
      if (nd?.after !== undefined && (nd.after >= 4 || (nd.delta !== undefined && nd.delta >= 2 && nd.after >= 3))) {
        anomalies.push({
          id: `${sub.key}:nd`, rank: nd.after >= 5 ? 0 : 2, tone: nd.after >= 5 ? 'high' : 'medium', badge: 'Deep nesting',
          metric: 'nesting_depth',
          summary: `${sub.label}: nesting depth ${nd.after}${nd.delta ? ` (${nd.delta > 0 ? '+' : ''}${nd.delta})` : ''}`,
          why: 'Deep control-flow nesting obscures unhappy paths and error handling. Consider early returns or flattening.',
          definition: defOf('nesting_depth'), subject: sub,
        });
      }
      const len = v.method_length;
      if (len?.after !== undefined && (len.after >= 50 || (len.delta !== undefined && len.delta >= 25))) {
        anomalies.push({
          id: `${sub.key}:len`, rank: len.after >= 100 ? 1 : 2, tone: len.after >= 100 ? 'high' : 'medium', badge: 'Long function',
          metric: 'method_length',
          summary: `${sub.label}: ${len.after} code lines${len.delta ? ` (${len.delta > 0 ? '+' : ''}${len.delta})` : ''}`,
          why: 'Long function bodies increase review burden and often bundle unrelated responsibilities.',
          definition: defOf('method_length'), subject: sub,
        });
      }
      const pc = v.parameter_count;
      if (pc?.after !== undefined && (pc.after >= 6 || (pc.delta !== undefined && pc.delta >= 3))) {
        anomalies.push({
          id: `${sub.key}:pc`, rank: 3, tone: 'medium', badge: 'Wide signature',
          metric: 'parameter_count',
          summary: `${sub.label}: ${pc.after} parameters${pc.delta ? ` (${pc.delta > 0 ? '+' : ''}${pc.delta})` : ''}`,
          why: 'Many positional parameters make call sites fragile. Confirm all inputs belong together.',
          definition: defOf('parameter_count'), subject: sub,
        });
      }
      const clsCc = v.class_complexity;
      if (clsCc?.after !== undefined && clsCc.after >= 30) {
        anomalies.push({
          id: `${sub.key}:cls`, rank: 2, tone: 'medium', badge: 'God class',
          metric: 'class_complexity',
          summary: `${sub.label}: aggregate class complexity ${clsCc.after}`,
          why: 'Cumulative complexity concentrated inside one class makes safe modification harder.',
          definition: defOf('class_complexity'), subject: sub,
        });
      }
    }
    anomalies.sort((x, y) => x.rank - y.rank || x.summary.localeCompare(y.summary));
    return { path: filePath, findings: fileFindings, fileComparisons, subjects, anomalies, diff: diffsByPath.get(filePath) };
  });

  entries.sort((x, y) => y.findings.length - x.findings.length || y.anomalies.length - x.anomalies.length || x.path.localeCompare(y.path));
  return entries;
}

/* Direct-Call Blast Radius Graph model (Sugiyama-style left-to-right with stable coordinates) */
export type CallFlowNode = {
  id: string; label: string; path: string; component: string; testSupport: boolean;
  change: string; signatureChanged: boolean; hasIssue: boolean; sides: string[];
  startLine?: number; endLine?: number;
};

export type CallFlowEdge = {
  from: string; to: string; side: 'before' | 'after' | 'both';
  status: 'removed_target' | 'inaccessible' | 'contract_issue' | 'removed_edge' | 'added_edge' | 'compatible';
  label: string; configurationDependent: boolean;
};

export type CallFlowModel = {
  callers: CallFlowNode[];
  changed: CallFlowNode[];
  callees: CallFlowNode[];
  edges: CallFlowEdge[];
  checkedContracts: number;
  compatibleContracts: number;
  issueCount: number;
  unresolvedReferences?: number;
  omittedCallers: number;
  omittedChanged: number;
  omittedCallees: number;
};

const MAX_CALL_NODES = 18;

export function buildCallFlowModel(s: ReviewDisplay): CallFlowModel | null {
  const impact = analysisOf(s)?.impact;
  if (!impact) return null;
  if (!impact.functions.length && !impact.callersBefore.length && !impact.callersAfter.length && !impact.calleesAfter.length) return null;

  const issueSymbols = new Set<string>();
  const issueFunctions = new Set<string>();
  for (const issue of impact.issues) {
    issueSymbols.add(issue.function);
    issueFunctions.add(issue.function);
  }

  const changedMap = new Map<string, CallFlowNode>();
  for (const fn of impact.functions) {
    const loc: ReviewLocation | undefined = fn.after || fn.before;
    const p = loc?.path || '';
    const sides: string[] = [];
    if (fn.before) sides.push('before');
    if (fn.after) sides.push('after');
    changedMap.set(fn.id, {
      id: fn.id,
      label: subjectShortLabel(fn.id),
      path: p,
      component: componentOf(p),
      testSupport: isTestSupport(p, fn.id),
      change: fn.change,
      signatureChanged: fn.signatureChanged,
      hasIssue: issueSymbols.has(fn.id),
      sides,
      startLine: loc?.startLine,
      endLine: loc?.endLine,
    });
  }

  const callerMap = new Map<string, CallFlowNode>();
  const calleeMap = new Map<string, CallFlowNode>();
  type EdgeAcc = { before: boolean; after: boolean; targetPresent: boolean; visibilityCompatible: boolean; configDep: boolean };
  const edgeAcc = new Map<string, { from: string; to: string; acc: EdgeAcc }>();
  const getEdge = (from: string, to: string) => {
    const k = `${from}\0${to}`;
    let entry = edgeAcc.get(k);
    if (!entry) {
      entry = { from, to, acc: { before: false, after: false, targetPresent: true, visibilityCompatible: true, configDep: false } };
      edgeAcc.set(k, entry);
    }
    return entry.acc;
  };

  for (const [side, calls] of [['before', impact.callersBefore], ['after', impact.callersAfter]] as const) {
    for (const c of calls) {
      const targetOk = c.targetPresent !== false;
      const visOk = c.visibilityCompatible !== false;
      if (!changedMap.has(c.caller)) {
        let entry = callerMap.get(c.caller);
        if (!entry) {
          entry = {
            id: c.caller,
            label: subjectShortLabel(c.caller),
            path: c.location.path,
            component: componentOf(c.location.path),
            testSupport: isTestSupport(c.location.path, c.caller),
            change: 'caller',
            signatureChanged: false,
            hasIssue: issueSymbols.has(c.caller) || !targetOk || !visOk,
            sides: [],
            startLine: c.location.startLine,
            endLine: c.location.endLine,
          };
          callerMap.set(c.caller, entry);
        }
        if (!entry.sides.includes(side)) entry.sides.push(side);
        if (!targetOk || !visOk) entry.hasIssue = true;
      }
      const acc = getEdge(c.caller, c.callee);
      if (side === 'before') acc.before = true;
      else {
        acc.after = true;
        acc.targetPresent = targetOk;
        acc.visibilityCompatible = visOk;
      }
      if (c.configurationDependent) acc.configDep = true;
    }
  }

  for (const c of impact.calleesAfter) {
    const targetOk = c.targetPresent !== false;
    const visOk = c.visibilityCompatible !== false;
    if (!changedMap.has(c.callee) && !callerMap.has(c.callee)) {
      if (!calleeMap.has(c.callee)) {
        calleeMap.set(c.callee, {
          id: c.callee,
          label: subjectShortLabel(c.callee),
          path: c.declaration.path,
          component: componentOf(c.declaration.path),
          testSupport: isTestSupport(c.declaration.path, c.callee),
          change: 'callee',
          signatureChanged: false,
          hasIssue: !targetOk || !visOk,
          sides: ['after'],
          startLine: c.declaration.startLine,
          endLine: c.declaration.endLine,
        });
      }
    }
    const acc = getEdge(c.caller, c.callee);
    acc.after = true;
    acc.targetPresent = targetOk;
    acc.visibilityCompatible = visOk;
    if (c.configurationDependent) acc.configDep = true;
  }

  const sortNodes = (nodes: CallFlowNode[]): { list: CallFlowNode[]; omitted: number } => {
    nodes.sort((a, b) =>
      Number(b.hasIssue) - Number(a.hasIssue)
      || Number(b.signatureChanged) - Number(a.signatureChanged)
      || Number(a.testSupport) - Number(b.testSupport)
      || a.component.localeCompare(b.component)
      || a.label.localeCompare(b.label)
      || a.id.localeCompare(b.id)
    );
    return { list: nodes.slice(0, MAX_CALL_NODES), omitted: Math.max(0, nodes.length - MAX_CALL_NODES) };
  };

  const { list: callers, omitted: omittedCallers } = sortNodes([...callerMap.values()]);
  const { list: changed, omitted: omittedChanged } = sortNodes([...changedMap.values()]);
  const { list: callees, omitted: omittedCallees } = sortNodes([...calleeMap.values()]);
  const visible = new Set([...callers, ...changed, ...callees].map(n => n.id));

  const edges: CallFlowEdge[] = [];
  for (const { from, to, acc } of edgeAcc.values()) {
    if (!visible.has(from) || !visible.has(to)) continue;
    const side: CallFlowEdge['side'] = acc.before && acc.after ? 'both' : acc.before ? 'before' : 'after';
    let status: CallFlowEdge['status'], label: string;
    if (acc.after && !acc.targetPresent) { status = 'removed_target'; label = 'removed target'; }
    else if (acc.after && !acc.visibilityCompatible) { status = 'inaccessible'; label = 'inaccessible'; }
    else if (issueFunctions.has(to) && acc.after) { status = 'contract_issue'; label = 'contract break'; }
    else if (acc.before && !acc.after) { status = 'removed_edge'; label = 'before only'; }
    else if (!acc.before && acc.after) { status = 'added_edge'; label = 'new call'; }
    else { status = 'compatible'; label = ''; }
    edges.push({ from, to, side, status, label, configurationDependent: acc.configDep });
  }

  return {
    callers, changed, callees, edges,
    checkedContracts: impact.checkedContracts,
    compatibleContracts: impact.compatibleContracts,
    issueCount: impact.issues.length,
    unresolvedReferences: impact.unresolved ?? analysisOf(s)?.riskModel?.facts.unresolvedReferences,
    omittedCallers, omittedChanged, omittedCallees,
  };
}
