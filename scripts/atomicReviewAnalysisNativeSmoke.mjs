// Explicit read-only real-project regression. Never opens/approves/repins work;
// output snapshots are test artifacts outside the supplied repository only.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
const { values } = parseArgs({ options: { repository: { type: 'string' }, change: { type: 'string' }, source: { type: 'string' }, output: { type: 'string' } } });
if (!values.repository || !values.change || !values.source) throw new Error('Pass --repository PATH --change HASH --source INTENT for explicit read-only validation.');
const scratch = await mkdtemp(join(tmpdir(), 'atomic-review-analysis-'));
try {
  const build = await Bun.build({ entrypoints: ['src/atomic/sourceReview.ts', 'src/atomic/reviewDisplay.ts', 'src/shared/atomicHash.ts'], target: 'node', format: 'esm', outdir: scratch, naming: '[name].mjs' });
  assert.ok(build.success, build.logs.join('\n'));
  const env = { ...process.env }; delete env.ATOMIC_SESSION_ID; delete env.OPENCODE_SESSION_ID;
  execFileSync('node', ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { createHash } from 'node:crypto';
    import { readFile, readdir, realpath, writeFile } from 'node:fs/promises';
    import { join, relative, resolve, isAbsolute } from 'node:path';
    import { openRepository } from ${JSON.stringify(new URL('../vendor/nodeatomic/dist/index.js', import.meta.url).href)};
    import { SourceReviewOpening, sourcePair, reviewSources, findSourceReviews } from ${JSON.stringify(pathToFileURL(join(scratch, 'sourceReview.mjs')).href)};
    import { reviewDisplay } from ${JSON.stringify(pathToFileURL(join(scratch, 'reviewDisplay.mjs')).href)};
    import { displayChangeHash } from ${JSON.stringify(pathToFileURL(join(scratch, 'atomicHash.mjs')).href)};
    const root = await realpath(${JSON.stringify(values.repository)}), requestedSource = ${JSON.stringify(values.source)}, requestedChange = ${JSON.stringify(values.change)};
    const hash = bytes => createHash('sha256').update(bytes).digest('hex'), db = join(root, '.atomic/atomic.redb');
    const documents = async () => {
      const rows = await readdir(join(root, '.vault/intents'), { withFileTypes: true });
      assert.ok(rows.length <= 10000, 'Bound fixture document hashing');
      return Object.fromEntries(await Promise.all(rows.filter(r => r.isDirectory() && /^[0-9A-HJKMNP-TV-Z]{26}$/.test(r.name)).map(async r => [r.name, hash(await readFile(join(root, '.vault/intents', r.name, 'intent.md')))])));
    };
    const before = hash(await readFile(db)), beforeDocuments = await documents();
    const repo = await openRepository(root), beforeIds = (await repo.vault.listIntents()).entries.map(e => e.id).sort();
    const change = await repo.change({ prefix: requestedChange });
    const sources = await reviewSources(repo, change.change.hash.value), selected = sources.find(s => s.id === requestedSource || s.uid === requestedSource);
    assert.ok(selected, 'Requested source must be native recorded governance');
    const pair = await sourcePair(repo, displayChangeHash(Buffer.from(change.change.hash.value).toString('hex')), selected.id, selected.uid);
    const existing = await findSourceReviews(repo, pair);
    assert.ok(existing.length <= 1, 'Read-only fixture never guesses among duplicate pair reviews');
    const snapshot = existing[0]?.snapshot || (await new SourceReviewOpening().preview(repo, 'read-only', pair)).snapshot;
    reviewDisplay(snapshot, root, { openReview: false, chooseReview: false });
    const analysis = snapshot.sourceReview.analysis;
    assert.equal(analysis.auditStatus, 'available'); assert.equal(analysis.metricStatus, 'available'); assert.equal(analysis.riskStatus, 'available');
    assert.ok(snapshot.checks.length); assert.ok(analysis.comparisons.some(m => m.after.status === 'measured')); assert.ok(analysis.impact);
    assert.equal(hash(await readFile(db)), before); assert.deepEqual(await documents(), beforeDocuments);
    assert.deepEqual((await repo.vault.listIntents()).entries.map(e => e.id).sort(), beforeIds);
    const output = ${JSON.stringify(values.output || '')};
    if (output) {
      const destination = resolve(output), parent = await realpath(resolve(destination, '..')), rel = relative(root, parent);
      assert.ok(rel && (rel === '..' || rel.startsWith('../') || isAbsolute(rel)), 'Output artifacts must be outside the read-only repository');
      await writeFile(destination, JSON.stringify(snapshot), { flag: 'wx' });
    }
    console.log(JSON.stringify({ source: pair.sourceId, change: pair.change, title: analysis.title, checks: snapshot.checks.length,
      measured: snapshot.measured, nativeRisk: snapshot.risk.rating, changedFunctions: analysis.impact.functions.length,
      unresolvedReferences: analysis.impact.unresolved, unchangedDatabase: true, unchangedIntentIds: true, unchangedIntentDocuments: true }, null, 2));
  `], { env, stdio: 'inherit', timeout: 120000 });
} finally { await rm(scratch, { recursive: true, force: true }); }
