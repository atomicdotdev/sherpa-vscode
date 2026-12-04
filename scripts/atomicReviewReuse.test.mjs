import { describe, expect, test } from 'bun:test';
import { admitDraftReview } from '../src/atomic/reviewSnapshot.ts';
import { findDraftReviews, reopenDraftReview, reviewSelectionKey } from '../src/atomic/reviewReuse.ts';
import { reviewDisplay } from '../src/atomic/reviewDisplay.ts';
import { reviewEnvelope, reviewReport } from './reviewDashboardFixture.mjs';
import { reviewVault, storedReview } from './reviewReuseFixture.mjs';

const snapshot = (report = reviewReport()) => admitDraftReview(reviewEnvelope(report), report.selection.value);

describe('Native retained draft review lookup', () => {
  test('reopens the existing identity and exact stored evidence, not a newly generated report', async () => {
    const fixture = storedReview(), { client, calls } = reviewVault([fixture]);
    const body = fixture.entry.body, exact = fixture.exact, current = snapshot();
    const lookup = await findDraftReviews(client, current);
    expect(lookup.warnings).toEqual([]); expect(lookup.reviews).toHaveLength(1);
    const reopened = reopenDraftReview(lookup.reviews[0], current, 0);
    expect(reopened.reviewWork).toMatchObject({ id: fixture.id, uid: fixture.uid, stale: false, checklistItems: 1 });
    expect(reopened.exportKind).toBe('stored-review-evidence'); expect(reopened.json).toBe(exact);
    expect(JSON.parse(reopened.json).schema).toBe('atomic.review-workflow.v1');
    expect(fixture.entry.body).toBe(body); expect(fixture.exact).toBe(exact);
    expect(calls.every(([method]) => ['list', 'intent', 'evidence'].includes(method))).toBe(true);
  });
  test('metadata titles/view assignments and shared paths never substitute for retained project/view scope', async () => {
    const matching = storedReview({ metadataView: 'foreign-metadata-assignment' });
    const otherView = storedReview({ id: 'TEST::review::2', hash: 'B'.repeat(52), report: reviewReport('other-view'), metadataView: 'feature/test-coverage' });
    const foreignReport = reviewReport(); foreignReport.graph.scope.project = 'urn:atomic:project:FOREIGN';
    const foreign = storedReview({ id: 'TEST::review::3', hash: 'C'.repeat(52), report: foreignReport });
    const lookup = await findDraftReviews(reviewVault([matching, otherView, foreign]).client, snapshot());
    expect(lookup.reviews.map(review => review.id)).toEqual([matching.id]);
  });
  test('changed source, membership, context and analysis flag stale without resetting human work or repinning', async () => {
    const fixture = storedReview(), before = fixture.entry.body, current = reviewReport();
    current.source.view_state = current.view_snapshot.state = current.graph.scope.view_state = 'NEWSTATE';
    current.view_snapshot.membership_hash = current.graph.scope.source_membership_hash = 'NEWMEMBERSHIP';
    current.view_snapshot.conformance.scope.current_inventory_hash = 'NEWINVENTORY';
    current.view_snapshot.analysis.analyzer_version = 'new-auditor';
    const now = snapshot(current), { reviews } = await findDraftReviews(reviewVault([fixture]).client, now);
    expect(reviews[0].staleReasons).toHaveLength(4);
    const reopened = reopenDraftReview(reviews[0], now, 0);
    expect(reopened.state).toBe(fixture.source.scope.view_state);
    expect(reopened.reviewWork.currentState).toBe('NEWSTATE'); expect(reopened.reviewWork.stale).toBe(true);
    expect(reopened.json).toBe(fixture.exact); expect(fixture.entry.body).toBe(before);
    expect(fixture.entry.body).toContain('status=met verifiedBy=human');
  });
  test('multiple records stay ambiguous and deterministically listed; a report hash is not a new identity', async () => {
    const fixtures = [storedReview({ id: 'TEST::review::10', hash: 'B'.repeat(52), uid: '01M8S35CKZ3NC20XEBSR72VMGT' }), storedReview({ id: 'TEST::review::6' })];
    const { client } = reviewVault(fixtures), current = snapshot();
    const first = await findDraftReviews(client, current), second = await findDraftReviews(client, current);
    expect(first.reviews.map(review => review.id)).toEqual(['TEST::review::6', 'TEST::review::10']);
    expect(second.reviews.map(review => review.uid)).toEqual(first.reviews.map(review => review.uid));
    expect(fixtures).toHaveLength(2); // Lookup never elects/deletes/merges a record.
  });
  test('completed records, code-fenced references, ambiguous refs and forged identity never trigger replacement', async () => {
    const code = storedReview({ id: 'TEST::review::2', hash: 'B'.repeat(52), body: `\`\`\`md\n:::review-subject{to=urn:atomic:review-subject:${'B'.repeat(52)}}\nx\n:::\n\`\`\`` });
    const ambiguous = storedReview({ id: 'TEST::review::3', hash: 'C'.repeat(52) });
    ambiguous.entry.body += `\n::ref{to=${ambiguous.subject} edge=reviewSubject}\n`;
    const forged = storedReview({ id: 'TEST::review::4', metadata: { id: 'OTHER::1' } });
    const done = storedReview({ id: 'TEST::review::5', status: 'done' });
    const { client, calls } = reviewVault([code, ambiguous, forged, done]);
    const lookup = await findDraftReviews(client, snapshot());
    expect(lookup.reviews).toEqual([]); expect(lookup.warnings).toHaveLength(3);
    expect(calls.filter(([method, id]) => method === 'intent' && id === done.id)).toEqual([]);
    expect(lookup.warnings.every(warning => warning.includes('No replacement was created'))).toBe(true);
  });
  test('pin/snapshot inconsistencies fail closed and a cancelled context stops further vault reads', async () => {
    const fixture = storedReview(); fixture.source.scope.view_state = 'MISMATCH';
    expect((await findDraftReviews(reviewVault([fixture]).client, snapshot())).reviews).toEqual([]);
    let active = true, reads = 0;
    const client = { vault: { listIntents: async () => { active = false; return { entries: [fixture.summary] }; }, getIntent: async () => { reads++; } } };
    await expect(findDraftReviews(client, snapshot(), () => active)).rejects.toThrow('no longer active'); expect(reads).toBe(0);
  });
  test('selection preference keys are repository/project/view scoped, never evidence-hash scoped', () => {
    const current = snapshot(), key = reviewSelectionKey('/repo', current);
    expect(reviewSelectionKey('/repo', { ...current, reportHash: 'new-hash' })).toBe(key);
    expect(reviewSelectionKey('/clone', current)).not.toBe(key);
    expect(reviewSelectionKey('/repo', { ...current, project: 'foreign' })).not.toBe(key);
    expect(reviewSelectionKey('/repo', { ...current, view: 'other' })).not.toBe(key);
  });
  test('reused evidence has explicit stale/native pin/export labels and fixed-record actions only', async () => {
    const fixture = storedReview(), report = reviewReport(); report.view_snapshot.conformance.scope.current_inventory_hash = 'changed';
    const current = snapshot(report), lookup = await findDraftReviews(reviewVault([fixture]).client, current);
    const reopened = reopenDraftReview(lookup.reviews[0], current, 4);
    const data = reviewDisplay(reopened, '/repo', { openReview: true, chooseReview: true });
    expect(data.snapshot.reviewWork.id).toBe(fixture.id); expect(data.snapshot.reviewWork.stale).toBe(true);
    expect(data.snapshot.exportKind).toBe('stored-review-evidence'); expect(data.snapshot.json).toBeUndefined();
    expect(data.actions).toEqual({ openReview: true, chooseReview: true });
  });
});
