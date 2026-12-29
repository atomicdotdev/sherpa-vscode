import { expect, test } from 'bun:test';
import {
  OPEN_VSX_LATEST_URL, UPDATE_CHECK_INTERVAL_MS, UPDATE_CHECK_STARTUP_DELAY_MS,
  UpdateChecker, compareVersions, parseLatestRelease, updatePromptTelemetry,
} from '../src/updateCheck.ts';

async function flush() {
  for (let turn = 0; turn < 20; turn++) await Promise.resolve();
}

function harness(options = {}) {
  const store = new Map(Object.entries(options.stored || {}));
  const timers = new Map();
  const updates = [], failures = [], upToDates = [];
  let timerId = 0, clock = 1_000_000;
  const state = { enabled: options.enabled ?? true, fetchResult: options.fetchResult ?? { version: '0.3.1' }, fetchError: options.fetchError ?? null };
  const deps = {
    currentVersion: options.currentVersion ?? '0.3.0',
    isEnabled: () => state.enabled,
    fetchJson: async url => {
      if (state.fetchError) throw state.fetchError;
      if (url !== OPEN_VSX_LATEST_URL) throw new Error('unexpected URL ' + url);
      return typeof state.fetchResult === 'function' ? state.fetchResult() : state.fetchResult;
    },
    storage: {
      get: key => store.get(key),
      update: (key, value) => { store.set(key, value); return Promise.resolve(); },
    },
    now: () => clock,
    setTimer: (callback, milliseconds) => {
      const id = ++timerId;
      timers.set(id, { callback, milliseconds });
      return { dispose: () => timers.delete(id) };
    },
    showUpdateAvailable: async update => { updates.push(update); },
    showUpToDate: current => { upToDates.push(current); },
    showCheckFailed: () => { failures.push(1); },
  };
  const checker = new UpdateChecker(deps);
  return {
    checker, store, timers, updates, failures, upToDates, state,
    fireAllTimers() {
      for (const [id, t] of [...timers.entries()]) { timers.delete(id); t.callback(); }
      return flush();
    },
    advance(ms) { clock += ms; },
  };
}

test('semver comparison handles numeric components and prerelease ordering without lexical traps', () => {
  expect(compareVersions('0.3.10', '0.3.1')).toBeGreaterThan(0);
  expect(compareVersions('0.4.0', '0.3.99')).toBeGreaterThan(0);
  expect(compareVersions('1.0.0', '0.99.0')).toBeGreaterThan(0);
  expect(compareVersions('0.3.1', '0.3.1')).toBe(0);
  expect(compareVersions('0.3.0', '0.3.1')).toBeLessThan(0);
  expect(compareVersions('0.3.1', '0.3.1-rc.1')).toBeGreaterThan(0);
  expect(compareVersions('not-a-version', '0.0.1')).toBe(0);
});

test('latest release parser accepts only strict semver and pins download URLs to open-vsx.org over HTTPS', () => {
  expect(parseLatestRelease({ version: '0.3.1', files: { download: 'https://open-vsx.org/api/atomicdotdev/atomic-sherpa/0.3.1/file/atomicdotdev.atomic-sherpa-0.3.1.vsix' } })).toEqual({
    latestVersion: '0.3.1',
    downloadUrl: 'https://open-vsx.org/api/atomicdotdev/atomic-sherpa/0.3.1/file/atomicdotdev.atomic-sherpa-0.3.1.vsix',
    releaseNotesUrl: 'https://github.com/atomicdotdev/sherpa-vscode/releases/tag/v0.3.1',
  });
  // Off-domain download URLs are ignored in favor of the canonical Open VSX URL.
  const offDomain = parseLatestRelease({ version: '0.3.2', files: { download: 'https://evil.example/payload.vsix' } });
  expect(offDomain.downloadUrl).toBe('https://open-vsx.org/api/atomicdotdev/atomic-sherpa/0.3.2/file/atomicdotdev.atomic-sherpa-0.3.2.vsix');
  for (const bad of [null, {}, { version: '../../evil' }, { version: 'v0.3.1' }, '0.3.1']) {
    expect(parseLatestRelease(bad)).toBeUndefined();
  }
});

