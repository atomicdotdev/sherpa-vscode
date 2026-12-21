import type { ReviewDiffHunk, ReviewDiffLine, ReviewFileDiff } from '../shared/review';
import type { RecordedFileDiff } from './fileDiff';

const MAX_DIFF_LINES = 1200;
const MAX_LINE_LEN = 1024;
const MAX_MYERS_D = 1500;

function splitLines(text: string): string[] {
  if (!text) return [];
  return text.endsWith('\n') ? text.slice(0, -1).split('\n') : text.split('\n');
}

function clipLine(text: string): string {
  return text.length > MAX_LINE_LEN ? text.slice(0, MAX_LINE_LEN) : text;
}

type DiffOp = { type: 'add' | 'del' | 'ctx'; oldLine?: number; newLine?: number; text: string };

function myersOps(oldLines: string[], newLines: string[]): DiffOp[] {
  const n = oldLines.length, m = newLines.length;
  let prefix = 0;
  while (prefix < n && prefix < m && oldLines[prefix] === newLines[prefix]) prefix++;
  let suffix = 0;
  while (suffix < n - prefix && suffix < m - prefix && oldLines[n - 1 - suffix] === newLines[m - 1 - suffix]) suffix++;
  const a = oldLines.slice(prefix, n - suffix);
  const b = newLines.slice(prefix, m - suffix);
  const ops: DiffOp[] = [];
  for (let i = 0; i < prefix; i++) ops.push({ type: 'ctx', oldLine: i + 1, newLine: i + 1, text: clipLine(oldLines[i]) });

  const na = a.length, nb = b.length;
  if (na === 0) {
    for (let j = 0; j < nb; j++) ops.push({ type: 'add', newLine: prefix + j + 1, text: clipLine(b[j]) });
  } else if (nb === 0) {
    for (let i = 0; i < na; i++) ops.push({ type: 'del', oldLine: prefix + i + 1, text: clipLine(a[i]) });
  } else {
    const maxD = Math.min(na + nb, MAX_MYERS_D);
    const offset = maxD;
    const v = new Int32Array(2 * maxD + 1);
    const trace: Int32Array[] = [];
    let foundD = -1;
    for (let d = 0; d <= maxD; d++) {
      trace.push(v.slice());
      for (let k = -d; k <= d; k += 2) {
        let x = (k === -d || (k !== d && v[k - 1 + offset] < v[k + 1 + offset]))
          ? v[k + 1 + offset]
          : v[k - 1 + offset] + 1;
        let y = x - k;
        while (x < na && y < nb && a[x] === b[y]) { x++; y++; }
        v[k + offset] = x;
        if (x >= na && y >= nb) { foundD = d; break; }
      }
      if (foundD >= 0) break;
    }
    if (foundD < 0) {
      for (let i = 0; i < na; i++) ops.push({ type: 'del', oldLine: prefix + i + 1, text: clipLine(a[i]) });
      for (let j = 0; j < nb; j++) ops.push({ type: 'add', newLine: prefix + j + 1, text: clipLine(b[j]) });
    } else {
      const middle: DiffOp[] = [];
      let x = na, y = nb;
      for (let d = foundD; d > 0; d--) {
        const prev = trace[d];
        const k = x - y;
        const prevK = (k === -d || (k !== d && prev[k - 1 + offset] < prev[k + 1 + offset])) ? k + 1 : k - 1;
        const prevX = prev[prevK + offset];
        const prevY = prevX - prevK;
        while (x > prevX && y > prevY) {
          middle.push({ type: 'ctx', oldLine: prefix + x, newLine: prefix + y, text: clipLine(a[x - 1]) });
          x--; y--;
        }
        if (x === prevX) {
          middle.push({ type: 'add', newLine: prefix + y, text: clipLine(b[y - 1]) });
          y--;
        } else {
          middle.push({ type: 'del', oldLine: prefix + x, text: clipLine(a[x - 1]) });
          x--;
        }
      }
      while (x > 0 && y > 0) {
        middle.push({ type: 'ctx', oldLine: prefix + x, newLine: prefix + y, text: clipLine(a[x - 1]) });
        x--; y--;
      }
      for (let i = middle.length - 1; i >= 0; i--) ops.push(middle[i]);
    }
  }
  for (let i = 0; i < suffix; i++) {
    ops.push({ type: 'ctx', oldLine: n - suffix + i + 1, newLine: m - suffix + i + 1, text: clipLine(oldLines[n - suffix + i]) });
  }
  return ops;
}

function buildHunks(ops: DiffOp[], context = 3): ReviewDiffHunk[] {
  const keep = new Array<boolean>(ops.length).fill(false);
  for (let i = 0; i < ops.length; i++) {
    if (ops[i].type !== 'ctx') {
      const lo = Math.max(0, i - context);
      const hi = Math.min(ops.length - 1, i + context);
      for (let k = lo; k <= hi; k++) keep[k] = true;
    }
  }
  const hunks: ReviewDiffHunk[] = [];
  let budget = MAX_DIFF_LINES;
  let i = 0;
  while (i < ops.length && budget > 0) {
    if (!keep[i]) { i++; continue; }
    const start = i;
    while (i < ops.length && keep[i]) i++;
    const slice = ops.slice(start, i);
    const firstOld = slice.find((o) => o.oldLine !== undefined)?.oldLine ?? 0;
    const firstNew = slice.find((o) => o.newLine !== undefined)?.newLine ?? 0;
    const oldCount = slice.filter((o) => o.oldLine !== undefined).length;
    const newCount = slice.filter((o) => o.newLine !== undefined).length;
    const lines: ReviewDiffLine[] = slice.slice(0, budget).map((o) => ({
      type: o.type,
      ...(o.oldLine !== undefined ? { oldLine: o.oldLine } : {}),
      ...(o.newLine !== undefined ? { newLine: o.newLine } : {}),
      text: o.text,
    }));
    budget -= lines.length;
    hunks.push({ header: `@@ -${firstOld},${oldCount} +${firstNew},${newCount} @@`, lines });
  }
  return hunks;
}

export function computeFileDiff(diff: RecordedFileDiff): ReviewFileDiff {
  const oldLines = splitLines(diff.before);
  const newLines = splitLines(diff.after);
  if (diff.before === diff.after) return { path: diff.path, added: 0, removed: 0, hunks: [] };
  const ops = myersOps(oldLines, newLines);
  let added = 0, removed = 0;
  for (const op of ops) {
    if (op.type === 'add') added++;
    else if (op.type === 'del') removed++;
  }
  return { path: diff.path, added, removed, hunks: buildHunks(ops, 3) };
}
