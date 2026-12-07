import { expect, test } from 'bun:test';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const helper = fileURLToPath(new URL('./release-plan.mjs', import.meta.url));

function withRepository(run) {
  const root = mkdtempSync(join(tmpdir(), 'sherpa-release-plan-'));
  const output = join(root, 'github-output');
  const globalConfig = join(root, 'gitconfig');
  writeFileSync(globalConfig, '');
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  Object.assign(env, {
    GIT_CONFIG_GLOBAL: globalConfig, GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Release test', GIT_AUTHOR_EMAIL: 'release-test@example.invalid',
    GIT_COMMITTER_NAME: 'Release test', GIT_COMMITTER_EMAIL: 'release-test@example.invalid',
    GITHUB_OUTPUT: output,
  });
  const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8', stdio: 'pipe' }).trim();
  const writeJson = (file, value) => writeFileSync(join(root, file), JSON.stringify(value));
  const pkg = { name: 'atomic-sherpa', publisher: 'atomicdotdev', version: '1.2.3' };
  const lock = { version: '1.2.3', packages: { '': { version: '1.2.3' } } };
  const commit = () => { git('add', 'package.json', 'package-lock.json'); git('commit', '-m', 'Release fixture'); };
  const invoke = (tag) => spawnSync(process.execPath, [helper], {
    cwd: root, env: { ...env, RELEASE_TAG: tag }, encoding: 'utf8', timeout: 15_000,
  });
  try {
    git('init', '-b', 'release');
    git('config', 'core.autocrlf', 'false');
    writeJson('package.json', pkg);
    writeJson('package-lock.json', lock);
    commit();
    git('update-ref', 'refs/remotes/origin/release', 'HEAD');
    return run({ git, writeJson, pkg, lock, commit, invoke, output });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

for (const tag of ['1.2.3', 'v1.2.3']) {
  test(`release planner pins ${tag} to its annotated tag, not the newer dispatch manifest`, () => {
    withRepository((repo) => {
      const revision = repo.git('rev-parse', 'HEAD');
      repo.git('tag', '-a', tag, '-m', 'Selected release');
      repo.pkg.version = '1.2.4';
      repo.writeJson('package.json', repo.pkg);
      repo.commit();
      repo.git('update-ref', 'refs/remotes/origin/release', 'HEAD');
      const result = repo.invoke(tag);
      expect(result.status).toBe(0);
      expect(Object.fromEntries(readFileSync(repo.output, 'utf8').trim().split('\n').map((line) => line.split('=')))).toEqual({
        tag, revision, version: '1.2.3', vsix: 'releases/atomic-sherpa-1.2.3.vsix',
      });
    });
  });
}

for (const mismatch of ['tag', 'lock-version', 'lock-root-version', 'publisher', 'name']) {
  test(`release planner refuses a mismatched ${mismatch} without emitting a publishable plan`, () => {
    withRepository((repo) => {
      if (mismatch === 'lock-version') repo.lock.version = '1.2.2';
      if (mismatch === 'lock-root-version') repo.lock.packages[''].version = '1.2.2';
      if (mismatch === 'publisher') repo.pkg.publisher = 'other-namespace';
      if (mismatch === 'name') repo.pkg.name = 'other-extension';
      repo.writeJson('package.json', repo.pkg);
      repo.writeJson('package-lock.json', repo.lock);
      if (mismatch !== 'tag') repo.commit();
      repo.git('update-ref', 'refs/remotes/origin/release', 'HEAD');
      const tag = mismatch === 'tag' ? '1.2.4' : '1.2.3';
      repo.git('tag', tag);
      expect(repo.invoke(tag).status).not.toBe(0);
      expect(existsSync(repo.output)).toBe(false);
    });
  });
}

test('release planner rejects an existing tag outside the release history', () => {
  withRepository((repo) => {
    repo.git('switch', '-c', 'unreviewed');
    repo.pkg.version = '1.2.4';
    repo.lock.version = repo.lock.packages[''].version = '1.2.4';
    repo.writeJson('package.json', repo.pkg);
    repo.writeJson('package-lock.json', repo.lock);
    repo.commit();
    repo.git('tag', '1.2.4');
    expect(repo.invoke('1.2.4').status).not.toBe(0);
    expect(existsSync(repo.output)).toBe(false);
  });
});

test('release planner refuses branch aliases and malformed tag/output injection', () => {
  withRepository((repo) => {
    repo.git('branch', '1.2.3');
    for (const tag of ['1.2.3', 'release', '--help', 'v01.2.3', 'v1.2.3\nrevision=other']) {
      expect(repo.invoke(tag).status).not.toBe(0);
      expect(existsSync(repo.output)).toBe(false);
    }
  });
});
