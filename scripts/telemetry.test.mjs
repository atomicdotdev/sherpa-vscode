import { expect, test } from 'bun:test';
import { TelemetryCollector, MAX_PENDING_TELEMETRY } from '../src/telemetry/collector.ts';

const FIRST_ID = '12345678-1234-4123-8123-123456789abc';
const SECOND_ID = '87654321-4321-4321-9321-cba987654321';
const ENDPOINT = 'https://telemetry.example/collect';

async function until(predicate) {
  for (let turn = 0; turn < 100; turn++) {
    if (predicate()) return;
    await Promise.resolve();
  }
  throw new Error('Expected asynchronous collector state was not reached');
}

async function settle() {
  for (let turn = 0; turn < 40; turn++) await Promise.resolve();
}

function fixture(options = {}) {
  const requests = [], writes = [], timers = new Map();
  // Editor telemetry defaults to off so every passing test proves it cannot block Sherpa analytics.
  const state = {
    enabled: true, endpoint: ENDPOINT, ide: false, usage: false,
    stored: undefined, generated: 0, failure: undefined, ...options,
  };
  const collector = new TelemetryCollector({
    extensionId: 'atomicdotdev.atomic-sherpa', extensionVersion: options.version ?? '0.1.2',
    editorVersion: Object.hasOwn(options, 'editorVersion') ? options.editorVersion : '1.151.1',
    appName: options.appName ?? 'Visual Studio Code', platform: options.platform ?? 'darwin',
    readSettings: () => {
      if (state.settingsFailure) throw new Error('host configuration unavailable');
      return { enabled: state.enabled, endpoint: state.endpoint };
    },
    storage: {
      get: () => {
        if (state.readFailure) throw new Error('storage unavailable');
        return state.stored;
      },
      update: async value => {
        writes.push(value);
        await options.beforeWrite?.(value);
        if (state.writeFailure) throw new Error('storage unavailable');
        state.stored = value;
      },
    },
    randomUUID: () => {
      state.generated++;
      if (state.uuidFailure) throw new Error('entropy unavailable');
      return state.generated === 1 ? FIRST_ID : SECOND_ID;
    },
    post: (endpoint, body, signal) => {
      if (state.failure === 'throw') throw new Error('transport unavailable');
      const deferred = Promise.withResolvers();
      requests.push({ endpoint, body, signal, ...deferred });
      if (state.failure === 'reject') deferred.reject(new Error('HTTP refusal'));
      return deferred.promise;
    },
    scheduleTimeout: callback => {
      const key = Symbol();
      timers.set(key, callback);
      return () => timers.delete(key);
    },
  });
  return {
    collector, state, requests, writes, timers,
    refresh: () => collector.refresh(),
    complete: index => requests[index].resolve(),
    expire: () => { for (const callback of [...timers.values()]) callback(); },
  };
}

async function withFixture(options, action) {
  const f = fixture(options);
  try { await action(f); }
  finally { f.collector.dispose(); await settle(); }
}

const payload = (f, index = 0) => JSON.parse(f.requests[index].body);

test('collected events produce only the allowlisted content-free envelope', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    expect(payload(f)).toEqual({
      schema: 1, event: 'sherpa.activation', installationId: FIRST_ID,
      extensionVersion: '0.1.2', os: 'darwin', editor: 'vscode', editorVersion: '1.151.1',
    });
    f.complete(0);
    await settle();
    expect(f.state.generated).toBe(1);
    expect(f.state.stored).toBe(FIRST_ID);
  });
});

test('unknown and extension-prefixed names cannot become telemetry', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.complete(0);
    await settle();
    for (const event of ['sherpa.unknown', 'other.extension/sherpa.intent_opened',
      'atomicdotdev.atomic-sherpa/sherpa.intent_opened', '__proto__', 'constructor']) {
      f.collector.track(event);
    }
    await settle();
    expect(f.requests).toHaveLength(1);
  });
});

