// Explicit local testing pipeline. Never publishes, installs an editor extension,
// changes runtime registration, edits source manifests, or invokes Git.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { cp, copyFile, mkdir, readFile, readdir, rename, stat, symlink, writeFile } from 'node:fs/promises';
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: Object.fromEntries([
  'atomic-root', 'sdk-root', 'output', 'base-revision', 'probe-root', 'native-build-dir', 'cli-source-snapshot'
].map(key => [key, { type: 'string' }])) });
for (const key of ['atomic-root', 'sdk-root', 'output', 'base-revision']) {
  if (!values[key]) throw new Error(`Missing --${key}`);
}
if (!/^[a-f0-9]{40}$/.test(values['base-revision'])) throw new Error('Supply the disclosed 40-hex base/reference revision');
const atomicRoot = resolve(values['atomic-root']), sdkRoot = resolve(values['sdk-root']);
const sherpaRoot = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(values.output);
for (const root of [atomicRoot, sdkRoot, sherpaRoot]) {
  const path = relative(root, output);
  const inside = !isAbsolute(path) && path !== '..' && !path.startsWith(`..${sep}`);
  if (inside && !(root === sherpaRoot && path.split(sep)[0] === 'releases')) {
    throw new Error('Output must be outside source trees, or under Sherpa releases/');
  }
}
const sdkVersion = '0.1.2-sync-identity.2', extensionVersion = '0.1.4';
const createdAt = new Date().toISOString();
const run = (command, args, cwd, env = process.env) => execFileSync(command, args, { cwd, env, stdio: 'inherit' });
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const saveJson = (path, value) => writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}
const exists = path => stat(path).then(() => true, error => { if (error.code === 'ENOENT') return false; throw error; });
const excluded = new Set(['.git', '.atomic', '.vault', 'node_modules', 'target', 'dist', 'releases', '.vscode', '.idea', '.DS_Store', '.npmrc', '.netrc', '.pypirc']);
async function sourceCopy(source, destination) {
  const include = path => {
    const parts = relative(source, path).split(sep);
    if (source === sdkRoot && parts[0] === 'native') return false;
    return !parts.some(part => excluded.has(part) || part.startsWith('.env'));
  };
  await mkdir(destination, { recursive: true });
  // Copy selected children rather than the root: fs.cp rejects a destination
  // under the source before applying its filter, even though releases/ is excluded.
  for (const entry of await readdir(source)) {
    const path = join(source, entry);
    if (include(path)) await cp(path, join(destination, entry), { recursive: true, filter: include });
  }
}
async function dependencies(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (entry.name === '@atomicdotdev') {
      await dependencies(join(source, entry.name), join(destination, entry.name));
      continue;
    }
    if (entry.name === 'nodeatomic' && basename(destination) === '@atomicdotdev') continue;
    const target = join(destination, entry.name);
    if (!await exists(target)) await symlink(join(source, entry.name), target, 'junction');
  }
}
async function snapshot(root) {
  const files = [];
  async function visit(directory) {
    for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      if (root === sdkRoot && directory === root && entry.name === 'native') continue;
      if (excluded.has(entry.name) || entry.name.startsWith('.env')) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await visit(path);
      else if (entry.isFile()) {
        files.push({ path: relative(root, path), sha256: await hashFile(path) });
      }
    }
  }
  await visit(root);
  return { recordedHead: JSON.parse(execFileSync('atomic', ['log', '-n', '1', '-f', 'json', '--full-hash'], { cwd: root, encoding: 'utf8' })),
    workingStatus: execFileSync('atomic', ['status', '-s'], { cwd: root, encoding: 'utf8' }), files };
}

// A new directory is mandatory: never overwrite mapped runtimes or prior builds.
await mkdir(output);
const staging = join(output, '.staging');
await mkdir(staging);
const sourceSnapshots = { atomic: await snapshot(atomicRoot), nodeatomic: await snapshot(sdkRoot), sherpa: await snapshot(sherpaRoot) };
await saveJson(join(output, 'source-snapshots.json'), sourceSnapshots);
const sourceSnapshotSha256 = sha(await readFile(join(output, 'source-snapshots.json')));

