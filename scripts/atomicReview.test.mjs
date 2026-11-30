import { describe, expect, test } from 'bun:test';
import { chmod, mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { publishViewReview, reviewArguments, reviewHtmlArguments, reviewExecutable } from '../src/atomic/review.ts';

const report = '<!doctype html><html><head><title>Review</title></head><body>Recorded evidence</body></html>';
const publication = { review: { intent: 'TEST::1', path: 'intents/uid/intent.md', subject: 'urn:atomic:review-subject:test', report_hash: 'retained-hash' } };
const review = { intent: 'TEST::1', path: 'intents/uid/intent.md', subject: 'urn:atomic:review-subject:test', reportHash: 'retained-hash' };
const published = { stdout: JSON.stringify(publication), stderr: '' };
async function fixture(check) {
  const directory = await realpath(await mkdtemp(path.join(tmpdir(), 'sherpa-review-test-')));
  try {
    const install = path.join(directory, 'install');
    const root = path.join(directory, 'repository with spaces');
    await mkdir(install); await mkdir(root);
    const runtime = { path: path.join(install, 'libatomic.node') };
    const executable = path.join(install, process.platform === 'win32' ? 'atomic.exe' : 'atomic');
    await writeFile(runtime.path, 'test library');
    await writeFile(executable, 'test CLI'); await chmod(executable, 0o755);
    await check({ root, runtime, executable });
  } finally { await rm(directory, { recursive: true, force: true }); }
}

describe('Atomic view review publisher', () => {
  test('pins exactly the selected view and never approves, signs, opens a browser or uses a shell', () => {
    expect(reviewArguments('-draft; $(touch /bad) "quoted"')).toEqual([
      'review', 'publish', '--view=-draft; $(touch /bad) "quoted"', '--json', '--no-color'
    ]);
    expect(reviewHtmlArguments('-draft', '/temporary/report.html')).toEqual([
      'review', '--view=-draft', '--html', '--no-open', '--no-color', '--output', '/temporary/report.html'
    ]);
    for (const view of ['', ' ', 'bad\0view', undefined]) expect(() => reviewArguments(view)).toThrow('Select');
  });

  test('uses only the CLI beside the selected native library', () => fixture(async ({ runtime, executable }) => {
    expect(await reviewExecutable(runtime)).toBe(executable);
    await rm(executable);
    await expect(reviewExecutable(runtime)).rejects.toThrow('will not use a different CLI from PATH');
    await expect(reviewExecutable({ path: './relative.node' })).rejects.toThrow('non-absolute');
  }));

  test('reads the emitted HTML and removes only its temporary output', () => fixture(async ({ root, runtime, executable }) => {
    let output, calls = 0;
    const result = await publishViewReview(root, 'inactive draft', runtime, async (cli, args, cwd) => {
      expect(cli).toBe(executable); expect(cwd).toBe(root);
      calls++;
      if (args[1] === 'publish') { expect(args[2]).toBe('--view=inactive draft'); return published; }
      expect(args[1]).toBe('--view=inactive draft');
      output = args.at(-1);
      expect(path.dirname(output).startsWith(root)).toBe(false);
      await writeFile(output, report);
      return { stdout: '', stderr: 'Recorded sources only\n' };
    });
    expect(calls).toBe(2);
    expect(result).toEqual({ html: report, review, diagnostics: 'Created review intent TEST::1 (intents/uid/intent.md); retained report retained-hash\nRecorded sources only' });
    await expect(stat(output)).rejects.toThrow();
    expect(await readFile(runtime.path, 'utf8')).toBe('test library');
  }));

  test('propagates failures without retries and still cleans temporary files', () => fixture(async ({ root, runtime }) => {
    let calls = 0;
    await expect(publishViewReview(root, 'draft', runtime, async (_cli, args) => {
      calls++; throw new Error('linked intent is not needs-review');
    })).rejects.toThrow('not needs-review');
    expect(calls).toBe(1);
  }));

  test('rejects missing, empty, oversized and non-HTML output without retrying publication', () => fixture(async ({ root, runtime }) => {
    for (const content of [undefined, '', '{"review":"not HTML"}', '<!doctype html><html>' + ' '.repeat(64 * 1024 * 1024)]) {
      await expect(publishViewReview(root, 'draft', runtime, async (_cli, args) => {
        if (args[1] === 'publish') return published;
        if (content !== undefined) await writeFile(args.at(-1), content);
        return { stdout: '', stderr: '' };
      })).rejects.toThrow('Check the review queue before retrying');
    }
  }));

  test('does not render or republish after an invalid publication response', () => fixture(async ({ root, runtime }) => {
    let calls = 0;
    await expect(publishViewReview(root, 'draft', runtime, async () => {
      calls++; return { stdout: '{}', stderr: '' };
    })).rejects.toThrow('review intent identity');
    expect(calls).toBe(1);
  }));

  test('preserves the created intent identity and cleans partial HTML after renderer failure', () => fixture(async ({ root, runtime }) => {
    let output, publications = 0;
    await expect(publishViewReview(root, 'draft', runtime, async (_cli, args) => {
      if (args[1] === 'publish') { publications++; return published; }
      output = args.at(-1);
      await writeFile(output, 'partial report');
      throw new Error('renderer failed');
    })).rejects.toThrow('Review publisher finished (TEST::1)');
    expect(publications).toBe(1);
    await expect(stat(path.dirname(output))).rejects.toThrow();
  }));
});
