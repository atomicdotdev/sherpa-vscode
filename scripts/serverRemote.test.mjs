import { describe, expect, test } from 'bun:test';
import { ServerRemoteError, parseProjectRemote, pickRemote, tokenAudience } from '../src/atomic/serverRemote.ts';

describe('The server a project is pushed to', () => {
  test('reads the workspace and project from a project remote, with or without /code', () => {
    const expected = { origin: 'https://acme.atomic.storage', audience: 'https://atomic.storage', workspace: 'platform', project: 'web-app' };
    expect(parseProjectRemote('https://acme.atomic.storage/workspaces/platform/projects/web-app/code')).toEqual(expected);
    expect(parseProjectRemote(' https://acme.atomic.storage/workspaces/platform/projects/web-app/ ')).toEqual(expected);
  });

  test('a token is for the server, not the tenant: same rule as the Atomic CLI', () => {
    expect(tokenAudience(new URL('https://Acme.Atomic.Storage/x'))).toBe('https://atomic.storage');
    expect(tokenAudience(new URL('http://localhost:18880/x'))).toBe('http://localhost:18880');
    expect(tokenAudience(new URL('http://alice.localhost:8080/x'))).toBe('http://localhost:8080');
    expect(tokenAudience(new URL('https://staging.atomic.storage/x'))).toBe('https://atomic.storage');
    expect(tokenAudience(new URL('http://127.0.0.1:18880/x'))).toBe('http://127.0.0.1:18880'); // An address has no tenant label.
    expect(tokenAudience(new URL('http://[::1]:18880/x'))).toBe('http://[::1]:18880');
  });

  test('never reuses credentials embedded in the remote', () => {
    const project = parseProjectRemote('https://owner:secret@acme.atomic.storage/workspaces/w/projects/p/code');
    expect(JSON.stringify(project)).not.toContain('secret');
    expect(project.origin).toBe('https://acme.atomic.storage');
  });

  test('refuses plain HTTP to another machine, and allows it on this one', () => {
    expect(parseProjectRemote('http://localhost:18880/workspaces/e2e/projects/todo-cli/code').origin).toBe('http://localhost:18880');
    expect(parseProjectRemote('http://127.0.0.1:18880/workspaces/e2e/projects/todo-cli').workspace).toBe('e2e');
    let failure;
    try { parseProjectRemote('http://storage.internal/workspaces/w/projects/p/code'); } catch (error) { failure = error; }
    expect(failure).toBeInstanceOf(ServerRemoteError);
    expect(failure.reason).toBe('insecure');
  });

  test.each([
    ['not a url'], ['ssh://git@host/workspaces/w/projects/p'], ['file:///tmp/workspaces/w/projects/p'],
    ['https://atomic.storage/'], ['https://atomic.storage/workspaces/w'], ['https://atomic.storage/workspaces/w/projects/p/code/extra'],
    ['https://atomic.storage/workspaces/w/projects/p/other'], ['https://atomic.storage/orgs/w/projects/p'],
    ['https://atomic.storage/workspaces/%2E%2E/projects/p'], ['https://atomic.storage/workspaces/w/projects/a%2Fb'],
    ['https://atomic.storage/workspaces/w/projects/%ZZ'],
  ])('refuses a remote that is not a project on a server: %s', (remote) => {
    let failure;
    try { parseProjectRemote(remote); } catch (error) { failure = error; }
    expect(failure).toBeInstanceOf(ServerRemoteError);
    expect(failure.reason).toBe('not-a-project');
  });

  test('picks the default remote, then origin, then the only one; never guesses between several', () => {
    const a = { name: 'backup', url: 'https://a/x' }, origin = { name: 'origin', url: 'https://o/x' };
    expect(pickRemote([a, origin, { name: 'main', url: 'https://m/x', default: true }])).toEqual({ name: 'main', url: 'https://m/x' });
    expect(pickRemote([a, origin])).toEqual(origin);
    expect(pickRemote([a])).toEqual(a);
    expect(pickRemote([a, { name: 'other', url: 'https://b/x' }])).toBeUndefined();
    expect(pickRemote([])).toBeUndefined();
    expect(pickRemote([{ name: '', url: 'https://a/x' }, { name: 'x', url: null }])).toBeUndefined();
  });
});
