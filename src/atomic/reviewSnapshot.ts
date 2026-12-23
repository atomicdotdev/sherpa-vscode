import { createHash } from 'node:crypto';
import type { AtomicRepository } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };

import type {
  AuditCheck, AuditRule, ReviewCall, ReviewComparison, ReviewCriterion, ReviewDisplay,
  ReviewFinding, ReviewLocation, ReviewMeasurement, ReviewMetric, ReviewTask, SourceAnalysis,
} from '../shared/review';
import { detectUnsupportedLanguages, projectRiskModel } from './sourceReviewAnalysis';
export type { AuditCheck, AuditRule, ReviewFinding, ReviewCriterion, ReviewMetric, ReusedReviewWork } from '../shared/review';
type ObjectValue = Record<string, unknown>;
export type DraftReviewSnapshot = ReviewDisplay & { json: string };

function fail(message: string): never { throw new Error(`Atomic review report rejected: ${message}`); }
function object(value: unknown, name: string): ObjectValue {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as ObjectValue : fail(`${name} must be an object`);
}
function text(value: unknown, name: string): string { return typeof value === 'string' && value.length > 0 && Buffer.byteLength(value, 'utf8') <= 32768 ? value : fail(`${name} is missing or exceeds the 32 KiB field limit`); }
function optionalText(value: unknown): string | undefined {
  if (value == null || typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed && Buffer.byteLength(trimmed, 'utf8') <= 32768 ? trimmed : undefined;
}
function array(value: unknown, name: string): unknown[] {
  return Array.isArray(value) && value.length <= 65536 ? value : fail(`${name} must be a bounded array`);
}
function strings(value: unknown, name: string): string[] { return array(value, name).map((entry) => text(entry, name)); }
function optionalStrings(value: unknown, name: string): string[] { return value == null ? [] : strings(value, name); }
function integer(value: unknown, name: string): number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fail(`${name} must be a nonnegative integer`); }
function optionalCount(value: unknown, name: string): number | undefined { return value == null ? undefined : integer(value, name); }
function bool(value: unknown, name: string): boolean { return typeof value === 'boolean' ? value : fail(`${name} must be a boolean`); }
function optionalBool(value: unknown, name: string): boolean | undefined { return value == null ? undefined : bool(value, name); }
function equal(value: unknown, expected: string, name: string): void { if (value !== expected) fail(`${name} does not match the selected draft snapshot`); }
function sourceMap(value: unknown, name: string): void {
  for (const hash of Object.values(object(value, name))) text(hash, `${name} hash`);
}
function safePath(value: unknown, name: string): string {
  const p = text(value, name);
  if (p.startsWith('/') || p.includes('\\') || p.includes('\0') || p.split('/').includes('..')) fail(`${name} has invalid relative path`);
  return p;
}
function optionalLocation(value: unknown, defaultPath?: string): ReviewLocation | undefined {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const r = value as ObjectValue;
  const startLine = integer(r.start_line, 'start line');
  const endLine = integer(r.end_line, 'end line');
  if (startLine < 1 || endLine < startLine) fail('invalid source location range');
  const locPath = r.path != null ? safePath(r.path, 'location path') : defaultPath;
  if (!locPath) fail('missing source location path');
  return { path: locPath, startLine, endLine };
}
function parseMeasurement(value: unknown, name: string): ReviewMeasurement {
  if (value == null) return { status: 'unavailable', reason: 'No measurement returned for this revision.' };
  const m = object(value, name);
  const status = text(m.status, `${name} status`);
  if (status === 'measured') return { status: 'measured', value: integer(m.value, `${name} value`) };
  if (status !== 'unavailable' && status !== 'not_applicable') fail(`unsupported ${name} status`);
  return { status, reason: optionalText(m.reason) ?? 'No measurement returned.' };
}

function projectMetricDefinitions(graph: ObjectValue, comparisons: ReviewComparison[]): SourceAnalysis['metricDefinitions'] {
  if (!Array.isArray(graph.nodes)) return undefined;
  const measured = new Set(comparisons.map(m => m.metric));
  const defs = new Map<string, NonNullable<SourceAnalysis['metricDefinitions']>[number]>();
  for (const entry of graph.nodes) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const node = entry as ObjectValue;
    if (node.kind !== 'metric_card' || !node.properties || typeof node.properties !== 'object' || Array.isArray(node.properties)) continue;
    const p = node.properties as ObjectValue;
    const metric = optionalText(p.metric);
    if (!metric || !measured.has(metric) || defs.has(metric)) continue;
    const title = optionalText(p.title), definition = optionalText(p.definition), interpretation = optionalText(p.interpretation), exceptions = optionalText(p.exceptions), unit = optionalText(p.unit);
    if (title && definition && interpretation && exceptions && unit) {
      defs.set(metric, { metric, title, definition, interpretation, exceptions, unit });
    }
  }
  return defs.size ? [...defs.values()] : undefined;
}

