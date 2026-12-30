import { describe, expect, test } from 'bun:test';
import { ServerInsightsError, projectWork, readServerInsights, usageSnapshot } from '../src/atomic/serverInsights.ts';
import { ServerInsightsReader } from '../src/atomic/serverInsightsReader.ts';
import { ServerIdentityError, ServerTokens, atomicCli } from '../src/atomic/serverToken.ts';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fakeCli, fakeServer, identity, intentList, usageReport, verifyToken } from './serverInsightsFixture.mjs';

const project = { origin: 'https://acme.atomic.storage', audience: 'https://atomic.storage', workspace: 'platform', project: 'web-app' };
const at = '/workspaces/platform/projects/web-app';
const routes = (url) => url.pathname === `${at}/usage` ? { data: usageReport(url.searchParams.get('view') ?? 'dev') }
  : url.pathname === `${at}/intents` ? { data: intentList() } : { status: 404, body: '' };
async function token(name = 'owner') { return new ServerTokens(fakeCli([identity(name)]).cli).token(project.audience, name); }
async function failure(promise) { try { await promise; } catch (error) { return error; } throw new Error('expected a failure'); }

describe('A snapshot read from the server', () => {
  test('a shared view: one request, as the user, for that view only', async () => {
    const server = fakeServer(routes);
    const snapshot = await readServerInsights(project, { scope: 'view', view: 'release/1.0' }, await token(), server.fetcher, () => 42);
    expect(server.requests).toHaveLength(1);
    expect(server.requests[0].url).toBe('https://acme.atomic.storage/workspaces/platform/projects/web-app/usage?view=release%2F1.0');
    expect(server.requests[0].init.method).toBe('GET');
    expect(server.requests[0].init.redirect).toBe('error'); // A token never follows a redirect to another host.
    expect(server.requests[0].token.claims.aud).toBe('https://atomic.storage');
    expect(snapshot).toMatchObject({ target: { scope: 'view', view: 'release/1.0' }, server: 'acme.atomic.storage', workspace: 'platform',
      project: 'web-app', view: 'release/1.0', changes: 12, aiChanges: 3, fetchedAt: 42, notes: [] });
    expect(snapshot.total).toEqual({ records: 3, costMicroUsd: 1_242_414,
      tokens: { input: 61_500, output: 9_420, reasoning: 25, cacheRead: 15_200, cacheWrite: 500, total: 70_945 } });
    // The fortnight ending on the last reported day, oldest first, quiet days filled in.
    expect(snapshot.days).toHaveLength(14);
    expect(snapshot.days[0]).toMatchObject({ date: '2026-12-16', changes: 0, aiChanges: 0, usage: { costMicroUsd: 0 } });
    expect(snapshot.days.slice(-3).map((day) => [day.date, day.changes, day.aiChanges])).toEqual([['2026-12-27', 4, 1], ['2026-12-28', 2, 0], ['2026-12-29', 6, 2]]);
    expect(snapshot.models.map((row) => row.label)).toEqual(['claude-opus-5', 'claude-haiku-4-5']); // Most expensive first.
    expect(snapshot.intents.map((row) => row.key)).toEqual(['TODO::owner::2', 'TODO::owner::1']);
    expect(snapshot.work).toBeUndefined();
  });

  test('the project: the default view’s usage plus the intents of every view', async () => {
    const server = fakeServer(routes);
    const snapshot = await readServerInsights(project, { scope: 'project' }, await token(), server.fetcher);
    expect(server.requests.map((request) => request.url.replace(project.origin, '')).sort())
      .toEqual([`${at}/intents?all_views=true`, `${at}/usage`]);
    expect(snapshot.view).toBe('dev');
    expect(snapshot.work).toEqual({ intents: 3, inProgress: 1, done: 1, sessions: 3, usage: { records: 3, costMicroUsd: 1_242_414,
      tokens: { input: 61_500, output: 9_420, reasoning: 0, cacheRead: 0, cacheWrite: 0, total: 70_920 } } });
    expect(snapshot.intents.map((row) => [row.key, row.status, row.sessions])).toEqual([
      ['TODO::owner::2', 'done', 2], ['TODO::owner::1', 'in_progress', 1], ['TODO::owner::3', 'todo', 0]]);
  });

  test('shows at most fourteen days and five rows, and says what the server could not count', () => {
    const report = usageReport();
    report.by_day = Array.from({ length: 40 }, (_, day) => ({ date: new Date(Date.UTC(2026, 10, 1 + day)).toISOString().slice(0, 10), changes: day, ai_changes: 0 }));
    report.by_model = Array.from({ length: 9 }, (_, index) => ({ model: `m${index}`, usage: { cost_usd_micros: index } }));
    report.coverage = { ...report.coverage, unavailable: 2, records_without_cost: 1, conflicting_records: 3 };
    const snapshot = usageSnapshot(project, { scope: 'project' }, report, 0);
    expect(snapshot.days).toHaveLength(14);
    expect([snapshot.days[0].date, snapshot.days[0].changes, snapshot.days.at(-1).date, snapshot.days.at(-1).changes]).toEqual(['2026-11-27', 26, '2026-12-10', 39]);
    expect(snapshot.models.map((row) => row.label)).toEqual(['m8', 'm7', 'm6', 'm5', 'm4']);
    expect(snapshot.notes).toEqual(['2 changes could not be read by the server', '1 usage record has no cost',
      '3 usage records conflict and are not counted']);
  });

  test('values that are not whole non-negative counters are read as absent, never coerced', () => {
    const report = usageReport();
    report.total = { records: '7', cost_usd_micros: -5, tokens: { input: 1.5, output: Number.MAX_SAFE_INTEGER + 10, total: null } };
    report.by_day = [{ date: '29/12/2026', changes: 3 }, 'nope', null, { date: '2026-12-29', changes: '4' }];
    report.by_intent = [{ title: 'no key' }, { key: 'K::a::1', usage: 'x' }];
    const snapshot = usageSnapshot(project, { scope: 'project' }, report, 0);
    expect(snapshot.total).toEqual({ records: 0, costMicroUsd: 0, tokens: { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, total: 0 } });
    expect(snapshot.days.map((day) => day.changes)).toEqual(Array(14).fill(0)); // '4' is not a count, and 29/12/2026 is not a day.
    expect(snapshot.days.at(-1).date).toBe('2026-12-29');
    expect(usageSnapshot(project, { scope: 'project' }, { total: {}, by_day: [{ date: '2026-13-45', changes: 1 }] }, 0).days).toEqual([]);
    expect(snapshot.intents).toEqual([expect.objectContaining({ key: 'K::a::1' })]);
    expect(projectWork('nope')).toEqual({ intents: [], work: expect.objectContaining({ intents: 0, sessions: 0 }) });
    expect(() => usageSnapshot(project, { scope: 'project' }, { view: 'dev' }, 0)).toThrow(ServerInsightsError);
    expect(() => usageSnapshot(project, { scope: 'project' }, [], 0)).toThrow(ServerInsightsError);
  });

  test.each([
    [401, '{"code":"UNAUTHORIZED"}', 'unauthorized', /Register it/],
    [403, '', 'not-found', /cannot read/],
    [404, '{"code":"PROJECT_NOT_FOUND","message":"x"}', 'not-found', /no project here that this identity can read/],
    [404, '{"code":"VIEW_NOT_FOUND","message":"View not found: x"}', 'not-found', /not on the server yet/],
    [404, '', 'unsupported', /does not provide insights/],
    [404, '<html>nginx</html>', 'unsupported', /does not provide insights/],
    [429, '', 'offline', /could not answer \(429\)/],
    [503, 'upstream', 'offline', /could not answer \(503\)/],
    [400, '{"code":"BAD_REQUEST"}', 'failed', /refused the request \(400\)/],
    [200, 'not json', 'failed', /cannot read/],
    [200, '{"success":false,"error":"x"}', 'failed', /cannot read/],
    [200, '{"success":true}', 'failed', /cannot read/],
    [200, '{"success":true,"data":{"view":"dev"}}', 'failed', /cannot read/],
  ])('a %i answer with %j is reported as %s', async (status, body, reason, message) => {
    const server = fakeServer(() => ({ status, body }));
    // 401 here is the server not knowing a correctly signed identity.
    const error = await failure(readServerInsights(project, { scope: 'view', view: 'dev' }, await token(), server.fetcher));
    expect(error).toBeInstanceOf(ServerInsightsError);
    expect(error.reason).toBe(reason);
    expect(error.message).toMatch(message);
    expect(error.message).not.toContain('Bearer');
  });

  test('an answer is read as it arrives and dropped at the limit, whether or not the server accepted the request', async () => {
    const megabyte = new Uint8Array(1024 * 1024).fill(0x20);
    for (const status of [200, 500]) {
      let sent = 0, cancelled = false;
      const endless = async (url, init) => ({ status, text: async () => { throw new Error('must not buffer the whole answer'); },
        body: { getReader: () => ({ read: async () => ({ done: false, value: (sent++, megabyte) }), cancel: async () => { cancelled = true; } }) } });
      const error = await failure(readServerInsights(project, { scope: 'view', view: 'dev' }, await token(), endless));
      expect([error.reason, error.message]).toEqual(['failed', 'The server returned more than Sherpa will read.']);
      expect([sent, cancelled]).toEqual([5, true]); // Stopped just past 4 MiB.
    }
    const chunks = [...new TextEncoder().encode(JSON.stringify({ success: true, data: usageReport('dev') }))].map((byte) => Uint8Array.of(byte));
    const streamed = async () => ({ status: 200, text: async () => '', body: { getReader: () => ({ cancel: async () => {},
      read: async () => chunks.length ? { done: false, value: chunks.shift() } : { done: true } }) } });
    expect((await readServerInsights(project, { scope: 'view', view: 'dev' }, await token(), streamed)).total.costMicroUsd).toBe(1_242_414);
  });

  test('a server that cannot be reached is offline, not an error about the project', async () => {
    const error = await failure(readServerInsights(project, { scope: 'project' }, await token(), fakeServer(routes, { offline: true }).fetcher));
    expect(error.reason).toBe('offline');
    expect(error.message).toMatch(/could not be reached/);
  });
});

