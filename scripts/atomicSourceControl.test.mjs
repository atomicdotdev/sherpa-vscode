import { describe, expect, test } from 'bun:test';
import path from 'node:path';
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RepositorySession, resolveRepositoryPath, isRepositoryFilePath, statusLabels } from '../src/atomic/model.ts';
import { promptSyncIdentity } from '../src/atomic/syncIdentity.ts';

describe('Atomic sync identity selection', () => {
  function state() {
    const values = new Map();
    return { values, get: (key) => values.get(key), update: async (key, value) => {
      if (value === undefined) values.delete(key);
      else values.set(key, value);
    } };
  }

  test('trims and remembers only an explicit identity per repository across prompt instances', async () => {
    const storage = state();
    expect(await promptSyncIdentity('/repo', storage, async (options) => {
      expect(options.value).toBe('');
      return '  continuouslee  ';
    })).toEqual({ identity: 'continuouslee' });
    const reloaded = { get: storage.get, update: storage.update };
    expect(await promptSyncIdentity('/repo', reloaded, async (options) => {
      expect(options.value).toBe('continuouslee');
      return options.value;
    })).toEqual({ identity: 'continuouslee' });
    expect(await promptSyncIdentity('/other', storage, async (options) => {
      expect(options.value).toBe('');
      return '';
    })).toEqual({});
    expect([...storage.values.values()]).toEqual(['continuouslee']);
  });

  test('cancelling does not change state and clearing restores native selection', async () => {
    const storage = state();
    await promptSyncIdentity('/repo', storage, async () => 'work');
    expect(await promptSyncIdentity('/repo', storage, async () => undefined)).toBeUndefined();
    expect([...storage.values.values()]).toEqual(['work']);
    expect(await promptSyncIdentity('/repo', storage, async () => '  ')).toEqual({});
    expect(storage.values.size).toBe(0);
  });

  test('a persistence failure is surfaced rather than proceeding with an unremembered choice', async () => {
    await expect(promptSyncIdentity('/repo', { get: () => undefined,
      update: async () => { throw new Error('storage unavailable'); } }, async () => 'work'))
      .rejects.toThrow('storage unavailable');
  });

  const ready = (name = 'continuouslee') => ({ identityName: name, source: 'server_identity',
    sourceDetail: 'atomic.storage', status: 'available', detail: 'Local identity only.', interactiveUser: true });

  test('one input shows server user default, ignores stale reviewer overrides and pins Enter without a second screen', async () => {
    const storage = state(), requests = [];
    await promptSyncIdentity('/repo', storage, async () => 'old-reviewer');
    let prompts = 0;
    const result = await promptSyncIdentity('/repo', storage, async (options) => {
      prompts++;
      expect(options.value).toBe('continuouslee');
      expect(options.title).toBe('Push to origin');
      expect(options.prompt).toContain('server default (atomic.storage)');
      expect(options.prompt).toContain('Local status: available');
      expect(options.prompt).toContain('server access not checked');
      expect(options.prompt).not.toContain('reviewer');
      expect(await options.validateInput(options.value)).toBeUndefined();
      return options.value;
    }, { remote: 'origin', operation: 'Push', preview: async (options) => { requests.push(options); return ready(); } });
    expect(result).toEqual({ identity: 'continuouslee' });
    expect(prompts).toBe(1);
    expect(requests[0]).toEqual({ remote: 'origin', interactiveUser: true });
    expect(requests.slice(1).every(r => r.identity === 'continuouslee' && r.interactiveUser === true)).toBe(true);
    expect([...storage.values.values()]).toEqual(['old-reviewer']); // ignored, not silently rewritten
  });

  test('explains unexpected fallback inline without a second confirmation', async () => {
    for (const [fallbackReason, warning] of [
      ['server_identity_missing', 'Server identity was not found'],
      ['server_identity_not_user', 'Server identity is an agent'],
      ['future_reason', 'Native identity selection used a fallback'],
    ]) {
      let prompts = 0;
      const result = await promptSyncIdentity('/repo', state(), async (options) => {
        prompts++;
        expect(options.value).toBe('global-user');
        expect(options.prompt).toContain(warning);
        expect(options.prompt).toContain('global user default');
        expect(await options.validateInput(options.value)).toBeUndefined();
        return options.value;
      }, { remote: 'origin', operation: 'Push', preview: async ({ identity }) => identity
        ? ready(identity) : { ...ready('global-user'), source: 'default', fallbackReason } });
      expect(result).toEqual({ identity: 'global-user' });
      expect(prompts).toBe(1);
    }
  });

  test('a normal global default is labeled without an issue warning', async () => {
    await promptSyncIdentity('/repo', state(), async (options) => {
      expect(options.prompt).toContain('global user default');
      expect(options.prompt).toContain('No server identity is configured');
      expect(options.prompt).not.toContain('fallback');
      return undefined;
    }, { remote: 'origin', operation: 'Pull', preview: async () =>
      ({ ...ready('global-user'), source: 'default', fallbackReason: 'no_server_identity' }) });
  });

  test('shows a missing URL identity and refuses to substitute the global default', async () => {
    let calls = 0;
    const result = await promptSyncIdentity('/repo', state(), async (options) => {
      expect(options.value).toBe('missing-url-user');
      expect(options.prompt).toContain('Local status: missing');
      expect(await options.validateInput(options.value)).toContain('was not found');
      return undefined;
    }, { remote: 'origin', operation: 'Push', preview: async () => {
      calls++;
      return { ...ready('missing-url-user'), source: 'url_userinfo', status: 'missing' };
    } });
    expect(result).toBeUndefined();
    expect(calls).toBe(2);
  });

  test('the same input accepts an edited identity, validates inline and does not remember a per-operation override', async () => {
    const storage = state();
    const result = await promptSyncIdentity('/repo', storage, async (options) => {
      expect(await options.validateInput('missing')).toContain('was not found');
      expect(await options.validateInput('another-user')).toBeUndefined();
      return '  another-user  ';
    }, { remote: 'origin', operation: 'Push', preview: async ({ identity }) =>
      identity === 'missing' ? { ...ready('missing'), status: 'missing' } : ready(identity ? 'Another-User' : 'continuouslee') });
    expect(result).toEqual({ identity: 'Another-User' });
    expect(storage.values.size).toBe(0);
  });

  test('clearing the input uses the displayed server user default rather than resolving a different principal later', async () => {
    const result = await promptSyncIdentity('/repo', state(), async (options) => {
      expect(await options.validateInput(' ')).toBeUndefined();
      return '';
    }, { remote: 'origin', operation: 'Pull', preview: async ({ identity }) => ready(identity || 'displayed-default') });
    expect(result).toEqual({ identity: 'displayed-default' });
  });

  test('invalid selections remain inline and cancellation performs no state mutation or final submit', async () => {
    for (const status of ['revoked', 'expired', 'missing', 'delegation_unusable', 'unknown-status']) {
      const storage = state();
      expect(await promptSyncIdentity('/repo', storage, async (options) => {
        expect(await options.validateInput('bad-agent')).toBeTypeOf('string');
        return undefined;
      }, { remote: 'origin', operation: 'Push', preview: async ({ identity }) =>
        identity ? { ...ready(identity), status } : ready() })).toBeUndefined();
      expect(storage.values.size).toBe(0);
    }
  });

  test('unavailable user-policy receipt never prefills an old SDK reviewer default', async () => {
    const result = await promptSyncIdentity('/repo', state(), async (options) => {
      expect(options.value).toBe('');
      expect(options.prompt).toContain('default unavailable');
      expect(await options.validateInput('')).toContain('Enter an identity name');
      return 'continuouslee';
    }, { remote: 'origin', operation: 'Push', preview: async ({ identity }) =>
      ({ ...ready(identity || 'old-reviewer'), interactiveUser: false }) });
    expect(result).toEqual({ identity: 'continuouslee' });
  });

  test('native failures and a different returned principal block submission without a fallback or another screen', async () => {
    await expect(promptSyncIdentity('/repo', state(), async () => 'typed-user', {
      remote: 'origin', operation: 'Push', preview: async () => ready('other-user')
    })).rejects.toThrow('different identity');
    expect(await promptSyncIdentity('/repo', state(), async (options) => {
      expect(options.value).toBe('');
      expect(await options.validateInput('continuouslee')).toContain('Native resolver failed');
      return undefined;
    }, { remote: 'origin', operation: 'Push', preview: async () => { throw new Error('Native resolver failed'); } }))
      .toBeUndefined();
  });

  test('an older SDK explicitly reports unavailable preview without guessing the effective identity', async () => {
    expect(await promptSyncIdentity('/repo', state(), async (options) => {
      expect(options.prompt).toContain('preview unavailable');
      expect(options.value).toBe('');
      return 'work';
    }, { remote: 'origin', operation: 'Push' }))
      .toEqual({ identity: 'work' });
  });

  test('SCM commands forward identity, honor cancellation and never retry under another identity', () => {
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('./atomicSyncIdentityHostSmoke.mjs', import.meta.url))], {
      encoding: 'utf8', timeout: 15_000,
    });
    expect(result.error).toBeUndefined();
    expect(result.status, result.stderr || result.stdout).toBe(0);
  }, 20_000);
});

