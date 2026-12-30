// A stand-in for the Atomic CLI's identity commands and for the server's token check, built on
// real Ed25519 keys so that a token made by Sherpa is verified the way the server verifies it.
import { createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(bytes) {
  let bits = 0, value = 0, out = '';
  for (const byte of bytes) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  return bits ? out + alphabet[(value << (5 - bits)) & 31] : out;
}
function unbase32(text) {
  let bits = 0, value = 0; const out = [];
  for (const char of text) {
    value = (value << 5) | alphabet.indexOf(char); bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

export function identity(name, type = 'user') {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const raw = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32);
  return { name, type, privateKey, publicKey: base32(raw) };
}

/** Answers `identity show`, `identity sign` and `identity whoami` like the CLI, and records every call. */
export function fakeCli(identities, options = {}) {
  const calls = [];
  const byName = () => new Map(identities.map((item) => [item.name, item]));
  const cli = async (args, input = '') => {
    calls.push({ args, input });
    if (args[0] !== 'identity') throw new Error(`unexpected command ${args.join(' ')}`);
    if (args[1] === 'whoami') return JSON.stringify({ name: options.defaultIdentity ?? identities[0]?.name });
    const name = args[1] === 'show' ? args[2] : args[args.indexOf('--identity') + 1];
    const found = byName().get(name);
    if (!found) throw new Error(`Identity not found: '${name}'`);
    if (args[1] === 'show') {
      return JSON.stringify({ name, type: found.type, is_expired: found.expired === true, public_key: found.publicKey });
    }
    if (args[1] === 'sign') {
      return JSON.stringify({ alg: 'ed25519', identity: name, public_key: found.publicKey,
        signature: sign(null, Buffer.from(input), found.privateKey).toString('base64') });
    }
    throw new Error(`unexpected command ${args.join(' ')}`);
  };
  return { cli, calls, signs: () => calls.filter((call) => call.args[1] === 'sign').length };
}

/** The server's rule: EdDSA, the key in `kid` is the subject, the signature is that key's, and it has not expired. */
export function verifyToken(token, now = Date.now()) {
  const [head, body, signature] = token.split('.');
  const header = JSON.parse(Buffer.from(head, 'base64url')), claims = JSON.parse(Buffer.from(body, 'base64url'));
  if (header.alg !== 'EdDSA' || header.typ !== 'JWT') throw new Error('wrong algorithm');
  if (claims.sub !== header.kid) throw new Error('subject is not the signing key');
  const spki = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), unbase32(header.kid)]);
  const key = createPublicKey({ key: spki, format: 'der', type: 'spki' });
  if (!verify(null, Buffer.from(`${head}.${body}`), key, Buffer.from(signature, 'base64url'))) throw new Error('bad signature');
  if (claims.exp * 1000 <= now || claims.iat * 1000 > now + 60_000) throw new Error('expired');
  return { header, claims };
}

const usage = (records, cost, input, output, reasoning = 0, cacheRead = 0, cacheWrite = 0) => ({ records, cost_usd_micros: cost,
  cost_usd: cost / 1e6, tokens: { input, output, reasoning, cache_read: cacheRead, cache_write: cacheWrite, total: input + output + reasoning } });

/** Shaped like the reports the server returns (captured from a local server on 2026-12-29). */
export const usageReport = (view = 'dev') => ({ view, from: null, to: null, total: usage(3, 1_242_414, 61_500, 9_420, 25, 15_200, 500),
  coverage: { changes: 12, with_usage: 3, without_usage: 9, unavailable: 0, undated_changes: 0, duplicate_records: 0,
    conflicting_records: 0, records_without_cost: 0, records_without_tokens: 0 },
  by_day: [
    { date: '2026-12-27', changes: 4, ai_changes: 1, usage: usage(1, 200_000, 1000, 100) },
    { date: '2026-12-29', changes: 6, ai_changes: 2, usage: usage(2, 1_042_414, 60_500, 9_320, 25, 15_200, 500) },
    { date: '2026-12-28', changes: 2, ai_changes: 0, usage: usage(0, 0, 0, 0) },
  ],
  by_model: [{ vendor: 'anthropic', model: 'claude-haiku-4-5', usage: usage(1, 42_414, 1500, 420, 25, 15_200, 500) },
    { vendor: 'anthropic', model: 'claude-opus-5', usage: usage(2, 1_200_000, 60_000, 9000) }],
  by_tool: [{ tool: 'CLI: opencode', usage: usage(3, 1_242_414, 61_500, 9_420, 25, 15_200, 500) }],
  by_intent: [{ uid: '01MB03JG0T4DGF244ATZVZRFT2', key: 'TODO::owner::1', title: 'Add a done command to the todo CLI', usage: usage(1, 42_414, 1500, 420) },
    { uid: '01MB03JG0T4DGF244ATZVZRFT3', key: 'TODO::owner::2', title: 'Sort the list', usage: usage(2, 1_200_000, 60_000, 9000) }],
  unattributed: usage(0, 0, 0, 0) });

export const intentList = () => [
  { key: 'TODO::owner::1', title: 'Add a done command to the todo CLI', status: 'in_progress', sessions: 1, usage: usage(1, 42_414, 1500, 420) },
  { key: 'TODO::owner::2', title: 'Sort the list', status: 'done', sessions: 2, usage: usage(2, 1_200_000, 60_000, 9000) },
  { key: 'TODO::owner::3', title: 'Colour output', status: 'todo', sessions: 0, usage: usage(0, 0, 0, 0) },
];

/** A `fetch` that behaves like the server: 401 without a valid token, then whatever `route` answers. */
export function fakeServer(route, options = {}) {
  const requests = [];
  const fetcher = async (url, init) => {
    const request = { url, init };
    requests.push(request);
    if (options.offline) throw new TypeError('fetch failed');
    const bearer = /^Bearer (.+)$/.exec(init.headers.authorization ?? '')?.[1];
    try { request.token = verifyToken(bearer, options.now?.() ?? Date.now()); }
    catch { return { status: 401, text: async () => JSON.stringify({ code: 'UNAUTHORIZED', message: 'Insights are read with an identity: send its Bearer token' }) }; }
    if (options.knownKeys && !options.knownKeys().includes(request.token.header.kid)) {
      return { status: 401, text: async () => JSON.stringify({ code: 'UNAUTHORIZED', message: 'unknown identity' }) };
    }
    const answer = route(new URL(url), request);
    return { status: answer.status ?? 200, text: async () => answer.body ?? JSON.stringify({ success: true, data: answer.data }) };
  };
  return { fetcher, requests };
}
