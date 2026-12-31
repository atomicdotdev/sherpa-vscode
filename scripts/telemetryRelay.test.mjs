import { expect, test } from 'bun:test';
import { createTelemetryHandler } from '../netlify/functions/sherpa-telemetry.mts';
import { MAX_TELEMETRY_BYTES } from '../src/shared/telemetryContract.ts';

const url = 'https://relay.example/api/sherpa-telemetry';
const fixture = {
  schema: 1,
  event: 'sherpa.activation',
  installationId: '12345678-1234-4234-9234-123456789abc',
  extensionVersion: '0.1.2',
  os: 'darwin',
  editor: 'vscode',
};

function request(value = fixture, options = {}) {
  return new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
    ...options,
  });
}

function relay(options = {}) {
  const calls = [];
  const handle = createTelemetryHandler({
    apiKey: () => 'server-only-test-key',
    fetch: async (...args) => {
      calls.push(args);
      return new Response('{}', { status: 202 });
    },
    ...options,
  });
  return { handle, calls };
}

async function expectSafeResponse(result, status) {
  expect(result.status).toBe(status);
  expect(result.headers.get('cache-control')).toBe('no-store');
  expect(result.headers.get('access-control-allow-origin')).toBeNull();
  expect(result.headers.get('set-cookie')).toBeNull();
  expect(await result.text()).toBe('');
}


test('never forwards client request headers, query strings, or URL metadata', async () => {
  const { handle, calls } = relay();
  const incoming = new Request(`${url}?url=file:///private/workspace&api_key=client-secret`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'dd-api-key': 'client-secret',
      authorization: 'Bearer client-secret',
      cookie: 'session=client-secret',
      referer: 'https://private.example/source-code',
      'user-agent': 'private-editor-details',
      'x-forwarded-for': '192.0.2.1',
    },
    body: JSON.stringify(fixture),
  });
  await expectSafeResponse(await handle(incoming), 202);
  const forwarded = JSON.stringify(calls);
  for (const secret of ['client-secret', 'private.example', 'private-editor-details', '192.0.2.1', 'file:///']) {
    expect(forwarded).not.toContain(secret);
  }
});

test('accepts and forwards the allowlisted update prompt funnel events without extra fields', async () => {
  const { handle, calls } = relay();
  for (const event of ['sherpa.update_download_clicked', 'sherpa.update_dismissed']) {
    const result = await handle(request({ ...fixture, event }));
    expect(result.status).toBe(202);
    const sent = JSON.parse(String(calls.at(-1)[1]?.body || ''));
    expect(sent.event).toEqual({ name: event });
    expect(sent.usr).toEqual({ id: fixture.installationId });
  }
  expect(calls).toHaveLength(2);
});

test('accepts six-field and seven-field editorVersion envelopes and forwards allowlisted context', async () => {
  for (const editorVersion of [undefined, '1.151.1', '1.152.0-insider']) {
    const { handle, calls } = relay();
    const body = editorVersion ? { ...fixture, editor: 'vscodium', editorVersion } : fixture;
    await expectSafeResponse(await handle(request(body)), 202);
    expect(calls).toHaveLength(1);
    const sent = JSON.parse(String(calls[0][1]?.body || ''));
    expect(sent.context).toEqual({
      schema: 1, extensionVersion: fixture.extensionVersion, os: fixture.os,
      editor: editorVersion ? 'vscodium' : fixture.editor,
      ...(editorVersion ? { editorVersion } : {}),
    });
  }
  const { handle, calls } = relay();
  for (const editorVersion of ['1.151', 'evil string', '', 123]) {
    await expectSafeResponse(await handle(request({ ...fixture, editorVersion })), 400);
  }
  expect(calls).toHaveLength(0);
});

