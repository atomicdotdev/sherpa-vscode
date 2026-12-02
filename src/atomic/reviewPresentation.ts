import type { AuditRule, ReviewMetric } from '../shared/review';

export const metricNames: Record<string, string> = {
  method_length: 'Function length', class_length: 'Class length', method_count: 'Methods', parameter_count: 'Parameters',
  nesting_depth: 'Nesting depth', cyclomatic_complexity: 'Cyclomatic complexity', class_complexity: 'Class complexity',
  dependency_fan_out: 'Dependency fan-out', public_surface: 'Public surface', duplicated_tokens: 'Duplicated tokens',
};

/** Only actual measured values participate. A range is not a policy threshold. */
export function measuredMetricGroups(metrics: readonly ReviewMetric[]) {
  const groups = new Map<string, { id: string; label: string; observations: ReviewMetric[]; min: number; max: number }>();
  for (const metric of metrics) {
    if (metric.status !== 'measured' || metric.value == null) continue;
    const previous = groups.get(metric.metric);
    if (previous) {
      previous.observations.push(metric); previous.min = Math.min(previous.min, metric.value); previous.max = Math.max(previous.max, metric.value);
    } else groups.set(metric.metric, { id: metric.metric, label: metricNames[metric.metric] || metric.metric.replace(/_/g, ' '),
      observations: [metric], min: metric.value, max: metric.value });
  }
  return [...groups.values()];
}

/** Coalesce repeated missing-data explanations, not the underlying evidence. */
export function metricGapGroups(metrics: readonly ReviewMetric[]) {
  const groups = new Map<string, { status: string; reason: string; observations: ReviewMetric[]; paths: Set<string> }>();
  for (const metric of metrics) {
    if (metric.status === 'measured' && metric.value != null) continue;
    const reason = metric.reason || 'No measurement returned.', key = JSON.stringify([metric.status, reason]);
    const previous = groups.get(key);
    if (previous) { previous.observations.push(metric); previous.paths.add(metric.path); }
    else groups.set(key, { status: metric.status, reason, observations: [metric], paths: new Set([metric.path]) });
  }
  return [...groups.values()];
}

export function reviewPath(path: string) {
  const slash = path.lastIndexOf('/'), name = path.slice(slash + 1), folder = slash >= 0 ? path.slice(0, slash + 1) : '(root)';
  const vault = path === '.vault' || path.startsWith('.vault/');
  const extension = name.includes('.') && !name.startsWith('.') ? name.split('.').at(-1)!.toLowerCase() : '';
  const kind = vault ? 'vault' : /^(ts|tsx|js|jsx|mjs|cjs|rs|py|go|java|cs|c|cpp|cc|h|rb|swift|kt)$/.test(extension) ? 'source'
    : /^(json|yaml|yml|toml|lock)$/.test(extension) ? 'config' : /^(md|mdx|txt|rst)$/.test(extension) ? 'document' : 'other';
  return { path, name, folder, extension, kind, group: vault ? 'vault' : 'code' };
}

export function reviewPaths(paths: readonly string[]) {
  const rank: Record<string, number> = { source: 0, config: 1, document: 2, other: 3, vault: 4 };
  return paths.map(reviewPath).sort((a, b) => rank[a.kind] - rank[b.kind] || a.path.localeCompare(b.path));
}

export function ruleTone(rule: AuditRule): 'danger' | 'partial' | 'success' | 'quiet' {
  return rule.errors || rule.findings ? 'danger' : !rule.completed ? 'quiet' : rule.skipped ? 'partial' : 'success';
}