const buildDirectory = values['native-build-dir'] ? resolve(values['native-build-dir']) : join(atomicRoot, 'target', 'release');
const cli = join(buildDirectory, 'atomic');
const cliVersion = execFileSync(cli, ['--version'], { encoding: 'utf8' }).trim();
if (cliVersion !== 'atomic 0.23.1') throw new Error(`Expected a release-mode 0.23.1 CLI, got ${cliVersion}`);
const runtimeName = 'atomic-runtime-0.23.1-sync-identity-macos-arm64-local';
const runtimeDirectory = join(output, runtimeName);
const { packageRuntime } = await import(pathToFileURL(join(atomicRoot, 'libatomic/scripts/package-runtime.mjs')).href);
const runtime = packageRuntime({ target: 'aarch64-apple-darwin', buildDir: buildDirectory,
  outputDir: runtimeDirectory, version: '0.23.1', revision: values['base-revision'] });
await copyFile(cli, join(runtimeDirectory, 'atomic'));
let cliSourceSnapshotSha256;
if (values['cli-source-snapshot']) {
  const cliSnapshot = resolve(values['cli-source-snapshot']);
  cliSourceSnapshotSha256 = await hashFile(cliSnapshot);
  await copyFile(cliSnapshot, join(runtimeDirectory, 'cli-source-snapshot.json'));
}
await saveJson(join(runtimeDirectory, 'local-build.json'), {
  local: true, createdAt, cliVersion, baseRevisionOnly: true,
  referenceRevision: values['base-revision'], sourceSnapshotSha256,
  cliSha256: sha(await readFile(join(runtimeDirectory, 'atomic'))),
  cliSourceSnapshotSha256,
  cliReused: Boolean(cliSourceSnapshotSha256),
  portability: 'Local workstation test only; no minimum macOS or clean-machine portability is asserted.',
  note: 'Unpublished local source snapshot, not a clean public release of the reference revision.'
});
const env = { ...process.env, ATOMIC_RUNTIME_DIR: runtimeDirectory, ATOMIC_BIN: join(runtimeDirectory, 'atomic'), VSIX_PRE_RELEASE: 'true' };
delete env.LIBATOMIC_ADDON;

const sdkStage = join(staging, 'nodeatomic');
await sourceCopy(sdkRoot, sdkStage);
await symlink(join(sdkRoot, 'node_modules'), join(sdkStage, 'node_modules'), 'junction');
const sdkPackage = await json(join(sdkStage, 'package.json'));
Object.assign(sdkPackage, { name: '@atomicdotdev/nodeatomic', version: sdkVersion, private: true });
await saveJson(join(sdkStage, 'package.json'), sdkPackage);
const sdkLock = await json(join(sdkStage, 'package-lock.json'));
sdkLock.name = sdkLock.packages[''].name = sdkPackage.name;
sdkLock.version = sdkLock.packages[''].version = sdkVersion;
await saveJson(join(sdkStage, 'package-lock.json'), sdkLock);
run('npm', ['run', 'build'], sdkStage, env);
await saveJson(join(sdkStage, 'dist/release-provenance.json'), {
  schemaVersion: 1, local: true, createdAt, sdk: { name: sdkPackage.name, version: sdkVersion },
  producer: { ...runtime, baseRevisionOnly: true }, sourceSnapshotSha256,
  compatibility: 'Exact descriptor; requires the matched local runtime. Not a public SDK release.'
});
run('node', ['--test', ...((await readdir(join(sdkStage, 'test'))).filter(name => name.endsWith('.test.mjs')).map(name => join('test', name)))], sdkStage, env);
const packed = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', output], { cwd: sdkStage, env, encoding: 'utf8' }))[0];
if (packed.filename !== basename(packed.filename)) throw new Error('Unsafe npm pack filename');
const sdkTarball = join(output, packed.filename);