test('rejects the default function route and other aliases even on direct invocation', async () => {
  const { handle, calls } = relay();
  for (const path of ['/.netlify/functions/sherpa-telemetry', '/api/sherpa-telemetry/', '/other']) {
    const incoming = new Request(`https://relay.example${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fixture),
    });
    await expectSafeResponse(await handle(incoming), 404);
  }
  expect(calls).toHaveLength(0);
});

test('accepts only POST and advertises that method without CORS instrumentation', async () => {
  const { handle, calls } = relay();
  for (const method of ['GET', 'HEAD', 'OPTIONS', 'PUT', 'PATCH', 'DELETE']) {
    const result = await handle(new Request(url, { method }));
    expect(result.headers.get('allow')).toBe('POST');
    await expectSafeResponse(result, 405);
  }
  expect(calls).toHaveLength(0);
});

test('requires JSON media type, allowing a charset parameter', async () => {
  const { handle, calls } = relay();
  for (const type of ['', 'text/plain', 'application/jsonp', 'application/problem+json']) {
    await expectSafeResponse(await handle(request(fixture, { headers: { 'Content-Type': type } })), 415);
  }
  expect(calls).toHaveLength(0);
  await expectSafeResponse(await handle(request(fixture, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })), 202);
});

test('rejects missing, extra, malformed, and content-bearing envelope fields', async () => {
  const { handle, calls } = relay();
  const invalid = [null, [], true, 1, 'event', {},
    { ...fixture, schema: 2 }, { ...fixture, event: 'sherpa.file_opened' },
    { ...fixture, event: 'toString' }, { ...fixture, event: { name: 'sherpa.activation' } },
    { ...fixture, installationId: 'person@example.com' },
    { ...fixture, installationId: '12345678-1234-1234-9234-123456789abc' },
    { ...fixture, extensionVersion: 'private-workspace-name' },
    { ...fixture, os: 'hostname' }, { ...fixture, editor: 'user-defined' },
  ];
  for (const field of Object.keys(fixture)) {
    const missing = { ...fixture };
    delete missing[field];
    invalid.push(missing);
  }
  for (const field of ['application', 'applicationId', 'url', 'headers', 'timestamp', 'properties', 'context', 'code', '__proto__']) {
    invalid.push({ ...fixture, [field]: 'must-not-be-forwarded' });
  }
  for (const value of invalid) await expectSafeResponse(await handle(request(value)), 400);
  expect(calls).toHaveLength(0);
});

test('rejects malformed JSON, absent bodies, invalid UTF-8, and broken streams', async () => {
  const { handle, calls } = relay();
  for (const body of ['', '{', `${JSON.stringify(fixture)} trailing`, new Uint8Array([0xff])]) {
    await expectSafeResponse(await handle(request(fixture, { body })), 400);
  }
  await expectSafeResponse(await handle(request(fixture, { body: null })), 400);
  const body = new ReadableStream({ start(controller) { controller.error(new Error('private source detail')); } });
  await expectSafeResponse(await handle(request(fixture, { body, duplex: 'half' })), 400);
  expect(calls).toHaveLength(0);
});

test('enforces the actual byte limit including exact-boundary JSON without trusting Content-Length', async () => {
  const { handle, calls } = relay();
  const json = JSON.stringify(fixture);
  const exact = json.padEnd(MAX_TELEMETRY_BYTES, ' ');
  await expectSafeResponse(await handle(request(fixture, { body: exact })), 202);
  for (const headers of [
    { 'content-type': 'application/json' },
    { 'content-type': 'application/json', 'content-length': '1' },
  ]) {
    await expectSafeResponse(await handle(request(fixture, { headers, body: `${exact} ` })), 413);
  }
  await expectSafeResponse(await handle(request(fixture, { body: `${json}${'é'.repeat(MAX_TELEMETRY_BYTES / 2)}` })), 413);
  expect(calls).toHaveLength(1);
});

test('bounds streamed bodies across chunks and cancels reading immediately at overflow', async () => {
  const { handle, calls } = relay();
  let pulls = 0;
  let cancelled = false;
  const body = new ReadableStream({
    pull(controller) {
      pulls++;
      controller.enqueue(new Uint8Array(pulls === 1 ? MAX_TELEMETRY_BYTES : 1).fill(32));
    },
    cancel() { cancelled = true; },
  }, { highWaterMark: 0 });
  await expectSafeResponse(await handle(request(fixture, { body, duplex: 'half' })), 413);
  expect(pulls).toBe(2);
  expect(cancelled).toBe(true);
  expect(calls).toHaveLength(0);
});

test('decodes valid JSON split at arbitrary UTF-8 stream boundaries', async () => {
  const { handle, calls } = relay();
  const encoded = new TextEncoder().encode(JSON.stringify(fixture));
  let offset = 0;
  const body = new ReadableStream({
    pull(controller) {
      if (offset === encoded.length) controller.close();
      else controller.enqueue(encoded.subarray(offset, ++offset));
    },
  });
  await expectSafeResponse(await handle(request(fixture, { body, duplex: 'half' })), 202);
  expect(calls).toHaveLength(1);
});

test('fails closed without a server API key and makes no upstream request', async () => {
  for (const apiKey of [undefined, '', '   ']) {
    const { handle, calls } = relay({ apiKey: () => apiKey });
    await expectSafeResponse(await handle(request()), 503);
    expect(calls).toHaveLength(0);
  }
});

test('accepts only documented upstream acceptance and never returns error details or retries', async () => {
  for (const status of [200, 204, 301, 307, 400, 401, 403, 408, 413, 429, 500, 503]) {
    let count = 0;
    const { handle } = relay({
      fetch: async () => {
        count++;
        return new Response(status === 204 ? null : 'server-only-test-key private upstream body', {
          status, headers: { Location: 'https://attacker.example/', 'Set-Cookie': 'secret=private' },
        });
      },
    });
    await expectSafeResponse(await handle(request()), 502);
    expect(count).toBe(1);
  }
});

test('discards upstream bodies without reading them, for acceptance and errors', async () => {
  for (const status of [202, 403]) {
    let cancelled = false;
    let read = false;
    const body = new ReadableStream({
      pull() { read = true; throw new Error('must not read an upstream body'); },
      cancel() { cancelled = true; },
    }, { highWaterMark: 0 });
    const { handle } = relay({ fetch: async () => new Response(body, { status }) });
    await expectSafeResponse(await handle(request()), status === 202 ? 202 : 502);
    expect(read).toBe(false);
    expect(cancelled).toBe(true);
  }
});

test('network failures and blocked redirects return only a generic failure with no retry', async () => {
  for (const error of [new Error('server-only-test-key private upstream body'), new TypeError('redirect blocked')]) {
    let count = 0;
    const { handle } = relay({ fetch: async () => { count++; throw error; } });
    await expectSafeResponse(await handle(request()), 502);
    expect(count).toBe(1);
  }
});

test('aborts the upstream request after five seconds with no retry or leaked exception', async () => {
  let count = 0;
  const started = Date.now();
  const { handle } = relay({
    fetch: async (_destination, init) => {
      count++;
      return new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
      });
    },
  });
  await expectSafeResponse(await handle(request()), 502);
  expect(Date.now() - started).toBeGreaterThanOrEqual(4900);
  expect(count).toBe(1);
}, 10000);
