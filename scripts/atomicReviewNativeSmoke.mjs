// Real Node/native review generation and dashboard admission against a disposable
// recorded draft. Uses only the selected installed runtime, never Cargo or source discovery.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const scratch = await mkdtemp(join(tmpdir(), 'sherpa-native-review-'));
const consumer = process.argv.includes('--packaged') ? new URL('../dist/nodeatomic/index.mjs', import.meta.url)
  : new URL('../vendor/nodeatomic/dist/index.js', import.meta.url);
try {
  const build = await Bun.build({ entrypoints: ['src/atomic/reviewSnapshot.ts'], target: 'node', format: 'esm',
    outdir: scratch, naming: 'snapshot.mjs' });
  assert.equal(build.success, true, build.logs.join('\n'));
  const env = { ...process.env }; delete env.ATOMIC_SESSION_ID; delete env.OPENCODE_SESSION_ID;
  const source = `
    import assert from 'node:assert/strict';
    import { execFileSync } from 'node:child_process';
    import { createHash } from 'node:crypto';
    import { mkdir, writeFile, readFile } from 'node:fs/promises';
    import { dirname, join } from 'node:path';
    import { openRepository, resolveRuntime } from ${JSON.stringify(consumer.href)};
    import { readDraftViewReview } from ${JSON.stringify(pathToFileURL(join(scratch, 'snapshot.mjs')).href)};
    const root = ${JSON.stringify(join(scratch, 'repository'))}; await mkdir(root);
    const runtime = resolveRuntime();
    const cli = join(dirname(runtime.path), process.platform === 'win32' ? 'atomic.exe' : 'atomic');
    execFileSync(cli, ['init', '--vault', '--view', 'main', '.'], {cwd:root, stdio:'pipe'});
    const repo = await openRepository(root);
    await repo.views.create('feature-review', {parent:'main'}); await repo.views.switch('feature-review');
    const file = join(root, 'parse.ts');
    await writeFile(file, 'export function parse() { try { return JSON.parse("bad"); } catch {} }\\n');
    const recordedSource = await readFile(file, 'utf8');
    await repo.add(['parse.ts']); await repo.record('Native draft review fixture', {paths:['parse.ts']});
    await writeFile(file, '// unrecorded source must remain untouched\\n');
    const digest = async () => createHash('sha256').update(await readFile(join(root,'.atomic','atomic.redb'))).digest('hex');
    const before = await digest();
    const snapshot = await readDraftViewReview(repo, 'feature-review');
    assert.equal(snapshot.view, 'feature-review'); assert.equal(snapshot.criteria.length, 0);
    assert.ok(snapshot.findings.some(finding => finding.rule === 'anti-slop.empty-catch'));
    assert.equal(snapshot.rules.find(rule => rule.id === 'anti-slop.empty-catch').findings, 1);
    assert.ok(snapshot.membership); assert.ok(snapshot.inventoryHash);
    assert.equal(await digest(), before);
    assert.equal(await readFile(file, 'utf8'), '// unrecorded source must remain untouched\\n');
    assert.equal((await repo.status()).view, 'feature-review');
    // Provision an inactive-draft case outside the measured read-only section.
    await writeFile(file, recordedSource); await repo.views.switch('main');
    const dirty = join(root, 'untracked-current.txt'); await writeFile(dirty, 'current-view dirty bytes\\n');
    const inactiveBefore = await digest();
    const inactive = await readDraftViewReview(repo, 'feature-review');
    assert.ok(inactive.findings.some(finding => finding.rule === 'anti-slop.empty-catch'));
    assert.equal((await repo.status()).view, 'main'); assert.equal(await digest(), inactiveBefore);
    assert.equal(await readFile(dirty, 'utf8'), 'current-view dirty bytes\\n');
    console.log('Native draft-review smoke passed: active/inactive recorded draft, actual audit finding, no eligible work required, native pins, unchanged database/dirty source and no inspection-time view switch.');
  `;
  execFileSync('node', ['--input-type=module', '-e', source], { env, stdio: 'inherit', timeout: 60_000 });
} finally { await rm(scratch, { recursive: true, force: true }); }
