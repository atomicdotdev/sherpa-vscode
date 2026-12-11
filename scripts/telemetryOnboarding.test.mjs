import { expect, test } from 'bun:test';
import { TelemetryCollector } from '../src/telemetry/collector.ts';
import { DISABLE_ANALYTICS, KEEP_ANALYTICS_ENABLED, TelemetryOnboarding } from '../src/telemetry/onboarding.ts';

async function settle() {
  for (let turn = 0; turn < 80; turn++) await Promise.resolve();
}

function fixture(options = {}) {
  const state = { enabled: true, ide: true, usage: true, completed: false, ...options };
  const notice = Promise.withResolvers();
  const writes = [], logged = [], requests = [];
  let collector, loggerChanged, stored, generated = 0, shown = 0;
  const onboarding = new TelemetryOnboarding({
    readCompletion: () => {
      if (state.readFailure) throw new Error('storage unavailable');
      return state.completed;
    },
    isEnabled: () => state.enabled && state.ide,
    showNotice: () => { shown++; return notice.promise; },
    disableAnalytics: async () => {
      await options.beforeDisable?.();
      if (state.disableFailure) throw new Error('configuration unavailable');
      state.enabled = false;
      refresh();
    },
    persistCompletion: async () => {
      writes.push('notice');
      await options.beforeCompletion?.();
      if (state.completionFailure) throw new Error('storage unavailable');
      state.completed = true;
    },
    onDidComplete: () => collector.refresh(),
  });
  collector = new TelemetryCollector({
    extensionId: 'atomicdotdev.atomic-sherpa', extensionVersion: '0.1.2',
    appName: 'Visual Studio Code', platform: 'darwin',
    readSettings: () => ({ enabled: state.enabled && onboarding.isComplete, endpoint: 'https://telemetry.example/collect' }),
    isIdeTelemetryEnabled: () => state.ide,
    storage: {
      get: () => stored,
      update: async value => {
        writes.push(value);
        await options.beforeIdentity?.(value);
        stored = value;
      },
    },
    randomUUID: () => { generated++; return '12345678-1234-4123-8123-123456789abc'; },
    createLogger: sender => ({
      get isUsageEnabled() { return state.usage; },
      logUsage: event => {
        logged.push(event);
        sender.sendEventData(`atomicdotdev.atomic-sherpa/${event}`);
      },
      onDidChangeEnableStates: listener => {
        loggerChanged = listener;
        return { dispose() {} };
      },
      dispose() {},
    }),
    post: async (endpoint, body) => { requests.push(JSON.parse(body)); },
    scheduleTimeout: () => () => {},
  });
  function refresh() { collector.refresh(); onboarding.refresh(); }
  function dispose() { onboarding.dispose(); collector.dispose(); }
  refresh();
  return {
    state, notice, writes, logged, requests, collector, refresh, dispose,
    loggerChanged: () => loggerChanged(),
    get shown() { return shown; },
    get generated() { return generated; },
    get stored() { return stored; },
  };
}

async function withFixture(options, action) {
  const f = fixture(options);
  try { await action(f); }
  finally { f.dispose(); await settle(); }
}

function expectNoCollection(f) {
  expect(f.generated).toBe(0);
  expect(f.logged).toEqual([]);
  expect(f.requests).toEqual([]);
  expect(f.writes.filter(value => typeof value === 'string' && value !== 'notice')).toEqual([]);
}

test('disclosure and its durable completion both precede identity creation and all native usage events', async () => {
  const completion = Promise.withResolvers();
  await withFixture({ beforeCompletion: () => completion.promise }, async f => {
    for (const event of ['sherpa.intent_searched', 'sherpa.view_created', 'sherpa.theme_selected']) f.collector.track(event);
    await settle();
    expect(f.shown).toBe(1);
    expectNoCollection(f);
    f.notice.resolve(KEEP_ANALYTICS_ENABLED);
    await settle();
    f.collector.track('sherpa.change_recorded');
    expect(f.writes).toContain('notice');
    expectNoCollection(f);
    completion.resolve();
    await settle();
    expect(f.state.completed).toBe(true);
    expect(f.requests.map(event => event.event)).toEqual(['sherpa.activation']);
    expect(f.generated).toBe(1);
  });
});

test('repeated permission and configuration changes cannot display concurrent notices', async () => {
  const completion = Promise.withResolvers();
  await withFixture({ beforeCompletion: () => completion.promise }, async f => {
    for (let turn = 0; turn < 10; turn++) {
      f.state.ide = !f.state.ide;
      f.refresh();
      f.state.enabled = !f.state.enabled;
      f.refresh();
    }
    expect(f.shown).toBe(1);
    f.notice.resolve(undefined);
    await settle();
    for (let turn = 0; turn < 10; turn++) f.refresh();
    expect(f.shown).toBe(1);
    expectNoCollection(f);
    completion.resolve();
    await settle();
    expect(f.requests).toHaveLength(1);
  });
});

test('explicit Sherpa and native global opt-outs stay quiet until enabled, then require disclosure', async () => {
  for (const permission of ['enabled', 'ide']) {
    await withFixture({ [permission]: false }, async f => {
      await settle();
      expect(f.shown).toBe(0);
      expect(f.state.completed).toBe(false);
      expectNoCollection(f);
      f.state[permission] = true;
      f.refresh();
      await settle();
      expect(f.shown).toBe(1);
      expectNoCollection(f);
      f.notice.resolve(undefined);
      await settle();
      expect(f.requests).toHaveLength(1);
    });
  }
});

