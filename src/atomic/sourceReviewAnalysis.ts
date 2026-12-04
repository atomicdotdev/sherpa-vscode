import type { AuditCheck, AuditRule, ReviewCall, ReviewComparison, ReviewDisplay, ReviewFinding, ReviewLocation, ReviewMeasurement, SourceAnalysis } from '../shared/review';

type Obj = Record<string, unknown>;
function invalid(message: string): never { throw new Error(message); }
const object = (v: unknown): Obj => v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : invalid('Expected a native analysis object.');
const text = (v: unknown): string => typeof v === 'string' && v.length <= 32768 ? v : invalid('Missing or oversized native analysis text.');
const list = (v: unknown): unknown[] => Array.isArray(v) && v.length <= 65536 ? v : invalid('Missing or oversized native analysis list.');
const strings = (v: unknown) => list(v).map(text);
const count = (v: unknown): number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : invalid('Unsafe or invalid native analysis count.');
const bool = (v: unknown): boolean => typeof v === 'boolean' ? v : invalid('Missing native analysis coverage flag.');
const optionalCount = (v: unknown) => v == null ? undefined : count(v);
const path = (v: unknown): string => {
  const value = text(v);
  if (!value || value.startsWith('/') || value.includes('\\') || value.includes('\0') || value.split('/').includes('..')) invalid('Invalid analysis path.');
  return value;
};
function region(v: unknown): ReviewLocation | undefined {
  if (v == null) return undefined;
  const r = object(v), startLine = count(r.start_line), endLine = count(r.end_line);
  if (!startLine || endLine < startLine) invalid('Invalid native source region.');
  return { path: path(r.path), startLine, endLine };
}
function measurement(v: unknown): ReviewMeasurement {
  if (v == null) return { status: 'unavailable', reason: 'No measurement returned for this revision.' };
  const m = object(v);
  if (m.status === 'measured') return { status: 'measured', value: count(m.value) };
  if (m.status !== 'unavailable' && m.status !== 'not_applicable') invalid('Unsupported native measurement status.');
  return { status: m.status, reason: text(m.reason) };
}
const explanation = (e: unknown) => e instanceof Error ? e.message : 'Unsupported native evidence.';

/** Project calculations from the exact retained subject only. No generation,
 * current-view dependency query, invented thresholds, or judgment mutation. */
