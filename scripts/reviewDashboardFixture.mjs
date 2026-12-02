export function reviewReport(view = 'feature/test-coverage') {
  const paths = ['.atomicignore', 'README.md', 'package-lock.json', 'package.json', 'src/cli.ts', 'src/greeting.ts',
    'test/cli.test.ts', 'test/greeting.test.ts', 'tsconfig.json'];
  const sourceRef = 'urn:atomic:view-snapshot:FIXTURE', state = 'DLAWYI32U6C3RECORDEDSTATE', membership = 'VVCTN4XUUNRECORDEDMEMBERSHIP';
  const rules = ['structural.syntax', 'anti-slop.empty-catch', 'anti-slop.failure-masking', 'anti-slop.duplicated-behavior',
    'anti-slop.manageability', 'anti-slop.async-resource-safety', 'anti-slop.rust-placeholder', 'anti-slop.unnecessary-machinery',
    'anti-slop.weak-verification', 'anti-slop.unsafe-shortcuts'];
  const intent = 'DEMO::continuouslee::9';
  return { schema_version: 3, purpose: 'local_view_snapshot_review', independent_approval: false,
    selection: { kind: 'view', value: view, reason: 'Entire recorded view snapshot; includes inherited files.' },
    source: { view, view_scope: 'draft', view_state: state, parent_view: 'dev' },
    view_snapshot: { view, state, membership_hash: membership, source_ref: sourceRef, paths,
      analysis: { schema: 'atomic.review-analysis.v1', analyzer: 'atomic-audit', analyzer_version: 'fixture',
        checks: rules.flatMap((rule, ruleIndex) => paths.map((path) => ({ change: sourceRef, path, rule,
          status: path.endsWith('.ts') && ruleIndex < 6 ? 'completed' : 'skipped',
          detail: path.endsWith('.ts') && ruleIndex < 6 ? 'Registered local rule executed over recorded source.' : 'Unsupported language or rule not implemented; no check executed.' }))),
        findings: [], metrics: Array.from({ length: 7 }, (_, index) => ({ path: paths[4 + index % 4],
          observation: { metric: index % 2 ? 'nesting_depth' : 'method_length', subject: `${paths[4 + index % 4]}#formatGreeting${index}`,
            before: { status: 'unavailable', reason: 'No before baseline in a view snapshot.' }, after: { status: 'measured', value: 2 + index } },
          detail: 'Source-syntax measurement, not compiler-resolved runtime behavior.' })), excluded_metadata_paths: [], metric_diagnostics: [] },
      conformance: { scope: { view, current_inventory_hash: 'INVENTORYPIN' }, current_sources: { [intent]: 'SOURCEREVISION' },
        intents: [{ human_key: intent, id: intent, title: 'Expand CLI unit test coverage', status: 'needs-review',
          source_kind: 'current_vault_context', source_hash: 'SOURCEREVISION' }], criteria: [], diagnostics: [] } },
    graph: { schema: 'atomic.review-graph.v1', scope: { project: 'urn:atomic:project:FIXTURE', view, view_state: state,
      source_membership_hash: membership, intent_sources: { [intent]: 'SOURCEREVISION' }, selected_roots: [], dependency_closure: ['RECORDEDCHANGE'] },
      passes: [{ pass: 'anti_slop', status: 'partial', detail: 'Language and resource gaps remain explicit.' },
        { pass: 'intent_conformance', status: 'pending', detail: 'Human criterion assessment not supplied.' },
        { pass: 'blast_radius_risk', status: 'pending', detail: 'No before baseline for change-regression risk.' }], findings: [],
      criteria: ['Add isolated formatter unit tests', 'Keep CLI output byte-identical', 'Introduce no runtime dependencies'].map((text, index) => ({
        id: `criterion-${index}`, intent, text, declared_status: index === 0 ? 'met' : 'unmet', review_assessment: 'unknown', source_hash: 'SOURCEREVISION' })),
      diagnostics: [], risk: { assessment: { rating: 'unknown', coverage: 'unavailable', confidence: 'low',
        rationale: 'Whole-view audit has no change baseline. Change-regression risk is not assessed.',
        limitations: ['No before/after call-contract comparison is implied.'] },
        relationship_coverage: 'Snapshot metric scope only; external callers were not evaluated.' } },
    warnings: ['Local recorded-view snapshot; no working-copy source, model calls or view switch.', 'A machine audit is not independent human approval.'] };
}
export const reviewEnvelope = (value = reviewReport()) => ({ schema: 'atomic.review.report.v1', payload: Buffer.from(`\n${JSON.stringify(value, null, 2)}\n`) });

