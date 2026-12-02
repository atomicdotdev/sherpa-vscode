import { spawnSync } from 'node:child_process';
import { accessSync, constants, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function hasRuntimeOverride(env = process.env) {
  return Boolean(env.ATOMIC_RUNTIME_DIR || env.LIBATOMIC_ADDON || env.ATOMIC_BIN);
}

function findNodeExecutable() {
  const name = process.platform === 'win32' ? 'node.exe' : 'node';
  for (const directory of (process.env.PATH ?? '').split(delimiter)) {
    if (!directory) continue;
    const candidate = join(directory, name);
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      // Try the next PATH entry.
    }
  }
  return name;
}

/** Separate Node processes keep discovery/cache state isolated and ensure an
 * extracted JS bundle works without node_modules or its original checkout. */
export async function smokeRuntime(url, { native = hasRuntimeOverride(), env = process.env } = {}) {
  const node = process.versions.bun ? findNodeExecutable() : process.execPath;
  const run = (source, childEnv) => {
    const result = spawnSync(node, ['--input-type=module', '-e', source], {
      env: childEnv, encoding: 'utf8', timeout: 30_000,
    });
    if (result.error || result.status !== 0) {
      throw new Error(`nodeatomic Node smoke failed: ${result.error?.message ?? result.stderr ?? result.signal}`);
    }
  };
  const entry = JSON.stringify(url.href);
  const imports = `
    import assert from 'node:assert/strict';
    const m = await import(${entry});
    assert.equal(typeof m.openRepository, 'function');
    assert.equal(typeof m.call, 'function');
    assert.equal(typeof m.AtomicRuntimeError, 'function', 'Consumer needs the installed-runtime loader');
    assert.ok(m.proto.StatusRequest.encode({}).finish() instanceof Uint8Array);
  `;
  // The installer registers its runtime in HOME/XDG state, which nodeatomic
  // intentionally consults before PATH. Give the missing-runtime check its own
  // state directory so an installed Atomic cannot satisfy the assertion.
  const isolatedState = mkdtempSync(join(tmpdir(), 'atomic-runtime-smoke-'));
  try {
    const isolatedEnv = {
      ...env,
      HOME: isolatedState,
      USERPROFILE: isolatedState,
      XDG_STATE_HOME: isolatedState,
      PATH: isolatedState,
      Path: isolatedState
    };
    delete isolatedEnv.ATOMIC_RUNTIME_DIR;
    delete isolatedEnv.LIBATOMIC_ADDON;
    delete isolatedEnv.ATOMIC_BIN;
    run(`${imports}
      await assert.rejects(m.call('/atomic.Unknown/Unknown', new Uint8Array()), e =>
        e instanceof m.AtomicRuntimeError &&
        ['ATOMIC_RUNTIME_NOT_FOUND', 'ATOMIC_UNSUPPORTED_PLATFORM', 'ATOMIC_NODE_API_UNSUPPORTED'].includes(e.code));
    `, isolatedEnv);
  } finally {
    rmSync(isolatedState, { recursive: true, force: true });
  }
  if (native) {
    run(`${imports}
      const { mkdtempSync, rmSync } = await import('node:fs');
      const { tmpdir } = await import('node:os');
      const { join } = await import('node:path');
      const scratch = mkdtempSync(join(tmpdir(), 'atomic-dispatch-smoke-'));
      try {
        await assert.rejects(m.openRepository(join(scratch, 'absent')),
          e => !(e instanceof m.AtomicRuntimeError) && e.code === 'GenericFailure');
        await assert.rejects(m.call('/atomic.Unknown/Unknown', new Uint8Array()),
          e => e instanceof m.AtomicRuntimeError && e.code === 'ATOMIC_RUNTIME_CONTRACT');
      } finally { rmSync(scratch, { recursive: true, force: true }); }
    `, env);
  }
  console.log(`nodeatomic smoke passed: lazy import/codecs, missing-runtime rejection${native ? ', installed native dispatch' : ' (native dispatch not requested)'}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await smokeRuntime(new URL('../dist/nodeatomic/index.mjs', import.meta.url), {
    native: process.argv.includes('--native') || hasRuntimeOverride(),
  });
}