test('Sherpa opt-out disables identity and network collection while editor telemetry state never does', async () => {
  for (const denied of [{ enabled: false }, { settingsFailure: true }]) {
    await withFixture({ ...denied, stored: FIRST_ID }, async f => {
      for (const event of ['sherpa.intent_searched', 'sherpa.view_created', 'sherpa.theme_selected']) f.collector.track(event);
      await settle();
      expect(f.state.generated).toBe(0);
      expect(f.requests).toEqual([]);
      expect(f.state.stored).toBeUndefined();
      expect(f.writes.every(value => value === undefined)).toBe(true);
    });
  }
  for (const editorState of [{ ide: false, usage: false }, { ide: true, usage: false }, { ide: false, usage: true }]) {
    await withFixture(editorState, async f => {
      await until(() => f.requests.length === 1);
      expect(payload(f).event).toBe('sherpa.activation');
    });
  }
});

test('editor telemetry changes never abort, clear identity, or pause collection mid-session', async () => {
  await withFixture({ ide: false, usage: false }, async f => {
    await until(() => f.requests.length === 1);
    f.state.ide = true;
    f.state.usage = true;
    f.refresh();
    f.collector.track('sherpa.intent_opened');
    expect(f.requests[0].signal.aborted).toBe(false);
    expect(f.state.stored).toBe(FIRST_ID);
    f.complete(0);
    await until(() => f.requests.length === 2);
    expect(payload(f, 1)).toMatchObject({ event: 'sherpa.intent_opened', installationId: FIRST_ID });
  });
});

test('missing, insecure, malformed and credential-bearing endpoints fail closed before creating an ID', async () => {
  for (const endpoint of ['', '   ', 'http://telemetry.example/collect', 'not a URL',
    'file:///private/file', 'https://user:password@telemetry.example/collect']) {
    await withFixture({ endpoint }, async f => {
      f.collector.track('sherpa.change_recorded');
      await settle();
      expect(f.requests).toEqual([]);
      expect(f.state.generated).toBe(0);
      expect(f.state.stored).toBeUndefined();
    });
  }
});

test('late opt-in records activation exactly once across Sherpa setting toggles', async () => {
  await withFixture({ enabled: false }, async f => {
    await settle();
    f.state.enabled = true;
    f.refresh();
    await until(() => f.requests.length === 1);
    expect(payload(f).event).toBe('sherpa.activation');
    f.complete(0);
    await settle();
    f.state.enabled = false;
    f.refresh();
    await until(() => f.state.stored === undefined);
    f.state.enabled = true;
    f.refresh();
    f.collector.track('sherpa.activation');
    f.collector.track('sherpa.intent_opened');
    const count = f.requests.length;
    await until(() => f.requests.length === count + 1);
    expect(payload(f, count).event).toBe('sherpa.intent_opened');
    f.complete(count);
    await settle();
    const activations = f.requests.map((_, index) => payload(f, index).event).filter(event => event === 'sherpa.activation');
    expect(activations).toHaveLength(1);
  });
});

test('permission revocation aborts an in-flight request, discards queued events, and rotates identity on re-opt-in', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.collector.track('sherpa.change_recorded');
    f.collector.track('sherpa.repository_connected');
    f.state.enabled = false;
    f.refresh();
    expect(f.requests[0].signal.aborted).toBe(true);
    await until(() => f.state.stored === undefined);
    f.state.enabled = true;
    f.refresh();
    f.collector.track('sherpa.intent_opened');
    await until(() => f.requests.length === 2);
    expect(payload(f, 1)).toMatchObject({ event: 'sherpa.intent_opened', installationId: SECOND_ID });
    f.requests[0].resolve();
    f.complete(1);
    await settle();
    expect(f.requests).toHaveLength(2);
    expect(f.timers.size).toBe(0);
  });
});

