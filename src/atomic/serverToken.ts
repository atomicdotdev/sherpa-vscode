import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';

/** Runs the Atomic CLI that sits beside the selected runtime. Returns stdout. */
export type AtomicCli = (args: string[], input?: string) => Promise<string>;

export class ServerIdentityError extends Error {}

const tokenLifetimeSeconds = 300; // What the Atomic CLI mints; the server accepts nothing longer.
const reuseMarginSeconds = 60;
const identityName = /^[^\s\0-][^\0]{0,127}$/;
const base64url = (value: string | Buffer) => Buffer.from(value).toString('base64url');

function parse(stdout: string, what: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(stdout);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch { /* Reported below with the command that produced it. */ }
  throw new ServerIdentityError(`Atomic did not return ${what}. Update Atomic and try again.`);
}

/**
 * Bearer tokens for the server's REST API, signed by the user's own Atomic identity.
 *
 * The private key never leaves Atomic: this builds the token's header and claims and
 * asks `atomic identity sign` for the signature. Tokens are short-lived, held in memory
 * only, and reused until shortly before they expire so that a click does not start a
 * process.
 */
export class ServerTokens {
  private readonly keys = new Map<string, string>();
  private readonly tokens = new Map<string, { token: string; expires: number }>();
  private readonly pending = new Map<string, Promise<string>>();

  constructor(private readonly cli: AtomicCli, private readonly now: () => number = Date.now) {}

  /** `audience` is the server (scheme, host and port); `identity` is the local identity's name. */
  token(audience: string, identity: string): Promise<string> {
    if (!identityName.test(identity)) throw new ServerIdentityError('No usable Atomic identity is selected for this server.');
    const key = JSON.stringify([audience, identity]);
    const cached = this.tokens.get(key);
    if (cached && cached.expires - reuseMarginSeconds > this.now() / 1000) return Promise.resolve(cached.token);
    const running = this.pending.get(key);
    if (running) return running;
    const minting = this.mint(audience, identity, key).finally(() => this.pending.delete(key));
    this.pending.set(key, minting);
    return minting;
  }

  /** Drop a token the server refused, so the next read signs a fresh one. */
  forget(audience: string, identity: string): void {
    this.tokens.delete(JSON.stringify([audience, identity]));
    this.keys.delete(identity);
  }

  private async publicKey(identity: string): Promise<string> {
    const known = this.keys.get(identity);
    if (known) return known;
    const shown = parse(await this.cli(['identity', 'show', identity, '--format', 'json', '--show-public-key', '--no-color']),
      'the identity');
    // An agent presents a delegation certificate as well; this reads as the person.
    if (shown.type !== 'user') throw new ServerIdentityError(`Insights are read as a person. “${identity}” is not a user identity.`);
    if (shown.is_expired === true) throw new ServerIdentityError(`The identity “${identity}” has expired.`);
    if (typeof shown.public_key !== 'string' || !/^[A-Z2-7]{52}$/.test(shown.public_key)) {
      throw new ServerIdentityError('Atomic did not return the identity’s public key. Update Atomic and try again.');
    }
    this.keys.set(identity, shown.public_key);
    return shown.public_key;
  }

  private async mint(audience: string, identity: string, key: string, retry = true): Promise<string> {
    const publicKey = await this.publicKey(identity);
    const issued = Math.floor(this.now() / 1000), expires = issued + tokenLifetimeSeconds;
    const signing = `${base64url(JSON.stringify({ alg: 'EdDSA', typ: 'JWT', kid: publicKey }))}.${base64url(JSON.stringify({
      sub: publicKey, iat: issued, exp: expires, jti: randomUUID(), aud: audience }))}`;
    const signed = parse(await this.cli(['identity', 'sign', '--identity', identity, '--no-color'], signing), 'a signature');
    if (signed.public_key !== publicKey) {
      // The identity's key changed since it was read. Never send a token whose key and signature disagree.
      this.keys.delete(identity);
      if (retry) return this.mint(audience, identity, key, false);
      throw new ServerIdentityError('The identity changed while signing. Try again.');
    }
    const signature = typeof signed.signature === 'string' ? Buffer.from(signed.signature, 'base64') : Buffer.alloc(0);
    if (signed.alg !== 'ed25519' || signature.length !== 64) {
      throw new ServerIdentityError('Atomic returned a signature this version of Sherpa cannot use. Update Atomic and try again.');
    }
    const token = `${signing}.${base64url(signature)}`;
    this.tokens.set(key, { token, expires });
    return token;
  }
}

/** Never falls back to another `atomic` on PATH: `executable` comes from the selected runtime. */
export function atomicCli(executable: string, cwd: string, timeoutMs = 15_000): AtomicCli {
  return (args, input) => {
    const { promise, resolve, reject } = Promise.withResolvers<string>();
    const child = execFile(executable, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: timeoutMs, maxBuffer: 256 * 1024 },
      (error, stdout, stderr) => {
        if (!error) { resolve(stdout); return; }
        if (error.killed) {
          reject(new ServerIdentityError('Atomic timed out while reading or signing with this identity. Try again.'));
          return;
        }
        // Never fall back to error.message: Node prefixes it with the full command line. The CLI reports a
        // missing identity on stdout with a zero exit in some versions, and on stderr otherwise.
        const detail = (stderr || stdout || '').replace(/\u001b\[[0-9;]*m/g, '').trim().split(/\r?\n/)[0] ?? '';
        reject(new ServerIdentityError(detail ? `Atomic could not read or sign with this identity: ${detail}`
          : 'Atomic could not read or sign with this identity. Check the Atomic installation and try again.'));
      });
    child.stdin?.on('error', () => undefined); // The process may exit before reading; its own error is reported above.
    child.stdin?.end(input ?? '');
    return promise;
  };
}
