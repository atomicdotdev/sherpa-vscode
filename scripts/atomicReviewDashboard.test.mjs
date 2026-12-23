import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { Window } from 'happy-dom';
import { admitDraftReview, readDraftViewReview } from '../src/atomic/reviewSnapshot.ts';
import { reviewDashboardHtml } from '../src/atomic/reviewDashboard.ts';
import { reviewDisplay } from '../src/atomic/reviewDisplay.ts';
import { isReviewData, isReviewRequest } from '../src/shared/review.ts';
import { initialUi, restoreUi } from '../webview/src/review/state.ts';
import { reviewReport, reviewEnvelope, denseReviewReport } from './reviewDashboardFixture.mjs';
import { measuredMetricGroups, metricGapGroups, reviewPath, reviewPaths, ruleTone } from '../src/atomic/reviewPresentation.ts';
const snapshot = (report = reviewReport()) => admitDraftReview(reviewEnvelope(report), report.selection.value);
const actions = { openReview: false, chooseReview: false };

describe('Native draft-view review admission', () => {
  test('generates only the selected view, preserves exact JSON bytes and source pins', async () => {
    const envelope = reviewEnvelope(), calls = [];
    const s = await readDraftViewReview({ generateReview: async options => { calls.push(options); return { report: envelope }; } }, 'feature/test-coverage');
    expect(calls).toEqual([{ view: 'feature/test-coverage' }]); expect(s.json).toBe(envelope.payload.toString('utf8'));
    expect(s.reportHash).toBe(createHash('sha256').update(envelope.payload).digest('hex'));
    expect(s.inventoryHash).toBe('INVENTORYPIN'); expect(s.state).toBe('DLAWYI32U6C3RECORDEDSTATE');
    expect(s.membership).toBe('VVCTN4XUUNRECORDEDMEMBERSHIP'); expect(s.paths).toHaveLength(9);
  });
  test('native errors propagate without publication, fallback or retry', async () => {
    const error = new Error('native review failure'); let calls = 0;
    await expect(readDraftViewReview({ generateReview: async () => { calls++; throw error; } }, 'draft')).rejects.toBe(error);
    expect(calls).toBe(1); await expect(readDraftViewReview({}, 'draft')).rejects.toThrow('lacks generateReview');
    await expect(readDraftViewReview({}, '')).rejects.toThrow('Select');
  });
  test('rejects invalid, oversized, foreign-scope and unsupported reports', () => {
    for (const envelope of [null, {}, { schema: 'future' }, { schema: 'atomic.review.report.v1', payload: Buffer.from([255]) },
      { schema: 'atomic.review.report.v1', payload: Buffer.from('{') }, { schema: 'atomic.review.report.v1', payload: new Uint8Array(64 * 1024 * 1024 + 1) }]) {
      expect(() => admitDraftReview(envelope, 'feature/test-coverage')).toThrow('rejected');
    }
    const changes = [r => r.schema_version = 99, r => r.independent_approval = true, r => r.selection.kind = 'intent',
      r => r.selection.value = 'wrong', r => r.source.view_scope = 'shared', r => r.source.view = 'wrong',
      r => r.source.view_state = 'wrong', r => r.view_snapshot.view = 'wrong', r => r.graph.scope.view = 'wrong',
      r => r.graph.scope.view_state = 'wrong', r => r.graph.scope.source_membership_hash = 'wrong',
      r => r.graph.schema = 'future', r => r.view_snapshot.analysis.schema = 'future',
      r => delete r.view_snapshot.conformance.current_sources, r => r.view_snapshot.conformance.scope.view = 'wrong',
      r => r.view_snapshot.paths.push(r.view_snapshot.paths[0]), r => r.graph.criteria[0].review_assessment = 'met',
      r => r.view_snapshot.analysis.checks[0].change = 'foreign-source', r => r.view_snapshot.analysis.checks[0].path = '../outside',
      r => r.view_snapshot.analysis.checks[0].status = 'clean', r => r.view_snapshot.analysis.metrics[0].observation.after.value = -1];
    for (const mutate of changes) { const value = reviewReport(); mutate(value); expect(() => snapshot(value)).toThrow('rejected'); }
  });
  test('missing observations remain unavailable, not clean or zero', () => {
    const value = reviewReport(); value.view_snapshot.analysis.checks = []; value.view_snapshot.analysis.metrics = [];
    value.view_snapshot.conformance.intents = []; value.graph.criteria = []; delete value.graph.risk;
    const s = snapshot(value); expect(s.rules).toEqual([]); expect(s.risk.coverage).toBe('unavailable'); expect(s.measured).toBe(0);
  });
});

