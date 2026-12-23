import type {
  AuditCheck, AuditRule, ReviewCall, ReviewComparison, ReviewDiffHunk, ReviewDisplay,
  ReviewFileDiff, ReviewFinding, ReviewIntentCard, ReviewLocation, ReviewMeasurement,
  ReviewRiskModel, ReviewTask, SourceAnalysis, UnsupportedLanguageSummary,
} from '../shared/review';

type Obj = Record<string, unknown>;
function invalid(message: string): never { throw new Error(message); }
const object = (v: unknown): Obj => v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : invalid('Expected a native analysis object.');
const text = (v: unknown): string => typeof v === 'string' && v.length <= 32768 ? v : invalid('Missing or oversized native analysis text.');
const optionalText = (v: unknown): string | undefined => {
  if (v == null) return undefined;
  const s = text(v).trim();
  return s ? s : undefined;
};
const list = (v: unknown): unknown[] => Array.isArray(v) && v.length <= 65536 ? v : invalid('Missing or oversized native analysis list.');
const strings = (v: unknown) => list(v).map(text);
const count = (v: unknown): number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : invalid('Unsafe or invalid native analysis count.');
const bool = (v: unknown): boolean => typeof v === 'boolean' ? v : invalid('Missing native analysis coverage flag.');
const optionalBool = (v: unknown): boolean | undefined => v == null ? undefined : bool(v);
const optionalCount = (v: unknown) => v == null ? undefined : count(v);
const isVaultPath = (p: string): boolean => p.startsWith('.vault/') || p.includes('/.vault/');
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

const UNREGISTERED_CODE_EXTENSIONS = new Set([
  'rb', 'rake', 'gemspec', 'rbw', 'kt', 'kts', 'cs', 'csx', 'fs', 'fsi', 'fsx', 'vb',
  'php', 'phtml', 'scala', 'sc', 'sbt', 'ex', 'exs', 'erl', 'hrl', 'gleam',
  'sh', 'bash', 'zsh', 'fish', 'ksh', 'ps1', 'psm1', 'bat', 'cmd', 'awk', 'sed',
  'vue', 'svelte', 'astro', 'zig', 'nim', 'odin', 'd', 'v', 'cr', 'm', 'mm', 'cu', 'cuh',
  'asm', 's', 'hs', 'lhs', 'ml', 'mli', 're', 'rei', 'res', 'resi', 'elm', 'purs',
  'clj', 'cljs', 'cljc', 'lisp', 'scm', 'rkt', 'dart', 'lua', 'pl', 'pm', 'r', 'jl',
  'groovy', 'gradle', 'tcl', 'coffee', 'sol', 'vy', 'wgsl', 'glsl', 'hlsl', 'metal',
  'vert', 'frag', 'sql', 'proto', 'graphql', 'gql', 'tf', 'hcl', 'nix', 'bzl', 'star',
  'cmake', 'f90', 'f95', 'f03', 'for', 'f', 'pas', 'cob', 'cbl', 'ada', 'adb', 'ads',
  'vhdl', 'vhd', 'sv', 'mojo',
]);

const OTHER_SOURCE_CODE_EXTENSIONS = new Set([
  'rs', 'ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs', 'py', 'pyi', 'go', 'java',
  'c', 'h', 'cc', 'cpp', 'cxx', 'hpp', 'hh', 'hxx', 'swift',
]);

function fileExtension(filePath: string): string | undefined {
  const base = filePath.split('/').at(-1) || '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0 || dot === base.length - 1) return undefined;
  return base.slice(dot + 1).toLowerCase();
}

export function detectUnsupportedLanguages(
  paths: string[],
  checks: AuditCheck[],
  comparisons: ReviewComparison[],
): UnsupportedLanguageSummary | undefined {
  const skippedUnsupported = new Set<string>();
  for (const c of checks) {
    if (c.status === 'skipped' && c.detail.includes('Unsupported language')) skippedUnsupported.add(c.path);
  }
  for (const m of comparisons) {
    if (
      (m.before.status === 'unavailable' && (m.before.reason || '').includes('Unsupported language')) ||
      (m.after.status === 'unavailable' && (m.after.reason || '').includes('Unsupported language'))
    ) {
      skippedUnsupported.add(m.path);
    }
  }
  const unsupportedPaths: string[] = [];
  const extensions = new Set<string>();
  const uniquePaths = [...new Set(paths)].sort();
  for (const p of uniquePaths) {
    if (isVaultPath(p)) continue;
    const ext = fileExtension(p);
    if (!ext) continue;
    const isUnregistered = UNREGISTERED_CODE_EXTENSIONS.has(ext);
    const isSkippedCode = OTHER_SOURCE_CODE_EXTENSIONS.has(ext) && skippedUnsupported.has(p);
    if (isUnregistered || isSkippedCode) {
      extensions.add(`.${ext}`);
      unsupportedPaths.push(p);
    }
  }
  if (!unsupportedPaths.length) return undefined;
  const maxSample = 6, maxExt = 8;
  return {
    filesCount: unsupportedPaths.length,
    extensions: [...extensions].sort().slice(0, maxExt),
    samplePaths: unsupportedPaths.slice(0, maxSample),
    omittedPaths: Math.max(0, unsupportedPaths.length - maxSample),
  };
}