test('opt-out during asynchronous identity creation cannot resurrect the stored ID or send stale events', async () => {
  const write = Promise.withResolvers();
  await withFixture({ beforeWrite: value => value ? write.promise : undefined }, async f => {
    await until(() => f.writes.includes(FIRST_ID));
    f.collector.track('sherpa.change_recorded');
    f.state.enabled = false;
    f.refresh();
    write.resolve();
    await until(() => f.writes.includes(undefined) && f.state.stored === undefined);
    await settle();
    expect(f.requests).toEqual([]);
    f.state.enabled = true;
    f.refresh();
    f.collector.track('sherpa.intent_opened');
    await until(() => f.requests.length === 1);
    expect(payload(f)).toMatchObject({ event: 'sherpa.intent_opened', installationId: SECOND_ID });
  });
});

test('a rapid off/on cycle before identity creation finishes cannot restore an old batch or reuse its ID', async () => {
  const write = Promise.withResolvers();
  await withFixture({ beforeWrite: value => value === FIRST_ID ? write.promise : undefined }, async f => {
    await until(() => f.writes.includes(FIRST_ID));
    f.collector.track('sherpa.change_recorded');
    f.state.enabled = false;
    f.refresh();
    f.state.enabled = true;
    f.refresh();
    f.collector.track('sherpa.intent_opened');
    write.resolve();
    await until(() => f.requests.length === 1);
    expect(payload(f)).toMatchObject({ event: 'sherpa.intent_opened', installationId: SECOND_ID });
    expect(f.state.stored).toBe(SECOND_ID);
    f.complete(0);
    await settle();
    expect(f.requests).toHaveLength(1);
  });
});

test('opt-out is rechecked before collecting an event even before the configuration notification arrives', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.state.enabled = false;
    f.collector.track('sherpa.intent_opened');
    expect(f.requests[0].signal.aborted).toBe(true);
    await until(() => f.state.stored === undefined);
    await settle();
    expect(f.requests).toHaveLength(1);
  });
});

test('a valid stored UUID is reused but malformed stored identity is replaced, never transmitted', async () => {
  for (const stored of [SECOND_ID, 'machine-id', '12345678-1234-1123-8123-123456789abc', { secret: 'private' }]) {
    await withFixture({ stored }, async f => {
      await until(() => f.requests.length === 1);
      expect(payload(f).installationId).toBe(stored === SECOND_ID ? SECOND_ID : FIRST_ID);
      expect(f.state.generated).toBe(stored === SECOND_ID ? 0 : 1);
    });
  }
});

test('only coarse allowlisted OS and editor categories are sent, never raw host names', async () => {
  for (const [platform, appName, os, editor] of [
    ['darwin', 'Visual Studio Code - Insiders', 'darwin', 'vscode'],
    ['linux', 'Cursor', 'linux', 'cursor'],
    ['win32', 'Windsurf', 'win32', 'windsurf'],
    ['linux', 'VSCodium', 'linux', 'vscodium'],
    ['private-operating-system', 'Private Editor /users/person', 'other', 'other'],
    ['constructor', '__proto__', 'other', 'other'],
  ]) {
    await withFixture({ platform, appName }, async f => {
      await until(() => f.requests.length === 1);
      expect(payload(f)).toMatchObject({ os, editor });
      expect(Object.keys(payload(f)).sort()).toEqual(['editor', 'editorVersion', 'event', 'extensionVersion', 'installationId', 'os', 'schema']);
    });
  }
});

test('editor version is sent when allowlisted and cleanly omitted when absent or malformed', async () => {
  await withFixture({ editorVersion: '1.152.0-insider', appName: 'VSCodium' }, async f => {
    await until(() => f.requests.length === 1);
    expect(payload(f)).toMatchObject({ editor: 'vscodium', editorVersion: '1.152.0-insider' });
  });
  for (const editorVersion of [undefined, '1.151.1/private path', '']) {
    await withFixture({ editorVersion }, async f => {
      await until(() => f.requests.length === 1);
      const body = payload(f);
      expect('editorVersion' in body).toBe(false);
      expect(Object.keys(body).sort()).toEqual(['editor', 'event', 'extensionVersion', 'installationId', 'os', 'schema']);
    });
  }
});