test('automatic checks start after startup delay, prompt once per version, and honor opt-out setting', async () => {
  const h = harness({ currentVersion: '0.3.0', fetchResult: { version: '0.3.1' } });
  h.checker.start();
  expect(h.timers.size).toBe(1);
  expect([...h.timers.values()][0].milliseconds).toBe(UPDATE_CHECK_STARTUP_DELAY_MS);
  await h.fireAllTimers();
  expect(h.updates).toHaveLength(1);
  expect(h.updates[0]).toMatchObject({ currentVersion: '0.3.0', latestVersion: '0.3.1' });
  expect(h.store.get('sherpa.updateCheck.notifiedVersion')).toBe('0.3.1');
  h.checker.dispose();

  // Restarting the editor for the same release does not nag again.
  const h2 = harness({ currentVersion: '0.3.0', stored: { 'sherpa.updateCheck.notifiedVersion': '0.3.1' }, fetchResult: { version: '0.3.1' } });
  h2.checker.start();
  h2.advance(UPDATE_CHECK_INTERVAL_MS);
  await h2.fireAllTimers();
  expect(h2.updates).toHaveLength(0);
  // Manual check always reports even an already-notified version.
  await h2.checker.checkNow(true);
  expect(h2.updates).toHaveLength(1);
  h2.checker.dispose();

  // Opt-out setting prevents automatic network checks.
  const h3 = harness({ enabled: false });
  h3.checker.start();
  expect(h3.timers.size).toBe(0);
  await h3.checker.checkNow(false);
  expect(h3.updates).toHaveLength(0);
  h3.checker.dispose();
});

test('up-to-date and older registry versions never prompt automatically; manual checks report status', async () => {
  for (const version of ['0.3.0', '0.2.0']) {
    const h = harness({ currentVersion: '0.3.0', fetchResult: { version } });
    await h.checker.checkNow(false);
    expect(h.updates).toHaveLength(0);
    expect(h.upToDates).toHaveLength(0);
    await h.checker.checkNow(true);
    expect(h.upToDates).toEqual(['0.3.0']);
    h.checker.dispose();
  }
});

test('network and malformed-response failures are silent in background checks and reported on manual checks', async () => {
  const h = harness({ fetchError: new Error('offline') });
  await h.checker.checkNow(false);
  expect(h.failures).toHaveLength(0);
  expect(h.store.get('sherpa.updateCheck.lastCheckedAt')).toBeUndefined();
  await h.checker.checkNow(true);
  expect(h.failures).toHaveLength(1);

  h.state.fetchError = null;
  h.state.fetchResult = { version: '<script>alert(1)</script>' };
  await h.checker.checkNow(true);
  expect(h.failures).toHaveLength(2);
  expect(h.updates).toHaveLength(0);
  h.checker.dispose();
});

test('update prompt choices map to download/dismissal events without conflating release-notes clicks', () => {
  expect(updatePromptTelemetry('Download Update', 'Download Update', 'Release Notes')).toBe('sherpa.update_download_clicked');
  expect(updatePromptTelemetry(undefined, 'Download Update', 'Release Notes')).toBe('sherpa.update_dismissed');
  expect(updatePromptTelemetry('Release Notes', 'Download Update', 'Release Notes')).toBeUndefined();
});

test('concurrent manual calls share one request and disposal cancels pending timers', async () => {
  let releaseFetch;
  const h = harness({ fetchResult: () => new Promise(r => { releaseFetch = r; }) });
  h.checker.start();
  const first = h.checker.checkNow(true);
  const second = h.checker.checkNow(true);
  expect(first).toBe(second);
  await flush();
  releaseFetch({ version: '0.4.0' });
  await Promise.all([first, second]);
  expect(h.updates).toHaveLength(1);
  h.checker.dispose();
  expect(h.timers.size).toBe(0);
});