function parseUnifiedDiffs(rawDiff: string, pathSet: Set<string>): ReviewFileDiff[] | undefined {
  const clean = rawDiff.replace(/\x1b\[[0-9;]*m/g, '');
  const lines = clean.split('\n');
  const normalizePath = (raw: string) => raw.replace(/^[ab]\//, '').replace(/\t.*$/, '').trim();
  const byPath = new Map<string, ReviewFileDiff>();
  let currentFile: ReviewFileDiff | undefined;
  let currentHunk: ReviewDiffHunk | undefined;
  let oldLine = 0, newLine = 0, lineBudget = 0;
  const MAX_FILES = 200, MAX_LINES_PER_FILE = 600, MAX_LINE_LEN = 1024;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('diff --git ')) { currentFile = undefined; currentHunk = undefined; continue; }
    if (line.startsWith('--- ')) {
      const next = lines[i + 1] || '';
      if (next.startsWith('+++ ')) {
        const oldPath = normalizePath(line.slice(4));
        const newPath = normalizePath(next.slice(4));
        const matched = pathSet.has(newPath) ? newPath : pathSet.has(oldPath) ? oldPath : undefined;
        if (matched && (byPath.has(matched) || byPath.size < MAX_FILES)) {
          currentFile = byPath.get(matched) || { path: matched, added: 0, removed: 0, hunks: [] };
          byPath.set(matched, currentFile);
          lineBudget = currentFile.hunks.reduce((sum, h) => sum + h.lines.length, 0);
        } else {
          currentFile = undefined;
        }
        currentHunk = undefined;
        i++;
        continue;
      }
    }
    if (!currentFile) continue;
    if (line.startsWith('@@ ')) {
      const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
      oldLine = m ? Number(m[1]) : 1;
      newLine = m ? Number(m[2]) : 1;
      currentHunk = { header: line.slice(0, MAX_LINE_LEN), lines: [] };
      if (lineBudget < MAX_LINES_PER_FILE) currentFile.hunks.push(currentHunk);
    } else if (currentHunk) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        currentFile.added++;
        if (lineBudget < MAX_LINES_PER_FILE) {
          currentHunk.lines.push({ type: 'add', newLine: newLine++, text: line.slice(1, 1 + MAX_LINE_LEN) });
          lineBudget++;
        } else newLine++;
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        currentFile.removed++;
        if (lineBudget < MAX_LINES_PER_FILE) {
          currentHunk.lines.push({ type: 'del', oldLine: oldLine++, text: line.slice(1, 1 + MAX_LINE_LEN) });
          lineBudget++;
        } else oldLine++;
      } else if (line.startsWith(' ')) {
        if (lineBudget < MAX_LINES_PER_FILE) {
          currentHunk.lines.push({ type: 'ctx', oldLine: oldLine++, newLine: newLine++, text: line.slice(1, 1 + MAX_LINE_LEN) });
          lineBudget++;
        } else { oldLine++; newLine++; }
      }
    }
  }
  const result = [...byPath.values()].filter(d => d.hunks.length > 0 || d.added > 0 || d.removed > 0);
  return result.length ? result : undefined;
}