function projectConformanceTasks(intents: unknown[], criteria: ReviewCriterion[]): ReviewTask[] {
  const tasks: ReviewTask[] = [];
  const isVault = (p: string) => p.startsWith('.vault/') || p.includes('/.vault/');
  for (let i = 0; i < intents.length; i++) {
    const entry = intents[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const item = entry as ObjectValue;
    const intentUrn = optionalText(item.id) || '';
    const humanKey = optionalText(item.human_key) || intentUrn || `intent:${i + 1}`;
    const rawFiles = Array.isArray(item.task_files) ? item.task_files : [];
    const files = rawFiles
      .filter((f): f is string => typeof f === 'string' && f.length > 0 && !isVault(f) && !f.startsWith('/') && !f.includes('\\') && !f.includes('\0') && !f.split('/').includes('..'));
    if (!files.length) continue;
    const satisfies = criteria.filter(c => c.intent === intentUrn || c.intent === humanKey).map(c => c.id);
    tasks.push({
      id: `${intentUrn || humanKey}:files`,
      label: humanKey,
      text: optionalText(item.title) || humanKey,
      status: optionalText(item.status) || 'open',
      satisfies,
      files,
    });
  }
  return tasks;
}

function projectRiskAndImpact(graph: ObjectValue, expectedChange?: string): Pick<SourceAnalysis, 'riskStatus' | 'riskNotice' | 'confidence' | 'model' | 'profile' | 'riskModel' | 'drivers' | 'impact'> {
  const fallback: Pick<SourceAnalysis, 'riskStatus' | 'riskNotice' | 'confidence' | 'model' | 'profile' | 'drivers'> = {
    riskStatus: 'unavailable',
    riskNotice: 'No before/after blast-radius or call-contract analysis is available for this snapshot.',
    confidence: 'unknown',
    model: '',
    profile: '',
    drivers: [],
  };
  if (graph.risk == null || typeof graph.risk !== 'object' || Array.isArray(graph.risk)) return fallback;
  try {
    const r = object(graph.risk, 'risk');
    const a = object(r.assessment, 'risk assessment');
    const model = r.model != null && typeof r.model === 'object' && !Array.isArray(r.model) ? r.model as ObjectValue : undefined;
    const riskModel = projectRiskModel(model);
    const drivers = Array.isArray(model?.rules)
      ? model.rules.map(entry => {
          const d = object(entry, 'risk driver');
          return { id: text(d.id, 'driver id'), level: text(d.level, 'driver level'), reason: text(d.reason, 'driver reason'), references: optionalStrings(d.references, 'driver references') };
        })
      : [];
    const impacts = Array.isArray(r.impact)
      ? r.impact.map(entry => object(entry, 'impact')).filter(item => !expectedChange || item.change === expectedChange)
      : [];
    if (!impacts.length) {
      return {
        ...fallback,
        confidence: optionalText(a.confidence) ?? 'unknown',
        model: optionalText(model?.model) ?? '',
        profile: model?.profile && typeof model.profile === 'object' && !Array.isArray(model.profile) ? (optionalText((model.profile as ObjectValue).name) ?? '') : '',
        ...(riskModel ? { riskModel } : {}),
        drivers,
      };
    }
    const i = impacts[0];
    const parseCalls = (raw: unknown): ReviewCall[] => array(raw ?? [], 'impact calls').map(entry => {
      const call = object(entry, 'call');
      const location = optionalLocation(call.location);
      const declaration = optionalLocation(call.declaration);
      if (!location || !declaration) fail('caller relationship has no recorded source regions');
      const targetPresent = optionalBool(call.target_present, 'target_present');
      const visibilityCompatible = optionalBool(call.visibility_compatible, 'visibility_compatible');
      const configurationDependent = optionalBool(call.configuration_dependent, 'configuration_dependent');
      return {
        caller: text(call.caller, 'caller'),
        callee: text(call.callee, 'callee'),
        location,
        declaration,
        binding: text(call.binding, 'binding'),
        ...(targetPresent !== undefined ? { targetPresent } : {}),
        ...(visibilityCompatible !== undefined ? { visibilityCompatible } : {}),
        ...(configurationDependent !== undefined ? { configurationDependent } : {}),
      };
    });
    const functions = array(i.changed_functions ?? [], 'changed functions').map(entry => {
      const f = object(entry, 'changed function');
      const before = optionalLocation(f.before);
      const after = optionalLocation(f.after);
      if (!before && !after) fail('changed function missing source location');
      return { id: text(f.id, 'function id'), change: text(f.change, 'function change'), signatureChanged: bool(f.signature_changed, 'signature_changed'), before, after };
    });
    const checkedContracts = integer(i.checked_call_contracts ?? 0, 'checked call contracts');
    const compatibleContracts = integer(i.compatible_call_contracts ?? 0, 'compatible call contracts');
    if (compatibleContracts > checkedContracts) fail('compatible contracts exceed checked contracts');
    const impact: NonNullable<SourceAnalysis['impact']> = {
      functions,
      callersBefore: parseCalls(i.callers_before),
      callersAfter: parseCalls(i.callers_after),
      calleesAfter: parseCalls(i.callees_after),
      issues: array(i.issues ?? [], 'impact issues').map(entry => {
        const issue = object(entry, 'impact issue');
        const location = optionalLocation(issue.primary_location);
        if (!location) fail('call issue has no pinned location');
        return { function: text(issue.function, 'issue function'), summary: text(issue.summary, 'issue summary'), evidence: text(issue.evidence, 'issue evidence'), introduced: bool(issue.introduced, 'issue introduced'), location };
      }),
      modulePaths: optionalStrings(i.non_callable_changes, 'non_callable_changes'),
      gaps: optionalStrings(i.gaps, 'impact gaps'),
      contractAssessment: optionalText(i.contract_assessment) ?? 'unknown',
      checkedContracts,
      compatibleContracts,
      inspectedBefore: integer(i.inspected_files_before ?? 0, 'inspected files before'),
      inspectedAfter: integer(i.inspected_files_after ?? 0, 'inspected files after'),
      searchedBefore: optionalCount(i.searched_files_before, 'searched files before'),
      searchedAfter: optionalCount(i.searched_files_after, 'searched files after'),
      unresolved: optionalCount(i.unresolved_references, 'unresolved references'),
      sourceSelectionComplete: optionalBool(i.source_selection_complete, 'source_selection_complete'),
    };
    return {
      riskStatus: 'available',
      riskNotice: 'Native inspection priority, not defect probability or approval.',
      confidence: optionalText(a.confidence) ?? 'unknown',
      model: optionalText(model?.model) ?? '',
      profile: model?.profile && typeof model.profile === 'object' && !Array.isArray(model.profile) ? (optionalText((model.profile as ObjectValue).name) ?? '') : '',
      ...(riskModel ? { riskModel } : {}),
      drivers,
      impact,
    };
  } catch {
    return fallback;
  }
}

function buildRules(checks: AuditCheck[], findings: ReviewFinding[]): AuditRule[] {
  const rules = new Map<string, AuditRule>();
  const findingCounts = new Map<string, number>();
  for (const finding of findings) findingCounts.set(finding.rule, (findingCounts.get(finding.rule) || 0) + 1);
  for (const check of checks) {
    let rule = rules.get(check.rule);
    if (!rule) { rule = { id: check.rule, completed: 0, skipped: 0, errors: 0, findings: findingCounts.get(check.rule) || 0, checks: [] }; rules.set(rule.id, rule); }
    if (check.status === 'error') rule.errors++; else rule[check.status]++;
    rule.checks.push(check);
  }
  return [...rules.values()];
}

function admitViewComparison(root: ObjectValue, json: string, payload: Uint8Array, view: string): DraftReviewSnapshot {
  const selection = object(root.selection, 'selection');
  equal(selection.kind, 'view_comparison', 'selection kind');
  const source = object(root.source, 'source');
  equal(source.from_view, view, 'source from_view');
  const comparison = object(root.view_comparison, 'view comparison');
  const graph = object(root.graph, 'graph');
  equal(graph.schema, 'atomic.review-graph.v1', 'graph schema');
  const fromPin = object(comparison.from, 'from view pin');
  const toPin = object(comparison.to, 'to view pin');
  equal(fromPin.view, view, 'from view');
  const parentView = text(toPin.view, 'to view');
  const state = text(fromPin.state, 'from view state');
  const membership = text(fromPin.membership_hash, 'from membership hash');
  const sourceRef = text(comparison.source_ref, 'comparison source reference');
  const scope = object(graph.scope, 'graph scope');
  equal(scope.view, view, 'graph view');
  equal(scope.view_state, state, 'graph state');
  equal(scope.source_membership_hash, membership, 'graph membership');
  sourceMap(scope.intent_sources, 'graph intent sources');

  const rawFiles = array(comparison.files, 'compared files').map(entry => object(entry, 'compared file'));
  const changedFiles = rawFiles.filter(f => f.status !== 'unchanged' && f.status !== 'unavailable');
  const activeFiles = changedFiles.length ? changedFiles : rawFiles;

  const paths = [...new Set(activeFiles.map(f => safePath(f.path, 'compared file path')))];
  const allPathSet = new Set(rawFiles.map(f => safePath(f.path, 'compared file path')));
  const excludedSet = new Set<string>();
  const checks: AuditCheck[] = [];
  const comparisons: ReviewComparison[] = [];
  const metrics: ReviewMetric[] = [];
  const metricDiagnostics: string[] = [];

  for (const file of activeFiles) {
    const filePath = safePath(file.path, 'compared file path');
    if (!file.analysis || typeof file.analysis !== 'object' || Array.isArray(file.analysis)) continue;
    const analysis = file.analysis as ObjectValue;
    for (const ex of optionalStrings(analysis.excluded_metadata_paths, 'excluded metadata paths')) excludedSet.add(ex);
    for (const diag of optionalStrings(analysis.metric_diagnostics, 'metric diagnostics')) metricDiagnostics.push(diag);

    const fileChecks = Array.isArray(analysis.checks) ? analysis.checks : [];
    // Prefer after-side checks for the compared file so rule counts reflect the proposed draft view once per rule/file.
    const afterChecks = fileChecks.filter(entry => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
      const detail = (entry as ObjectValue).detail;
      return typeof detail === 'string' && detail.startsWith(`After view ${view}:`);
    });
    const chosenChecks = afterChecks.length ? afterChecks : fileChecks;
    for (const entry of chosenChecks) {
      const item = object(entry, 'check');
      const checkPath = safePath(item.path, 'check path');
      if (!['completed', 'skipped', 'error'].includes(String(item.status))) fail('unsupported check status');
      checks.push({ path: checkPath, rule: text(item.rule, 'check rule'), status: item.status as AuditCheck['status'], detail: text(item.detail, 'check detail') });
    }

    const fileMetrics = Array.isArray(analysis.metrics) ? analysis.metrics : [];
    for (const entry of fileMetrics) {
      const item = object(entry, 'metric');
      const observation = object(item.observation, 'metric observation');
      const metricPath = safePath(item.path ?? filePath, 'metric path');
      const before = parseMeasurement(observation.before, 'before measurement');
      const after = parseMeasurement(observation.after, 'after measurement');
      let delta: number | undefined;
      if (item.delta != null) {
        if (typeof item.delta === 'number' && Number.isSafeInteger(item.delta) && before.status === 'measured' && after.status === 'measured' && after.value! - before.value! === item.delta) {
          delta = item.delta;
        }
      }
      const beforeLocation = optionalLocation(item.before_location, metricPath);
      const afterLocation = optionalLocation(item.after_location, metricPath);
      const metricName = text(observation.metric, 'metric name');
      const subject = text(observation.subject, 'metric subject');
      const detail = optionalText(item.detail) ?? 'Source-syntax measurement.';
      const convention = optionalText(item.convention) ?? 'atomic.metrics.syntax.v1';
      comparisons.push({ path: metricPath, metric: metricName, subject, before, after, delta, beforeLocation, afterLocation, convention, detail });
      metrics.push({
        path: metricPath, metric: metricName, subject, status: after.status,
        value: after.status === 'measured' ? after.value : undefined,
        reason: after.status !== 'measured' ? after.reason : undefined,
        detail,
      });
    }
  }

  const findings = array(graph.findings, 'findings').map((entry): ReviewFinding => {
    const numbered = object(entry, 'numbered finding'), item = object(numbered.finding, 'finding');
    const severity = text(item.severity, 'finding severity');
    if (!['info', 'low', 'medium', 'high', 'critical'].includes(severity)) fail('unsupported finding severity');
    return {
      number: integer(numbered.number, 'finding number'), id: text(numbered.id, 'finding id'),
      passes: strings(numbered.passes, 'finding passes'),
      summary: text(item.summary, 'finding summary'), rule: text(object(item.requirement_or_rule, 'finding rule').id, 'rule id'),
      severity, confidence: text(item.confidence, 'finding confidence'), correction: text(item.proposed_correction, 'proposed correction'),
      locations: array(item.locations, 'locations').map((location) => {
        const at = object(location, 'location'), locPath = safePath(at.path, 'location path');
        if (!allPathSet.has(locPath)) fail('finding path is outside the view comparison');
        const start = integer(at.start_line, 'start line'), end = integer(at.end_line, 'end line');
        if (start < 1 || end < start) fail('invalid finding line range');
        return `${locPath}:${start}–${end} (${text(at.side, 'source side')})`;
      }),
      evidence: array(item.evidence, 'evidence').map((evidence) => {
        const observation = object(evidence, 'evidence');
        return `${text(observation.reference, 'evidence reference')}: ${text(observation.observation, 'observation')}`;
      }),
    };
  });

  const criteria = array(graph.criteria, 'criteria').map((entry): ReviewCriterion => {
    const item = object(entry, 'criterion');
    if (item.review_assessment !== 'unknown' && item.review_assessment !== 'unmet') fail('unsupported criterion assessment');
    return {
      id: text(item.id, 'criterion id'), intent: text(item.intent, 'criterion intent'), text: text(item.text, 'criterion text'),
      declared: text(item.declared_status, 'declared status'), assessment: item.review_assessment, sourceHash: text(item.source_hash, 'criterion source hash'),
    };
  });

  const conformance = object(comparison.conformance, 'conformance');
  sourceMap(conformance.current_sources, 'conformance sources');
  const catalogue = object(conformance.scope, 'conformance scope');
  equal(catalogue.view, view, 'conformance view');
  const rawIntents = array(conformance.intents, 'conformance intents');
  const intents = rawIntents.map((entry) => {
    const item = object(entry, 'context intent');
    return {
      id: text(item.human_key || item.id, 'intent id'),
      title: text(item.title, 'intent title'),
      status: text(item.status, 'intent status'),
      sourceKind: text(item.source_kind, 'intent source kind'),
      sourceHash: text(item.source_hash, 'intent source hash'),
    };
  });

  const rules = buildRules(checks, findings);
  const riskObj = graph.risk == null ? undefined : object(graph.risk, 'risk');
  const assessment = riskObj ? object(riskObj.assessment, 'risk assessment') : undefined;
  const riskAndImpact = projectRiskAndImpact(graph, sourceRef);
  const metricDefinitions = projectMetricDefinitions(graph, comparisons);
  const unsupportedLanguages = detectUnsupportedLanguages(paths, checks, comparisons);
  const tasks = projectConformanceTasks(rawIntents, criteria);

  const firstIntent = rawIntents[0] && typeof rawIntents[0] === 'object' && !Array.isArray(rawIntents[0]) ? rawIntents[0] as ObjectValue : undefined;
  const intentCard = firstIntent && rawIntents.length === 1 ? {
    id: optionalText(firstIntent.id) || `urn:atomic:intent:${view}`,
    humanKey: optionalText(firstIntent.human_key) || view,
    title: optionalText(firstIntent.title) || `Review ${view}`,
    ...(optionalText(firstIntent.description) ? { description: optionalText(firstIntent.description) } : {}),
    status: optionalText(firstIntent.status) || '',
    ...(optionalText(firstIntent.priority) ? { priority: optionalText(firstIntent.priority) } : {}),
  } : undefined;

  const sourceAnalysis: SourceAnalysis = {
    title: `${view} vs ${parentView}`,
    auditStatus: checks.length || findings.length ? 'available' : 'unavailable',
    auditNotice: `Recorded before (${parentView}) / after (${view}) source checks. These checks do not execute the test suite.`,
    metricStatus: comparisons.length ? 'available' : 'unavailable',
    metricNotice: `Source-syntax measurements comparing ${parentView} → ${view}. Only native deltas with a measured baseline are shown.`,
    comparisons,
    ...(metricDefinitions ? { metricDefinitions } : {}),
    ...(intentCard ? { intentCard } : {}),
    tasks,
    ...(unsupportedLanguages ? { unsupportedLanguages } : {}),
    ...riskAndImpact,
  };

  return {
    view,
    parent: parentView,
    state,
    membership,
    sourceRef,
    project: text(scope.project, 'project'),
    reportHash: createHash('sha256').update(payload).digest('hex'),
    json,
    paths,
    excludedPaths: [...excludedSet],
    rules,
    checks,
    findings,
    criteria,
    metrics,
    measured: metrics.filter((metric) => metric.status === 'measured').length,
    passes: array(graph.passes, 'passes').map((entry) => {
      const pass = object(entry, 'pass');
      return { id: text(pass.pass, 'pass id'), status: text(pass.status, 'pass status'), detail: text(pass.detail, 'pass detail') };
    }),
    intents,
    inventoryHash: text(catalogue.current_inventory_hash, 'inventory hash'),
    risk: {
      rating: assessment ? text(assessment.rating, 'risk rating') : 'unknown',
      coverage: assessment ? text(assessment.coverage, 'risk coverage') : 'unavailable',
      rationale: assessment ? text(assessment.rationale, 'risk rationale') : 'No risk assessment returned.',
      relationshipCoverage: riskObj ? text(riskObj.relationship_coverage, 'relationship coverage') : 'No structural relationship coverage returned.',
      limitations: assessment ? strings(assessment.limitations, 'risk limitations') : [],
    },
    warnings: [
      ...strings(root.warnings, 'warnings'),
      ...strings(graph.diagnostics, 'graph diagnostics'),
      ...optionalStrings(comparison.diagnostics, 'comparison diagnostics'),
      ...metricDiagnostics,
      ...optionalStrings(conformance.diagnostics, 'conformance diagnostics'),
    ],
    generatedAt: new Date().toISOString(),
    analysis: sourceAnalysis,
  };
}