const sherpaStage = join(staging, 'sherpa');
await sourceCopy(sherpaRoot, sherpaStage);
await dependencies(join(sherpaRoot, 'node_modules'), join(sherpaStage, 'node_modules'));
await dependencies(join(sdkRoot, 'node_modules'), join(sherpaStage, 'node_modules'));
await mkdir(join(sherpaStage, 'node_modules/@atomicdotdev'), { recursive: true });
const unpack = join(staging, 'sdk-unpack');
await mkdir(unpack);
run('tar', ['-xzf', sdkTarball, '-C', unpack], sherpaStage);
await rename(join(unpack, 'package'), join(sherpaStage, 'node_modules/@atomicdotdev/nodeatomic'));
const pkg = await json(join(sherpaStage, 'package.json'));
pkg.version = extensionVersion;
pkg.displayName = `${pkg.displayName} (Local Sync Test)`;
pkg.dependencies['@atomicdotdev/nodeatomic'] = sdkVersion;
await saveJson(join(sherpaStage, 'package.json'), pkg);
// Keep shipped documentation honest: this SDK was built locally, not obtained
// from the published 0.1.1 tarball described by the stable source notices.
const noticesPath = join(sherpaStage, 'THIRD_PARTY_NOTICES.md');
const notices = await readFile(noticesPath, 'utf8');
const start = notices.indexOf('## @atomicdotdev/nodeatomic');
const end = notices.indexOf('\n## ', start + 1);
if (start < 0 || end < 0) throw new Error('Cannot identify the SDK notice section safely');
await writeFile(noticesPath, `${notices.slice(0, start)}## @atomicdotdev/nodeatomic

This local test bundle contains the private @atomicdotdev/nodeatomic@${sdkVersion}
package built from the local nodeatomic checkout. It is not the published 0.1.1
registry package. Copyright 2025-2026 Atomic Software, Co.

The local SDK tarball integrity, actual producer descriptor/library checksums,
source snapshot digest and exact-descriptor compatibility limitation are recorded
in dist/nodeatomic/release-provenance.json and the test bundle manifest. The source
SDK offers MIT OR Apache-2.0; this distribution uses its Apache-2.0 option, with
the full text included in THIRD_PARTY_APACHE_LICENSE.txt. Sherpa remains MIT.
The matched native runtime is distributed separately from this universal VSIX.
${notices.slice(end)}`);
const readmePath = join(sherpaStage, 'README.md');
await writeFile(readmePath, `> **Local test build ${extensionVersion}.** This unpublished pre-release bundles the private SDK ${sdkVersion} and requires its matched local Atomic 0.23.1 runtime. It does not use the published SDK's multi-version compatibility policy. Stable release/dependency instructions below describe the normal source project, not this local test package. Use the test bundle's installation and rollback README.\n\n${await readFile(readmePath, 'utf8')}`);
const lock = await json(join(sherpaStage, 'package-lock.json'));
lock.version = lock.packages[''].version = extensionVersion;
lock.packages[''].dependencies['@atomicdotdev/nodeatomic'] = sdkVersion;
lock.packages['node_modules/@atomicdotdev/nodeatomic'] = {
  version: sdkVersion, resolved: pathToFileURL(sdkTarball).href, integrity: packed.integrity,
  dependencies: sdkPackage.dependencies, engines: sdkPackage.engines, license: sdkPackage.license
};
await saveJson(join(sherpaStage, 'package-lock.json'), lock);
if (await exists(join(sherpaRoot, 'webview/node_modules'))) {
  await symlink(join(sherpaRoot, 'webview/node_modules'), join(sherpaStage, 'webview/node_modules'), 'junction');
}
run('npm', ['run', 'typecheck'], sherpaStage, env);
run('npm', ['run', 'test:atomic'], sherpaStage, env);
run('npm', ['run', 'build'], sherpaStage, env);
run('node', ['scripts/atomicCompatibilityNativeSmoke.mjs', '--reviews'], sherpaStage, env);
run('node', ['scripts/package-universal.mjs'], sherpaStage, env);
const vsix = join(output, `atomic-sherpa-${extensionVersion}-sync-identity-local.vsix`);
await copyFile(join(sherpaStage, 'releases', `atomic-sherpa-${extensionVersion}.vsix`), vsix);
run('node', ['scripts/verify-universal-vsix.mjs', vsix], sherpaStage, env);
if (values['probe-root']) {
  const probe = `import assert from 'node:assert/strict'; const m=await import(${JSON.stringify(pathToFileURL(join(sherpaStage, 'dist/nodeatomic/index.mjs')).href)}); const r=await m.openRepository(${JSON.stringify(resolve(values['probe-root']))}); r.requireReviewSupport(); const p=await r.previewSyncIdentity({remote:'origin',interactiveUser:true}); assert.ok(p.identityName); assert.equal(p.interactiveUser,true); assert.equal(p.identityType,'user'); console.log(JSON.stringify({identity:p.identityName,source:p.source,status:p.status,interactiveUser:p.interactiveUser,previewOnly:true}));`;
  run('node', ['--input-type=module', '-e', probe], sherpaStage, env);
}
run('tar', ['-czf', join(output, `${runtimeName}.tgz`), '-C', output, runtimeName], output);
await saveJson(join(output, 'test-release.json'), {
  local: true, createdAt, platform: 'darwin/arm64', runtimeVersion: runtime.version,
  sdkVersion, extensionVersion, preRelease: true, sourceSnapshotSha256,
  sdkIntegrity: packed.integrity, runtimeDirectory, sdkTarball, vsix,
  cliSourceSnapshotSha256,
  activeInstallationChanged: false,
  limitation: 'SDK is exact-descriptor pinned; use this matched runtime. Stable source manifests and runtime registration were not modified.'
});
await writeFile(join(output, 'README.md'), `# Local sync-identity test release

Unpublished macOS ARM64 workstation test build, created ${createdAt}.
Runtime/CLI: 0.23.1 (release-mode); SDK: ${sdkVersion}; Sherpa: ${extensionVersion} pre-release.
Use this matched set. The local SDK requires the exact runtime descriptor, not arbitrary installed Atomic versions.
This is not a public release or a claim of clean-machine/minimum-macOS compatibility; Homebrew-linked native dependencies may require this workstation. No installation, runtime registration, credentials, grants, or production remote was changed.

## Files

- ${basename(vsix)}: universal JS-only extension; SDK is already bundled.
- ${runtimeName}.tgz: CLI, Node-enabled library, checksum manifest and local build disclosure.
- ${packed.filename}: optional SDK tarball; no separate SDK installation is needed to test the VSIX.
- source-snapshots.json: Atomic recorded heads, working status and hashes of the actual build sources.
- test-release.json and SHA256SUMS: version pairing and artifact checksums.

The runtime manifest's revision is only the disclosed reference/base revision. These sources include local changes; local-build.json and source-snapshots.json identify that fact and the actual snapshot. They are not represented as a clean public build of that revision.
${cliSourceSnapshotSha256 ? '\nThis refresh reuses the compatible, previously tested 0.23.1 CLI; its prior source snapshot is included separately as runtime/cli-source-snapshot.json and identified in local-build.json. The updated native library, SDK and UI implement the new interactive-user default; CLI/agent selection behavior is intentionally unchanged.\n' : ''}

## Install and launch (you run these commands)

1. Fully quit Catalyst, including other windows/background instances, so it unloads the previous native library.
2. In Catalyst, use Extensions: Install from VSIX and choose the VSIX above, then quit again. Alternatively use your Catalyst CLI with --install-extension and --force. Keep your prior VSIX for rollback.
3. Launch Catalyst from a terminal with the matched runtime explicitly selected. For this workstation:

    ATOMIC_RUNTIME_DIR="${runtimeDirectory}" ATOMIC_BIN="${join(runtimeDirectory, 'atomic')}" \\
      "/Users/leefaus/Projects/vscodium/VSCode-darwin-arm64/Catalyst.app/Contents/Resources/app/bin/catalyst" \\
      "/Users/leefaus/Projects/atomic-skills"

Do not delete/move the expanded runtime folder while testing. Launching from the Dock without these variables uses the old registered runtime; this exact-pinned SDK will correctly reject a mismatched runtime. You can extract the runtime archive elsewhere and adjust both paths instead. Nothing in this bundle activates a runtime globally.

## Test the identity confirmation

Run Atomic: Push View, choose the view and origin. The identity step should be one editable input prefilled with the server's user identity (continuouslee for this setup), not the reviewer agent. Edit that same field to override for this operation. Invalid names/revoked agents show inline validation errors. Escape cancels safely; Enter validates and immediately proceeds with the push, with no second confirmation picker. Only press Enter if you intend to publish. Clearing the field uses the displayed user default. Per-operation overrides are not remembered, and CLI/agent behavior is unchanged. Local validation or a no-op push is not proof of server write permission.

## Rollback

Fully quit Catalyst. Reinstall your prior Sherpa VSIX if you replaced it, then launch Catalyst without ATOMIC_RUNTIME_DIR/ATOMIC_BIN overrides (or with your prior explicit values). The machine's original runtime registration was not changed. This identity input saves no per-operation override; preferences from older test UIs are left untouched but ignored. Do not change/revoke/renew any identity or grant to undo this test.
`);
const artifacts = [packed.filename, `${runtimeName}.tgz`, basename(vsix), 'source-snapshots.json', 'test-release.json', 'README.md'];
const checksums = [];
for (const name of artifacts) checksums.push(`${await hashFile(join(output, name))}  ${name}`);
await writeFile(join(output, 'SHA256SUMS'), `${checksums.join('\n')}\n`);
console.log(`Local test release ready: ${output}`);