test('dismissal retains the enabled setting only after disclosure is persisted', async () => {
  await withFixture({}, async f => {
    f.notice.resolve(undefined);
    await settle();
    expect(f.state.enabled).toBe(true);
    expect(f.state.completed).toBe(true);
    expect(f.requests.map(event => event.event)).toEqual(['sherpa.activation']);
  });
});

test('Disable Analytics persists an opt-out before marking disclosure complete and never sends', async () => {
  const disable = Promise.withResolvers();
  await withFixture({ beforeDisable: () => disable.promise }, async f => {
    f.notice.resolve(DISABLE_ANALYTICS);
    await settle();
    expect(f.writes).not.toContain('notice');
    expectNoCollection(f);
    disable.resolve();
    await settle();
    expect(f.state.enabled).toBe(false);
    expect(f.state.completed).toBe(true);
    expectNoCollection(f);
    f.refresh();
    expect(f.shown).toBe(1);
  });
});

test('a late Keep Enabled or dismissal never reverses an opt-out made while disclosure was open', async () => {
  for (const choice of [KEEP_ANALYTICS_ENABLED, undefined]) {
    await withFixture({}, async f => {
      f.state.enabled = false;
      f.refresh();
      f.notice.resolve(choice);
      await settle();
      expect(f.state.enabled).toBe(false);
      expect(f.state.completed).toBe(true);
      expectNoCollection(f);
      f.state.enabled = true;
      f.refresh();
      await settle();
      expect(f.requests).toHaveLength(1);
      expect(f.shown).toBe(1);
    });
  }
});

test('settings and native permission revocation during notice persistence deny collection until restored', async () => {
  for (const permission of ['enabled', 'ide', 'usage']) {
    const completion = Promise.withResolvers();
    await withFixture({ beforeCompletion: () => completion.promise }, async f => {
      f.notice.resolve(KEEP_ANALYTICS_ENABLED);
      await settle();
      f.state[permission] = false;
      if (permission === 'usage') f.loggerChanged(); else f.refresh();
      completion.resolve();
      await settle();
      f.collector.track('sherpa.change_recorded');
      expectNoCollection(f);
      f.state[permission] = true;
      if (permission === 'usage') f.loggerChanged(); else f.refresh();
      await settle();
      expect(f.requests.map(event => event.event)).toEqual(['sherpa.activation']);
    });
  }
});

test('native usage permission remains an independent gate even after prior disclosure', async () => {
  await withFixture({ completed: true, usage: false }, async f => {
    await settle();
    expect(f.shown).toBe(0);
    expectNoCollection(f);
    f.state.usage = true;
    f.loggerChanged();
    await settle();
    expect(f.requests).toHaveLength(1);
  });
});

test('notice, completion-read, completion-write and opt-out persistence failures fail closed for the session', async () => {
  for (const failure of ['noticeFailure', 'readFailure', 'completionFailure', 'disableFailure']) {
    await withFixture({ [failure]: true }, async f => {
      if (failure === 'noticeFailure') f.notice.reject(new Error('host unavailable'));
      else f.notice.resolve(failure === 'disableFailure' ? DISABLE_ANALYTICS : KEEP_ANALYTICS_ENABLED);
      await settle();
      for (let turn = 0; turn < 5; turn++) {
        f.state.enabled = !f.state.enabled;
        f.refresh();
      }
      f.state.enabled = true;
      f.refresh();
      f.collector.track('sherpa.intent_opened');
      await settle();
      expectNoCollection(f);
      expect(f.shown).toBe(failure === 'readFailure' ? 0 : 1);
    });
  }
});

test('disposal while the notice is open ignores a late disable choice without mutating settings or completion', async () => {
  await withFixture({}, async f => {
    f.dispose();
    f.notice.resolve(DISABLE_ANALYTICS);
    await settle();
    f.refresh();
    expect(f.state.enabled).toBe(true);
    expect(f.state.completed).toBe(false);
    expect(f.writes).not.toContain('notice');
    expectNoCollection(f);
  });
});

test('disposal during completion storage cannot restart collection when that write finishes', async () => {
  const completion = Promise.withResolvers();
  await withFixture({ beforeCompletion: () => completion.promise }, async f => {
    f.notice.resolve(KEEP_ANALYTICS_ENABLED);
    await settle();
    expect(f.writes).toContain('notice');
    f.dispose();
    completion.resolve();
    await settle();
    f.refresh();
    f.collector.track('sherpa.change_recorded');
    expect(f.state.completed).toBe(true);
    expectNoCollection(f);
  });
});

test('disposal during opt-out storage does not continue onboarding after the opt-out completes', async () => {
  const disable = Promise.withResolvers();
  await withFixture({ beforeDisable: () => disable.promise }, async f => {
    f.notice.resolve(DISABLE_ANALYTICS);
    await settle();
    f.dispose();
    disable.resolve();
    await settle();
    expect(f.state.enabled).toBe(false);
    expect(f.state.completed).toBe(false);
    expect(f.writes).not.toContain('notice');
    expectNoCollection(f);
  });
});
