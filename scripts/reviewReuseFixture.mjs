import { reviewReport } from './reviewDashboardFixture.mjs';

export function storedReview({ id = 'TEST::review::1', uid = '01M8Q3NJEX52Q6RE9P29KTCKGR', hash = 'A'.repeat(52),
  report = reviewReport(), status = 'in_progress', metadataView = 'not-the-selected-view', body, metadata = {} } = {}) {
  const subject = `urn:atomic:review-subject:${hash}`;
  const source = { schema: 'atomic.review-workflow.v1', scope: structuredClone(report.graph.scope), members: ['RECORDEDCHANGE'],
    source_files_hash: 'FILESPIN', target: null, work: [{ key: 'DEMO::continuouslee::9', intent: 'urn:atomic:intent:WORK', source_hash: 'SOURCEREVISION', path: 'intents/work/intent.md' }],
    report_hash: 'NATIVEJCSREPORTPIN', report: structuredClone(report) };
  const fixture = { id, uid, subject, hash, source,
    summary: { id, title: 'An unrelated title is not the scope binding', manifestKind: 'review', statusLabel: status },
    entry: { id, title: 'Existing draft review', body: body ?? `:::review-subject{to=${subject}}\nPinned native evidence\n:::\n\n:::acceptance-criterion{#${uid}-ac-1 status=met verifiedBy=human evidence=retained}\nHuman checklist work must survive reopening.\n:::\n`,
      entryBundle: { schema: 'atomic.vault.entry.bundle.v1', payload: Buffer.from(JSON.stringify({ entry: { frontmatter_json: JSON.stringify({
        id, uid, kind: 'review', status, view: metadataView, ...metadata,
      }) } })) } },
  };
  // Getter permits focused malformed-evidence tests without changing the client.
  Object.defineProperty(fixture, 'exact', { get: () => `\n${JSON.stringify(fixture.source, null, 2)}\n` });
  return fixture;
}

export function reviewVault(fixtures = []) {
  const calls = [];
  const vault = {
    listIntents: async () => { calls.push(['list']); return { entries: fixtures.map(fixture => fixture.summary) }; },
    getIntent: async id => { calls.push(['intent', id]); const fixture = fixtures.find(item => item.id === id);
      if (!fixture) throw new Error('missing intent');
      return { entry: { id: fixture.entry.id, title: fixture.entry.title, body: fixture.entry.body }, entryBundle: fixture.entry.entryBundle };
    },
    get: async options => { calls.push(['evidence', options]); const fixture = fixtures.find(item => options.path === `review-workflows/${item.hash}/subject.md`);
      if (!fixture) throw new Error('missing stored evidence'); return { entry: { body: fixture.exact }, entryBundle: {
        schema: 'atomic.vault.entry.bundle.v1', payload: Buffer.from(JSON.stringify({ entry: { content_bytes: [...Buffer.from(fixture.exact)] } })),
      } };
    },
  };
  return { client: { vault }, vault, calls };
}
