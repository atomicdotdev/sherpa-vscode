import type { Config } from '@netlify/functions';
import { isTelemetryEvent, MAX_TELEMETRY_BYTES, type TelemetryEvent } from '../../src/shared/telemetryContract.js';

const endpoint = 'https://browser-intake-datadoghq.com/api/v2/prodlytics';
const applicationId = '82245a6a-6a26-4fa4-a1f8-97e2fe772a8c';
const route = '/api/sherpa-telemetry';

export const config: Config = {
  path: '/api/sherpa-telemetry',
  rateLimit: {
    action: 'rate_limit',
    windowLimit: 120,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};

function response(status: number): Response {
  return new Response(null, {
    status,
    headers: status === 405
      ? { 'Cache-Control': 'no-store', Allow: 'POST' }
      : { 'Cache-Control': 'no-store' },
  });
}

async function readEvent(request: Request): Promise<TelemetryEvent | 400 | 413> {
  if (!request.body) return 400;
  const reader = request.body.getReader();
  const buffer = new Uint8Array(MAX_TELEMETRY_BYTES);
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > MAX_TELEMETRY_BYTES - size) {
        void reader.cancel().catch(() => {});
        return 413;
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
    const parsed: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)));
    return isTelemetryEvent(parsed) ? parsed : 400;
  } catch {
    return 400;
  } finally {
    reader.releaseLock();
  }
}

export function createTelemetryHandler(dependencies: {
  apiKey: () => string | undefined;
  fetch: typeof globalThis.fetch;
}): (request: Request) => Promise<Response> {
  return async request => {
    // The custom route replaces Netlify's default route; reject direct invocations too.
    if (new URL(request.url).pathname !== route) return response(404);
    if (request.method !== 'POST') return response(405);
    if (request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase() !== 'application/json') {
      return response(415);
    }
    const apiKey = dependencies.apiKey()?.trim();
    if (!apiKey) return response(503);
    const event = await readEvent(request);
    if (typeof event === 'number') return response(event);

    try {
      const upstream = await dependencies.fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'DD-API-KEY': apiKey },
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          type: 'server',
          event: { name: event.event },
          application: { id: applicationId },
          usr: { id: event.installationId },
          context: {
            schema: event.schema,
            extensionVersion: event.extensionVersion,
            os: event.os,
            editor: event.editor,
            ...(event.editorVersion !== undefined ? { editorVersion: event.editorVersion } : {}),
          },
        }),
      });
      // Never read or return Datadog response bodies (including errors).
      void upstream.body?.cancel().catch(() => {});
      return response(upstream.status === 202 ? 202 : 502);
    } catch {
      return response(502);
    }
  };
}

export default createTelemetryHandler({
  apiKey: () => process.env.DD_API_KEY,
  fetch: (input, init) => globalThis.fetch(input, init),
});
