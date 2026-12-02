import { displayChangeHash } from '../src/shared/atomicHash.ts';
export const changeBytes = new Uint8Array(32).fill(1);
export const sourcePairFixture = { change: displayChangeHash(Buffer.from(changeBytes).toString('hex')), sourceId: 'TEST::author::1',
  sourceUid: '01M8SJD7CYV9EXDCR5K527H6TM', sourceStatus: 'needs-review', projectKey: 'TEST' };
export const envelope = (schema, value) => ({ schema, payload: Buffer.from(`\n${JSON.stringify(value, null, 2)}\n`.replace('"LARGE_INTEGER"', '9007199254740993')) });
export function sourceSubject(pair = sourcePairFixture) {
  const intent = `urn:atomic:intent:${pair.sourceUid}`, criterion = `urn:atomic:ac:${pair.sourceUid}-ac-1`;
  const scope = { project: 'urn:atomic:project:TEST', view: 'context-only', view_state: 'STATE', source_membership_hash: 'MEMBERSHIP', selected_roots: [pair.change] };
  return { schema: 'atomic.review-workflow.v3', scope, work: [{ key: pair.sourceId, intent, source_hash: 'blake3:source', path: `intents/${pair.sourceUid}/intent.md` }], report_hash: 'REPORTPIN',
    report: { schema_version: 2, independent_approval: false, selection: { kind: 'change', value: pair.change }, selected_roots: [pair.change], warnings: [],
      graph: { schema: 'atomic.review-graph.v1', scope: structuredClone(scope), findings: [], risk: {
        assessment: { rating: 'medium', coverage: 'partial', confidence: 'low', rationale: 'Native rule model prioritizes inspection, not approval.', limitations: ['Unresolved references are excluded from caller counts.'] },
        relationship_coverage: 'Recorded before/after statically bound free-function calls; not whole-program proof.',
        model: { model: 'atomic.change-risk.v1', profile: { name: 'balanced' }, rules: [
          { id: 'risk.dependency-growth', level: 'medium', reason: 'Declared dependency fan-out increased by 1.', references: [`${pair.change}:dependency_fan_out:src/cli.ts`] },
          { id: 'risk.module-contract-change', level: 'medium', reason: 'Module-level changes require implementation review.', references: [`${pair.change}:module:src/cli.ts`] },
        ] },
        impact: [{ change: pair.change, changed_functions: [{ id: 'src/answer.ts#answer', before: null, after: { path: 'src/answer.ts', start_line: 1, end_line: 5 }, change: 'added', signature_changed: false }],
          callers_before: [], callers_after: [], callees_after: [], issues: [], gaps: ['Two unresolved references need inspection.'], inspected_files_before: 1, inspected_files_after: 2,
          searched_files_before: 0, searched_files_after: 0, checked_call_contracts: 0, compatible_call_contracts: 0, contract_assessment: 'not_evaluated', source_selection_complete: true,
          unresolved_references: 2, non_callable_changes: ['src/cli.ts'] }],
      } }, changes: [{ hash: pair.change, selected_root: true, metadata: { message: 'Extract the answer and add unit coverage' }, paths: ['src/answer.ts', 'src/cli.ts', 'test/answer.test.mjs'],
        analysis: { schema: 'atomic.review-analysis.v1', excluded_metadata_paths: [], metric_diagnostics: ['test/answer.test.mjs: unsupported language'],
          checks: [
            { change: pair.change, path: 'src/answer.ts', rule: 'recorded-baseline', status: 'completed', detail: 'Recorded baseline inspected' },
            { change: pair.change, path: 'src/answer.ts', rule: 'structural.syntax', status: 'completed', detail: 'Syntax check completed' },
            { change: pair.change, path: 'src/answer.ts', rule: 'anti-slop.empty-catch', status: 'completed', detail: 'No empty catch behavior found' },
            { change: pair.change, path: 'test/answer.test.mjs', rule: 'structural.syntax', status: 'skipped', detail: 'Unsupported language; no structural or anti-slop rules executed' },
          ], metrics: [
            { path: 'src/cli.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Declared import comparison', delta: 1,
              before_location: { start_line: 1, end_line: 10 }, after_location: { start_line: 1, end_line: 12 }, observation: { metric: 'dependency_fan_out', subject: 'src/cli.ts', before: { status: 'measured', value: 2 }, after: { status: 'measured', value: 3 } } },
            { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Code-bearing source lines', delta: null,
              before_location: null, after_location: { start_line: 1, end_line: 5 }, observation: { metric: 'method_length', subject: 'src/answer.ts#function:answer:1', before: { status: 'not_applicable', reason: 'File is absent in this revision' }, after: { status: 'measured', value: 5 } } },
            { path: 'src/answer.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Source-syntax path count', delta: null,
              before_location: null, after_location: { start_line: 1, end_line: 5 }, observation: { metric: 'cyclomatic_complexity', subject: 'src/answer.ts#function:answer:1', before: { status: 'not_applicable', reason: 'File is absent in this revision' }, after: { status: 'measured', value: 2 } } },
            { path: 'src/cli.ts', convention: 'atomic.metrics.syntax.v1', detail: 'Repeated changed tokens in supplied comparison scope', delta: 0,
              before_location: { start_line: 1, end_line: 10 }, after_location: { start_line: 1, end_line: 12 }, observation: { metric: 'duplicated_tokens', subject: 'src/cli.ts', before: { status: 'measured', value: 0 }, after: { status: 'measured', value: 0 } } },
            { path: 'test/answer.test.mjs', convention: 'atomic.metrics.syntax.v1', detail: 'Unsupported language', delta: null,
              before_location: null, after_location: null, observation: { metric: 'method_length', subject: 'test/answer.test.mjs#<Function>', before: { status: 'unavailable', reason: 'Unsupported language' }, after: { status: 'unavailable', reason: 'Unsupported language' } } },
          ] },
      }] },
    criterion_review: { schema: 'atomic.criterion-review-worklist.v2', criteria: [{ intent, criterion, text: 'The recorded answer is 42.', anchors: ['src/answer.ts'] }],
      cards: [{ id: 'CARD', path: 'src/answer.ts', assessment: { reviewedIntent: intent, reviewedCriterion: criterion, cardReference: 'urn:atomic:criterion-evidence:CARD', cardResultHash: 'blake3:result', reviewOutcome: 'pending' },
        result: { observations: [{ detail: 'The recorded source returns 42.', large: 'LARGE_INTEGER' }] }, relevance: 'Original source criterion with pinned implementation evidence.' }],
      diagnostics: [{ reference: 'check:unavailable', reason: 'Unavailable observations are not passing evidence.' }] } };
}
export function sourceReviewRecord({ pair = sourcePairFixture, id = 'TEST::author::2', uid = '01M8S35CKZ3NC20XEBSR72VMGT', status = 'in_progress' } = {}) {
  const subject = sourceSubject(pair), assessment = structuredClone(subject.criterion_review.cards[0].assessment);
  if (status === 'done') Object.assign(assessment, { reviewOutcome: 'met', rationale: 'Observed the recorded implementation.', reviewEvidence: 'Recorded source returns 42.' });
  const detail = { intent: id, path: `intents/${uid}/intent.md`, source_hash: `blake3:review-${status}`,
    frontmatter: { id, uid, kind: 'review', status, project: pair.projectKey }, body: 'Stored human judgment document. Never overwrite.',
    node: { '@id': `urn:atomic:intent:${uid}`, humanKey: id, kind: 'review', status, hasTask: [{ taskStatus: status === 'done' ? 'done' : 'open', reviewCard: assessment }] }, subject };
  return { id, uid, status, detail, subjectRef: `urn:atomic:review-subject:${'A'.repeat(52)}` };
}
export function sourceClient(records = [], pair = { ...sourcePairFixture }) {
  const calls = [], response = record => ({ detail: envelope('atomic.review.detail.v1', record.detail), subjectRef: record.subjectRef, sourceHash: record.detail.source_hash });
  const reviewSupport = { supported: true, installedVersion: '0.22.1' };
  const client = {
    requireReviewSupport: () => {
      calls.push(['support']);
      if (reviewSupport.supported) return;
      const installed = reviewSupport.installedVersion ? `installed runtime: ${reviewSupport.installedVersion}` : 'installed runtime version is unknown';
      throw Object.assign(new Error(`Reviews require Atomic 0.23.0 or later (${installed}). Upgrade Atomic on the extension host and fully restart the editor.`), {
        code: 'ATOMIC_FEATURE_UNSUPPORTED', feature: 'reviews', minimumVersion: '0.23.0',
        ...(reviewSupport.installedVersion ? { installedVersion: reviewSupport.installedVersion } : {}),
      });
    },
    vault: {
      listIntents: async () => { calls.push(['list']); return { entries: records.map(r => ({ id: r.id, manifestKind: 'review', statusLabel: r.status })) }; },
      getIntent: async id => { calls.push(['source', id]); return { entry: { id }, entryBundle: envelope('atomic.vault.entry.bundle.v1', { entry: { frontmatter_json: JSON.stringify({
        id: pair.sourceId, uid: pair.sourceUid, status: pair.sourceStatus, kind: 'feature', project: pair.projectKey,
      }) } }) }; },
    },
    change: async (reference, options) => { calls.push(['change', reference, options]); return { change: { hash: { value: changeBytes } }, intentContext: { schemaVersion: 1, changeHash: { value: changeBytes }, status: 'recorded', validationStatus: 'not_checked', planId: `urn:atomic:intent:${pair.sourceUid}`,
      plans: [{ planId: `urn:atomic:intent:${pair.sourceUid}`, source: 'provenance_graph', sessionId: 'session', provenanceHash: { value: new Uint8Array(32).fill(2) }, intent: { id: pair.sourceId, uid: pair.sourceUid, title: 'Original source work', path: `.vault/intents/${pair.sourceUid}/intent.md` } }], associatedIntents: [], warnings: [], context: 'Native recorded governance' } }; },
    prepareSourceReview: async (source, options) => { calls.push(['prepare', source, options]); return { subject: envelope('atomic.review.subject.v1', sourceSubject(pair)), subjectRef: `urn:atomic:review-subject:${'A'.repeat(52)}`, reportHash: 'REPORTPIN', markdown: 'Native preview' }; },
    getReview: async id => { calls.push(['get', id]); const record = records.find(r => r.id === id); if (!record) throw new Error('Missing review'); return response(record); },
    openReview: async (subject, options) => { calls.push(['open', subject, options]); const record = sourceReviewRecord({ pair }); records.push(record);
      return { review: envelope('atomic.review.open.v1', { intent: record.id, uid: record.uid, subject: record.subjectRef, report_hash: 'REPORTPIN', linked_intents: [pair.sourceId] }), meta: { replayed: false } }; },
    inspectReviews: async () => { calls.push(['inspect']); return { inventory: envelope('atomic.review.inventory.v1', records.filter(r => r.status === 'done').map(r => ({ kind: 'review_intent_approval', signature_verified: true,
      document: { review: `urn:atomic:intent:${r.uid}`, subject: r.subjectRef, project: 'urn:atomic:project:TEST', outcome: 'approved' } }))) }; },
    generateReview: async () => { throw new Error('Must not generate a replacement report'); },
  };
  return { client, calls, pair, records, response, reviewSupport };
}
