import { randomUUID } from 'node:crypto';
import * as vscode from 'vscode';
import { displayChangeHash } from '../shared/atomicHash';
import { MAX_DIFF_CACHE_BYTES, type RecordedFileDiff } from './fileDiff';
import { trackTelemetry } from '../telemetry';
const MAX_SNAPSHOTS = 256;

/** Immutable read-only documents for vscode.diff; never temp files on disk. */
export class AtomicDiffEditor implements vscode.TextDocumentContentProvider, vscode.Disposable {
  private readonly snapshots = new Map<string, { text: string; bytes: number; pending: boolean }>();
  private registration?: vscode.Disposable;
  private pendingReveal?: { disposable: vscode.Disposable; timer: ReturnType<typeof setTimeout> };
  private disposed = false;
  private bytes = 0;

  provideTextDocumentContent(uri: vscode.Uri): string {
    const snapshot = this.snapshots.get(uri.toString());
    if (!snapshot) throw new Error('Atomic diff snapshot expired. Open the file diff from Atomic again.');
    return snapshot.text;
  }

  async change(diff: RecordedFileDiff, hash: string, line?: number, endLine?: number, matchingWorkingFile?: vscode.Uri): Promise<void> {
    await this.open(diff, `${diff.path} · ${displayChangeHash(hash).slice(0, 12)} (before ↔ after)`, matchingWorkingFile, vscode.ViewColumn.Beside, line, endLine);
  }

  async workingCopy(diff: RecordedFileDiff, view: string, workingFile?: vscode.Uri): Promise<void> {
    await this.open(diff, `${diff.path} · Recorded (${view}) ↔ Working Copy`, workingFile, vscode.ViewColumn.Active);
  }

  reveal(editor: vscode.TextEditor, line: number, endLine?: number): void {
    if (this.disposed || !Number.isSafeInteger(line) || line < 1) return;
    const maxLine = Math.max(0, editor.document.lineCount - 1);
    const start = Math.min(Math.max(0, line - 1), maxLine);
    const end = Math.min(Math.max(start, (endLine && Number.isSafeInteger(endLine) && endLine >= line ? endLine : line) - 1), maxLine);
    const range = new vscode.Range(start, 0, end, editor.document.lineAt(end).text.length);
    editor.selection = new vscode.Selection(start, 0, start, 0);
    editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
  }

  private clearPendingReveal(): void {
    if (!this.pendingReveal) return;
    clearTimeout(this.pendingReveal.timer);
    this.pendingReveal.disposable.dispose();
    this.pendingReveal = undefined;
  }

  private revealWhenVisible(targetUri: vscode.Uri, fallbackUri: vscode.Uri, line: number, endLine?: number): void {
    this.clearPendingReveal();
    const target = targetUri.toString(), fallback = fallbackUri.toString();
    const findEditor = (editors: readonly vscode.TextEditor[] | undefined) => {
      if (!editors?.length) return undefined;
      const right = editors.find(e => e.document.uri.toString() === target);
      if (right && right.document.lineCount >= line) return right;
      return editors.find(e => e.document.uri.toString() === fallback) ?? right;
    };
    const immediate = findEditor(vscode.window?.visibleTextEditors);
    if (immediate) {
      this.reveal(immediate, line, endLine);
      return;
    }
    if (typeof vscode.window?.onDidChangeVisibleTextEditors !== 'function') return;
    const disposable = vscode.window.onDidChangeVisibleTextEditors((editors) => {
      const matched = findEditor(editors);
      if (!matched) return;
      this.clearPendingReveal();
      this.reveal(matched, line, endLine);
    });
    const timer = setTimeout(() => this.clearPendingReveal(), 1500);
    this.pendingReveal = { disposable, timer };
  }

  private async open(diff: RecordedFileDiff, title: string, workingFile: vscode.Uri | undefined, column: vscode.ViewColumn, line?: number, endLine?: number): Promise<void> {
    if (this.disposed || !vscode.workspace.isTrusted) throw new Error('Trust this workspace before opening an Atomic diff.');
    this.registration ??= vscode.workspace.registerTextDocumentContentProvider('atomic-diff', this);
    // For a newly added file navigated to a specific line, open the file directly
    // (using the real workspace file:// URI when bytes match) so the reviewer gets
    // full IDE features (Cmd-click, hover types) without an empty striped left pane.
    const addedSingleView = line !== undefined && diff.before === '' && diff.after !== '';
    const texts = addedSingleView ? (workingFile ? [] : [diff.after]) : workingFile ? [diff.before] : [diff.before, diff.after];
    const required = texts.reduce((total, text) => total + Buffer.byteLength(text, 'utf8'), 0);
    const open = new Set(vscode.workspace.textDocuments.map((doc) => doc.uri.toString()));
    for (const [id, snapshot] of this.snapshots) {
      if (this.bytes + required <= MAX_DIFF_CACHE_BYTES && this.snapshots.size + texts.length <= MAX_SNAPSHOTS) break;
      if (snapshot.pending || open.has(id)) continue;
      this.snapshots.delete(id); this.bytes -= snapshot.bytes;
    }
    if (this.bytes + required > MAX_DIFF_CACHE_BYTES || this.snapshots.size + texts.length > MAX_SNAPSHOTS) throw new Error('Close some Atomic diffs before opening more (32 MiB / 256 snapshot limit).');
    const token = randomUUID();
    const uris = texts.map((text, index) => {
      const side = addedSingleView ? 'after' : index === 0 ? 'before' : 'after';
      const uri = vscode.Uri.from({ scheme: 'atomic-diff', authority: 'snapshot', path: `/${token}/${side}/${diff.path}` });
      const bytes = Buffer.byteLength(text, 'utf8');
      this.snapshots.set(uri.toString(), { text, bytes, pending: true }); this.bytes += bytes;
      return uri;
    });
    try {
      const options: vscode.TextDocumentShowOptions = { preview: true, viewColumn: column };
      if (line && Number.isSafeInteger(line) && line >= 1 && typeof vscode.Range === 'function') {
        options.selection = new vscode.Range(line - 1, 0, line - 1, 0);
      }
      if (addedSingleView) {
        const targetUri = workingFile ?? uris[0];
        const editor = await vscode.window.showTextDocument(targetUri, options);
        if (!this.disposed && editor && line && Number.isSafeInteger(line) && line >= 1) {
          this.reveal(editor, line, endLine);
        }
      } else {
        const targetUri = workingFile ?? uris[1];
        await vscode.commands.executeCommand('vscode.diff', uris[0], targetUri, title, options);
        if (!this.disposed && line && Number.isSafeInteger(line) && line >= 1) {
          this.revealWhenVisible(targetUri, uris[0], line, endLine);
        }
      }
      if (!this.disposed && vscode.workspace.isTrusted) trackTelemetry('sherpa.file_diff_opened');
    }
    finally { uris.forEach((uri) => { const snapshot = this.snapshots.get(uri.toString()); if (snapshot) snapshot.pending = false; }); }
  }

  dispose(): void {
    this.disposed = true;
    this.clearPendingReveal();
    this.registration?.dispose();
    this.snapshots.clear();
    this.bytes = 0;
  }
}
