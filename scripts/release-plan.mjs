import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

// Read the selected tag, never the dispatch branch's potentially newer manifest.
const tag = process.env.RELEASE_TAG;
assert.match(tag ?? '', /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/, 'Select an existing version tag, such as 0.1.1 or v0.1.1');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe' }).trim();
const revision = git('rev-parse', '--verify', `refs/tags/${tag}^{commit}`);
assert.equal(
  spawnSync('git', ['merge-base', '--is-ancestor', revision, 'refs/remotes/origin/release']).status,
  0,
  'The release tag must point to a commit on origin/release',
);
const pkg = JSON.parse(git('show', `${revision}:package.json`));
const lock = JSON.parse(git('show', `${revision}:package-lock.json`));
assert.equal(pkg.publisher, 'atomicdotdev', 'Unexpected Open VSX namespace');
assert.equal(pkg.name, 'atomic-sherpa', 'Unexpected extension name');
assert.equal(tag.replace(/^v/, ''), pkg.version, 'Release tag must match package.json');
assert.equal(lock.version, pkg.version, 'Lockfile version must match package.json');
assert.equal(lock.packages?.['']?.version, pkg.version, 'Lockfile root version must match package.json');
const plan = { tag, revision, version: pkg.version, vsix: `releases/${pkg.name}-${pkg.version}.vsix` };
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(plan).map(([key, value]) => `${key}=${value}\n`).join(''));
}
console.log(JSON.stringify(plan, null, 2));
