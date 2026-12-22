import { describe, test, expect } from 'bun:test';
import { SourceReviewOpening, associatedReviewSources, findSourceReviews, inspectSourceReview, reviewSources, sourcePair } from '../src/atomic/sourceReview.ts';
import { reviewDisplay } from '../src/atomic/reviewDisplay.ts';
import { sourceClient, sourceReviewRecord, sourcePairFixture, changeBytes } from './sourceReviewFixture.mjs';

describe('Change / original-intent source reviews', () => {
  test('done pair is reopened before any generation/prepare/open, regardless of current source status', async () => {
    const f = sourceClient([sourceReviewRecord({ status: 'in_progress', id: 'TEST::author::3' }), sourceReviewRecord({ status: 'done' })]);
    for (const sourceStatus of ['done', 'needs-review']) {
      const found = await findSourceReviews(f.client, { ...f.pair, sourceStatus });
      expect(found).toHaveLength(1); expect(found[0].status).toBe('done');
      await inspectSourceReview(f.client, found[0]);
      const s = found[0].snapshot, sr = s.sourceReview;
      expect(sr.signature).toBe('verified'); expect(sr.cards[0].outcome).toBe('met'); expect(sr.cards[0].rationale).toContain('Observed');
      expect(s.exportKind).toBe('source-review-detail'); expect(s.json).toBe(f.response(f.records[1]).detail.payload.toString());
      expect(sr.cards[0].result).toContain('large integer'); expect(sr.cards[0].result).not.toContain('9007199254740992');
      expect(s.json).toContain('9007199254740993');
      expect(reviewDisplay(s, '/repo', { openReview: true, chooseReview: false }).snapshot.json).toBeUndefined();
    }
    expect(f.calls.some(([method]) => ['prepare', 'open'].includes(method))).toBe(false);
  });
  test('change and canonical source are exact bindings, not view, titles or source done state', async () => {
    const otherChange = { ...sourcePairFixture, change: 'B'.repeat(51) + 'A' };
    const otherSource = { ...sourcePairFixture, sourceUid: '01M8S8M77AH1A6X86ZSH77DR9C', sourceId: 'TEST::author::9' };
    const f = sourceClient([sourceReviewRecord({ pair: otherChange }), sourceReviewRecord({ pair: otherSource, id: 'TEST::author::8' })]);
    expect(await findSourceReviews(f.client, { ...f.pair, sourceStatus: 'done' })).toEqual([]);
    const record = sourceReviewRecord(); record.detail.subject.scope.view = record.detail.subject.report.graph.scope.view = 'different-view-context';
    f.records.splice(0, f.records.length, record);
    expect(await findSourceReviews(f.client, f.pair)).toHaveLength(1);
    record.detail.subject.work[0].key = 'TEST::former-alias::1';
    expect(await findSourceReviews(f.client, f.pair)).toHaveLength(1); // Canonical UID, not the mutable human alias.
  });
  test('reads actual governance and verifies current source identity, not associated path heuristics', async () => {
    const f = sourceClient(), sources = await reviewSources(f.client, changeBytes);
    expect(f.calls.find(c => c[0] === 'change')[2]).toEqual({ includes: { metadata: true } });
    expect(sources.map(s => s.uid)).toEqual([f.pair.sourceUid]);
    expect(await sourcePair(f.client, f.pair.change, f.pair.sourceId, f.pair.sourceUid)).toEqual(f.pair);
    await expect(sourcePair(f.client, f.pair.change, f.pair.sourceId, '01M8S8M77AH1A6X86ZSH77DR9C')).rejects.toThrow('identity changed');
    const base = await f.client.change(); base.intentContext.status = 'missing'; delete base.intentContext.planId; base.intentContext.plans = [];
    f.client.change = async () => base;
    await expect(reviewSources(f.client, changeBytes)).rejects.toThrow('no resolved recorded governing');
  });
  test('malformed/unknown/unreadable retained records fail closed, never masquerade as absence', async () => {
    for (const mutate of [r => r.detail.subject.schema = 'future', r => r.detail.node.humanKey = 'forged',
      r => r.detail.subject.report.graph.scope.view_state = 'foreign', r => r.detail.node.hasTask[0].reviewCard.cardResultHash = 'changed']) {
      const r = sourceReviewRecord(); mutate(r); const f = sourceClient([r]);
      await expect(findSourceReviews(f.client, f.pair)).rejects.toThrow('Source review'); expect(f.calls.some(c => c[0] === 'prepare')).toBe(false);
    }
    const f = sourceClient([sourceReviewRecord()]); f.client.getReview = async () => { throw new Error('native failure'); };
    await expect(findSourceReviews(f.client, f.pair)).rejects.toThrow('native failure');
  });
  test('duplicates remain explicit choices; cancelled context halts native reads', async () => {
    const f = sourceClient([sourceReviewRecord({ status: 'done' }), sourceReviewRecord({ id: 'TEST::author::10', status: 'done' })]);
    expect(await findSourceReviews(f.client, f.pair)).toHaveLength(2);
    await expect(findSourceReviews(f.client, f.pair, () => false)).rejects.toThrow('no longer active');
  });
  test('opaque subject and caller-owned UUID are retained for an explicit exact retry after a lost response', async () => {
    const f = sourceClient(), opener = new SourceReviewOpening(), prepared = await opener.preview(f.client, 'pair', f.pair);
    const original = Uint8Array.from(prepared.subject.payload), normalOpen = f.client.openReview;
    let first = true;
    f.client.openReview = async (...args) => { if (first) { first = false; f.calls.push(['uncertain', ...args]); throw new Error('lost response'); } return normalOpen(...args); };
    await expect(opener.open(f.client, 'pair', prepared)).rejects.toThrow('confirmed outcome');
    opener.releasePreview('pair', prepared); // Closing UI cannot discard an uncertain request.
    expect(await opener.preview(f.client, 'pair', f.pair)).toBe(prepared);
    const opened = await opener.open(f.client, 'pair', prepared);
    expect(opened.id).toBe('TEST::author::2');
    const request1 = f.calls.find(c => c[0] === 'uncertain'), request2 = f.calls.find(c => c[0] === 'open');
    expect(request1[1]).toBe(request2[1]); expect(request1[2]).toEqual(request2[2]);
    expect(request1[2].meta.requestId).toMatch(/^[a-f0-9-]{14}4/); expect(prepared.subject.payload).toEqual(original);
    expect(Buffer.from(original).toString()).toContain('9007199254740993');
    expect(f.calls.filter(c => c[0] === 'prepare')).toHaveLength(1);
    opener.dispose(); await expect(opener.open(f.client, 'pair', prepared)).rejects.toThrow('preview changed');
  });
  test('associatedReviewSources + explicit view-snapshot pair previews without claiming change authorship', async () => {
    const f = sourceClient();
    const base = await f.client.change();
    base.intentContext.status = 'missing';
    delete base.intentContext.planId;
    base.intentContext.plans = [];
    base.intentContext.associatedIntents = [{
      path: '.vault/intents/01M8SJD7CYV9EXDCR5K527H6TM/intent.md',
      commitmentNodeIds: [],
      patchNodeIds: [],
      provenanceHashes: [],
      intent: { id: f.pair.sourceId, uid: f.pair.sourceUid, title: 'Extract the answer', path: '.vault/intents/01M8SJD7CYV9EXDCR5K527H6TM/intent.md' },
    }];
    f.client.change = async () => base;
    await expect(reviewSources(f.client, changeBytes)).rejects.toThrow('no resolved recorded governing');

    const associated = await associatedReviewSources(f.client, changeBytes);
    expect(associated.map(s => s.uid)).toEqual([f.pair.sourceUid]);

    const viewPair = await sourcePair(f.client, f.pair.change, associated[0].id, associated[0].uid, 'view');
    expect(viewPair.selectionKind).toBe('view');

    const origPrepare = f.client.prepareSourceReview;
    f.client.prepareSourceReview = async (sourceId, options) => {
      expect(options).toBeUndefined();
      const res = await origPrepare(sourceId, { change: f.pair.change });
      const subj = JSON.parse(res.subject.payload.toString('utf8'));
      subj.scope.selected_roots = [];
      subj.report.schema_version = 3;
      subj.report.selected_roots = [];
      subj.report.graph.scope.selected_roots = [];
      subj.report.selection = { kind: 'view', value: subj.scope.view, reason: 'Entire recorded view snapshot' };
      const selected = subj.report.changes[0];
      const snapRef = 'urn:atomic:view-snapshot:BTWVPPSQGIVBGQ44JBN6D6GYCSHNHKSTGNDDO4NNE6NLTMITLOGA';
      selected.analysis.checks.forEach(c => { c.change = snapRef; });
      subj.report.view_snapshot = {
        source_ref: snapRef,
        paths: selected.paths,
        analysis: selected.analysis,
        conformance: { intents: [{ id: `urn:atomic:intent:${f.pair.sourceUid}`, human_key: f.pair.sourceId, title: 'Extract the answer', status: 'needs-review', priority: 'medium' }] },
      };
      subj.report.changes = [];
      subj.report.intents = [];
      return { ...res, subject: { ...res.subject, payload: Buffer.from(JSON.stringify(subj)) } };
    };

    const opener = new SourceReviewOpening();
    const prepared = await opener.preview(f.client, 'view-pair', viewPair);
    expect(prepared.snapshot.sourceReview.analysis.title).toBe('Extract the answer');
    expect(prepared.snapshot.warnings[0]).toContain('view-snapshot review');
    expect(prepared.snapshot.warnings[0]).toContain('no change authorship is claimed');
    opener.dispose();
  });
});
