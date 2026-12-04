// Explicitly targeted read-only regression. Never publishes, edits, cleans or
// repairs the supplied repository. All generated code stays in our temp folder.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

const { values } = parseArgs({ args: process.argv.slice(2), options: { repository: { type: 'string' }, view: { type: 'string' }, review: { type: 'string' } } });
if (!values.repository || !values.view || !values.review) throw new Error('Pass --repository PATH --view DRAFT --review EXISTING_ID for an explicit read-only check.');
const scratch = await mkdtemp(join(tmpdir(), 'sherpa-review-reuse-'));
try {
  const build = await Bun.build({ entrypoints: ['src/atomic/reviewReuse.ts', 'src/atomic/reviewSnapshot.ts'],
    target: 'node', format: 'esm', outdir: scratch, naming: '[name].mjs' });
  assert.equal(build.success, true, build.logs.join('\n'));
  const source = `
    import assert from 'node:assert/strict';
    import { createHash } from 'node:crypto';
    import { readFile, readdir, lstat, realpath } from 'node:fs/promises';
    import { join, relative, isAbsolute } from 'node:path';
    import { openRepository } from ${JSON.stringify(new URL('../vendor/nodeatomic/dist/index.js', import.meta.url).href)};
    import { readDraftViewReview } from ${JSON.stringify(pathToFileURL(join(scratch, 'reviewSnapshot.mjs')).href)};
    import { findDraftReviews, reopenDraftReview } from ${JSON.stringify(pathToFileURL(join(scratch, 'reviewReuse.mjs')).href)};
    const root = await realpath(${JSON.stringify(values.repository)}), view = ${JSON.stringify(values.view)}, id = ${JSON.stringify(values.review)};
    const hash = bytes => createHash('sha256').update(bytes).digest('hex');
    const db = join(root, '.atomic/atomic.redb'), beforeDb = hash(await readFile(db));
    const documents = async () => {
      const result = {};
      for (const item of await readdir(join(root,'.vault/intents'), {withFileTypes:true})) {
        if (!item.isDirectory()) continue;
        const file = join(root,'.vault/intents',item.name,'intent.md');
        const info = await lstat(file); if (!info.isFile() || info.isSymbolicLink()) continue;
        const canonical = await realpath(file), rel = relative(root,canonical);
        assert.ok(rel && !rel.startsWith('..') && !isAbsolute(rel));
        result[rel] = hash(await readFile(canonical));
      }
      return result;
    };
    const beforeDocuments = await documents();
    const repo = await openRepository(root);
    const beforeIds = (await repo.vault.listIntents()).entries.map(entry=>entry.id).sort();
    const current = await readDraftViewReview(repo, view);
    const lookup = await findDraftReviews(repo,current);
    const selected = lookup.reviews.find(review=>review.id===id);
    assert.ok(selected, 'Explicit existing review must be eligible; warnings: '+lookup.warnings.join('\\n'));
    const opened = reopenDraftReview(selected,current,lookup.reviews.length-1,lookup.warnings);
    assert.equal(opened.reviewWork.id,id); assert.equal(opened.exportKind,'stored-review-evidence');
    assert.equal(JSON.parse(opened.json).schema,'atomic.review-workflow.v1');
    assert.equal(opened.json,selected.snapshot.json);
    const again = await findDraftReviews(repo,await readDraftViewReview(repo,view));
    const repeated = reopenDraftReview(again.reviews.find(review=>review.id===id),current,again.reviews.length-1,again.warnings);
    assert.equal(repeated.reviewWork.uid,opened.reviewWork.uid); assert.equal(repeated.json,opened.json);
    assert.deepEqual((await repo.vault.listIntents()).entries.map(entry=>entry.id).sort(),beforeIds);
    assert.equal(hash(await readFile(db)),beforeDb);
    assert.deepEqual(await documents(),beforeDocuments);
    console.log(JSON.stringify({result:'Read-only review reuse passed',review:id,eligibleOpenReviews:lookup.reviews.map(review=>review.id),
      pinnedCriteria:opened.criteria.length,currentSnapshotCriteria:current.criteria.length,stale:opened.reviewWork.stale,
      staleReasons:opened.reviewWork.staleReasons,unchangedDatabase:true,unchangedReviewDocuments:true,unchangedIntentIds:true},null,2));
  `;
  const env = { ...process.env }; delete env.ATOMIC_SESSION_ID; delete env.OPENCODE_SESSION_ID;
  execFileSync('node', ['--input-type=module', '-e', source], { env, stdio: 'inherit', timeout: 120_000 });
} finally { await rm(scratch, { recursive: true, force: true }); }
