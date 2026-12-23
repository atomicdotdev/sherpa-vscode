import { describe, expect, test } from 'bun:test';
import { findSourceReviews } from '../src/atomic/sourceReview.ts';
import { reviewDisplay } from '../src/atomic/reviewDisplay.ts';
import { isReviewData } from '../src/shared/review.ts';
import { reviewInsights, auditCounts, observationKind, rankedMeasurements } from '../webview/src/review/reviewInsights.ts';
import { sourceClient, sourceReviewRecord } from './sourceReviewFixture.mjs';

async function snapshot(mutate = () => {}, status = 'done') {
  const record = sourceReviewRecord({ status }); mutate(record.detail.subject.report, record);
  const f = sourceClient([record]);
  const s = (await findSourceReviews(f.client, f.pair))[0].snapshot;
  return { s, a: s.sourceReview.analysis, f };
}
describe('Retained actionable source-review analysis', () => {
  test('restores native audit calculations, metric baselines and risk without generating completed work', async () => {
    const { s, a, f } = await snapshot();
    expect(a.auditStatus).toBe('available'); expect(a.metricStatus).toBe('available'); expect(a.riskStatus).toBe('available');
    expect(auditCounts(s)).toEqual({ completed: 2, skipped: 1, errors: 0, baseline: 1, total: 3 });
    expect(s.risk).toMatchObject({ rating: 'medium', coverage: 'partial' });
    expect(a.comparisons[0]).toMatchObject({ path: 'src/cli.ts', before: { value: 2 }, after: { value: 3 }, delta: 1 });
    expect(a.comparisons[1]).toMatchObject({ before: { status: 'not_applicable' }, after: { value: 5 } });
    expect(a.comparisons[1].delta).toBeUndefined(); expect(observationKind(a.comparisons[1])).toBe('new');
    expect(a.impact).toMatchObject({ unresolved: 2, searchedAfter: 0, checkedContracts: 0 });
    expect(a.impact.functions[0]).toMatchObject({ id: 'src/answer.ts#answer', change: 'added', after: { startLine: 1, endLine: 5 } });
    expect(f.calls.some(c => ['prepare', 'open'].includes(c[0]))).toBe(false);
  });
  test('native zero stays zero; unavailable is not zero or a synthetic delta', async () => {
    const { a, s } = await snapshot();
    const zero = a.comparisons.find(m => m.metric === 'duplicated_tokens');
    expect(zero).toMatchObject({ before: { value: 0 }, after: { value: 0 }, delta: 0 });
    expect(observationKind(zero)).toBe('unchanged');
    const unsupported = a.comparisons.at(-1); expect(unsupported.after.status).toBe('unavailable'); expect(unsupported.after.value).toBeUndefined();
    expect(rankedMeasurements(s).map(m => m.metric)).toContain('duplicated_tokens');
    expect(rankedMeasurements(s)[0].delta).toBe(1);
  });
  test('missing/unsupported sections are unavailable rather than empty passing results', async () => {
    for (const mutate of [r => delete r.changes[0].analysis, r => r.changes[0].analysis.schema = 'future', r => r.changes[0].analysis = 'invalid']) {
      const { a, s } = await snapshot(mutate); expect(a.auditStatus).toBe('unavailable'); expect(a.metricStatus).toBe('unavailable'); expect(s.checks).toEqual([]);
    }
    const { a, s } = await snapshot(r => delete r.graph.risk);
    expect(a.riskStatus).toBe('unavailable'); expect(a.impact).toBeUndefined(); expect(s.risk.rating).toBe('unknown');
  });
  test('foreign check/path/finding source and invalid regions cannot become local clean evidence', async () => {
    for (const mutate of [r => r.changes[0].analysis.checks[0].change = 'FOREIGN', r => r.changes[0].analysis.checks[0].path = '../outside',
      r => r.changes[0].analysis.excluded_metadata_paths = ['foreign.ts']]) {
      const { a, s } = await snapshot(mutate); expect(a.auditStatus).toBe('unavailable'); expect(s.checks).toEqual([]); expect(s.rules).toEqual([]);
    }
    const { a } = await snapshot(r => r.changes[0].analysis.metrics[0].after_location = { path: 'other.ts', start_line: 5, end_line: 1 });
    expect(a.metricStatus).toBe('unavailable'); expect(a.comparisons).toEqual([]);
  });
  test('unsafe/negative measurements, contradictory deltas and absent baselines fail visibly', async () => {
    for (const mutate of [m => m.observation.after.value = Number.MAX_SAFE_INTEGER + 1,
      m => m.observation.after.value = -1, m => m.delta = 99,
      m => delete m.observation.before, m => m.observation.before = { status: 'not_applicable', reason: 'File is absent in this revision' }]) {
      const { a } = await snapshot(r => mutate(r.changes[0].analysis.metrics[0]));
      expect(a.metricStatus).toBe('unavailable'); expect(a.comparisons).toEqual([]); expect(a.metricNotice).toContain('could not be displayed');
    }
    const { a } = await snapshot(r => { const m = r.changes[0].analysis.metrics[0]; delete m.observation.before; m.delta = null; });
    expect(a.metricStatus).toBe('available'); expect(a.comparisons[0].before.status).toBe('unavailable'); expect(a.comparisons[0].after.value).toBe(3); expect(a.comparisons[0].delta).toBeUndefined();
  });
  test('incomplete caller analysis never implies isolation or a clean private change', async () => {
    const { s, a } = await snapshot(); const plan = reviewInsights(s);
    expect(a.impact.callersAfter).toEqual([]); expect(a.impact.unresolved).toBe(2);
    expect(plan.steps.some(step => step.title.includes('unresolved caller'))).toBe(true);
    expect(plan.steps.find(step => step.title.includes('unresolved caller')).detail).toContain('has not established every affected caller');
    for (const mutate of [r => r.graph.risk.impact[0].change = 'FOREIGN', r => r.graph.risk.impact[0].changed_functions[0].after.path = 'outside.ts',
      r => r.graph.risk.impact[0].compatible_call_contracts = 1]) {
      const { a } = await snapshot(mutate); expect(a.riskStatus).toBe('unavailable'); expect(a.impact).toBeUndefined();
    }
  });
  test('plain-language steps cite measured code changes without assigning reviewer acceptance', async () => {
    const { s } = await snapshot(() => {}, 'in_progress'), plan = reviewInsights(s);
    expect(plan.headline).toBe('Review imports and API changes');
    expect(plan.steps[0]).toMatchObject({ title: 'Review dependency changes in src/cli.ts', tab: 'metrics' });
    expect(plan.steps[0].detail).toContain('2 → 3 (+1)');
    expect(plan.steps.some(step => step.title.includes('Verify behavior'))).toBe(true);
    expect(s.sourceReview.cards[0].outcome).toBe('pending');
  });
  test('audit errors are distinct from native findings and do not become successful checks', async () => {
    const { s } = await snapshot(r => { r.changes[0].analysis.checks[1].status = 'error'; }, 'in_progress');
    expect(auditCounts(s).errors).toBe(1); expect(s.findings).toEqual([]);
    expect(reviewInsights(s).headline).toContain('Resolve failed checks');
  });
  test('reported findings carry their native correction/location and never satisfy source judgments', async () => {
    const finding = { number: 1, id: 'F1', passes: ['anti_slop'], finding: { change: 'placeholder', summary: 'Empty catch hides failure',
      severity: 'high', confidence: 'high', proposed_correction: 'Handle or propagate the error.', requirement_or_rule: { id: 'anti-slop.empty-catch' },
      locations: [{ path: 'src/answer.ts', start_line: 1, end_line: 2, side: 'after' }], evidence: [{ reference: 'src/answer.ts:1', observation: 'Catch body has no behavior.' }] } };
    const { s } = await snapshot(r => { finding.finding.change = r.selected_roots[0]; r.graph.findings = [finding]; }, 'in_progress');
    expect(s.findings[0]).toMatchObject({ severity: 'high', correction: 'Handle or propagate the error.', locations: ['src/answer.ts:1–2 (after)'] });
    expect(s.rules.find(r => r.id === 'anti-slop.empty-catch').findings).toBe(1);
    expect(reviewInsights(s).headline).toContain('reported findings'); expect(s.sourceReview.cards[0].outcome).toBe('pending');
    const { a } = await snapshot(r => { r.graph.findings = [{ ...finding, finding: { ...finding.finding, change: 'FOREIGN' } }]; });
    expect(a.auditStatus).toBe('unavailable');
  });
  test('native source title is resolved by canonical UID, not an opaque change prompt', async () => {
    const { a } = await snapshot((r, record) => { r.intents = [{ frontmatter: { uid: record.detail.subject.work[0].intent.split(':').at(-1), title: 'Expand meaningful unit coverage' } }]; });
    expect(a.title).toBe('Expand meaningful unit coverage');
  });
  test('native high-priority drivers lead inspection without a client risk score or new verdict', async () => {
    const { s } = await snapshot(r => { r.graph.risk.assessment.rating = 'high'; r.graph.risk.model.rules[0].level = 'high'; }, 'in_progress');
    const plan = reviewInsights(s);
    expect(plan.headline).toBe('Inspect the high-priority change risk'); expect(plan.steps[0].tab).toBe('impact');
    expect(plan.steps[0].detail).toBe('Declared dependency fan-out increased by 1.'); expect(s.sourceReview.cards[0].outcome).toBe('pending');
  });
  test('counting guides come from native metric cards without changing measured values', async () => {
    const { a } = await snapshot(r => { r.graph.nodes = [{ kind: 'metric_card', properties: { metric: 'dependency_fan_out', title: 'Declared dependency fan-out',
      definition: 'Count distinct explicit dependency units; de-duplicate aliases.', interpretation: 'Inspect coupling growth, not installed packages.', exceptions: 'Composition roots can coordinate many dependencies.', unit: 'count' } }]; });
    expect(a.metricDefinitions[0].definition).toContain('distinct explicit dependency'); expect(a.comparisons[0].delta).toBe(1);
  });
  test('native bound callers outside changed files retain their actual recorded regions', async () => {
    const { a } = await snapshot(r => {
      const i = r.graph.risk.impact[0]; i.callers_after = [{ caller: 'src/main.ts#main', callee: 'src/answer.ts#answer', binding: 'explicit_import',
        location: { path: 'src/main.ts', start_line: 8, end_line: 8 }, declaration: { path: 'src/answer.ts', start_line: 1, end_line: 5 } }];
      i.unresolved_references = 0; i.searched_files_after = 3; i.gaps = []; i.checked_call_contracts = i.compatible_call_contracts = 1;
    });
    expect(a.riskStatus).toBe('available'); expect(a.impact.callersAfter[0]).toMatchObject({ caller: 'src/main.ts#main', location: { path: 'src/main.ts', startLine: 8 } });
    expect(a.impact.checkedContracts).toBe(1);
  });
  test('source analysis crosses only its validated DTO boundary; exact native bytes remain export-only', async () => {
    const { s } = await snapshot(), original = s.json, data = reviewDisplay(s, '/repo', { openReview: true, chooseReview: false, inspectChange: true });
    expect(isReviewData(data)).toBe(true); expect(data.snapshot.json).toBeUndefined(); expect(s.json).toBe(original);
    const corrupt = structuredClone(data); corrupt.snapshot.sourceReview.analysis.comparisons[0].after.value = Infinity;
    expect(isReviewData(corrupt)).toBe(false);
  });
  test('projects intentCard, tasks, riskModel, call-edge contract flags, unsupportedLanguages, and fileDiffs through the strict DTO', async () => {
    const { s, a } = await snapshot((r, record) => {
      const intentUid = record.detail.subject.work[0].intent.split(':').at(-1);
      r.intents = [{
        id: 'TEST::author::1',
        frontmatter: { id: 'TEST::author::1', uid: intentUid, title: 'Extract answer cleanly', status: 'needs-review', priority: 'high' },
        current_document_criteria_and_tasks: {
          '@id': `urn:atomic:intent:${intentUid}`,
          humanKey: 'TEST::author::1',
          title: 'Extract answer cleanly',
          status: 'needs-review',
          priority: 'high',
          why: 'Keep answer computation reusable and testable.',
          hasTask: [
            { '@id': `urn:atomic:task:${intentUid}-1`, text: 'Add answer helper', taskStatus: 'done', satisfies: [`urn:atomic:ac:${intentUid}-ac-1`], touchesFile: ['src/answer.ts', '.vault/intents/ignored/intent.md'] },
            { '@id': `urn:atomic:task:${intentUid}-2`, text: 'Wire CLI callsite', taskStatus: 'open', satisfies: [], touchesFile: ['src/cli.ts'] },
          ],
        },
      }];
      r.changes[0].paths.push('scripts/deploy.rb', 'README.md', 'package.json');
      r.changes[0].diff = [
        'diff --git a/src/cli.ts b/src/cli.ts',
        '--- a/src/cli.ts',
        '+++ b/src/cli.ts',
        '@@ -1,3 +1,4 @@',
        ' import { run } from "./run";',
        '+import { answer } from "./answer";',
        '-export const old = 1;',
        ' export const main = () => answer();',
      ].join('\n');
      r.graph.risk.model.profile = {
        name: 'balanced', broad_functions: 50, broad_files: 5, broad_components: 2,
        api_functions: 20, api_components: 3, api_growth: 10, propagation_callers: 25,
        propagation_files: 5, moderate_functions: 10, moderate_files: 5, moderate_callers: 5,
      };
      r.graph.risk.model.facts = {
        available: true, production_functions: 2, existing_production_functions: 1,
        test_support_functions: 0, signature_changes: 1,
        production_paths: ['src/answer.ts', 'src/cli.ts'], components: ['src'],
        existing_production_callers: 1, existing_caller_files: 1, outside_change_callers: 0,
        public_growth: 2, unresolved_references: 2, surface_measurements_complete: true,
        dependency_growth: null,
      };
      r.graph.risk.impact[0].callers_after = [{
        caller: 'src/cli.ts#<module>', callee: 'src/answer.ts#answer', binding: 'explicit_import',
        target_present: true, visibility_compatible: false, configuration_dependent: true,
        location: { path: 'src/cli.ts', start_line: 4, end_line: 4 },
        declaration: { path: 'src/answer.ts', start_line: 1, end_line: 5 },
      }];
    });
    expect(a.intentCard).toEqual({
      id: 'urn:atomic:intent:01M8SJD7CYV9EXDCR5K527H6TM',
      humanKey: 'TEST::author::1',
      title: 'Extract answer cleanly',
      description: 'Keep answer computation reusable and testable.',
      status: 'needs-review',
      priority: 'high',
    });
    expect(a.tasks).toHaveLength(2);
    expect(a.tasks[0].files).toEqual(['src/answer.ts']);
    expect(a.tasks[1].files).toEqual(['src/cli.ts']);
    expect(a.riskModel?.profile.broadFunctions).toBe(50);
    expect(a.riskModel?.facts.productionPathsCount).toBe(2);
    expect(a.riskModel?.facts.dependencyGrowth).toBeUndefined();
    expect(a.impact?.callersAfter[0]).toMatchObject({ targetPresent: true, visibilityCompatible: false, configurationDependent: true });
    expect(a.unsupportedLanguages?.extensions).toContain('.rb');
    expect(a.unsupportedLanguages?.samplePaths).not.toContain('README.md');
    expect(a.unsupportedLanguages?.samplePaths).not.toContain('package.json');
    expect(a.fileDiffs?.[0]).toMatchObject({ path: 'src/cli.ts', added: 1, removed: 1 });
    const data = reviewDisplay(s, '/repo', { openReview: true, chooseReview: false, inspectChange: true, openLocation: true });
    expect(isReviewData(data)).toBe(true);
  });
});