function projectIntentAndTasks(source: Obj | undefined, sourceUid?: string): { intentCard?: ReviewIntentCard; tasks: ReviewTask[] } {
  if (!source) return { tasks: [] };
  const fm = source.frontmatter && typeof source.frontmatter === 'object' && !Array.isArray(source.frontmatter)
    ? source.frontmatter as Obj : undefined;
  const rawNode = source.current_document_criteria_and_tasks;
  const node = rawNode && typeof rawNode === 'object' && !Array.isArray(rawNode) ? rawNode as Obj : undefined;

  let intentCard: ReviewIntentCard | undefined;
  const tasks: ReviewTask[] = [];

  if (node) {
    try {
      const id = optionalText(node['@id']) || (sourceUid ? `urn:atomic:intent:${sourceUid}` : '');
      const humanKey = optionalText(node.humanKey) || optionalText(source.id) || optionalText(fm?.id) || id;
      const title = optionalText(node.title) || optionalText(fm?.title) || humanKey;
      const description = optionalText(node.why) || optionalText(fm?.description);
      const status = optionalText(node.status) || optionalText(fm?.status) || '';
      const priority = optionalText(node.priority) || optionalText(fm?.priority);
      if (id && title) {
        intentCard = { id, humanKey, title, ...(description ? { description } : {}), status, ...(priority ? { priority } : {}) };
      }
      if (Array.isArray(node.hasTask)) {
        node.hasTask.forEach((value, idx) => {
          const t = object(value);
          const taskId = optionalText(t['@id']) || optionalText(t.id) || `task:${idx + 1}`;
          const short = taskId.split(':').at(-1) || taskId;
          const label = short ? `Task ${idx + 1} · ${short}` : `Task ${idx + 1}`;
          const taskText = optionalText(t.text) || '';
          const taskStatus = optionalText(t.taskStatus) || optionalText(t.status) || 'open';
          const rawSatisfies = t.satisfies == null ? [] : Array.isArray(t.satisfies) ? strings(t.satisfies) : [text(t.satisfies)];
          const rawFiles = t.touchesFile == null ? [] : Array.isArray(t.touchesFile) ? strings(t.touchesFile) : [text(t.touchesFile)];
          const files = rawFiles.filter(f => {
            if (!f || isVaultPath(f) || f.startsWith('/') || f.includes('\\') || f.includes('\0') || f.split('/').includes('..')) return false;
            return true;
          });
          tasks.push({ id: taskId, label, text: taskText, status: taskStatus, satisfies: rawSatisfies, files });
        });
      }
    } catch { /* Preserve safe fallback if optional task metadata is malformed. */ }
  } else if (fm && typeof fm.title === 'string' && fm.title.trim()) {
    const id = sourceUid ? `urn:atomic:intent:${sourceUid}` : optionalText(fm.uid) || '';
    const humanKey = optionalText(fm.id) || optionalText(source.id) || id;
    const description = optionalText(fm.description);
    const priority = optionalText(fm.priority);
    const status = optionalText(fm.status) || '';
    if (id) {
      intentCard = { id, humanKey, title: text(fm.title), ...(description ? { description } : {}), status, ...(priority ? { priority } : {}) };
    }
  }
  return { intentCard, tasks };
}