test('malformed extension metadata and failed permission reads cannot create identifying state', async () => {
  for (const denied of [{ version: '/private/version' }, { version: '1.2.3 private' }, { settingsFailure: true }]) {
    await withFixture(denied, async f => {
      expect(() => f.collector.track('sherpa.intent_opened')).not.toThrow();
      await settle();
      expect(f.requests).toEqual([]);
      expect(f.state.generated).toBe(0);
    });
  }
});

test('the in-memory queue is bounded and requests are sequential without retrying dropped events', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    for (let index = 0; index < MAX_PENDING_TELEMETRY * 4; index++) f.collector.track('sherpa.intent_opened');
    await settle();
    expect(f.requests).toHaveLength(1);
    for (let index = 0; index <= MAX_PENDING_TELEMETRY; index++) {
      expect(f.requests).toHaveLength(index + 1);
      f.complete(index);
      if (index < MAX_PENDING_TELEMETRY) await until(() => f.requests.length === index + 2);
    }
    await settle();
    expect(f.requests).toHaveLength(MAX_PENDING_TELEMETRY + 1);
  });
});

test('timeout aborts a stuck request and permits the next event without retrying the old one', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.collector.track('sherpa.change_inspected');
    f.expire();
    expect(f.requests[0].signal.aborted).toBe(true);
    await until(() => f.requests.length === 2);
    expect(payload(f, 1).event).toBe('sherpa.change_inspected');
    f.complete(1);
    await settle();
    expect(f.requests).toHaveLength(2);
    expect(f.timers.size).toBe(0);
  });
});

test('storage, entropy, synchronous transport and HTTP failures never escape into feature code', async () => {
  for (const failure of [{ readFailure: true }, { writeFailure: true }, { uuidFailure: true },
    { failure: 'throw' }, { failure: 'reject' }]) {
    await withFixture(failure, async f => {
      expect(() => f.collector.track('sherpa.change_recorded')).not.toThrow();
      await settle();
      expect(f.requests.length).toBeLessThanOrEqual(2);
      if (!failure.failure) expect(f.requests).toEqual([]);
    });
  }
});

test('a failed POST is not retried and does not suppress a later independent event', async () => {
  await withFixture({ failure: 'reject' }, async f => {
    await until(() => f.requests.length === 1);
    await settle();
    expect(f.requests).toHaveLength(1);
    f.state.failure = undefined;
    f.collector.track('sherpa.change_recorded');
    await until(() => f.requests.length === 2);
    expect(payload(f, 1).event).toBe('sherpa.change_recorded');
  });
});

test('endpoint changes abort the old destination and cannot replay old queued events to the new endpoint', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.collector.track('sherpa.change_recorded');
    f.state.endpoint = 'https://another.example/collect';
    f.refresh();
    expect(f.requests[0].signal.aborted).toBe(true);
    f.collector.track('sherpa.intent_opened');
    await until(() => f.requests.length === 2);
    expect(f.requests[1].endpoint).toBe('https://another.example/collect');
    expect(payload(f, 1).event).toBe('sherpa.intent_opened');
    f.complete(1);
    await settle();
    expect(f.requests).toHaveLength(2);
  });
});

test('disposal cancels in-flight work and discards queued events', async () => {
  await withFixture({}, async f => {
    await until(() => f.requests.length === 1);
    f.collector.track('sherpa.change_recorded');
    expect(() => f.collector.dispose()).not.toThrow();
    expect(f.requests[0].signal.aborted).toBe(true);
    f.collector.track('sherpa.intent_opened');
    f.refresh();
    f.complete(0);
    await settle();
    expect(f.requests).toHaveLength(1);
    expect(f.timers.size).toBe(0);
  });
});

test('disposing during ID persistence never starts a network request afterwards', async () => {
  const write = Promise.withResolvers();
  await withFixture({ beforeWrite: () => write.promise }, async f => {
    await until(() => f.writes.includes(FIRST_ID));
    f.collector.dispose();
    write.resolve();
    await settle();
    expect(f.requests).toEqual([]);
  });
});
