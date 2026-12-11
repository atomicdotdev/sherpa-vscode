import { expect, test } from 'bun:test';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./prepare-local-sync-release.mjs', import.meta.url));
function run(args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 10_000 });
}

test('local release packaging requires explicit source locations and provenance', () => {
  const result = run([]);
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain('Missing --atomic-root');
});

test('local release packaging refuses an existing destination without touching its contents', async () => {
  const root = await mkdtemp(join(tmpdir(), 'local-sync-release-safety-'));
  try {
    const sentinel = join(root, 'sentinel');
    await writeFile(sentinel, 'keep');
    const result = run(['--atomic-root', '/nonexistent-atomic', '--sdk-root', '/nonexistent-sdk',
      '--base-revision', 'a'.repeat(40), '--output', root]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('EEXIST');
    expect(await readFile(sentinel, 'utf8')).toBe('keep');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('local release packaging rejects recursive output inside a source checkout', async () => {
  const root = await mkdtemp(join(tmpdir(), 'local-sync-release-recursion-'));
  try {
    const result = run(['--atomic-root', root, '--sdk-root', '/nonexistent-sdk',
      '--base-revision', 'a'.repeat(40), '--output', join(root, 'output')]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Output must be outside source trees');
  } finally { await rm(root, { recursive: true, force: true }); }
});