export function projectRiskModel(model: Obj | undefined): ReviewRiskModel | undefined {
  if (!model || model.profile == null || model.facts == null) return undefined;
  const p = object(model.profile), f = object(model.facts);
  if (p.broad_functions == null || p.moderate_functions == null) return undefined;
  const profile: ReviewRiskModel['profile'] = {
    name: text(p.name),
    broadFunctions: count(p.broad_functions),
    broadFiles: count(p.broad_files),
    broadComponents: count(p.broad_components),
    apiFunctions: count(p.api_functions),
    apiComponents: count(p.api_components),
    apiGrowth: count(p.api_growth),
    propagationCallers: count(p.propagation_callers),
    propagationFiles: count(p.propagation_files),
    moderateFunctions: count(p.moderate_functions),
    moderateFiles: count(p.moderate_files),
    moderateCallers: count(p.moderate_callers),
  };
  const productionPathsCount = Array.isArray(f.production_paths) ? list(f.production_paths).length : count(f.production_paths_count ?? 0);
  const componentsList = Array.isArray(f.components) ? strings(f.components) : undefined;
  const componentsCount = componentsList ? componentsList.length : count(f.components_count ?? 0);
  const publicGrowth = optionalCount(f.public_growth);
  const addedFilePublicUnits = optionalCount(f.added_file_public_units);
  const publicRemoved = optionalCount(f.public_removed);
  const surfaceComplete = f.surface_measurements_complete === true;
  const publicChurn = (surfaceComplete || publicGrowth !== undefined || addedFilePublicUnits !== undefined || publicRemoved !== undefined)
    ? (publicGrowth ?? 0) + (addedFilePublicUnits ?? 0) + (publicRemoved ?? 0)
    : undefined;
  const facts: ReviewRiskModel['facts'] = {
    productionFunctions: count(f.production_functions),
    productionPathsCount,
    componentsCount,
    existingProductionCallers: count(f.existing_production_callers),
    existingCallerFiles: count(f.existing_caller_files),
    ...(publicGrowth !== undefined ? { publicGrowth } : {}),
    ...(optionalCount(f.unresolved_references) !== undefined ? { unresolvedReferences: optionalCount(f.unresolved_references) } : {}),
    ...(optionalCount(f.existing_production_functions) !== undefined ? { existingProductionFunctions: optionalCount(f.existing_production_functions) } : {}),
    ...(optionalCount(f.test_support_functions) !== undefined ? { testSupportFunctions: optionalCount(f.test_support_functions) } : {}),
    ...(componentsList !== undefined ? { components: componentsList } : {}),
    ...(optionalCount(f.outside_change_callers) !== undefined ? { outsideChangeCallers: optionalCount(f.outside_change_callers) } : {}),
    ...(optionalCount(f.signature_changes) !== undefined ? { signatureChanges: optionalCount(f.signature_changes) } : {}),
    ...(publicChurn !== undefined ? { publicChurn } : {}),
    ...(optionalCount(f.dependency_growth) !== undefined ? { dependencyGrowth: optionalCount(f.dependency_growth) } : {}),
  };
  return { profile, facts };
}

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
    if (frontmatter && typeof frontmatter === 'object' && !Array.isArray(frontmatter) && (frontmatter as Obj).uid === sourceUid) return true;
    const node = (value as Obj).current_document_criteria_and_tasks;
    return !!sourceUid && !!node && typeof node === 'object' && !Array.isArray(node) && (node as Obj)['@id'] === `urn:atomic:intent:${sourceUid}`;
  }) as Obj | undefined : undefined;
  const { intentCard: rawIntentCard, tasks } = projectIntentAndTasks(source, sourceUid);
  let intentCard = rawIntentCard;
  if (!intentCard && sourceUid && selected.conformance && typeof selected.conformance === 'object' && !Array.isArray(selected.conformance)) {
    const confIntents = (selected.conformance as Obj).intents;
    if (Array.isArray(confIntents)) {
      const matched = confIntents.find((v): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v) && (v as Obj).id === `urn:atomic:intent:${sourceUid}`);
      if (matched) {
        intentCard = {
          id: `urn:atomic:intent:${sourceUid}`,
          humanKey: optionalText(matched.human_key) || sourceUid,
          title: optionalText(matched.title) || sourceUid,
          ...(optionalText(matched.description) ? { description: optionalText(matched.description) } : {}),
          status: optionalText(matched.status) || 'unknown',
          ...(optionalText(matched.priority) ? { priority: optionalText(matched.priority) } : {}),
        };
      }
    }
  }
  const title = source && source.frontmatter && typeof object(source.frontmatter).title === 'string' ? text(object(source.frontmatter).title)
    : intentCard?.title ? intentCard.title
    : selected.metadata && typeof object(selected.metadata).message === 'string' ? text(object(selected.metadata).message) : 'Recorded change review';
  const fileDiffs = typeof selected.diff === 'string' ? parseUnifiedDiffs(selected.diff, pathSet) : undefined;
  const analysis: SourceAnalysis = { title,
    auditStatus: 'unavailable', auditNotice: 'The retained report has no supported audit calculations.',
    metricStatus: 'unavailable', metricNotice: 'The retained report has no supported metric calculations.', comparisons: [],
    ...(intentCard ? { intentCard } : {}),
    tasks,
    ...(fileDiffs ? { fileDiffs } : {}),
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
  const unsupported = detectUnsupportedLanguages(paths, checks, analysis.comparisons);
  if (unsupported) analysis.unsupportedLanguages = unsupported;
  let risk: ReviewDisplay['risk'] = { rating: 'unknown', coverage: 'unavailable', rationale: 'No native risk assessment returned.', relationshipCoverage: 'Caller coverage is unknown.', limitations: [] };
  if (graph.risk != null) {
    try {
      const r = object(graph.risk), a = object(r.assessment);
      const admitted: ReviewDisplay['risk'] = { rating: text(a.rating), coverage: text(a.coverage), rationale: text(a.rationale), relationshipCoverage: text(r.relationship_coverage), limitations: strings(a.limitations) };
      const model = r.model == null ? undefined : object(r.model);
      const drivers = model?.rules == null ? [] : list(model.rules).map(value => { const d = object(value); return { id: text(d.id), level: text(d.level), reason: text(d.reason), references: strings(d.references) }; });
      const riskModel = projectRiskModel(model);
      const impacts = list(r.impact).map(object).filter(i => i.change === change);
      if (impacts.length !== 1) invalid('No unique caller analysis is bound to this recorded change.');
      const i = impacts[0];
      const calls = (value: unknown): ReviewCall[] => list(value).map(value => {
        const call = object(value), location = region(call.location), declaration = region(call.declaration);
        if (!location || !declaration) invalid('Caller relationship has no recorded source regions.');
        const targetPresent = optionalBool(call.target_present);
        const visibilityCompatible = optionalBool(call.visibility_compatible);
        const configurationDependent = optionalBool(call.configuration_dependent);
        return { caller: text(call.caller), callee: text(call.callee), location, declaration, binding: text(call.binding),
          ...(targetPresent !== undefined ? { targetPresent } : {}),
          ...(visibilityCompatible !== undefined ? { visibilityCompatible } : {}),
          ...(configurationDependent !== undefined ? { configurationDependent } : {}) };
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
        model: model?.model == null ? '' : text(model.model), profile: model?.profile == null ? '' : text(object(model.profile).name),
        ...(riskModel ? { riskModel } : {}), drivers, impact });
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
