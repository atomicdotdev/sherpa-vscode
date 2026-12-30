import { describe, expect, test } from 'bun:test';
import { ServerIdentityError, ServerTokens } from '../src/atomic/serverToken.ts';
import { fakeCli, identity, verifyToken } from './serverInsightsFixture.mjs';

const audience = 'https://atomic.storage';

describe('Tokens signed by the user’s own identity', () => {
  test('the token is the one the server verifies: EdDSA, keyed and subject to the identity’s key, five minutes long', async () => {
    const owner = identity('owner'), { cli, calls } = fakeCli([owner]);
    const now = 1_800_000_000_000;
    const token = await new ServerTokens(cli, () => now).token(audience, 'owner');
    const { header, claims } = verifyToken(token, now);
    expect(header).toEqual({ alg: 'EdDSA', typ: 'JWT', kid: owner.publicKey });
    expect(claims.sub).toBe(owner.publicKey);
    expect(claims.aud).toBe(audience);
    expect(claims.iat).toBe(now / 1000);
    expect(claims.exp - claims.iat).toBe(300);
    expect(claims.jti).toMatch(/^[0-9a-f-]{36}$/);
    expect(Object.keys(claims).sort()).toEqual(['aud', 'exp', 'iat', 'jti', 'sub']); // No agent claims: this reads as the person.
    // The private key never leaves Atomic: Sherpa only asks for the public key and for a signature.
    expect(calls.map((call) => call.args.slice(0, 2).join(' '))).toEqual(['identity show', 'identity sign']);
    expect(calls[1].input).toBe(token.split('.').slice(0, 2).join('.'));
  });

  test('a click does not start a process: the token is reused until a minute before it expires', async () => {
    const { cli, signs } = fakeCli([identity('owner')]);
    let now = 1_800_000_000_000;
    const tokens = new ServerTokens(cli, () => now);
    const first = await tokens.token(audience, 'owner');
    now += 239_000;
    expect(await tokens.token(audience, 'owner')).toBe(first);
    expect(signs()).toBe(1);
    now += 2_000; // 241 s old: within a minute of expiry.
    const second = await tokens.token(audience, 'owner');
    expect(second).not.toBe(first);
    expect(signs()).toBe(2);
    verifyToken(second, now);
  });

  test('simultaneous reads share one signature; another server or identity gets its own token', async () => {
    const { cli, signs } = fakeCli([identity('owner'), identity('work')]);
    const tokens = new ServerTokens(cli);
    const [a, b] = await Promise.all([tokens.token(audience, 'owner'), tokens.token(audience, 'owner')]);
    expect(a).toBe(b);
    expect(signs()).toBe(1);
    const other = await tokens.token('https://storage.example.com', 'owner');
    expect(verifyToken(other).claims.aud).toBe('https://storage.example.com');
    expect(verifyToken(await tokens.token(audience, 'work')).header.kid).not.toBe(verifyToken(a).header.kid);
    expect(signs()).toBe(3);
  });

  test('an agent identity is refused: it would need a delegation certificate', async () => {
    const { cli, signs } = fakeCli([identity('opencode', 'agent')]);
    await expect(new ServerTokens(cli).token(audience, 'opencode')).rejects.toThrow(/not a user identity/);
    expect(signs()).toBe(0);
  });

  test('an expired or unknown identity is reported, not signed with', async () => {
    const old = { ...identity('old'), expired: true }, { cli, signs } = fakeCli([old]);
    await expect(new ServerTokens(cli).token(audience, 'old')).rejects.toThrow(/expired/);
    await expect(new ServerTokens(cli).token(audience, 'nobody')).rejects.toThrow(/not found/);
    expect(signs()).toBe(0);
  });

  test('a name that could be read as an option never reaches the CLI', () => {
    const { cli, calls } = fakeCli([identity('owner')]);
    const tokens = new ServerTokens(cli);
    for (const name of ['', ' ', '--format', '-i', 'a\0b']) expect(() => tokens.token(audience, name)).toThrow(ServerIdentityError);
    expect(calls).toHaveLength(0);
  });

  test('if the identity’s key changes between reading it and signing, the token is made again with the new key', async () => {
    const before = identity('owner'), after = identity('owner');
    const identities = [before], { cli } = fakeCli(identities);
    const tokens = new ServerTokens(cli);
    verifyToken(await tokens.token(audience, 'owner'));
    identities[0] = after; // Key rotated on disk.
    tokens.forget(audience, 'owner');
    const token = await tokens.token(audience, 'owner');
    expect(verifyToken(token).header.kid).toBe(after.publicKey);
  });

  test('never sends a token whose key and signature disagree', async () => {
    const shown = identity('owner'), signing = identity('owner');
    let call = 0;
    const cli = async (args, input) => {
      call++;
      const real = fakeCli([args[1] === 'show' ? shown : signing]).cli;
      return real(args, input);
    };
    await expect(new ServerTokens(cli).token(audience, 'owner')).rejects.toThrow(/changed while signing/);
    expect(call).toBe(4); // show, sign, then once more each before giving up.
  });

  test('output that is not what the CLI documents is refused', async () => {
    const owner = identity('owner');
    const bad = (signed) => async (args) => args[1] === 'show'
      ? JSON.stringify({ type: 'user', public_key: owner.publicKey }) : signed;
    await expect(new ServerTokens(bad('not json')).token(audience, 'owner')).rejects.toThrow(/did not return a signature/);
    await expect(new ServerTokens(bad(JSON.stringify({ alg: 'ed25519', public_key: owner.publicKey, signature: 'AAAA' })))
      .token(audience, 'owner')).rejects.toThrow(/cannot use/);
    await expect(new ServerTokens(bad(JSON.stringify({ alg: 'rsa', public_key: owner.publicKey, signature: Buffer.alloc(64).toString('base64') })))
      .token(audience, 'owner')).rejects.toThrow(/cannot use/);
    await expect(new ServerTokens(async () => JSON.stringify({ type: 'user', public_key: 'short' })).token(audience, 'owner'))
      .rejects.toThrow(/public key/);
  });
});