export function sourceReviewAnalysis(report: Obj, selected: Obj, change: string, paths: string[], sourceUid?: string) {
  const graph = object(report.graph), pathSet = new Set(paths);
  const boundPath = (value: unknown) => { const p = path(value); if (!pathSet.has(p)) invalid('Analysis path is outside the selected recorded change.'); return p; };
  const boundRegion = (value: unknown, expectedPath?: string) => {
    const at = region(value);
    if (at && expectedPath && at.path !== expectedPath) invalid('Metric region belongs to a different file.');
    return at;
  };
  const source = Array.isArray(report.intents) ? report.intents.find(value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const frontmatter = (value as Obj).frontmatter;
    return !!frontmatter && typeof frontmatter === 'object' && !Array.isArray(frontmatter) && (frontmatter as Obj).uid === sourceUid;
  }) as Obj | undefined : undefined;
  const title = source && typeof object(source.frontmatter).title === 'string' ? text(object(source.frontmatter).title)
    : selected.metadata && typeof object(selected.metadata).message === 'string' ? text(object(selected.metadata).message) : 'Recorded change review';
  const analysis: SourceAnalysis = { title,
    auditStatus: 'unavailable', auditNotice: 'The retained report has no supported audit calculations.',
    metricStatus: 'unavailable', metricNotice: 'The retained report has no supported metric calculations.', comparisons: [],
    riskStatus: 'unavailable', riskNotice: 'The retained report has no supported risk or caller analysis.', confidence: 'unknown', model: '', profile: '', drivers: [] };
  let checks: AuditCheck[] = [], rules: AuditRule[] = [], findings: ReviewFinding[] = [], excludedPaths: string[] = [];
  const warnings: string[] = [];
  let native: Obj | undefined;
  if (selected.analysis != null) {
    try { const candidate = object(selected.analysis); if (candidate.schema === 'atomic.review-analysis.v1') native = candidate; }
    catch { /* Unsupported retained sections stay unavailable, not clean. */ }
  }
  if (native) {
    try {
      const admitted = list(native.checks).map(value => {
        const c = object(value);
        if (c.change !== change || !['completed', 'skipped', 'error'].includes(text(c.status))) invalid('Audit belongs to another change or has an unsupported status.');
        return { path: boundPath(c.path), rule: text(c.rule), status: c.status as AuditCheck['status'], detail: text(c.detail) };
      });
      const reported = list(graph.findings).map(value => {
        const numbered = object(value), f = object(numbered.finding);
        if (f.change !== change || !['info', 'low', 'medium', 'high', 'critical'].includes(text(f.severity))) invalid('Finding source/severity does not match this review.');
        return { number: count(numbered.number), id: text(numbered.id), summary: text(f.summary), rule: text(object(f.requirement_or_rule).id),
          severity: text(f.severity), confidence: text(f.confidence), correction: text(f.proposed_correction), passes: strings(numbered.passes),
          locations: list(f.locations).map(value => { const at = object(value), p = boundPath(at.path), loc = boundRegion(at)!; return `${p}:${loc.startLine}–${loc.endLine} (${text(at.side)})`; }),
          evidence: list(f.evidence).map(value => { const e = object(value); return `${text(e.reference)}: ${text(e.observation)}`; }) };
      });
      const grouped = new Map<string, AuditRule>();
      for (const c of admitted) {
        const rule = grouped.get(c.rule) || { id: c.rule, completed: 0, skipped: 0, errors: 0, findings: reported.filter(f => f.rule === c.rule).length, checks: [] };
        if (c.status === 'error') rule.errors++; else rule[c.status]++;
        rule.checks.push(c); grouped.set(c.rule, rule);
      }
      const excluded = native.excluded_metadata_paths == null ? [] : strings(native.excluded_metadata_paths).map(boundPath);
      checks = admitted; findings = reported; rules = [...grouped.values()]; excludedPaths = excluded;
      analysis.auditStatus = 'available'; analysis.auditNotice = 'Recorded before/after source checks. These checks do not execute the test suite.';
    } catch (e) { analysis.auditNotice = `Audit calculations could not be displayed: ${explanation(e)} Exact native evidence is preserved in JSON export.`; }
    try {
      analysis.comparisons = list(native.metrics).map(value => {
        const m = object(value), observation = object(m.observation), p = boundPath(m.path), before = measurement(observation.before), after = measurement(observation.after);
        let delta: number | undefined;
        if (m.delta != null) {
          if (typeof m.delta !== 'number' || !Number.isSafeInteger(m.delta) || before.status !== 'measured' || after.status !== 'measured' || after.value! - before.value! !== m.delta) invalid('Native metric delta has no coherent measured baseline.');
          delta = m.delta;
        }
        // Location objects omit path because their enclosing metric owns it.
        const location = (v: unknown) => v == null ? undefined : boundRegion({ ...object(v), path: object(v).path ?? p }, p);
        return { path: p, metric: text(observation.metric), subject: text(observation.subject), before, after, delta,
          beforeLocation: location(m.before_location), afterLocation: location(m.after_location), convention: text(m.convention), detail: text(m.detail) } satisfies ReviewComparison;
      });
      analysis.metricStatus = 'available'; analysis.metricNotice = 'Source-syntax measurements, not runtime behavior. Only native deltas with a measured before/after baseline are shown.';
    } catch (e) { analysis.comparisons = []; analysis.metricNotice = `Metric calculations could not be displayed: ${explanation(e)} Exact native evidence is preserved in JSON export.`; }
    if (native.metric_diagnostics != null) warnings.push(...strings(native.metric_diagnostics));
  }
  let risk: ReviewDisplay['risk'] = { rating: 'unknown', coverage: 'unavailable', rationale: 'No native risk assessment returned.', relationshipCoverage: 'Caller coverage is unknown.', limitations: [] };
  if (graph.risk != null) {
    try {
      const r = object(graph.risk), a = object(r.assessment);
      const admitted: ReviewDisplay['risk'] = { rating: text(a.rating), coverage: text(a.coverage), rationale: text(a.rationale), relationshipCoverage: text(r.relationship_coverage), limitations: strings(a.limitations) };
      const model = r.model == null ? undefined : object(r.model);
      const drivers = model?.rules == null ? [] : list(model.rules).map(value => { const d = object(value); return { id: text(d.id), level: text(d.level), reason: text(d.reason), references: strings(d.references) }; });
      const impacts = list(r.impact).map(object).filter(i => i.change === change);
      if (impacts.length !== 1) invalid('No unique caller analysis is bound to this recorded change.');
      const i = impacts[0];
      const calls = (value: unknown): ReviewCall[] => list(value).map(value => {
        const call = object(value), location = region(call.location), declaration = region(call.declaration);
        if (!location || !declaration) invalid('Caller relationship has no recorded source regions.');
        return { caller: text(call.caller), callee: text(call.callee), location, declaration, binding: text(call.binding) };
      });
      const functions = list(i.changed_functions).map(value => {
        const f = object(value), before = region(f.before), after = region(f.after);
        if ((!before && !after) || before && !pathSet.has(before.path) || after && !pathSet.has(after.path)) invalid('Changed function is outside the selected recorded change.');
        return { id: text(f.id), change: text(f.change), signatureChanged: bool(f.signature_changed), before, after };
      });
      const checkedContracts = count(i.checked_call_contracts), compatibleContracts = count(i.compatible_call_contracts);
      if (compatibleContracts > checkedContracts) invalid('Native compatible-contract count exceeds checked count.');
      const impact: NonNullable<SourceAnalysis['impact']> = { functions, callersBefore: calls(i.callers_before), callersAfter: calls(i.callers_after), calleesAfter: calls(i.callees_after),
        issues: list(i.issues).map(value => { const issue = object(value), location = region(issue.primary_location); if (!location) invalid('Call issue has no pinned location.');
          return { function: text(issue.function), summary: text(issue.summary), evidence: text(issue.evidence), introduced: bool(issue.introduced), location }; }),
        modulePaths: i.non_callable_changes == null ? [] : strings(i.non_callable_changes).map(boundPath), gaps: strings(i.gaps), contractAssessment: text(i.contract_assessment), checkedContracts, compatibleContracts,
        inspectedBefore: count(i.inspected_files_before), inspectedAfter: count(i.inspected_files_after), searchedBefore: optionalCount(i.searched_files_before), searchedAfter: optionalCount(i.searched_files_after),
        unresolved: optionalCount(i.unresolved_references), sourceSelectionComplete: i.source_selection_complete == null ? undefined : bool(i.source_selection_complete) };
      risk = admitted;
      Object.assign(analysis, { riskStatus: 'available', riskNotice: 'Native inspection priority, not defect probability or approval.', confidence: a.confidence == null ? 'unknown' : text(a.confidence),
        model: model?.model == null ? '' : text(model.model), profile: model?.profile == null ? '' : text(object(model.profile).name), drivers, impact });
    } catch (e) { analysis.riskNotice = `Blast-radius calculations could not be displayed: ${explanation(e)} Do not interpret this as no affected callers.`; }
  }
  const metrics = analysis.comparisons.map(m => ({ path: m.path, metric: m.metric, subject: m.subject, status: m.after.status, value: m.after.value, reason: m.after.reason, detail: m.detail }));
  if (Array.isArray(graph.nodes)) {
    try {
      const measured = new Set(analysis.comparisons.map(m => m.metric)), definitions = new Map<string, NonNullable<SourceAnalysis['metricDefinitions']>[number]>();
      for (const value of list(graph.nodes)) {
        const node = object(value); if (node.kind !== 'metric_card') continue;
        const p = object(node.properties), metric = text(p.metric); if (!measured.has(metric)) continue;
        if (definitions.has(metric)) invalid('Duplicate native counting definitions.');
        definitions.set(metric, { metric, title: text(p.title), definition: text(p.definition), interpretation: text(p.interpretation), exceptions: text(p.exceptions), unit: text(p.unit) });
      }
      analysis.metricDefinitions = [...definitions.values()];
    } catch { warnings.push('Native counting definitions could not be displayed. Measurement values and exact evidence export are unchanged.'); }
  }
  return { analysis, checks, rules, findings, metrics, measured: metrics.filter(m => m.status === 'measured').length, excludedPaths, risk, warnings };
}