/** Admit the native snapshot or view comparison, not a JS reconstruction of its AST. All source pins
 * remain in exact JSON for export; display projections never approve the work.
 */
export function admitDraftReview(report: { schema?: string | null; payload?: Uint8Array | null } | null | undefined,
  view: string, options?: { maxBytes?: number }): DraftReviewSnapshot {
  const maxBytes = options?.maxBytes ?? 64 * 1024 * 1024;
  if (report?.schema !== 'atomic.review.report.v1') fail('missing or unsupported report envelope');
  if (!(report.payload instanceof Uint8Array) || !report.payload.length || report.payload.length > maxBytes) fail(`missing or oversized report payload (${Math.round(maxBytes / (1024 * 1024))} MiB limit)`);
  let json: string, value: unknown;
  try {
    json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(report.payload);
    value = JSON.parse(json);
  } catch { return fail('payload is not valid UTF-8 JSON'); }
  const root = object(value, 'report');
  if (root.independent_approval !== false) fail('unexpected approval claim');
  if (root.schema_version === 5 && root.view_comparison != null) {
    return admitViewComparison(root, json, report.payload, view);
  }
  if (root.schema_version !== 3) fail('unsupported snapshot version or unexpected approval claim');
  const selection = object(root.selection, 'selection');
  equal(selection.kind, 'view', 'selection kind'); equal(selection.value, view, 'selection view');
  const source = object(root.source, 'source');
  equal(source.view, view, 'source view'); equal(source.view_scope, 'draft', 'source scope');
  const snapshot = object(root.view_snapshot, 'view snapshot'), graph = object(root.graph, 'graph');
  equal(snapshot.view, view, 'snapshot view'); equal(graph.schema, 'atomic.review-graph.v1', 'graph schema');
  const state = text(snapshot.state, 'snapshot state'), membership = text(snapshot.membership_hash, 'membership hash');
  equal(source.view_state, state, 'source state');
  const scope = object(graph.scope, 'graph scope');
  equal(scope.view, view, 'graph view'); equal(scope.view_state, state, 'graph state');
  equal(scope.source_membership_hash, membership, 'graph membership'); sourceMap(scope.intent_sources, 'graph intent sources');
  const sourceRef = text(snapshot.source_ref, 'source reference');
  const paths = strings(snapshot.paths, 'snapshot paths'), pathSet = new Set(paths);
  if (pathSet.size !== paths.length) fail('duplicate snapshot paths');
  const analysis = object(snapshot.analysis, 'analysis');
  equal(analysis.schema, 'atomic.review-analysis.v1', 'analysis schema');
  const checks = array(analysis.checks, 'checks').map((entry): AuditCheck => {
    const item = object(entry, 'check'); equal(item.change, sourceRef, 'check source');
    const path = text(item.path, 'check path'); if (!pathSet.has(path)) fail('check path is outside the snapshot');
    if (!['completed', 'skipped', 'error'].includes(String(item.status))) fail('unsupported check status');
    return { path, rule: text(item.rule, 'check rule'), status: item.status as AuditCheck['status'], detail: text(item.detail, 'check detail') };
  });
  const findings = array(graph.findings, 'findings').map((entry): ReviewFinding => {
    const numbered = object(entry, 'numbered finding'), item = object(numbered.finding, 'finding');
    equal(item.change, sourceRef, 'finding source');
    const severity = text(item.severity, 'finding severity');
    if (!['info', 'low', 'medium', 'high', 'critical'].includes(severity)) fail('unsupported finding severity');
    return { number: integer(numbered.number, 'finding number'), id: text(numbered.id, 'finding id'),
      passes: strings(numbered.passes, 'finding passes'),
      summary: text(item.summary, 'finding summary'), rule: text(object(item.requirement_or_rule, 'finding rule').id, 'rule id'),
      severity, confidence: text(item.confidence, 'finding confidence'), correction: text(item.proposed_correction, 'proposed correction'),
      locations: array(item.locations, 'locations').map((location) => {
        const at = object(location, 'location'), path = text(at.path, 'location path');
        if (!pathSet.has(path)) fail('finding path is outside the snapshot');
        const start = integer(at.start_line, 'start line'), end = integer(at.end_line, 'end line');
        if (start < 1 || end < start) fail('invalid finding line range');
        return `${path}:${start}–${end} (${text(at.side, 'source side')})`;
      }), evidence: array(item.evidence, 'evidence').map((evidence) => {
        const observation = object(evidence, 'evidence'); return `${text(observation.reference, 'evidence reference')}: ${text(observation.observation, 'observation')}`;
      }) };
  });
  const criteria = array(graph.criteria, 'criteria').map((entry): ReviewCriterion => {
    const item = object(entry, 'criterion');
    if (item.review_assessment !== 'unknown' && item.review_assessment !== 'unmet') fail('unsupported criterion assessment');
    return { id: text(item.id, 'criterion id'), intent: text(item.intent, 'criterion intent'), text: text(item.text, 'criterion text'),
      declared: text(item.declared_status, 'declared status'), assessment: item.review_assessment, sourceHash: text(item.source_hash, 'criterion source hash') };
  });
  const conformance = object(snapshot.conformance, 'conformance'); sourceMap(conformance.current_sources, 'conformance sources');
  const catalogue = object(conformance.scope, 'conformance scope'); equal(catalogue.view, view, 'conformance view');
  const comparisons: ReviewComparison[] = [];
  const metrics = (analysis.metrics == null ? [] : array(analysis.metrics, 'metrics')).map((entry): ReviewMetric => {
    const item = object(entry, 'metric'), observation = object(item.observation, 'metric observation'), after = object(observation.after, 'after measurement');
    const path = text(item.path, 'metric path'); if (!pathSet.has(path)) fail('metric path is outside the snapshot');
    const status = text(after.status, 'measurement status');
    if (!['measured', 'unavailable', 'not_applicable'].includes(status)) fail('unsupported measurement status');
    const afterMeas: ReviewMeasurement = status === 'measured'
      ? { status: 'measured', value: integer(after.value, 'measured value') }
      : { status: status as 'unavailable' | 'not_applicable', reason: text(after.reason, 'measurement reason') };
    const beforeMeas: ReviewMeasurement = observation.before != null
      ? parseMeasurement(observation.before, 'before measurement')
      : { status: 'not_applicable', reason: 'Whole-view snapshot has no before baseline.' };
    const afterLocation = optionalLocation(item.after_location, path);
    const metricName = text(observation.metric, 'metric name');
    const subject = text(observation.subject, 'metric subject');
    const detail = text(item.detail, 'metric detail');
    comparisons.push({
      path, metric: metricName, subject, before: beforeMeas, after: afterMeas,
      afterLocation, convention: optionalText(item.convention) ?? 'atomic.metrics.syntax.v1', detail,
    });
    return { path, metric: metricName, subject, status,
      value: status === 'measured' ? afterMeas.value : undefined,
      reason: status !== 'measured' ? afterMeas.reason : undefined, detail };
  });
  const rules = buildRules(checks, findings);
  const risk = graph.risk == null ? undefined : object(graph.risk, 'risk'), assessment = risk ? object(risk.assessment, 'risk assessment') : undefined;
  const rawIntents = array(conformance.intents, 'conformance intents');
  const intents = rawIntents.map((entry) => {
    const item = object(entry, 'context intent');
    return { id: text(item.human_key || item.id, 'intent id'), title: text(item.title, 'intent title'), status: text(item.status, 'intent status'),
      sourceKind: text(item.source_kind, 'intent source kind'), sourceHash: text(item.source_hash, 'intent source hash') };
  });
  const metricDefinitions = projectMetricDefinitions(graph, comparisons);
  const unsupportedLanguages = detectUnsupportedLanguages(paths, checks, comparisons);
  const tasks = projectConformanceTasks(rawIntents, criteria);
  const riskAndImpact = projectRiskAndImpact(graph, sourceRef);
  const snapshotAnalysis: SourceAnalysis = {
    title: `Review ${view}`,
    auditStatus: checks.length || findings.length ? 'available' : 'unavailable',
    auditNotice: 'Recorded snapshot source checks. Whole-view snapshots have no before/after baseline and do not execute the test suite.',
    metricStatus: comparisons.length ? 'available' : 'unavailable',
    metricNotice: 'Source-syntax snapshot measurements. No before/after baseline delta is inferred.',
    comparisons,
    ...(metricDefinitions ? { metricDefinitions } : {}),
    tasks,
    ...(unsupportedLanguages ? { unsupportedLanguages } : {}),
    ...riskAndImpact,
  };
  return { view, parent: typeof source.parent_view === 'string' ? source.parent_view : undefined, state, membership, sourceRef,
    project: text(scope.project, 'project'), reportHash: createHash('sha256').update(report.payload).digest('hex'), json,
    paths, excludedPaths: optionalStrings(analysis.excluded_metadata_paths, 'excluded metadata paths'), rules, checks, findings,
    criteria, metrics, measured: metrics.filter((metric) => metric.status === 'measured').length,
    passes: array(graph.passes, 'passes').map((entry) => { const pass = object(entry, 'pass');
      return { id: text(pass.pass, 'pass id'), status: text(pass.status, 'pass status'), detail: text(pass.detail, 'pass detail') }; }),
    intents,
    inventoryHash: text(catalogue.current_inventory_hash, 'inventory hash'),
    risk: { rating: assessment ? text(assessment.rating, 'risk rating') : 'unknown',
      coverage: assessment ? text(assessment.coverage, 'risk coverage') : 'unavailable',
      rationale: assessment ? text(assessment.rationale, 'risk rationale') : 'No risk assessment returned.',
      relationshipCoverage: risk ? text(risk.relationship_coverage, 'relationship coverage') : 'No structural relationship coverage returned.',
      limitations: assessment ? strings(assessment.limitations, 'risk limitations') : [] },
    warnings: [...strings(root.warnings, 'warnings'), ...strings(graph.diagnostics, 'graph diagnostics'),
      ...optionalStrings(analysis.metric_diagnostics, 'metric diagnostics'), ...strings(conformance.diagnostics, 'conformance diagnostics')],
    generatedAt: new Date().toISOString(),
    analysis: snapshotAnalysis };
}

export async function readDraftViewReview(
  client: Pick<AtomicRepository, 'generateReview'>,
  view: string,
  options?: { parentView?: string },
): Promise<DraftReviewSnapshot> {
  if (typeof view !== 'string' || !view.trim() || view.includes('\0')) throw new Error('Select an Atomic draft view to review.');
  if (typeof client.generateReview !== 'function') throw new Error('This nodeatomic build lacks generateReview. Update the consumer and matching installed runtime.');
  const parent = options?.parentView?.trim();
  if (parent && parent !== view && !parent.includes('\0')) {
    try {
      const response = await client.generateReview({ fromView: view, toView: parent });
      return admitDraftReview(response.report, view, { maxBytes: 256 * 1024 * 1024 });
    } catch {
      // Fall back cleanly to whole-view snapshot if comparison fails or is unsupported.
    }
  }
  const response = await client.generateReview({ view });
  return admitDraftReview(response.report, view);
}
