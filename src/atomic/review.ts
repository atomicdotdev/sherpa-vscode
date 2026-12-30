import { execFile } from 'node:child_process';
import { constants } from 'node:fs';
import { access, mkdtemp, readFile, realpath, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const maxReportBytes = 64 * 1024 * 1024;
export type ReviewRuntime = { path: string };
export type ReviewRunner = (executable: string, args: string[], root: string) => Promise<{ stdout: string; stderr: string }>;
export type PublishedReview = { intent: string; path: string; subject: string; reportHash: string };

/** Publishing and the offline HTML renderer are CLI-only, not generateReview fallbacks. */
export function reviewArguments(view: string): string[] {
  if (typeof view !== 'string' || !view.trim() || view.includes('\0')) throw new Error('Select an Atomic view to review.');
  // Equals syntax keeps a view beginning with a dash from becoming a CLI option.
  return ['review', 'publish', `--view=${view}`, '--json', '--no-color'];
}

export function reviewHtmlArguments(view: string, output: string): string[] {
  reviewArguments(view);
  return ['review', `--view=${view}`, '--html', '--no-open', '--no-color', '--output', output];
}

/** Never select another CLI from PATH after nodeatomic has selected its runtime. */
export async function reviewExecutable(runtime: ReviewRuntime, feature = 'Review'): Promise<string> {
  if (!path.isAbsolute(runtime.path)) throw new Error('Atomic returned a non-absolute runtime path.');
  const executable = path.join(path.dirname(await realpath(runtime.path)), process.platform === 'win32' ? 'atomic.exe' : 'atomic');
  try {
    if (!(await stat(executable)).isFile()) throw new Error('not a regular file');
    await access(executable, process.platform === 'win32' ? constants.F_OK : constants.X_OK);
  } catch {
    throw new Error(`${feature} requires the Atomic CLI beside the selected library: ${executable}. Install a complete matching Atomic runtime; Sherpa will not use a different CLI from PATH.`);
  }
  return executable;
}

const run: ReviewRunner = async (executable, args, root) => {
  try {
    return await execute(executable, args, { cwd: root, encoding: 'utf8', windowsHide: true,
      timeout: 120_000, maxBuffer: 1024 * 1024 });
  } catch (error) {
    const failure = error as Error & { stderr?: string; stdout?: string };
    throw new Error(`Atomic review did not complete. ${failure.stderr?.trim() || failure.stdout?.trim() || failure.message} Check the review queue before retrying; publication may already have persisted an intent.`);
  }
};

/** Legacy explicit publisher, NOT a per-draft get-or-create operation.
 * The producer currently matches exact evidence hashes and can create duplicate
 * review work as report context changes. Never wire this to opening/reopening a
 * dashboard; use native stored-subject lookup in reviewReuse.ts instead.
 */
export async function publishViewReview(root: string, view: string, runtime: ReviewRuntime,
  runner: ReviewRunner = run): Promise<{ html: string; review: PublishedReview; diagnostics: string }> {
  if (!path.isAbsolute(root)) throw new Error('Review requires a local absolute repository root.');
  reviewArguments(view); // Validate before probing installation or making files.
  const executable = await reviewExecutable(runtime);
  const directory = await mkdtemp(path.join(tmpdir(), 'sherpa-review-'));
  try {
    const output = path.join(directory, 'review.html');
    const published = await runner(executable, reviewArguments(view), root);
    let review: PublishedReview | undefined;
    try {
      const value = JSON.parse(published.stdout)?.review;
      if (!value || ['intent', 'path', 'subject', 'report_hash'].some((key) => typeof value[key] !== 'string' || !value[key])) {
        throw new Error('Atomic did not return a review intent identity. Update to a compatible CLI.');
      }
      review = { intent: value.intent, path: value.path, subject: value.subject, reportHash: value.report_hash };
      // The publisher rejects --html. This separate audit of the same view is
      // not represented as the retained publication report's exact bytes.
      const result = await runner(executable, reviewHtmlArguments(view, output), root);
      const info = await stat(output);
      if (!info.isFile() || info.size === 0 || info.size > maxReportBytes) {
        throw new Error('Expected a non-empty HTML report no larger than 64 MiB.');
      }
      const html = await readFile(output, 'utf8');
      if (!/^\s*<!doctype html>/i.test(html) || !/<html\b/i.test(html)) throw new Error('Atomic did not produce an HTML document.');
      return { html, review, diagnostics: [`Created review intent ${review.intent} (${review.path}); retained report ${review.reportHash}`,
        published.stderr.trim(), result.stdout.trim(), result.stderr.trim()].filter(Boolean).join('\n') };
    } catch (error) {
      // Publishing may already have persisted an intent; do not retry or delete it.
      throw new Error(`Review publisher finished${review ? ` (${review.intent})` : ''}, but its HTML could not be loaded. Check the review queue before retrying: ${String(error)}`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