/** Stress the actual density reported by the user, not an idealized happy path. */
export function denseReviewReport(view = 'feral-meadow-7539') {
  const value = reviewReport(view);
  const code = ['.atomicignore', 'README.md', 'package-lock.json', 'package.json', 'src/cli.ts',
    'test/greeting.test.ts', 'tsconfig.json', 'LICENSE', 'docs/usage.md'];
  const vault = Array.from({ length: 18 }, (_, index) => index < 8
    ? `.vault/attestations/DEMO__continuouslee__${index + 1}/attested.md`
    : index < 14 ? `.vault/intents/01M8DENSE${index.toString().padStart(17, '0')}/intent.md`
      : `.vault/memory/01M8DENSE${index.toString().padStart(17, '0')}.md`);
  value.view_snapshot.paths = [...code, ...vault];
  value.view_snapshot.analysis.excluded_metadata_paths = vault;
  const rules = [...new Set(value.view_snapshot.analysis.checks.map(check => check.rule))];
  value.view_snapshot.analysis.checks = rules.flatMap((rule, index) => code.map(path => ({
    change: value.view_snapshot.source_ref, path, rule,
    status: path.endsWith('.ts') && index < 6 ? 'completed' : 'skipped',
    detail: path.endsWith('.ts') && index < 6 ? 'Registered local check ran over recorded source.' : 'Unsupported language or rule not implemented; no check executed.',
  })));
  const kinds = ['method_length', 'class_length', 'method_count', 'parameter_count', 'nesting_depth',
    'cyclomatic_complexity', 'class_complexity', 'dependency_fan_out', 'public_surface', 'duplicated_tokens'];
  const measurements = [28, 105, 7, 3, 2, 4, 12, 5, 8, 0];
  value.view_snapshot.analysis.metrics = code.flatMap((path, pathIndex) => kinds.map((metric, index) => ({ path,
    observation: { metric, subject: `${path}#${index % 2 ? 'GreetingCLI' : 'formatGreeting'}`,
      before: { status: 'unavailable', reason: 'View snapshot has no before revision.' },
      after: pathIndex === 4 ? { status: 'measured', value: measurements[index] } : { status: 'unavailable',
        reason: path.endsWith('.ts') ? 'No comparable named entity returned.' : 'Unsupported language; no structural or anti-slop rules executed.' } },
    detail: 'Source-syntax counting convention, not compiler-resolved runtime behavior. No project threshold was assessed.',
  })));
  value.view_snapshot.conformance.intents = Array.from({ length: 6 }, (_, index) => ({
    human_key: `DEMO::continuouslee::${index + 5}`, id: `DEMO::continuouslee::${index + 5}`,
    title: index === 0 ? 'Expand CLI unit test coverage' : `Review 1 linked intent on ${view}`,
    status: index === 0 ? 'needs-review' : 'in_progress', source_kind: index === 0 ? 'recorded_view' : 'current_vault_context',
    source_hash: `CONTEXTSOURCE${index}`,
  }));
  value.graph.criteria = Array.from({ length: 187 }, (_, index) => ({ id: `criterion-${index}`,
    intent: value.view_snapshot.conformance.intents[index % 6].id,
    text: index === 0 ? 'Formatter supports isolated table-driven unit tests.'
      : index % 3 === 0 ? `Case ${index}: preserve byte-identical CLI output for the selected input.`
        : index % 3 === 1 ? `Case ${index}: handle invalid input without suppressing failures.`
          : `Case ${index}: verify the recorded behavior with targeted assertions.`,
    declared_status: index === 0 ? 'met' : 'unmet', review_assessment: 'unknown', source_hash: 'SOURCEREVISION',
  }));
  return value;
}
