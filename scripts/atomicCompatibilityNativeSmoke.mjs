// Explicit native compatibility smoke. CLI setup and every write stay inside a
// disposable project/config; SCM operations use the packaged JS consumer.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { call, openRepository, proto, resolveRuntime } from '../dist/nodeatomic/index.mjs';

assert.ok(process.env.ATOMIC_RUNTIME_DIR || process.env.LIBATOMIC_ADDON,
  'Select the runtime explicitly; this smoke does not use the machine registration');
assert.ok(process.env.ATOMIC_BIN, 'Select the matching fixture CLI with ATOMIC_BIN');
const runtime = resolveRuntime();
const reviewsSupported = process.argv.includes('--reviews');
const scratch = await mkdtemp(join(tmpdir(), 'sherpa-compatibility-'));
const root = join(scratch, 'project');
try {
  await mkdir(root);
  process.env.ATOMIC_CONFIG_DIR = join(scratch, 'config');
  process.env.ATOMIC_SERVICE = 'local';
  process.env.ATOMIC_RPC = '0';
  for (const key of ['ATOMIC_SESSION_ID', 'OPENCODE_SESSION_ID', 'ATOMIC_AGENT', 'ATOMIC_AGENT_IDENTITY']) delete process.env[key];
  execFileSync(process.env.ATOMIC_BIN, ['init', '--vault', '--view', 'main', '.'], {
    cwd: root, env: process.env, stdio: 'pipe'
  });
  execFileSync(process.env.ATOMIC_BIN, ['view', 'promote', 'main'], { cwd: root, env: process.env, stdio: 'pipe' });
  const repo = await openRepository(root);
  const file = join(root, 'answer.ts');
  const original = 'export const answer = 42;\n';
  await writeFile(file, original);
  assert.equal((await repo.status()).files.find(f => f.path === 'answer.ts').status,
    proto.FileStatus.FILE_STATUS_UNTRACKED);
  await repo.add(['answer.ts']);
  const record = async message => {
    const status = await repo.status();
    return repo.record(message, { paths: ['answer.ts'],
      expected: status.snapshot ? { viewSnapshot: status.snapshot } : { merkleRoot: status.viewMerkle } });
  };
  const recorded = await record('Compatibility fixture before review');
  const history = await repo.log({ budget: { maxItems: 30 } });
  assert.deepEqual(Buffer.from(history.entries[0].hash.value), Buffer.from(recorded.change.hash.value));
  const detail = await repo.change({ hash: recorded.change.hash.value }, { includeFileContents: true });
  assert.equal(detail.change.message, 'Compatibility fixture before review');
  assert.ok(detail.fileContents.some(entry => entry.path === 'answer.ts'));
  await writeFile(file, 'export const answer = 43;\n');
  assert.equal(Buffer.from((await repo.recordedFile('answer.ts')).content).toString('utf8'), original);
  assert.equal(await readFile(file, 'utf8'), 'export const answer = 43;\n', 'Recorded diff reads must not restore the file');
  await writeFile(file, original);
  await repo.views.create('compatibility-branch', { parent: 'main', scope: proto.ViewScope.VIEW_SCOPE_DRAFT });
  await repo.views.switch('compatibility-branch');
  assert.equal((await repo.status()).view, 'compatibility-branch');
  await writeFile(file, 'export const answer = 43;\n');
  await record('Compatibility fixture view delta');
  await repo.views.switch('main');
  assert.equal(await readFile(file, 'utf8'), original);
  await repo.views.insert('compatibility-branch', 'main');
  assert.equal(Buffer.from((await repo.recordedFile('answer.ts')).content).toString('utf8'), 'export const answer = 43;\n');
  await repo.views.delete('compatibility-branch');
  assert.equal((await repo.views.list()).views.some(view => view.name === 'compatibility-branch'), false);

  const database = join(root, '.atomic', 'atomic.redb');
  const beforeReview = await readFile(database);
  if (reviewsSupported) {
    repo.requireReviewSupport();
    const inventory = await repo.inspectReviews();
    assert.equal(inventory.inventory.schema, 'atomic.review.inventory.v1');
    assert.deepEqual(JSON.parse(Buffer.from(inventory.inventory.payload).toString('utf8')), []);
  } else {
    const unsupported = error => error.code === 'ATOMIC_FEATURE_UNSUPPORTED' &&
      error.feature === 'reviews' && error.minimumVersion === '0.23.0' &&
      error.installedVersion === runtime.manifest.version;
    assert.throws(() => repo.requireReviewSupport(), unsupported);
    await assert.rejects(repo.inspectReviews(), unsupported);
    await assert.rejects(call('/atomic.ReviewService/OpenReview', new Uint8Array()), unsupported);
  }
  assert.deepEqual(await readFile(database), beforeReview, 'Capability/read checks must not mutate the repository');
  await writeFile(file, 'export const answer = 44;\n');
  await record('Compatibility fixture after review');
  assert.equal((await repo.log({ budget: { maxItems: 30 } })).entries[0].message, 'Compatibility fixture after review');
  assert.equal(Buffer.from((await repo.recordedFile('answer.ts')).content).toString('utf8'), 'export const answer = 44;\n');
  console.log(JSON.stringify({ version: runtime.manifest?.version, reviewsSupported,
    passed: ['status', 'add', 'record', 'history', 'change', 'recorded diff', 'view lifecycle',
      reviewsSupported ? 'native review inspection' : 'review read/mutation refusal', 'unchanged review-check database', 'SCM after review'] }));
} finally {
  await rm(scratch, { recursive: true, force: true });
}
