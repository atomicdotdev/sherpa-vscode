import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

test('review command host boundary', () => {
  const result = spawnSync(process.execPath, ['scripts/atomicReviewHostSmoke.mjs'], { encoding: 'utf8', timeout: 30_000 });
  expect(result.status, result.stdout + result.stderr).toBe(0);
});
