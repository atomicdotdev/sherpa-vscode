import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { criterionAnchor, criterionFromFragment, criterionFromHref, criterionHref, criterionId, criterionSourceUid, taskCriteria } from '../src/shared/criterionReference.ts';

test('canonical and local criterion identities share stable encoded anchors', () => {
  const id = '01M8T17H8WWBA4Z0YQ3MF9WZ6P-ac-1', ref = `urn:atomic:ac:${id}`;
  expect(criterionId(ref)).toBe(id); expect(criterionAnchor(ref)).toBe(criterionAnchor(id));
  expect(criterionFromFragment(criterionAnchor(ref))).toBe(id);
  expect(criterionFromHref(criterionHref(ref))).toBe(id); expect(criterionSourceUid(ref)).toBe('01M8T17H8WWBA4Z0YQ3MF9WZ6P');
  const unicode = 'outcome-λ:[value]'; expect(criterionFromFragment(criterionAnchor(unicode))).toBe(unicode);
});
test('malformed, wrong-kind and path-bearing references never become criterion requests', () => {
  for (const ref of [null, '', '../escape', 'a/b', 'a\\b', 'bad id', 'bad#fragment', 'urn:atomic:intent:foreign', '\ud800', 'a'.repeat(4097)]) expect(criterionId(ref)).toBeNull();
  for (const href of ['atomic-criterion:%ZZ', 'atomic-criterion:command%3Aevil', 'https://example.org', 'atomic-criterion:']) expect(criterionFromHref(href)).toBeNull();
  expect(taskCriteria({ satisfies: 'a, b, a,', criteria: 'ignored' })).toEqual(['a', 'b']);
});
test('criterion host resolution and editor lifecycle boundary', () => {
  const result = spawnSync(process.execPath, ['scripts/atomicCriterionHostSmoke.mjs'], { encoding: 'utf8', timeout: 45000 });
  expect(result.status, result.stdout + result.stderr).toBe(0);
});