describe('Display bridge and static shell', () => {
  test('DTO excludes raw evidence and rejects unknown, corrupt and capability-bearing fields', () => {
    const s = snapshot(), data = reviewDisplay(s, '/repo', actions);
    expect(isReviewData(data)).toBe(true); expect(data.snapshot.json).toBeUndefined();
    expect(isReviewData({ ...data, snapshot: { ...data.snapshot, json: s.json } })).toBe(false);
    expect(isReviewData({ ...data, snapshot: { ...data.snapshot, measured: NaN } })).toBe(false);
    expect(isReviewData({ ...data, actions: { ...actions, approve: true } })).toBe(false);
    expect(isReviewRequest({ type: 'review/ready' })).toBe(true);
    expect(isReviewRequest({ type: 'review/action', action: 'exportJson', revision: data.revision })).toBe(true);
    for (const message of [null, [], { action: 'exportJson' }, { type: 'review/ready', path: '/x' },
      { type: 'review/action', action: 'approve', revision: data.revision }, { type: 'review/action', action: 'openReview', revision: data.revision, uid: 'foreign' }]) expect(isReviewRequest(message)).toBe(false);
  });
  test('scope/revision bind repository, project, draft, review and evidence but not inspection clock', () => {
    const s = snapshot(), data = reviewDisplay(s, '/repo', actions);
    expect(reviewDisplay({ ...s, generatedAt: 'later' }, '/repo', actions).revision).toBe(data.revision);
    expect(reviewDisplay(s, '/clone', actions).scope).not.toBe(data.scope);
    expect(reviewDisplay({ ...s, view: 'other' }, '/repo', actions).scope).not.toBe(data.scope);
    expect(reviewDisplay({ ...s, reportHash: 'different' }, '/repo', actions).revision).not.toBe(data.revision);
  });
  test('shell carries no evidence or inline application/styles, uses local nonce script and font/style sources', () => {
    const html = reviewDashboardHtml({ script: 'local:review.js', style: 'local:review.css', icons: 'local:codicon.css', cspSource: 'local:' }, 'testNonce');
    const window = new Window(), doc = window.document; doc.write(html);
    expect(doc.querySelectorAll('script')).toHaveLength(1); expect(doc.querySelector('script').getAttribute('nonce')).toBe('testNonce');
    expect(doc.querySelector('script').textContent).toBe(''); expect(doc.querySelector('style, iframe, img, form, a')).toBeNull();
    expect(doc.querySelector('#vscode-codicon-stylesheet')).not.toBeNull();
    expect(html).toContain("default-src 'none'"); expect(html).toContain("connect-src 'none'"); expect(html).toContain('font-src local:');
    expect(html).not.toContain('unsafe-inline'); expect(html).not.toContain('unsafe-eval');
    expect(() => reviewDashboardHtml({}, '"bad')).toThrow('nonce'); window.happyDOM.abort();
  });
  test('display and action validators reject raw evidence, unknown fields and malformed values', () => {
    const data = reviewDisplay(snapshot(), '/repo', actions);
    expect(isReviewData(data)).toBe(true);
    for (const invalid of [{ ...data, json: 'raw' }, { ...data, snapshot: { ...data.snapshot, json: 'raw' } },
      { ...data, snapshot: { ...data.snapshot, toString: 'not a field' } },
      { ...data, snapshot: { ...data.snapshot, measured: Infinity } }, { ...data, scope: 'foreign' },
      { ...data, snapshot: { ...data.snapshot, paths: Array(65537).fill('x') } }]) expect(isReviewData(invalid)).toBe(false);
    expect(isReviewRequest({ type: 'review/ready' })).toBe(true);
    expect(isReviewRequest({ type: 'review/action', action: 'exportJson', revision: data.revision })).toBe(true);
    expect(isReviewRequest({ type: 'review/action', action: 'refreshAnalysis', revision: data.revision })).toBe(true);
    expect(isReviewRequest({ type: 'review/openLocation', path: 'src/cli.ts', line: 12, revision: data.revision })).toBe(true);
    expect(isReviewRequest({ type: 'review/openLocation', path: 'src/cli.ts', line: 12, endLine: 24, revision: data.revision })).toBe(true);
    for (const invalid of [null, [], { type: 'review/ready', path: '/x' }, { action: 'exportJson' },
      { type: 'review/action', action: 'approve', revision: data.revision },
      { type: 'review/action', action: 'openReview', revision: data.revision, id: 'foreign' },
      { type: 'review/openLocation', path: '../outside.ts', line: 1, revision: data.revision },
      { type: 'review/openLocation', path: '/abs/file.ts', line: 1, revision: data.revision },
      { type: 'review/openLocation', path: 'src/cli.ts', line: 0, revision: data.revision },
      { type: 'review/openLocation', path: 'src/cli.ts', line: 1.5, revision: data.revision },
      { type: 'review/openLocation', path: 'src/cli.ts', line: 12, endLine: 11, revision: data.revision },
      { type: 'review/openLocation', path: 'src/cli.ts', line: 12, endLine: 12.5, revision: data.revision },
      { type: 'review/openLocation', path: 'src/cli.ts', line: 1, revision: data.revision, extra: true }]) expect(isReviewRequest(invalid)).toBe(false);
  });
});