function fixture() {
  const calls = [];
  const status = { view: 'main', snapshot: { view: { name: 'main' }, effectiveState: { value: new Uint8Array(32) } },
    files: [{ path: 'tracked.md', status: 1 }, { path: 'new.md', status: 3 }], needsReindex: false };
  const client = {
    status: async () => { calls.push(['status']); return status; },
    log: async (options) => { calls.push(['log', options]); return { entries: [] }; },
    views: { list: async () => { calls.push(['views']); return { views: [] }; } },
    record: async (...args) => { calls.push(['record', ...args]); return {}; }
  };
  return { session: new RepositorySession(path.resolve('/repo'), client), client, calls, status };
}

describe('Atomic version control model', () => {
  test('validates repository-relative paths', () => {
    const repo = path.resolve('/repo');
    expect(resolveRepositoryPath(repo, 'src/intent.md')).toBe(path.join(repo, 'src/intent.md'));
    for (const file of ['', '.', '..', '../escape', '/absolute', 'src/../../escape']) {
      expect(() => resolveRepositoryPath(repo, file)).toThrow();
    }
  });

  test('matches unsaved files opened through a repository alias, including missing parent directories', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'atomic-editor-alias-'));
    try {
      const root = path.join(await realpath(directory), 'repository');
      const alias = path.join(directory, 'alias');
      await mkdir(root);
      await writeFile(path.join(root, 'intent.md'), '# Intent\n');
      await symlink(root, alias, 'junction');
      expect(await isRepositoryFilePath(root, path.join(alias, 'intent.md'))).toBe(true);
      expect(await isRepositoryFilePath(root, path.join(alias, 'new', 'nested', 'intent.md'))).toBe(true);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  test('does not treat a dirty file in an aliased sibling repository as owned', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'atomic-editor-boundary-'));
    try {
      const canonical = await realpath(directory);
      const root = path.join(canonical, 'repository');
      const sibling = path.join(canonical, 'repository-other');
      const alias = path.join(directory, 'alias');
      await mkdir(root);
      await mkdir(sibling);
      await writeFile(path.join(sibling, 'intent.md'), '# Unrelated intent\n');
      await symlink(sibling, alias, 'junction');
      expect(await isRepositoryFilePath(root, path.join(alias, 'intent.md'))).toBe(false);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  test('uses the displayed view for bounded history reads', async () => {
    const { session, calls, status } = fixture();
    await session.run(() => session.refresh());
    expect(session.status).toBe(status);
    expect(calls).toEqual([['status'], ['log', { view: 'main', budget: { maxItems: 30 } }], ['views']]);
  });

  test('records tracked paths only with the displayed snapshot fence', async () => {
    const { session, calls, status } = fixture();
    await session.refresh();
    await session.record('Save intent');
    expect(calls.at(-1)).toEqual(['record', 'Save intent', {
      paths: ['tracked.md'], expected: { viewSnapshot: status.snapshot }
    }]);
    expect(calls.filter(([name]) => name === 'status')).toHaveLength(1);
  });

  test('preserves the click-time status even if a queued refresh publishes a newer one', async () => {
    const { session, calls, client } = fixture();
    await session.refresh();
    const displayed = session.status;
    client.status = async () => ({ view: 'other', snapshot: { view: { name: 'other' } },
      files: [{ path: 'different.md', status: 1 }] });
    await session.refresh();
    await session.record('Save', displayed);
    expect(calls.at(-1)[2]).toEqual({ paths: ['tracked.md'], expected: { viewSnapshot: displayed.snapshot } });
  });

  test('uses Merkle fence when no snapshot is available', async () => {
    const { session, calls, status } = fixture();
    status.snapshot = undefined;
    status.viewMerkle = { value: new Uint8Array(32) };
    await session.refresh();
    await session.record('Save');
    expect(calls.at(-1)[2].expected).toEqual({ merkleRoot: status.viewMerkle });
  });

  test('refuses recording without a status, message, tracked paths, or fence', async () => {
    const { session, status } = fixture();
    await expect(session.record('Save')).rejects.toThrow('Refresh');
    await session.refresh();
    await expect(session.record('  ')).rejects.toThrow('message');
    status.files = [{ path: 'new.md', status: 3 }];
    await expect(session.record('Save')).rejects.toThrow('Add untracked');
    status.files = [{ path: 'tracked.md', status: 1 }];
    status.snapshot = undefined;
    await expect(session.record('Save')).rejects.toThrow('concurrency fence');
  });

  test('rejects invalid backend paths before mutation', async () => {
    const { session, calls, status } = fixture();
    status.files = [{ path: '../escape', status: 1 }];
    await session.refresh();
    await expect(session.record('Save')).rejects.toThrow('escapes');
    expect(calls.some(([name]) => name === 'record')).toBe(false);
  });

  test('serializes operations and recovers the queue after rejection', async () => {
    const { session } = fixture();
    const order = [];
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const first = session.run(async () => { order.push('first'); await gate; throw new Error('failure'); });
    const second = session.run(async () => { order.push('second'); return 2; });
    await Promise.resolve();
    expect(order).toEqual(['first']);
    release();
    await expect(first).rejects.toThrow('failure');
    expect(await second).toBe(2);
    expect(order).toEqual(['first', 'second']);
  });

  test('does not publish partially refreshed state after a query failure', async () => {
    const { session, client } = fixture();
    await session.refresh();
    const previous = session.status;
    client.status = async () => ({ view: 'another', files: [] });
    client.log = async () => { throw new Error('database busy'); };
    await expect(session.refresh()).rejects.toThrow('busy');
    expect(session.status).toBe(previous);
  });

  test('status labels match generated consumer enum values', async () => {
    // Read generated JS codecs without importing the native addon in the unit suite.
    const { proto: atomic } = await import('@atomicdotdev/nodeatomic');
    expect(statusLabels[atomic.FileStatus.FILE_STATUS_MODIFIED]).toBe('Modified');
    expect(statusLabels[atomic.FileStatus.FILE_STATUS_UNTRACKED]).toBe('Untracked');
    expect(statusLabels[atomic.FileStatus.FILE_STATUS_CONFLICTED]).toBe('Conflicted');
  });
});