describe('Reading snapshots while people click around', () => {
  const remote = { name: 'origin', url: 'https://acme.atomic.storage/workspaces/platform/projects/web-app/code', default: true };
  function setup(options = {}) {
    let now = 1_800_000_000_000;
    const identities = options.identities ?? [identity('owner')];
    const serverOptions = { ...options.server, now: () => now };
    const cli = fakeCli(identities, options), server = fakeServer(options.routes ?? routes, serverOptions);
    let remotes = options.remotes ?? [remote];
    const reader = new ServerInsightsReader({ remotes: options.readRemotes ?? (async () => remotes), cli: options.currentCli ?? (async () => cli.cli),
      userIdentity: options.userIdentity ?? (async () => 'owner') }, server.fetcher, () => now);
    const states = [];
    const show = (target = { scope: 'view', view: 'dev' }, force = false) => reader.show(target, (state) => states.push(state), force);
    return { reader, server, cli, states, show, identities, advance: (ms) => { now += ms; }, setRemotes: (value) => { remotes = value; },
      options: (value) => Object.assign(serverOptions, value) };
  }

  test('while the repository is busy the panel says it is reading, instead of staying empty', async () => {
    let release;
    const f = setup({ readRemotes: () => new Promise((resolve) => { release = () => resolve([remote]); }) });
    const shown = f.show();
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(f.states).toEqual([{ status: 'loading' }]); // Nothing was requested yet: the remotes are still being read.
    expect(f.server.requests).toHaveLength(0);
    release();
    await shown;
    expect(f.states.at(-1)).toMatchObject({ status: 'ready', refreshing: false });
  });

  test('a read that was under way during a push is shown but not kept', async () => {
    let answer;
    const f = setup();
    const held = async (url, init) => { await new Promise((resolve) => { answer = resolve; }); return f.server.fetcher(url, init); };
    const reader = new ServerInsightsReader({ remotes: async () => [remote], cli: async () => f.cli.cli, userIdentity: async () => 'owner' }, held, () => 1_800_000_000_000);
    const states = [];
    const first = reader.show({ scope: 'view', view: 'dev' }, (state) => states.push(state));
    while (!answer) await new Promise((resolve) => setTimeout(resolve, 5));
    reader.invalidate(); // The push finished while the request was out.
    answer();
    await first;
    expect(states.at(-1)).toMatchObject({ status: 'ready' });
    const before = f.server.requests.length;
    answer = undefined;
    const second = reader.show({ scope: 'view', view: 'dev' }, (state) => states.push(state));
    while (!answer) await new Promise((resolve) => setTimeout(resolve, 5));
    answer();
    await second;
    expect(f.server.requests.length).toBe(before + 1); // Read again, not answered from what was read before the push.
  });

  test('the runtime that signs is the one installed now, not the one seen first', async () => {
    let current, replaced = 0;
    const f = setup({ currentCli: async () => current });
    current = f.cli.cli;
    await f.show();
    current = async (args, input) => { replaced++; return f.cli.cli(args, input); };
    f.advance(6 * 60_000); // Past the token's five minutes, so a new one is signed.
    await f.show();
    expect(replaced).toBeGreaterThan(0);
  });

  test('first read: loading, then the snapshot', async () => {
    const f = setup();
    await f.show();
    expect(f.states.map((state) => state.status)).toEqual(['loading', 'ready']);
    expect(f.states[1]).toMatchObject({ refreshing: false, snapshot: { view: 'dev', identity: 'owner', total: { costMicroUsd: 1_242_414 } } });
    expect(f.states[1].problem).toBeUndefined();
  });

  test('within a minute the snapshot is shown at once: no request, no process', async () => {
    const f = setup();
    await f.show();
    f.advance(59_000);
    await f.show();
    expect(f.states.map((state) => state.status)).toEqual(['loading', 'ready', 'ready']);
    expect(f.server.requests).toHaveLength(1);
    expect(f.cli.signs()).toBe(1);
  });

  test('after a minute the old snapshot is shown while a new one is read', async () => {
    const f = setup();
    await f.show();
    f.advance(61_000);
    await f.show();
    expect(f.states.slice(2).map((state) => [state.status, state.refreshing])).toEqual([['ready', true], ['ready', false]]);
    expect(f.states[3].snapshot.fetchedAt).toBeGreaterThan(f.states[2].snapshot.fetchedAt);
    expect(f.server.requests).toHaveLength(2);
    expect(f.cli.signs()).toBe(1); // The token is still good.
  });

  test('Refresh reads again even when the snapshot is fresh', async () => {
    const f = setup();
    await f.show();
    await f.show(undefined, true);
    expect(f.states.slice(2).map((state) => [state.status, state.refreshing])).toEqual([['ready', true], ['ready', false]]);
    expect(f.server.requests).toHaveLength(2);
  });

  test('each view and the project keep their own snapshot; simultaneous reads of one share a request', async () => {
    const f = setup();
    await Promise.all([f.show(), f.show(), f.show({ scope: 'view', view: 'main' })]);
    expect(f.server.requests.map((request) => new URL(request.url).search).sort()).toEqual(['?view=dev', '?view=main']);
    await f.show({ scope: 'project' });
    expect(f.server.requests).toHaveLength(4); // usage + intents for the project.
    await Promise.all([f.show(), f.show({ scope: 'view', view: 'main' }), f.show({ scope: 'project' })]);
    expect(f.server.requests).toHaveLength(4);
  });

  test('when a refresh fails, the last snapshot stays on screen with the reason', async () => {
    const f = setup();
    await f.show();
    f.advance(120_000);
    f.options({ offline: true });
    await f.show();
    const last = f.states.at(-1);
    expect(last).toMatchObject({ status: 'ready', refreshing: false, snapshot: { view: 'dev' } });
    expect(last.problem).toMatch(/could not be reached/);
    f.options({ offline: false });
    await f.show();
    expect(f.states.at(-1).problem).toBeUndefined();
  });

  test('when access is lost, the old numbers are not shown again', async () => {
    let allowed = true;
    const f = setup({ routes: (url) => allowed ? routes(url) : { status: 404, body: '{"code":"PROJECT_NOT_FOUND"}' } });
    await f.show();
    allowed = false;
    f.advance(120_000);
    await f.show();
    expect(f.states.at(-1)).toMatchObject({ status: 'unavailable', reason: 'not-found' });
    expect(f.states.at(-1).message).toMatch(/registered with the server and has access\. Read as “owner”\.$/); // Access is per identity.
    await f.show();
    expect(f.states.at(-1).status).toBe('unavailable'); // Not served from memory afterwards either.
  });

  test('a refused token is signed once more before the server’s answer is believed', async () => {
    const before = identity('owner'), after = identity('owner');
    let known = [before.publicKey];
    const f = setup({ identities: [before], server: { knownKeys: () => known } });
    await f.show();
    f.identities[0] = after; known = [after.publicKey]; // The key was rotated and registered again.
    f.advance(120_000);
    await f.show();
    expect(f.states.at(-1)).toMatchObject({ status: 'ready', refreshing: false });
    expect(f.states.at(-1).problem).toBeUndefined();
    expect(f.server.requests.at(-1).token.header.kid).toBe(after.publicKey);
    known = [];
    f.advance(120_000);
    await f.show();
    expect(f.states.at(-1)).toMatchObject({ status: 'unavailable', reason: 'unauthorized' });
  });

  test('says what is missing instead of asking the server', async () => {
    const none = setup({ remotes: [] });
    await none.show();
    expect(none.states).toEqual([expect.objectContaining({ status: 'unavailable', reason: 'no-remote' })]);
    const git = setup({ remotes: [{ name: 'origin', url: 'https://github.com/acme/web-app.git' }] });
    await git.show();
    expect(git.states).toEqual([expect.objectContaining({ status: 'unavailable', reason: 'not-a-project' })]);
    const http = setup({ remotes: [{ name: 'origin', url: 'http://storage.internal/workspaces/w/projects/p/code' }] });
    await http.show();
    expect(http.states).toEqual([expect.objectContaining({ status: 'unavailable', reason: 'insecure' })]);
    for (const f of [none, git, http]) { expect(f.server.requests).toHaveLength(0); expect(f.cli.calls).toHaveLength(0); }
  });

  test('uses the identity Atomic selects for the remote, else the default identity', async () => {
    const asked = [];
    const selected = setup({ identities: [identity('owner'), identity('work')], userIdentity: async (name) => { asked.push(name); return 'work'; } });
    await selected.show();
    expect(asked).toEqual(['origin']);
    expect(selected.server.requests[0].token.header.kid).toBe(selected.identities[1].publicKey);
    const fallback = setup({ identities: [identity('owner'), identity('work')], defaultIdentity: 'work', userIdentity: async () => undefined });
    await fallback.show();
    expect(fallback.cli.calls[0].args.slice(0, 2)).toEqual(['identity', 'whoami']);
    expect(fallback.server.requests[0].token.header.kid).toBe(fallback.identities[1].publicKey);
  });

  test('an identity problem is reported as one, and nothing is sent', async () => {
    const f = setup({ identities: [identity('bot', 'agent')], userIdentity: async () => 'bot' });
    await f.show();
    expect(f.states.at(-1)).toMatchObject({ status: 'unavailable', reason: 'identity' });
    expect(f.states.at(-1).message).toMatch(/not a user identity/);
    expect(f.server.requests).toHaveLength(0);
  });

  test('after a push the snapshots are read again', async () => {
    const f = setup();
    await f.show();
    f.reader.invalidate();
    await f.show();
    expect(f.states.map((state) => state.status)).toEqual(['loading', 'ready', 'loading', 'ready']);
    expect(f.server.requests).toHaveLength(2);
  });

  test('keeps at most fifty snapshots, dropping the least recently read', async () => {
    const f = setup();
    for (let index = 0; index < 51; index++) await f.show({ scope: 'view', view: `v${index}` });
    const before = f.server.requests.length;
    await f.show({ scope: 'view', view: 'v50' });
    expect(f.server.requests).toHaveLength(before);
    await f.show({ scope: 'view', view: 'v0' });
    expect(f.server.requests).toHaveLength(before + 1);
  });

  test('switching identity never serves or shares a cached or in-flight snapshot from another identity', async () => {
    const alice = identity('alice'), bob = identity('bob');
    let current = alice.name;
    const now = 1_800_000_000_000, started = Promise.withResolvers(), gate = Promise.withResolvers();
    const server = fakeServer(routes, { now: () => now });
    let requestsEntered = 0;
    const wrappedFetch = async (url, init) => {
      requestsEntered++;
      const token = /^Bearer (.+)$/.exec(init.headers.authorization ?? '')?.[1] ?? '';
      if (verifyToken(token, now).header.kid === alice.publicKey) { started.resolve(); await gate.promise; }
      return server.fetcher(url, init);
    };
    const f = setup({ identities: [alice, bob], userIdentity: async () => current });
    const reader = new ServerInsightsReader({ remotes: async () => [remote], cli: async () => f.cli.cli,
      userIdentity: async () => current }, wrappedFetch, () => now);

    const asAlice = reader.show({ scope: 'view', view: 'dev' }, () => undefined);
    await started.promise;
    // Switch to Bob within the one-minute cache window while Alice's request is still in flight.
    current = bob.name;
    const bobStates = [];
    await reader.show({ scope: 'view', view: 'dev' }, (state) => bobStates.push(state));
    expect(bobStates.at(-1)).toMatchObject({ status: 'ready', snapshot: { identity: 'bob' } });
    expect(requestsEntered).toBe(2); // Bob made his own request instead of joining Alice's.
    expect(server.requests.at(-1).token.header.kid).toBe(bob.publicKey);

    // Alice finishing later must not overwrite Bob's cache entry, and returning to Alice uses Alice's own entry.
    gate.resolve();
    await asAlice;
    const againBob = [];
    await reader.show({ scope: 'view', view: 'dev' }, (state) => againBob.push(state));
    expect(againBob.at(-1).snapshot.identity).toBe(bob.name);
    current = alice.name;
    const againAlice = [];
    await reader.show({ scope: 'view', view: 'dev' }, (state) => againAlice.push(state));
    expect(againAlice.at(-1).snapshot.identity).toBe(alice.name);
  });

  test('a fresh identity never receives an already-cached snapshot from another identity', async () => {
    let current = 'alice';
    const f = setup({ identities: [identity('alice'), identity('bob')], userIdentity: async () => current });
    await f.show();
    expect(f.states.at(-1).snapshot.identity).toBe('alice');
    current = 'bob';
    await f.show(); // Within the cache TTL; must read from the server as Bob, not serve Alice's memory.
    expect(f.states.at(-1)).toMatchObject({ status: 'ready', snapshot: { identity: 'bob' } });
    expect(f.server.requests).toHaveLength(2);
    expect(f.server.requests[1].token.header.kid).toBe(f.identities[1].publicKey);
  });

  test('a failed read started before a push cannot evict a newer cached snapshot', async () => {
    const server = fakeServer(routes);
    let releaseFirst, firstReached;
    const reached = Promise.withResolvers(), gate = Promise.withResolvers();
    firstReached = reached.resolve; releaseFirst = gate.resolve;
    let calls = 0;
    const fetcher = async (url, init) => {
      calls++;
      if (calls === 1) { reached.resolve(); await gate.promise; throw new TypeError('fetch failed'); }
      return server.fetcher(url, init);
    };
    const f = setup();
    const reader = new ServerInsightsReader({ remotes: async () => [remote], cli: async () => f.cli.cli, userIdentity: async () => 'owner' },
      fetcher, () => Date.now());
    const target = { scope: 'view', view: 'dev' };
    const stale = reader.show(target, () => undefined);
    await reached.promise;
    reader.invalidate();
    const freshStates = [];
    await reader.show(target, (state) => freshStates.push(state));
    const serverCallsAfterFresh = server.requests.length;
    expect(serverCallsAfterFresh).toBe(1);
    releaseFirst();
    await stale;
    const afterStates = [];
    await reader.show(target, (state) => afterStates.push(state));
    expect(afterStates.at(-1)).toMatchObject({ status: 'ready', snapshot: freshStates.at(-1).snapshot });
    expect(server.requests.length).toBe(serverCallsAfterFresh); // Newer cache survived the older failure.
  });

  test('ambiguous remotes give default-remote advice, and identity lookup failures are shown as identity problems', async () => {
    const ambiguous = setup({ remotes: [
      { name: 'work', url: 'https://acme.atomic.storage/workspaces/platform/projects/web-app/code' },
      { name: 'mirror', url: 'https://other.atomic.storage/workspaces/platform/projects/web-app/code' },
    ] });
    await ambiguous.show();
    expect(ambiguous.states).toEqual([expect.objectContaining({ status: 'unavailable', reason: 'no-remote' })]);
    expect(ambiguous.states[0].message).toMatch(/Several remotes/);
    expect(ambiguous.states[0].message).not.toMatch(/not pushed to a server yet/);
    expect(ambiguous.server.requests).toHaveLength(0);

    const failingIdentity = setup({ userIdentity: async () => { throw new ServerIdentityError('The identity for this server is missing.'); } });
    await failingIdentity.show(); // Must resolve with a state, not reject into graphPanel.
    expect(failingIdentity.states.at(-1)).toMatchObject({ status: 'unavailable', reason: 'identity' });
    expect(failingIdentity.server.requests).toHaveLength(0);
  });
});