describe('Presentation-only bounded state', () => {
  test('restores exact compatible values and resets corrupt/cross-scope revisions', () => {
    const fresh = initialUi('scope', 'revision'), saved = { ...fresh, tab: 'impact', expanded: ['metric:1'], filters: { paths: 'vault' }, searches: { paths: 'intent' }, scroll: { document: 321, paths: 123 } };
    expect(restoreUi(saved, 'scope', 'revision')).toEqual(saved);
    for (const value of [null, 'bad', [], { ...saved, version: 2 }, { ...saved, tab: 'approval' }, { ...saved, scope: 'foreign' },
      { ...saved, revision: 'new-evidence' }, { ...saved, signed: true }, { ...saved, scroll: { document: Infinity } },
      { ...saved, searches: { paths: 'x'.repeat(257) } }, { ...saved, expanded: Array(513).fill('metric:1') }]) expect(restoreUi(value, 'scope', 'revision')).toEqual(fresh);
  });
});

describe('Reviewer-first pure evidence presentation', () => {
  test('90 metric observations retain 10 measured summaries, zero and two grouped gap reasons', () => {
    const s = snapshot(denseReviewReport()), before = JSON.stringify(s.metrics), measured = measuredMetricGroups(s.metrics), gaps = metricGapGroups(s.metrics);
    expect(s.paths).toHaveLength(27); expect(s.criteria).toHaveLength(187); expect(s.checks.filter(c => c.status === 'completed')).toHaveLength(12);
    expect(measured).toHaveLength(10); expect(gaps).toHaveLength(2); expect(gaps.reduce((n, g) => n + g.observations.length, 0)).toBe(80);
    expect(measured.find(g => g.id === 'duplicated_tokens')).toMatchObject({ min: 0, max: 0 }); expect(JSON.stringify(s.metrics)).toBe(before);
  });
  test('paths do not reinterpret .vaultish or reorder exact evidence', () => {
    const input = ['.vault/a.md', 'README.md', 'src/code.ts', '.vaultish/a.json'], before = [...input];
    expect(reviewPath('.vaultish/a.json').group).toBe('code'); expect(reviewPath('.vault/a.md').group).toBe('vault');
    expect(reviewPaths(input).map(p => p.path)).toEqual(['src/code.ts', '.vaultish/a.json', 'README.md', '.vault/a.md']); expect(input).toEqual(before);
  });
  test('completed checks, partial coverage, not-run rules and errors remain distinct', () => {
    const base = { id: 'rule', completed: 1, skipped: 0, errors: 0, findings: 0, checks: [] };
    expect(ruleTone(base)).toBe('success'); expect(ruleTone({ ...base, skipped: 1 })).toBe('partial');
    expect(ruleTone({ ...base, completed: 0, skipped: 2 })).toBe('quiet'); expect(ruleTone({ ...base, errors: 1 })).toBe('danger'); expect(ruleTone({ ...base, findings: 1 })).toBe('danger');
    expect(snapshot().rules[0]).toMatchObject({ completed: 4, skipped: 5, errors: 0, findings: 0 });
  });
});
