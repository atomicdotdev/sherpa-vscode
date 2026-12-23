import type { ReviewComparison, ReviewDisplay } from '../../../src/shared/review';
import type { ReviewTab } from './state';
import { metricNames } from '../../../src/atomic/reviewPresentation';

export const metricLabel = (id: string) => ({ dependency_fan_out: 'Declared dependencies', public_surface: 'Public exports',
  cyclomatic_complexity: 'Decision paths (complexity)', duplicated_tokens: 'Repeated code tokens' }[id] || metricNames[id] || id);
export const quantity = (n: number, name: string, plural = `${name}s`) => `${n} ${n === 1 ? name : plural}`;

export const auditNames: Record<string, string> = {
  'structural.syntax': 'Syntax errors', 'anti-slop.rust-placeholder': 'Unfinished implementation',
  'anti-slop.empty-catch': 'Empty catch blocks', 'anti-slop.failure-masking': 'Failures reported as success',
  'anti-slop.duplicated-behavior': 'Repeated behavior', 'anti-slop.manageability': 'Growing complexity',
  'anti-slop.async-resource-safety': 'Async and resource safety', 'anti-slop.unnecessary-machinery': 'Unnecessary machinery',
  'anti-slop.weak-verification': 'Weak verification', 'anti-slop.unsafe-shortcuts': 'Safety bypasses',
};
export const metricHelp: Record<string, string> = {
  method_length: 'Lines counted in this function by the native source-syntax convention.',
  class_length: 'Lines counted in this class by the native source-syntax convention.',
  method_count: 'Methods declared in this class.', parameter_count: 'Parameters accepted by this function.',
  nesting_depth: 'Depth of nested control flow. Inspect additional nesting for readability.',
  cyclomatic_complexity: 'Independent paths indicated by syntax, not a defect count or executed test coverage.',
  class_complexity: 'Source-syntax complexity aggregated for the class.',
  dependency_fan_out: 'Distinct declared dependency units, including local module paths. Repeated declarations/aliases are deduplicated; this is not a count of newly installed packages.',
  public_surface: 'Declared public/exported units. Changes need compatibility inspection.',
  duplicated_tokens: 'Repeated changed token positions within the native comparison scope, not whole-project duplication.',
};
export function observationKind(m: ReviewComparison): 'changed' | 'new' | 'removed' | 'unchanged' | 'uncompared' {
  if (m.delta !== undefined) return m.delta ? 'changed' : 'unchanged';
  if (m.after.status === 'measured' && m.before.status === 'not_applicable' && /file is absent/i.test(m.before.reason || '')) return 'new';
  if (m.before.status === 'measured' && m.after.status === 'not_applicable' && /file is absent/i.test(m.after.reason || '')) return 'removed';
  return 'uncompared';
}
export function rankedMeasurements(s: ReviewDisplay): ReviewComparison[] {
  const rank = { changed: 0, new: 1, removed: 1, uncompared: 2, unchanged: 3 };
  const priority: Record<string, number> = { method_length: 0, cyclomatic_complexity: 1, parameter_count: 2, nesting_depth: 3, public_surface: 4, dependency_fan_out: 5 };
  const comps = (s.sourceReview?.analysis ?? s.analysis)?.comparisons || [];
  return comps.filter(m => m.before.status === 'measured' || m.after.status === 'measured')
    .sort((a, b) => rank[observationKind(a)] - rank[observationKind(b)] || a.path.localeCompare(b.path) || (priority[a.metric] ?? 9) - (priority[b.metric] ?? 9) || a.metric.localeCompare(b.metric));
}
export function auditCounts(s: ReviewDisplay) {
  const checks = s.checks.filter(c => c.rule !== 'recorded-baseline');
  return { completed: checks.filter(c => c.status === 'completed').length, skipped: checks.filter(c => c.status === 'skipped').length,
    errors: checks.filter(c => c.status === 'error').length, baseline: s.checks.length - checks.length, total: checks.length };
}
export function prioritizedFindings(s: ReviewDisplay) {
  const order: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  return [...s.findings].sort((a, b) => (order[a.severity] ?? 5) - (order[b.severity] ?? 5) || a.number - b.number);
}
export function reviewInsights(s: ReviewDisplay) {
  const r = s.sourceReview!, a = r.analysis, impact = a?.impact, counts = auditCounts(s);
  const findings = prioritizedFindings(s), highRisk = a?.drivers.find(d => d.level === 'high' || d.level === 'critical');
  const steps: { title: string; detail: string; tab: ReviewTab }[] = [];
  if (findings.length) steps.push({ title: 'Inspect the reported findings', detail: `${quantity(findings.length, 'finding')}. ${findings[0].summary}`, tab: 'audits' });
  if (counts.errors) steps.push({ title: 'Resolve audit execution errors', detail: `${quantity(counts.errors, 'check')} failed to run. These results cannot stand in for completed checks.`, tab: 'audits' });
  if (impact?.issues.some(i => i.introduced)) steps.push({ title: 'Inspect introduced call-contract issues', detail: impact.issues.find(i => i.introduced)!.summary, tab: 'impact' });
  if (highRisk) steps.push({ title: 'Inspect the high-priority risk driver', detail: highRisk.reason, tab: 'impact' });
  const dependency = rankedMeasurements(s).find(m => m.metric === 'dependency_fan_out' && m.delta !== undefined && m.delta > 0);
  if (dependency) steps.push({ title: `Review dependency changes in ${dependency.path}`, detail: `Declared dependencies ${dependency.before.value} → ${dependency.after.value} (+${dependency.delta}). This includes local modules, not just packages. Check that the new imports are necessary and compatible.`, tab: 'metrics' });
  if (impact?.modulePaths.length) steps.push({ title: 'Inspect imports and module-level changes', detail: `${impact.modulePaths.slice(0, 3).join(', ')}. These changes need implementation review beyond function-call checks.`, tab: 'impact' });
  if (impact?.unresolved) steps.push({ title: 'Check unresolved caller relationships', detail: `${quantity(impact.unresolved, 'reference')} could not be bound. Static analysis has not established every affected caller.`, tab: 'impact' });
  if (counts.skipped) steps.push({ title: 'Verify behavior outside the completed audits', detail: `${quantity(counts.skipped, 'check')} ${counts.skipped === 1 ? 'was' : 'were'} skipped. Inspect the affected tests and confirm their execution evidence; audits do not run the test suite.`, tab: 'audits' });
  if (!a || a.auditStatus === 'unavailable' || a.metricStatus === 'unavailable' || a.riskStatus === 'unavailable') steps.push({ title: 'Account for missing calculations', detail: 'One or more analysis sections are unavailable. Inspect their limitations rather than interpreting missing results as safe.', tab: !a || a.riskStatus === 'unavailable' ? 'impact' : a.metricStatus === 'unavailable' ? 'metrics' : 'audits' });
  steps.push({ title: 'Assess the original acceptance criteria', detail: `${quantity(r.criteria.length, 'original criterion', 'original criteria')}. Compare the implementation and test evidence before recording a judgment.`, tab: 'conformance' });
  const headline = r.reviewStatus === 'done' ? 'Completed review — retained results' : s.findings.length ? 'Inspect the reported findings before deciding'
    : counts.errors ? 'Resolve failed checks before relying on this report' : impact?.issues.some(i => i.introduced) ? 'Inspect introduced call-contract issues'
    : highRisk ? 'Inspect the high-priority change risk' : impact?.modulePaths.length ? 'Review imports and API changes'
    : counts.skipped || impact?.unresolved ? 'Review the uncovered behavior' : 'Check the implementation against its intent';
  const tone = s.findings.length || counts.errors || impact?.issues.some(i => i.introduced) || highRisk ? 'danger' : a?.riskStatus !== 'available' || s.risk.coverage !== 'complete' || counts.skipped ? 'partial' : 'quiet';
  return { headline, tone, steps: steps.slice(0, 4), counts };
}
