import { expect, test } from 'bun:test';
import { describeAtomicError, isReviewUnsupportedError } from '../src/atomic/errors.ts';

test('legacy schema rejection is an upgrade requirement, not missing repository or addon', () => {
  const message = 'Internal error: atomic:REPOSITORY: Database error: IO error: PATH_CLAIMS migration required (missing schema completion marker; expected version 1)';
  const issue = describeAtomicError(new Error(message));
  expect(issue.requiresUpgrade).toBe(true);
  expect(issue.requiresRuntimeSetup).toBe(false);
  expect(issue.detail).toBe(message);
});

test('unsupported path-claims schema version gets the same explicit recovery guidance', () => {
  const issue = describeAtomicError('PATH_CLAIMS migration required (found schema version 0; expected version 1)');
  expect(issue.requiresUpgrade).toBe(true);
  expect(issue.requiresRuntimeSetup).toBe(false);
});

test('other failures preserve the backend reason without prescribing a schema repair', () => {
  for (const error of [new Error('Database lock timeout'), new Error('Cannot load libatomic.node'), 'Unknown method']) {
    const issue = describeAtomicError(error);
    expect(issue.requiresRuntimeSetup).toBe(false);
    expect(issue.requiresUpgrade).toBe(false);
    expect(issue.detail).toBe(error instanceof Error ? error.message : error);
  }
});

test('missing installed runtime requests setup without a repository upgrade', () => {
  const error = Object.assign(new Error('Atomic is not installed'), { code: 'ATOMIC_RUNTIME_NOT_FOUND' });
  const issue = describeAtomicError(error);
  expect(issue.requiresRuntimeSetup).toBe(true);
  expect(issue.requiresUpgrade).toBe(false);
});

test('runtime validation failures remain separate from repository schema upgrades', () => {
  for (const code of ['ATOMIC_RUNTIME_CONTRACT', 'ATOMIC_RUNTIME_INTEGRITY', 'ATOMIC_RUNTIME_MANIFEST',
    'ATOMIC_RUNTIME_CONFIGURATION', 'ATOMIC_RUNTIME_LOAD', 'ATOMIC_UNSUPPORTED_PLATFORM', 'ATOMIC_NODE_API_UNSUPPORTED']) {
    const issue = describeAtomicError(Object.assign(new Error('Runtime failed'), { code }));
    expect(issue.requiresRuntimeSetup).toBe(true);
    expect(issue.detail).toBe('Runtime failed');
    expect(issue.requiresUpgrade).toBe(false);
  }
});

test('typed runtime failure takes precedence over a migration-looking message', () => {
  const error = Object.assign(new Error('PATH_CLAIMS migration required'), { code: 'ATOMIC_RUNTIME_INTEGRITY' });
  const issue = describeAtomicError(error);
  expect(issue.requiresRuntimeSetup).toBe(true);
  expect(issue.requiresUpgrade).toBe(false);
  expect(issue.detail).toBe(error.message);
});

test('unsupported reviews request feature setup without a repository repair', () => {
  const error = Object.assign(new Error('Reviews require Atomic 0.23.0 or later; installed runtime: 0.22.0. Upgrade on the extension host and fully restart.'), {
    code: 'ATOMIC_FEATURE_UNSUPPORTED', feature: 'reviews', minimumVersion: '0.23.0', installedVersion: '0.22.0',
  });
  const issue = describeAtomicError(error);
  expect(isReviewUnsupportedError(error)).toBe(true);
  expect(issue.requiresRuntimeSetup).toBe(true);
  expect(issue.requiresUpgrade).toBe(false);
  expect(issue.detail).toBe(error.message);
  expect(issue.recovery).toMatch(/version control remains available/i);
  expect(issue.recovery).toMatch(/not currently published/i);
  expect(issue.recovery).not.toMatch(/repair-native-indexes/);
});

test('review feature code takes precedence over migration-like text but not other failures', () => {
  const error = Object.assign(new Error('PATH_CLAIMS migration required'), { code: 'ATOMIC_FEATURE_UNSUPPORTED', feature: 'reviews' });
  const issue = describeAtomicError(error);
  expect(issue.requiresUpgrade).toBe(false);
  expect(issue.requiresRuntimeSetup).toBe(true);
  expect(issue.detail).toBe(error.message);
  for (const value of [undefined, 'ATOMIC_FEATURE_UNSUPPORTED', { code: 'ATOMIC_FEATURE_UNSUPPORTED' },
    { code: 'ATOMIC_FEATURE_UNSUPPORTED', feature: 'other' }, { code: 'ATOMIC_RUNTIME_LOAD', feature: 'reviews' }]) {
    expect(isReviewUnsupportedError(value)).toBe(false);
  }
});
