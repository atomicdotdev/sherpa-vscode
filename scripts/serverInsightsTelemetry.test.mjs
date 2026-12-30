import { describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { insightsTelemetryEvent } from '../src/atomic/serverInsightsTelemetry.ts';
import { TELEMETRY_EVENTS, isTelemetryEventName } from '../src/shared/telemetryContract.ts';
import { TelemetryCollector } from '../src/telemetry/collector.ts';
import { createTelemetryHandler } from '../netlify/functions/sherpa-telemetry.mts';

const INSIGHTS_EVENTS = ['sherpa.project_opened', 'sherpa.project_insights_opened', 'sherpa.view_insights_opened', 'sherpa.insights_refreshed'];

const snapshot = { view: 'dev' };
const project = { scope: 'project' }, view = { scope: 'view', view: 'dev' };
const ready = (extra = {}) => ({ status: 'ready', snapshot, refreshing: false, ...extra });

describe('which adoption event a published insights state counts as', () => {
  test('opening counts once numbers are on screen, named after what was opened', () => {
    expect(insightsTelemetryEvent('opened', project, ready())).toBe('sherpa.project_insights_opened');
    expect(insightsTelemetryEvent('opened', view, ready())).toBe('sherpa.view_insights_opened');
    // Numbers from memory are on screen while a newer snapshot is read: the person already sees them.
    expect(insightsTelemetryEvent('opened', view, ready({ refreshing: true }))).toBe('sherpa.view_insights_opened');
  });

  test('a refresh counts only when a newly read snapshot is shown', () => {
    expect(insightsTelemetryEvent('refreshed', project, ready())).toBe('sherpa.insights_refreshed');
    expect(insightsTelemetryEvent('refreshed', view, ready())).toBe('sherpa.insights_refreshed');
    expect(insightsTelemetryEvent('refreshed', view, ready({ refreshing: true }))).toBeUndefined();
    expect(insightsTelemetryEvent('refreshed', view, ready({ problem: 'The server could not be reached.' }))).toBeUndefined();
  });

  test('nothing is counted while reading, when there is nothing to show, or without a user action', () => {
    for (const cause of ['opened', 'refreshed']) {
      expect(insightsTelemetryEvent(cause, project, { status: 'loading' })).toBeUndefined();
      expect(insightsTelemetryEvent(cause, project, { status: 'unavailable', reason: 'no-remote', message: 'x' })).toBeUndefined();
    }
    // A snapshot read again after a push, or shown again on the way back from a change.
    expect(insightsTelemetryEvent(undefined, project, ready())).toBeUndefined();
  });

  test('every counted event is in the contract', () => {
    for (const name of INSIGHTS_EVENTS) expect(isTelemetryEventName(name)).toBe(true);
  });

  test('the collector sends each one and the relay forwards it, as a name and nothing else', async () => {
    const endpoint = 'https://relay.example/api/sherpa-telemetry', forwarded = [], answers = [];
    const relay = createTelemetryHandler({ apiKey: () => 'server-only-test-key',
      fetch: async (_url, init) => { forwarded.push(JSON.parse(init.body)); return new Response('{}', { status: 202 }); } });
    let stored;
    const collector = new TelemetryCollector({
      extensionId: 'atomicdotdev.atomic-sherpa', extensionVersion: '0.3.1', appName: 'Visual Studio Code', platform: 'darwin',
      readSettings: () => ({ enabled: true, endpoint }),
      storage: { get: () => stored, update: async (value) => { stored = value; } },
      randomUUID: () => '12345678-1234-4123-8123-123456789abc',
      post: async (url, body) => {
        expect(Object.keys(JSON.parse(body)).sort()).toEqual(['editor', 'event', 'extensionVersion', 'installationId', 'os', 'schema']);
        answers.push((await relay(new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }))).status);
      },
      scheduleTimeout: () => () => {},
    });
    try {
      collector.refresh();
      for (const name of INSIGHTS_EVENTS) collector.track(name);
      for (let turn = 0; turn < 50 && forwarded.length < INSIGHTS_EVENTS.length + 1; turn++) await new Promise((resolve) => setTimeout(resolve, 5));
      expect(forwarded.map((body) => body.event.name)).toEqual(['sherpa.activation', ...INSIGHTS_EVENTS]);
      expect(answers.every((status) => status >= 200 && status < 300)).toBe(true);
    } finally { collector.dispose(); }
  });
});

describe('the published event list', () => {
  test('the contract, telemetry.json and the README name the same events', async () => {
    const published = Object.keys(JSON.parse(await readFile(new URL('../telemetry.json', import.meta.url), 'utf8')).events);
    const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
    const documented = [...readme.matchAll(/^\| `(sherpa\.[a-z_]+)` \|/gm)].map((match) => match[1]);
    expect(published).toEqual([...TELEMETRY_EVENTS]);
    expect(documented).toEqual([...TELEMETRY_EVENTS]);
    expect(readme).toContain(`these ${TELEMETRY_EVENTS.length} fixed event names`);
    expect(TELEMETRY_EVENTS.every(isTelemetryEventName)).toBe(true);
  });
});
