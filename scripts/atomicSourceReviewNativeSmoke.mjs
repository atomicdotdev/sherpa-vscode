// Native exact-pair lifecycle in an isolated disposable project/config. All
// signatures are fixture-only; no production/user review is approved here.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
const scratch = await mkdtemp(join(tmpdir(), 'atomic-source-review-'));
const consumer = process.argv.includes('--packaged') ? new URL('../dist/nodeatomic/index.mjs', import.meta.url) : new URL('../vendor/nodeatomic/dist/index.js', import.meta.url);
try {
  const built = await Bun.build({ entrypoints: ['src/atomic/sourceReview.ts', 'src/shared/atomicHash.ts'], target: 'node', format: 'esm', outdir: scratch, naming: '[name].mjs' });
  assert.ok(built.success, built.logs.join('\n'));
  const env = { ...process.env, ATOMIC_SERVICE: 'local', ATOMIC_RPC: '0' };
  for (const key of ['ATOMIC_SESSION_ID', 'OPENCODE_SESSION_ID', 'ATOMIC_AGENT', 'ATOMIC_AGENT_IDENTITY']) delete env[key];
  const source = `
    import assert from 'node:assert/strict';
    import { execFileSync } from 'node:child_process';
    import { createHash, randomUUID } from 'node:crypto';
    import { mkdir, writeFile, readFile } from 'node:fs/promises';
    import { join, dirname } from 'node:path';
    import { openRepository, resolveRuntime } from ${JSON.stringify(consumer.href)};
    import { SourceReviewOpening, reviewSources, sourcePair, findSourceReviews, inspectSourceReview } from ${JSON.stringify(pathToFileURL(join(scratch, 'sourceReview.mjs')).href)};
    import { displayChangeHash } from ${JSON.stringify(pathToFileURL(join(scratch, 'atomicHash.mjs')).href)};
    const root = ${JSON.stringify(join(scratch, 'repository'))}, config = ${JSON.stringify(join(scratch, 'config'))};
    await mkdir(root); await mkdir(config); process.env.ATOMIC_CONFIG_DIR = config;
    const executable = process.env.ATOMIC_BIN || join(dirname(resolveRuntime().path), 'atomic');
    const cli = (args, input) => execFileSync(executable, args, { cwd: root, env: process.env, encoding: 'utf8', input });
    cli(['init', '--vault', '--view', 'main', '.']);
    const identity = 'fixture-'+randomUUID(); cli(['identity', 'new', identity, '--set-default']);
    const repo = await openRepository(root);
    cli(['intent', 'new', 'Disposable source review fixture']);
    const sourceId = (await repo.vault.listIntents()).entries[0].id;
    const stored = await repo.vault.getIntent(sourceId), metadata = JSON.parse(JSON.parse(Buffer.from(stored.entryBundle.payload)).entry.frontmatter_json), uid = metadata.uid;
    const sourcePath = join(root, '.vault/intents', uid, 'intent.md'), original = await readFile(sourcePath, 'utf8');
    await writeFile(sourcePath, original.split(':::why')[0] + ':::why\\nReturn the recorded answer.\\n:::\\n\\n:::acceptance-criterion{#'+uid+'-ac-1 status=met verifiedBy=fixture evidence=answer.rs}\\nThe answer is 42.\\n:::\\n\\n:::task{#'+uid+'-1 status=done criteria='+uid+'-ac-1}\\nReturn the answer.\\n:::\\n');
    cli(['vault', 'sync']);
    const session = 'source-review-fixture-'+randomUUID();
    const event = (verb, extra = {}) => cli(['agent', 'hooks', 'claude-code', verb], JSON.stringify({ session_id: session, cwd: root, ...extra }));
    event('session-start'); event('user-prompt-submit', { prompt: 'Implement the disposable answer fixture.' });
    cli(['intent', 'update', sourceId, '--status', 'in_progress', '--session-id', session]);
    event('pre-tool-use', { tool_name: 'Write', tool_input: { file_path: join(root, 'answer.rs'), content: 'pub fn answer() -> u8 { 42 }\\n' } });
    await writeFile(join(root, 'answer.rs'), 'pub fn answer() -> u8 { 42 }\\n');
    event('post-tool-use', { tool_name: 'Write', tool_input: { file_path: join(root, 'answer.rs') }, tool_response: { success: true } });
    cli(['intent', 'update', sourceId, '--status', 'needs-review']);
    cli(['intent', 'attest', sourceId, '--identity', identity]);
    event('stop', { stop_hook_active: false });
    const entries = (await repo.log({ budget: { maxItems: 10 } })).entries;
    let selected;
    for (const entry of entries) {
      try { const sources = await reviewSources(repo, entry.hash.value); if (sources.some(s => s.uid === uid)) { selected = entry; break; } } catch (error) { console.error('Fixture governance check:', String(error)); }
    }
    assert.ok(selected, 'Fixture hook must record explicit source governance');
    const change = displayChangeHash(Buffer.from(selected.hash.value).toString('hex'));
    const pair = await sourcePair(repo, change, sourceId, uid), opener = new SourceReviewOpening();
    assert.deepEqual(await findSourceReviews(repo, pair), []);
    const prepared = await opener.preview(repo, 'pair', pair), exact = Buffer.from(prepared.subject.payload);
    assert.equal(prepared.snapshot.sourceReview.criteria.length, 1);
    assert.equal(prepared.snapshot.sourceReview.analysis.auditStatus, 'available');
    assert.equal(prepared.snapshot.sourceReview.analysis.metricStatus, 'available');
    assert.equal(prepared.snapshot.sourceReview.analysis.riskStatus, 'available');
    assert.ok(prepared.snapshot.sourceReview.analysis.comparisons.some(m => m.after.status === 'measured'));
    const opened = await opener.open(repo, 'pair', prepared);
    assert.equal(opened.snapshot.sourceReview.stage, 'stored');
    assert.deepEqual(Buffer.from(prepared.subject.payload), exact);
    const detail = JSON.parse(Buffer.from((await repo.getReview(opened.id)).detail.payload));
    const reviewPath = join(root, '.vault', detail.path);
    const body = (await readFile(reviewPath, 'utf8')).split('\\n').map(line => line.startsWith(':::task{') ? line.replace('status=open', 'status=done') : line.startsWith('::review-card{') ? line.replace('outcome=pending', 'outcome=met rationale="Disposable fixture observed recorded answer" evidence="Recorded answer.rs returns 42"') : line).join('\\n');
    await writeFile(reviewPath, body); cli(['vault', 'sync']);
    const current = await repo.getReview(opened.id);
    await repo.approveReview(opened.id, { meta: { requestId: randomUUID() }, confirm: true, identity,
      expectedSubject: current.subjectRef, expectedReviewSourceHash: current.sourceHash });
    const donePair = await sourcePair(repo, change, sourceId, uid);
    assert.equal(donePair.sourceStatus, 'done');
    const digest = async () => createHash('sha256').update(await readFile(join(root, '.atomic/atomic.redb'))).digest('hex');
    const before = await digest(), beforeReview = await readFile(reviewPath), beforeSource = await readFile(sourcePath);
    const readsOnly = new Proxy(repo, { get(target, prop) {
      if (['prepareSourceReview', 'generateReview', 'openReview', 'approveReview'].includes(prop)) return () => { throw new Error('Completed reuse must not trigger '+String(prop)); };
      const value = Reflect.get(target, prop); return typeof value === 'function' ? value.bind(target) : value;
    } });
    for (let n = 0; n < 2; n++) {
      const found = await findSourceReviews(readsOnly, donePair); assert.equal(found.length, 1); assert.equal(found[0].id, opened.id); assert.equal(found[0].status, 'done');
      await inspectSourceReview(readsOnly, found[0]); assert.equal(found[0].snapshot.sourceReview.signature, 'verified');
      assert.equal(found[0].snapshot.sourceReview.cards[0].outcome, 'met');
      assert.equal(found[0].snapshot.sourceReview.analysis.auditStatus, 'available');
      assert.equal(found[0].snapshot.sourceReview.analysis.metricStatus, 'available');
      assert.equal(found[0].snapshot.sourceReview.analysis.riskStatus, 'available');
      if (process.env.ATOMIC_SOURCE_REVIEW_SNAPSHOT) await writeFile(process.env.ATOMIC_SOURCE_REVIEW_SNAPSHOT, JSON.stringify(found[0].snapshot));
    }
    assert.equal(await digest(), before); assert.deepEqual(await readFile(reviewPath), beforeReview); assert.deepEqual(await readFile(sourcePath), beforeSource);
    console.log('Native source review passed: actual governed change, exact prepared/open/get subject, original AC judgments, disposable fixture approval, completed-first reuse with generation/open prohibited and unchanged DB/documents.');
  `;
  execFileSync('node', ['--input-type=module', '-e', source], { env, stdio: 'inherit', timeout: 120000 });
} finally { await rm(scratch, { recursive: true, force: true }); }
