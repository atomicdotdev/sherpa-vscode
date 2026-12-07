import { createHash } from 'node:crypto';
import type { AtomicRepository } from '@atomicdotdev/nodeatomic' with { 'resolution-mode': 'import' };

import type { AuditCheck, AuditRule, ReviewFinding, ReviewCriterion, ReviewMetric, ReviewDisplay } from '../shared/review';
export type { AuditCheck, AuditRule, ReviewFinding, ReviewCriterion, ReviewMetric, ReusedReviewWork } from '../shared/review';
type ObjectValue = Record<string, unknown>;
export type DraftReviewSnapshot = ReviewDisplay & { json: string };

function fail(message: string): never { throw new Error(`Atomic review report rejected: ${message}`); }
function object(value: unknown, name: string): ObjectValue {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as ObjectValue : fail(`${name} must be an object`);
}
function text(value: unknown, name: string): string { return typeof value === 'string' && value.length > 0 && Buffer.byteLength(value, 'utf8') <= 32768 ? value : fail(`${name} is missing or exceeds the 32 KiB field limit`); }
function array(value: unknown, name: string): unknown[] {
  return Array.isArray(value) && value.length <= 65536 ? value : fail(`${name} must be a bounded array`);
}
function strings(value: unknown, name: string): string[] { return array(value, name).map((entry) => text(entry, name)); }
function optionalStrings(value: unknown, name: string): string[] { return value == null ? [] : strings(value, name); }
function integer(value: unknown, name: string): number { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fail(`${name} must be a nonnegative integer`); }
function equal(value: unknown, expected: string, name: string): void { if (value !== expected) fail(`${name} does not match the selected draft snapshot`); }
function sourceMap(value: unknown, name: string): void {
  for (const hash of Object.values(object(value, name))) text(hash, `${name} hash`);
}

/** Admit the native snapshot, not a JS reconstruction of its AST. All source pins
 * remain in exact JSON for export; display projections never approve the work.
 */
export function admitDraftReview(report: { schema?: string | null; payload?: Uint8Array | null } | null | undefined,
  view: string): DraftReviewSnapshot {
  if (report?.schema !== 'atomic.review.report.v1') fail('missing or unsupported report envelope');
  if (!(report.payload instanceof Uint8Array) || !report.payload.length || report.payload.length > 64 * 1024 * 1024) fail('missing or oversized report payload (64 MiB limit)');
  let json: string, value: unknown;
  try {
    json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(report.payload);
    value = JSON.parse(json);
  } catch { return fail('payload is not valid UTF-8 JSON'); }
  const root = object(value, 'report');
  if (root.schema_version !== 3 || root.independent_approval !== false) fail('unsupported snapshot version or unexpected approval claim');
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
  const metrics = (analysis.metrics == null ? [] : array(analysis.metrics, 'metrics')).map((entry): ReviewMetric => {
    const item = object(entry, 'metric'), observation = object(item.observation, 'metric observation'), after = object(observation.after, 'after measurement');
    const path = text(item.path, 'metric path'); if (!pathSet.has(path)) fail('metric path is outside the snapshot');
    const status = text(after.status, 'measurement status');
    if (!['measured', 'unavailable', 'not_applicable'].includes(status)) fail('unsupported measurement status');
    return { path, metric: text(observation.metric, 'metric name'), subject: text(observation.subject, 'metric subject'), status,
      value: status === 'measured' ? integer(after.value, 'measured value') : undefined,
      reason: status !== 'measured' ? text(after.reason, 'measurement reason') : undefined, detail: text(item.detail, 'metric detail') };
  });
  const rules = new Map<string, AuditRule>();
  const findingCounts = new Map<string, number>();
  for (const finding of findings) findingCounts.set(finding.rule, (findingCounts.get(finding.rule) || 0) + 1);
  for (const check of checks) {
    let rule = rules.get(check.rule);
    if (!rule) { rule = { id: check.rule, completed: 0, skipped: 0, errors: 0, findings: findingCounts.get(check.rule) || 0, checks: [] }; rules.set(rule.id, rule); }
    if (check.status === 'error') rule.errors++; else rule[check.status]++;
    rule.checks.push(check);
  }
  const risk = graph.risk == null ? undefined : object(graph.risk, 'risk'), assessment = risk ? object(risk.assessment, 'risk assessment') : undefined;
  return { view, parent: typeof source.parent_view === 'string' ? source.parent_view : undefined, state, membership, sourceRef,
    project: text(scope.project, 'project'), reportHash: createHash('sha256').update(report.payload).digest('hex'), json,
    paths, excludedPaths: optionalStrings(analysis.excluded_metadata_paths, 'excluded metadata paths'), rules: [...rules.values()], checks, findings,
    criteria, metrics, measured: metrics.filter((metric) => metric.status === 'measured').length,
    passes: array(graph.passes, 'passes').map((entry) => { const pass = object(entry, 'pass');
      return { id: text(pass.pass, 'pass id'), status: text(pass.status, 'pass status'), detail: text(pass.detail, 'pass detail') }; }),
    intents: array(conformance.intents, 'conformance intents').map((entry) => { const item = object(entry, 'context intent');
      return { id: text(item.human_key || item.id, 'intent id'), title: text(item.title, 'intent title'), status: text(item.status, 'intent status'),
        sourceKind: text(item.source_kind, 'intent source kind'), sourceHash: text(item.source_hash, 'intent source hash') }; }),
    inventoryHash: text(catalogue.current_inventory_hash, 'inventory hash'),
    risk: { rating: assessment ? text(assessment.rating, 'risk rating') : 'unknown',
      coverage: assessment ? text(assessment.coverage, 'risk coverage') : 'unavailable',
      rationale: assessment ? text(assessment.rationale, 'risk rationale') : 'No risk assessment returned.',
      relationshipCoverage: risk ? text(risk.relationship_coverage, 'relationship coverage') : 'No structural relationship coverage returned.',
      limitations: assessment ? strings(assessment.limitations, 'risk limitations') : [] },
    warnings: [...strings(root.warnings, 'warnings'), ...strings(graph.diagnostics, 'graph diagnostics'),
      ...optionalStrings(analysis.metric_diagnostics, 'metric diagnostics'), ...strings(conformance.diagnostics, 'conformance diagnostics')],
    generatedAt: new Date().toISOString() };
}

export async function readDraftViewReview(client: Pick<AtomicRepository, 'generateReview'>, view: string): Promise<DraftReviewSnapshot> {
  if (typeof view !== 'string' || !view.trim() || view.includes('\0')) throw new Error('Select an Atomic draft view to review.');
  if (typeof client.generateReview !== 'function') throw new Error('This nodeatomic build lacks generateReview. Update the consumer and matching installed runtime.');
  const response = await client.generateReview({ view });
  return admitDraftReview(response.report, view);
}