describe('The Atomic CLI runner reports failures cleanly', () => {
  test('timeouts, silent exits and stderr failures never leak command lines and label timeouts as timeouts', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sherpa-cli-'));
    const script = join(dir, 'standin.mjs');
    await writeFile(script, `const mode = process.argv[2];
if (mode === 'hang') setInterval(() => {}, 60000);
else if (mode === 'silent') process.exit(7);
else if (mode === 'stderr') { process.stderr.write('\\u001b[31mIdentity expired\\u001b[0m\\nsecond detail line\\n'); process.exit(3); }
`);
    try {
      await expect(atomicCli(process.execPath, dir, 300)([script, 'hang'])).rejects.toThrow(/timed out while reading or signing/);
      let silentError;
      try { await atomicCli(process.execPath, dir, 5_000)([script, 'silent']); } catch (error) { silentError = error; }
      expect(silentError).toBeInstanceOf(ServerIdentityError);
      expect(silentError.message).not.toContain('Command failed');
      expect(silentError.message).not.toContain('standin.mjs');

      let stderrError;
      try { await atomicCli(process.execPath, dir, 5_000)([script, 'stderr']); } catch (error) { stderrError = error; }
      expect(stderrError.message).toContain('Identity expired');
      expect(stderrError.message).not.toContain('second detail line');
      expect(stderrError.message).not.toContain('\u001b[');
    } finally { await rm(dir, { recursive: true, force: true }); }
  });
});
