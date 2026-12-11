import { lstat, realpath } from 'node:fs/promises';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { decodePastedImageData, isPathInside, resolvePastedImagePath } from './imageSave';
import type { AgentReviewHandoffController } from '../agents/reviewHandoff';
import type { MarkdownCustomDocument } from './markdownCustomDocument';
import {
  EXTENSION_CONFIG_SECTION,
  LINE_NUMBERS_SETTING_KEY,
  CONTENT_MAX_WIDTH_SETTING_KEY,
  getReadOnlyEnabled,
  setReadOnlyEnabled,
  getContentMaxWidthEnabled,
  getLineNumbersEnabled,
  getOutlinePosition,
  getOutlineVisible,
  getRememberPositionLines,
  getThemeSettings,
  getVimKeybindings,
  getVimLeaderKey,
  getVimModeEnabled,
  getKeymapBindings,
  getUseVscodeThemeForCodeBlocks,
  getCodeBlockVscodeTheme,
  type VimKeybinding
} from '../shared/extensionConfig';
import type { NormalizedKeymapBinding } from '../shared/keymapConfig';
import { openLink, resolveLocalLinkTargets, resolveWebviewImageSrc, resolveWikiLinkTargets } from '../shared/documentLinks';
import { CRITERION_LINK_SCHEME, criterionFromHref, criterionId } from '../shared/criterionReference';
import type { ExportStyleEnvironment } from '../export/runtime';
import type { ThemeSettings } from '../shared/themeDefaults';
import type { RawVscodeTheme } from '../shared/vscodeTheme';
import type { OutlinePosition } from '../shared/extensionConfig';
import { cspellReplacementEdit } from '../spell/cspellCodeActions';
import { trackTelemetry } from '../telemetry';
import { readIntentMetadata } from '../shared/intentMetadata';

export type EditorMode = 'live' | 'source';
export type ExportFormat = 'html' | 'pdf';

type FindOptions = {
  wholeWord: boolean;
  caseSensitive: boolean;
};

type InitMessage = {
  type: 'init';
  text: string;
  version: number;
  diagnostics: SerializedDiagnostic[];
  mode: EditorMode;
  lineNumbers: boolean;
  readOnly: boolean;
  contentMaxWidthEnabled: boolean;
  vimMode: boolean;
  vimKeybindings: VimKeybinding[];
  vimLeader: string;
  keymap: NormalizedKeymapBinding[];
  findOptions: FindOptions;
  outlinePosition: OutlinePosition;
  outlineVisible: boolean;
  theme: ThemeSettings;
  shikiCodeBlocks: boolean;
  codeTheme: RawVscodeTheme | null;
  restoreTopLine?: number;
  restoreTopLineOffset?: number;
};

type DocChangedMessage = {
  type: 'docChanged';
  text: string;
  version: number;
};

type AppliedMessage = {
  type: 'applied';
  version: number;
};

type AppliedFailedMessage = {
  type: 'appliedFailed';
  text: string;
  version: number;
};

type RevealSelectionMessage = {
  type: 'revealSelection';
  anchor: number;
  head: number;
  focus?: boolean;
};

type FocusEditorMessage = {
  type: 'focusEditor';
};

type RevealSelectionPayload = {
  anchor: number;
  head: number;
};

type ApplyChangesMessage = {
  type: 'applyChanges';
  baseVersion: number;
  changes: Array<{ from: number; to: number; insert: string }>;
  explicitIntentEdit?: boolean;
};

type DraftChangedMessage = {
  type: 'draftChanged';
  text: string | null;
};

type SetModeMessage = {
  type: 'setMode';
  mode: EditorMode;
  previousMode?: EditorMode;
  userTriggered?: boolean;
};

type OpenLinkMessage = {
  type: 'openLink';
  href: string;
};
type CriterionNavigationResult = { type: 'criterionNavigationResult'; criterion: string; found: boolean };

type ResolveImageSrcMessage = {
  type: 'resolveImageSrc';
  requestId: string;
  url: string;
};

type ResolveWikiLinksMessage = {
  type: 'resolveWikiLinks';
  requestId: string;
  targets: string[];
};

type ResolveLocalLinksMessage = {
  type: 'resolveLocalLinks';
  requestId: string;
  targets: string[];
};

type SaveDocumentMessage = {
  type: 'saveDocument';
};

type RequestReloadMessage = {
  type: 'requestReload';
};

type ExportDocumentMessage = {
  type: 'exportDocument';
  format: ExportFormat;
};

type ExportSnapshotMessage = {
  type: 'exportSnapshot';
  requestId: string;
  text: string;
  environment?: ExportStyleEnvironment;
};

type ExportSnapshotErrorMessage = {
  type: 'exportSnapshotError';
  requestId: string;
  message: string;
};

type SetLineNumbersMessage = {
  type: 'setLineNumbers';
  visible?: boolean;
  enabled?: boolean;
};

type SetOutlineVisibleMessage = {
  type: 'setOutlineVisible';
  visible: boolean;
};

type SetContentMaxWidthMessage = {
  type: 'setContentMaxWidth';
  enabled: boolean;
};

type SetReadOnlyMessage = {
  type: 'setReadOnly';
  enabled: boolean;
};

type SetFindOptionsMessage = {
  type: 'setFindOptions';
  wholeWord?: boolean;
  caseSensitive?: boolean;
  findOptions?: Partial<FindOptions>;
};

type ViewPositionChangedMessage = {
  type: 'viewPositionChanged';
  topLine: number;
  topLineOffset?: number;
};

type ResolvedImageSrcMessage = {
  type: 'resolvedImageSrc';
  requestId: string;
  resolvedUrl: string;
};

type ResolvedWikiLinksMessage = {
  type: 'resolvedWikiLinks';
  requestId: string;
  results: Array<{ target: string; exists: boolean }>;
};

type ResolvedLocalLinksMessage = {
  type: 'resolvedLocalLinks';
  requestId: string;
  results: Array<{ target: string; exists: boolean }>;
};

type RequestExportSnapshotMessage = {
  type: 'requestExportSnapshot';
  requestId: string;
};

type SaveImageFromClipboardMessage = {
  type: 'saveImageFromClipboard';
  requestId: string;
  imageData: string;
  fileName: string;
};

type RequestDiagnosticSuggestionsMessage = {
  type: 'requestDiagnosticSuggestions';
  requestId: string;
  from: number;
  to: number;
  message: string;
  source?: string;
  code?: string;
};

type DiagnosticSuggestionsResultMessage = {
  type: 'diagnosticSuggestionsResult';
  requestId: string;
  from: number;
  to: number;
  suggestions: string[];
};

type SavedImagePathMessage = {
  type: 'savedImagePath';
  requestId: string;
  success: boolean;
  path?: string;
  error?: string;
};

type SerializedDiagnostic = {
  from: number;
  to: number;
  severity: 0 | 1 | 2 | 3;
  message: string;
  source?: string;
  code?: string;
};

type DiagnosticsChangedMessage = {
  type: 'diagnosticsChanged';
  diagnostics: SerializedDiagnostic[];
};

type WebviewMessage =
  | ApplyChangesMessage
  | DraftChangedMessage
  | SetModeMessage
  | SetLineNumbersMessage
  | SetOutlineVisibleMessage
  | SetContentMaxWidthMessage
  | SetReadOnlyMessage
  | SetFindOptionsMessage
  | ViewPositionChangedMessage
  | OpenLinkMessage
  | CriterionNavigationResult
  | ResolveImageSrcMessage
  | ResolveWikiLinksMessage
  | ResolveLocalLinksMessage
  | SaveDocumentMessage
  | RequestReloadMessage
  | ExportDocumentMessage
  | ExportSnapshotMessage
  | ExportSnapshotErrorMessage
  | SaveImageFromClipboardMessage
  | RequestDiagnosticSuggestionsMessage
  | { type: 'ready' };

type PendingExportSnapshot = {
  resolve: (value: { text: string; environment?: ExportStyleEnvironment }) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

type RememberedViewPosition = {
  line: number;
  lineOffset: number;
  updatedAt: number;
};

const REMEMBERED_VIEW_POSITIONS_STATE_KEY = 'rememberedViewPositionsByDocument';
const MAX_REMEMBERED_VIEW_POSITIONS = 300;
const REMEMBERED_EOF_NEAR_THRESHOLD_LINES = 10;
const REMEMBERED_EOF_BACKOFF_LINES = 10;
const MAX_DIAGNOSTIC_SUGGESTIONS = 1;

type PanelSessionControllerParams = {
  panel: vscode.WebviewPanel;
  document: MarkdownCustomDocument;
  documentUri: vscode.Uri;
  context: vscode.ExtensionContext;
  agentReviewHandoff: AgentReviewHandoffController;
  onExportDocument: (session: PanelSession, format: ExportFormat) => Promise<void>;
  getFindOptions: () => FindOptions;
  setFindOptions: (options: FindOptions) => Promise<void>;
  setOutlineVisible: (visible: boolean) => Promise<void>;
  onPanelActivated: (panel: vscode.WebviewPanel) => void;
  onPanelViewStateChanged: () => void;
  onPanelDisposed: (panel: vscode.WebviewPanel) => void;
  onOpenCriterion?: (criterion: string) => Promise<void>;
};

export type PanelSession = {
  panel: vscode.WebviewPanel;
  document: MarkdownCustomDocument;
  documentUri: vscode.Uri;
  getMode: () => EditorMode;
  ensureInitDelivered: () => Promise<void>;
  prepareSave: () => Promise<boolean>;
  requestExportSnapshot: () => Promise<{ text: string; environment?: ExportStyleEnvironment }>;
  rejectPendingExportSnapshots: (reason: Error) => void;
  revealCriterion: (criterion: string) => Promise<void>;
};

export type PanelSessionController = {
  session: PanelSession;
  handleMessage: (raw: WebviewMessage) => Promise<void>;
  dispose: () => void;
};

export function createPanelSessionController(params: PanelSessionControllerParams): PanelSessionController {
  const {
    panel,
    document,
    documentUri,
    context,
    agentReviewHandoff,
    onExportDocument,
    getFindOptions,
    setFindOptions,
    setOutlineVisible,
    onPanelActivated,
    onPanelViewStateChanged,
    onPanelDisposed
  } = params;

  const documentKey = document.uri.toString();
  let mode: EditorMode = 'live';
  let applyQueue: Promise<void> = Promise.resolve();
  let webviewReady = false;
  let initDelivered = false;
  let initDelivery: Promise<void> | null = null;
  let isApplyingOwnChange = false;
  let applyGeneration = 0;
  let lastAppliedNormalizedText: string | null = null;
  let lastAppliedAtMs = 0;
  let lastSentRevealSelectionKey: string | null = null;
  let pendingRevealSelection: RevealSelectionPayload | null = null;
  let pendingRestoreTopLine: number | null = null;
  let pendingRestoreTopLineOffset = 0;
  let pendingDraftText: string | null = null;
  let lastSavedRememberedLine: number | null = null;
  let lastSavedRememberedLineOffset = 0;
  let disposed = false;
  let pendingCriterion: { criterion: string; token: number } | null = null;
  let criterionToken = 0;
  let lastRequestedCriterion: string | null = null;
  const workspaceRoot = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;
  const pendingExportSnapshots = new Map<string, PendingExportSnapshot>();

  const enqueue = (task: () => Promise<void>): Promise<void> => {
    applyQueue = applyQueue.then(task, task);
    return applyQueue;
  };

  const reportBackgroundError = (contextLabel: string, error: unknown): void => {
    if (disposed) {
      return;
    }
    console.error(`[MEO panelSession] ${contextLabel}`, error);
  };

  const runBackground = (promise: PromiseLike<unknown>, contextLabel: string): void => {
    void Promise.resolve(promise).catch((error) => {
      reportBackgroundError(contextLabel, error);
    });
  };

  const postToWebview = async (message: Record<string, unknown>): Promise<boolean> => {
    if (disposed) {
      return false;
    }
    try {
      return await panel.webview.postMessage(message);
    } catch {
      return false;
    }
  };

  const applyPendingDraftIfNeeded = async (): Promise<boolean> => {
    const draftText = pendingDraftText;
    if (draftText === null) {
      return false;
    }

    const currentText = document.getText();
    const normalizedCurrent = currentText.replace(/\r\n/g, '\n');
    const normalizedDraft = draftText.replace(/\r\n/g, '\n');
    if (normalizedCurrent === normalizedDraft) {
      pendingDraftText = null;
      return false;
    }

    agentReviewHandoff.noteRecentMEOOwnedFileChangeForUri(document.uri);
    const applied = await document.replaceFull(draftText);
    if (applied) {
      pendingDraftText = null;
    }
    return applied;
  };

  const prepareSave = async (): Promise<boolean> => {
    isApplyingOwnChange = true;
    applyGeneration += 1;
    const saveGen = applyGeneration;
    try {
      let ready = true;
      await enqueue(async () => {
        const appliedDraft = await applyPendingDraftIfNeeded();
        if (appliedDraft) {
          noteOwnAppliedText();
          await sendDocChanged();
        } else if (pendingDraftText !== null) {
          await sendDocChanged();
          ready = false;
        }
      });
      return ready;
    } finally {
      if (saveGen === applyGeneration) {
        isApplyingOwnChange = false;
      }
    }
  };

  const clearRememberedViewPosition = async (): Promise<void> => {
    const rememberedPositions = getRememberedViewPositionMap(context.workspaceState);
    if (!(documentKey in rememberedPositions)) {
      return;
    }
    delete rememberedPositions[documentKey];
    await context.workspaceState.update(REMEMBERED_VIEW_POSITIONS_STATE_KEY, rememberedPositions);
    lastSavedRememberedLine = null;
    lastSavedRememberedLineOffset = 0;
  };

  const saveRememberedViewPosition = async (topLine: number, topLineOffset: number | undefined): Promise<void> => {
    const minLines = getRememberPositionLines();
    if (document.lineCount < minLines) {
      await clearRememberedViewPosition();
      return;
    }

    const normalizedRemembered = normalizeRememberedTopLine(topLine, topLineOffset, document.lineCount);
    const clampedLine = normalizedRemembered.line;
    const normalizedOffset = normalizedRemembered.lineOffset;
    if (lastSavedRememberedLine === clampedLine && lastSavedRememberedLineOffset === normalizedOffset) {
      return;
    }

    const rememberedPositions = getRememberedViewPositionMap(context.workspaceState);
    const existing = rememberedPositions[documentKey];
    if (existing?.line === clampedLine && existing.lineOffset === normalizedOffset) {
      lastSavedRememberedLine = clampedLine;
      lastSavedRememberedLineOffset = normalizedOffset;
      return;
    }

    rememberedPositions[documentKey] = {
      line: clampedLine,
      lineOffset: normalizedOffset,
      updatedAt: Date.now()
    };

    await context.workspaceState.update(
      REMEMBERED_VIEW_POSITIONS_STATE_KEY,
      pruneRememberedViewPositionMap(rememberedPositions)
    );
    lastSavedRememberedLine = clampedLine;
    lastSavedRememberedLineOffset = normalizedOffset;
  };

  const sendInit = async (): Promise<boolean> => {
    const message: InitMessage = {
      type: 'init',
      text: document.getText(),
      version: document.version,
      diagnostics: serializeDiagnostics(document),
      mode,
      lineNumbers: getLineNumbersEnabled(context),
      readOnly: getReadOnlyEnabled(),
      contentMaxWidthEnabled: getContentMaxWidthEnabled(context),
      vimMode: getVimModeEnabled(context),
      vimKeybindings: getVimKeybindings(),
      vimLeader: getVimLeaderKey(),
      keymap: getKeymapBindings(),
      findOptions: getFindOptions(),
      outlinePosition: getOutlinePosition(),
      outlineVisible: getOutlineVisible(context),
      theme: getThemeSettings(),
      shikiCodeBlocks: getUseVscodeThemeForCodeBlocks(),
      codeTheme: getCodeBlockVscodeTheme(),
      restoreTopLine: pendingRestoreTopLine ?? undefined,
      restoreTopLineOffset: pendingRestoreTopLine === null ? undefined : pendingRestoreTopLineOffset
    };
    return postToWebview(message);
  };

  const sendDiagnosticsChanged = async (): Promise<boolean> => {
    const message: DiagnosticsChangedMessage = {
      type: 'diagnosticsChanged',
      diagnostics: serializeDiagnostics(document)
    };
    return postToWebview(message);
  };

  const sendDocChanged = async (): Promise<boolean> => {
    const message: DocChangedMessage = {
      type: 'docChanged',
      text: document.getText(),
      version: document.version
    };
    return postToWebview(message);
  };

  const sendApplied = async (version: number): Promise<boolean> => {
    const message: AppliedMessage = {
      type: 'applied',
      version
    };
    return postToWebview(message);
  };

  const sendAppliedFailed = async (): Promise<boolean> => {
    const message: AppliedFailedMessage = {
      type: 'appliedFailed',
      text: document.getText(),
      version: document.version
    };
    return postToWebview(message);
  };

  const noteOwnAppliedText = (): void => {
    lastAppliedNormalizedText = document.getText().replace(/\r\n/g, '\n');
    lastAppliedAtMs = Date.now();
  };

  const isLikelyEchoOfOwnApply = (eventDocument: vscode.TextDocument): boolean => {
    if (!lastAppliedNormalizedText) {
      return false;
    }
    if (Date.now() - lastAppliedAtMs > 750) {
      return false;
    }
    const incoming = eventDocument.getText().replace(/\r\n/g, '\n');
    return incoming === lastAppliedNormalizedText;
  };

  const parseRevealOffsetFromUriFragment = (uri: vscode.Uri): number | null => {
    const fragment = uri.fragment?.trim() ?? '';
    if (!fragment) {
      return null;
    }

    const match = /^(?:L)?(\d+)(?:(?:,|:|C)(\d+))?$/i.exec(fragment);
    if (!match) {
      return null;
    }

    const lineNumber = Number.parseInt(match[1], 10);
    if (!Number.isFinite(lineNumber) || lineNumber < 1) {
      return null;
    }
    const clampedLine = Math.min(lineNumber, document.lineCount);
    const line = document.lineAt(clampedLine - 1);

    const oneBasedColumn = match[2] ? Number.parseInt(match[2], 10) : 1;
    const zeroBasedColumn = Number.isFinite(oneBasedColumn) && oneBasedColumn > 0 ? oneBasedColumn - 1 : 0;
    const targetCharacter = Math.min(line.range.end.character, Math.max(0, zeroBasedColumn));
    return document.offsetAt(new vscode.Position(clampedLine - 1, targetCharacter));
  };

  const ensureInitDelivered = async (): Promise<void> => {
    if (disposed || initDelivered || !webviewReady) {
      return;
    }
    if (initDelivery) return initDelivery;
    initDelivery = (async () => { if (await sendInit() && !disposed) initDelivered = true; })();
    try { await initDelivery; } finally { initDelivery = null; }
  };

  const requestExportSnapshot = async (): Promise<{ text: string; environment?: ExportStyleEnvironment }> => {
    await ensureInitDelivered();
    if (disposed) {
      throw new Error('The editor was closed before export completed.');
    }
    const requestId = `export-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const response = new Promise<{ text: string; environment?: ExportStyleEnvironment }>((resolve, reject) => {
      const timer = setTimeout(() => {
        pendingExportSnapshots.delete(requestId);
        reject(new Error('Timed out waiting for export snapshot from the editor.'));
      }, 20000);

      pendingExportSnapshots.set(requestId, { resolve, reject, timer });
    });

    const message: RequestExportSnapshotMessage = {
      type: 'requestExportSnapshot',
      requestId
    };
    const posted = await postToWebview(message);
    if (!posted) {
      rejectPendingExportSnapshot(requestId, new Error('The editor webview is not ready to export.'));
    }

    return response;
  };

  const rejectPendingExportSnapshot = (requestId: string, error: Error): void => {
    const pending = pendingExportSnapshots.get(requestId);
    if (!pending) {
      return;
    }
    clearTimeout(pending.timer);
    pendingExportSnapshots.delete(requestId);
    pending.reject(error);
  };

  const resolvePendingExportSnapshot = (
    requestId: string,
    value: { text: string; environment?: ExportStyleEnvironment }
  ): void => {
    const pending = pendingExportSnapshots.get(requestId);
    if (!pending) {
      return;
    }
    clearTimeout(pending.timer);
    pendingExportSnapshots.delete(requestId);
    pending.resolve(value);
  };

  const rejectPendingExportSnapshots = (error: Error): void => {
    for (const requestId of pendingExportSnapshots.keys()) {
      rejectPendingExportSnapshot(requestId, error);
    }
  };

  const isTextEditorForDocument = (textEditor: vscode.TextEditor | undefined): textEditor is vscode.TextEditor => {
    if (!textEditor) {
      return false;
    }
    return textEditor.document.uri.toString() === documentKey;
  };

  const revealSelectionForTextEditor = (textEditor: vscode.TextEditor): RevealSelectionPayload => {
    const anchor = textEditor.document.offsetAt(textEditor.selection.start);
    const head = textEditor.document.offsetAt(textEditor.selection.end);
    return { anchor, head };
  };

  const getRevealSelectionKey = (selection: RevealSelectionPayload): string => {
    return `${selection.anchor}:${selection.head}`;
  };

  const postRevealSelection = async (selection: RevealSelectionPayload): Promise<void> => {
    if (lastRequestedCriterion) return;
    if (!webviewReady) {
      pendingRevealSelection = selection;
      return;
    }
    await ensureInitDelivered();
    if (lastRequestedCriterion) return;
    if (!initDelivered) {
      pendingRevealSelection = selection;
      return;
    }
    const message: RevealSelectionMessage = {
      type: 'revealSelection',
      anchor: selection.anchor,
      head: selection.head
    };
    const posted = await postToWebview(message);
    if (posted) {
      lastSentRevealSelectionKey = getRevealSelectionKey(selection);
      pendingRevealSelection = null;
    } else {
      pendingRevealSelection = selection;
    }
  };

  const flushPendingRevealSelection = async (): Promise<void> => {
    if (pendingRevealSelection === null) {
      return;
    }
    await postRevealSelection(pendingRevealSelection);
  };
  const deliverCriterion = async (request: { criterion: string; token: number }): Promise<void> => {
    if (!webviewReady) return;
    await ensureInitDelivered();
    if (disposed || !initDelivered || pendingCriterion !== request) return;
    pendingCriterion = null;
    if (!await postToWebview({ type: 'revealCriterion', criterion: request.criterion }) && !disposed && criterionToken === request.token) pendingCriterion = request;
  };
  const revealCriterion = async (reference: string): Promise<void> => {
    const id = criterionId(reference);
    if (disposed || !id) return;
    lastRequestedCriterion = id; pendingCriterion = { criterion: id, token: ++criterionToken };
    pendingRevealSelection = null; pendingRestoreTopLine = null; pendingRestoreTopLineOffset = 0;
    await deliverCriterion(pendingCriterion);
  };
  const flushCriterion = async () => { if (pendingCriterion) await deliverCriterion(pendingCriterion); };

  const postFocusEditor = async (): Promise<void> => {
    if (lastRequestedCriterion) return;
    if (!webviewReady) {
      return;
    }
    // Avoid stealing keyboard focus from chat/agent inputs while the document is read-only.
    if (getReadOnlyEnabled()) {
      return;
    }
    await ensureInitDelivered();
    if (lastRequestedCriterion) return;
    if (!initDelivered) {
      return;
    }
    const message: FocusEditorMessage = { type: 'focusEditor' };
    await postToWebview(message);
  };

  const sendRevealSelectionForEditor = async (textEditor: vscode.TextEditor | undefined): Promise<void> => {
    if (lastRequestedCriterion) return;
    if (!isTextEditorForDocument(textEditor)) {
      return;
    }

    const selection = revealSelectionForTextEditor(textEditor);
    if (lastSentRevealSelectionKey === getRevealSelectionKey(selection)) {
      return;
    }
    await postRevealSelection(selection);
  };

  const findEditorForDocumentReveal = (): vscode.TextEditor | undefined => {
    const active = vscode.window.activeTextEditor;
    if (isTextEditorForDocument(active)) {
      return active;
    }
    return vscode.window.visibleTextEditors.find((editor) => isTextEditorForDocument(editor));
  };

  const resolveRememberedTopLineForInit = (): { line: number; lineOffset: number } | null => {
    const minLines = getRememberPositionLines();
    if (document.lineCount < minLines) {
      runBackground(clearRememberedViewPosition(), 'clearRememberedViewPosition.initThreshold');
      return null;
    }

    if (pendingRevealSelection !== null) {
      return null;
    }

    const rememberedPositions = getRememberedViewPositionMap(context.workspaceState);
    const remembered = rememberedPositions[documentKey];
    if (!remembered) {
      return null;
    }

    const normalizedRemembered = normalizeRememberedTopLine(remembered.line, remembered.lineOffset, document.lineCount);
    const clampedLine = normalizedRemembered.line;
    const lineOffset = normalizedRemembered.lineOffset;
    if (
      normalizedRemembered.adjustedForEof &&
      (remembered.line !== clampedLine || normalizeLineOffset(remembered.lineOffset) !== lineOffset)
    ) {
      rememberedPositions[documentKey] = {
        line: clampedLine,
        lineOffset,
        updatedAt: Date.now()
      };
      runBackground(
        context.workspaceState.update(
          REMEMBERED_VIEW_POSITIONS_STATE_KEY,
          pruneRememberedViewPositionMap(rememberedPositions)
        ),
        'saveRememberedViewPosition.eofBackoff'
      );
    }
    lastSavedRememberedLine = clampedLine;
    lastSavedRememberedLineOffset = lineOffset;
    return {
      line: clampedLine,
      lineOffset
    };
  };

  const initialRevealEditor = findEditorForDocumentReveal();
  if (initialRevealEditor) {
    pendingRevealSelection = revealSelectionForTextEditor(initialRevealEditor);
  } else {
    const initialOffset = parseRevealOffsetFromUriFragment(document.uri);
    pendingRevealSelection = initialOffset === null ? null : { anchor: initialOffset, head: initialOffset };
  }
  const rememberedTopLine = resolveRememberedTopLineForInit();
  if (rememberedTopLine) {
    pendingRestoreTopLine = rememberedTopLine.line;
    pendingRestoreTopLineOffset = rememberedTopLine.lineOffset;
  }

  const session: PanelSession = {
    panel,
    document,
    documentUri,
    getMode: () => mode,
    ensureInitDelivered,
    prepareSave,
    requestExportSnapshot,
    rejectPendingExportSnapshots,
    revealCriterion
  };

  const handleMessage = async (raw: WebviewMessage): Promise<void> => {
    if (disposed || !raw || typeof raw !== 'object' || typeof raw.type !== 'string') {
      return;
    }
    switch (raw.type) {
      case 'ready':
        webviewReady = true;
        await ensureInitDelivered();
        await flushPendingRevealSelection();
        await flushCriterion();
        return;
      case 'setMode': {
        if ((raw.mode !== 'live' && raw.mode !== 'source') ||
            (raw.previousMode !== undefined && raw.previousMode !== 'live' && raw.previousMode !== 'source') ||
            (raw.userTriggered !== undefined && typeof raw.userTriggered !== 'boolean')) return;
        const changedByUser = initDelivered && raw.userTriggered === true && raw.previousMode === mode && raw.mode !== mode;
        mode = raw.mode;
        if (changedByUser) trackTelemetry('sherpa.editor_mode_changed');
        return;
      }
      case 'setLineNumbers': {
        const visible = raw.visible ?? raw.enabled;
        if (!initDelivered || typeof visible !== 'boolean' ||
            (raw.visible !== undefined && typeof raw.visible !== 'boolean') ||
            (raw.enabled !== undefined && typeof raw.enabled !== 'boolean') ||
            (raw.visible !== undefined && raw.enabled !== undefined && raw.visible !== raw.enabled)) return;
        await enqueue(async () => {
          if (disposed || getLineNumbersEnabled(context) === visible) return;
          await vscode.workspace
            .getConfiguration(EXTENSION_CONFIG_SECTION)
            .update(LINE_NUMBERS_SETTING_KEY, visible, vscode.ConfigurationTarget.Global);
          if (getLineNumbersEnabled(context) === visible) trackTelemetry('sherpa.line_numbers_toggled');
        });
        return;
      }
      case 'setOutlineVisible':
        if (!initDelivered || typeof raw.visible !== 'boolean') return;
        await enqueue(async () => { if (!disposed) await setOutlineVisible(raw.visible); });
        return;
      case 'setContentMaxWidth':
        if (!initDelivered || typeof raw.enabled !== 'boolean') return;
        await enqueue(async () => {
          if (disposed || getContentMaxWidthEnabled(context) === raw.enabled) return;
          await vscode.workspace
            .getConfiguration(EXTENSION_CONFIG_SECTION)
            .update(CONTENT_MAX_WIDTH_SETTING_KEY, raw.enabled, vscode.ConfigurationTarget.Global);
          if (getContentMaxWidthEnabled(context) === raw.enabled) trackTelemetry('sherpa.content_width_toggled');
        });
        return;
      case 'setReadOnly': {
        if (!initDelivered || typeof raw.enabled !== 'boolean') return;
        await enqueue(async () => {
          if (disposed || getReadOnlyEnabled() === raw.enabled) return;
          await setReadOnlyEnabled(raw.enabled);
          if (getReadOnlyEnabled() === raw.enabled) trackTelemetry('sherpa.read_only_toggled');
        });
        return;
      }

      case 'setFindOptions': {
        const wholeWord = raw.findOptions?.wholeWord ?? raw.wholeWord;
        const caseSensitive = raw.findOptions?.caseSensitive ?? raw.caseSensitive;
        await setFindOptions({
          wholeWord: wholeWord === true,
          caseSensitive: caseSensitive === true
        });
        return;
      }
      case 'viewPositionChanged':
        if (Number.isFinite(raw.topLine)) {
          await enqueue(async () => {
            await saveRememberedViewPosition(raw.topLine, raw.topLineOffset);
          });
        }
        return;
      case 'exportDocument':
        if (raw.format !== 'html' && raw.format !== 'pdf') return;
        await onExportDocument(session, raw.format);
        return;
      case 'openLink':
        if (typeof raw.href !== 'string') return;
        if (raw.href.startsWith(CRITERION_LINK_SCHEME)) {
          const reference = criterionFromHref(raw.href);
          if (!reference || !params.onOpenCriterion) { void vscode.window.showWarningMessage('The criterion link is invalid or unavailable.'); return; }
          await enqueue(async () => { if (!disposed) await params.onOpenCriterion!(reference); });
          return;
        }
        await openLink(raw.href, documentUri);
        return;
      case 'criterionNavigationResult':
        if (typeof raw.criterion === 'string' && raw.criterion === lastRequestedCriterion && raw.found === false) {
          void vscode.window.showWarningMessage('The linked acceptance criterion is no longer available or is ambiguous in this intent.');
        }
        return;
      case 'resolveImageSrc': {
        const response: ResolvedImageSrcMessage = {
          type: 'resolvedImageSrc',
          requestId: raw.requestId,
          resolvedUrl: resolveWebviewImageSrc(raw.url, documentUri, panel.webview)
        };
        await postToWebview(response);
        return;
      }
      case 'resolveWikiLinks': {
        const response: ResolvedWikiLinksMessage = {
          type: 'resolvedWikiLinks',
          requestId: raw.requestId,
          results: await resolveWikiLinkTargets(raw.targets, documentUri)
        };
        await postToWebview(response);
        return;
      }
      case 'resolveLocalLinks': {
        const response: ResolvedLocalLinksMessage = {
          type: 'resolvedLocalLinks',
          requestId: raw.requestId,
          results: await resolveLocalLinkTargets(raw.targets, documentUri)
        };
        await postToWebview(response);
        return;
      }
      case 'exportSnapshot':
        resolvePendingExportSnapshot(raw.requestId, {
          text: raw.text,
          environment: raw.environment
        });
        return;
      case 'exportSnapshotError':
        rejectPendingExportSnapshot(raw.requestId, new Error(raw.message || 'Failed to collect export snapshot.'));
        return;
      case 'applyChanges':
        agentReviewHandoff.noteRecentMEOOwnedFileChangeForUri(document.uri);
        isApplyingOwnChange = true;
        applyGeneration += 1;
        const applyGen = applyGeneration;
        try {
          await enqueue(async () => {
            await applyDocumentChanges(
              document,
              raw,
              sendDocChanged,
              sendApplied,
              sendAppliedFailed,
              noteOwnAppliedText,
              initDelivered && mode === 'live' && raw.explicitIntentEdit === true
            );
          });
        } catch (error) {
          reportBackgroundError('applyChanges', error);
          await sendAppliedFailed();
        } finally {
          if (applyGen === applyGeneration) {
            isApplyingOwnChange = false;
          }
        }
        return;
      case 'draftChanged':
        pendingDraftText = raw.text;
        return;
      case 'saveDocument':
        if (!await prepareSave()) {
          return;
        }
        if (panel.active) {
          // The workbench must save the custom editor so it can clear its dirty state.
          await vscode.commands.executeCommand('workbench.action.files.save');
        } else {
          // Focus may have moved while the webview changes were being applied.
          await document.save();
        }
        return;
      case 'requestReload':
        await enqueue(async () => {
          // Force a full re-init payload so the webview can hard-recover.
          initDelivered = false;
          webviewReady = true;
          await ensureInitDelivered();
          if (initDelivered) {
            await sendDocChanged();
          }
        });
        return;
      case 'saveImageFromClipboard': {
        const response = await handleSaveImageFromClipboard(raw, documentUri);
        await postToWebview(response);
        return;
      }
      case 'requestDiagnosticSuggestions': {
        const response = await resolveDiagnosticSuggestions(document, raw);
        await postToWebview(response);
        return;
      }
    }
  };

  const messageSubscription = panel.webview.onDidReceiveMessage((raw: WebviewMessage) => {
    runBackground(handleMessage(raw), 'handleMessage');
  });

  const documentChangeSubscription = vscode.workspace.onDidChangeTextDocument((event) => {
    if (event.document.uri.toString() !== documentKey || event.document !== document.textDocument) {
      return;
    }

    // Save/dirty-state transitions can emit document events without text edits.
    if (event.contentChanges.length === 0) {
      return;
    }

    if (isApplyingOwnChange) {
      return;
    }

    // Drop short-lived echoes of our own successful applyEdit (race after flag cleared).
    if (isLikelyEchoOfOwnApply(event.document)) {
      return;
    }

    runBackground(enqueue(async () => {
      await sendDocChanged();
    }), 'sendDocChanged');
  });

  const localChangeSubscription = document.onDidChangeContent((kind) => {
    if (document.isSynchronized) {
      return;
    }
    if (isApplyingOwnChange && kind === 'edit') {
      return;
    }
    runBackground(enqueue(async () => {
      await sendDocChanged();
    }), 'sendDocChanged');
  });

  const diagnosticsSubscription = vscode.languages.onDidChangeDiagnostics((event) => {
    if (!event.uris.some((uri) => uri.toString() === documentKey)) {
      return;
    }
    runBackground(sendDiagnosticsChanged(), 'sendDiagnosticsChanged');
  });

  const textEditorSelectionSubscription = vscode.window.onDidChangeTextEditorSelection((event) => {
    if (!isTextEditorForDocument(event.textEditor)) {
      return;
    }
    lastRequestedCriterion = null; pendingCriterion = null;
    runBackground(sendRevealSelectionForEditor(event.textEditor), 'sendRevealSelectionForEditor.selection');
  });

  const activeTextEditorSubscription = vscode.window.onDidChangeActiveTextEditor((textEditor) => {
    if (!isTextEditorForDocument(textEditor)) {
      return;
    }
    runBackground(sendRevealSelectionForEditor(textEditor), 'sendRevealSelectionForEditor.activeEditor');
  });

  const visibleTextEditorsSubscription = vscode.window.onDidChangeVisibleTextEditors(() => {
    runBackground(sendRevealSelectionForEditor(findEditorForDocumentReveal()), 'sendRevealSelectionForEditor.visibleEditors');
  });

  const viewStateSubscription = panel.onDidChangeViewState((event) => {
    if (event.webviewPanel.active) {
      onPanelActivated(event.webviewPanel);
      if (lastRequestedCriterion) { runBackground(flushCriterion(), 'flushCriterion'); onPanelViewStateChanged(); return; }
      runBackground(flushPendingRevealSelection(), 'flushPendingRevealSelection');
      runBackground(sendRevealSelectionForEditor(findEditorForDocumentReveal()), 'sendRevealSelectionForEditor.viewState');
      runBackground(postFocusEditor(), 'postFocusEditor');
    }
    onPanelViewStateChanged();
  });

  const disposeSubscription = panel.onDidDispose(() => {
    dispose();
  });

  runBackground(sendRevealSelectionForEditor(findEditorForDocumentReveal()), 'sendRevealSelectionForEditor.startup');

  const dispose = (): void => {
    if (disposed) {
      return;
    }
    disposed = true;
    pendingCriterion = null; lastRequestedCriterion = null;

    runBackground(enqueue(async () => {
      try {
        // Best-effort recovery for edits that never made it through the debounce/apply round-trip.
        await applyPendingDraftIfNeeded();
      } catch {
        // Ignore dispose-time recovery failures to avoid surfacing noisy teardown errors.
      }
    }), 'disposeDraftRecovery');

    rejectPendingExportSnapshots(new Error('The editor was closed before export completed.'));
    messageSubscription.dispose();
    documentChangeSubscription.dispose();
    localChangeSubscription.dispose();
    diagnosticsSubscription.dispose();
    textEditorSelectionSubscription.dispose();
    activeTextEditorSubscription.dispose();
    visibleTextEditorsSubscription.dispose();
    viewStateSubscription.dispose();
    disposeSubscription.dispose();
    onPanelDisposed(panel);
  };

  return {
    session,
    handleMessage,
    dispose
  };
}

function clampLineNumber(value: number, maxLine: number): number {
  const numeric = Number.isFinite(value) ? Math.floor(value) : 1;
  const max = Math.max(1, Math.floor(maxLine));
  return Math.max(1, Math.min(numeric, max));
}

function normalizeLineOffset(value: number | undefined): number {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.max(0, Math.round(numeric * 100) / 100);
}

function normalizeRememberedTopLine(
  line: number,
  lineOffset: number | undefined,
  maxLine: number
): { line: number; lineOffset: number; adjustedForEof: boolean } {
  const clampedLine = clampLineNumber(line, maxLine);
  const normalizedOffset = normalizeLineOffset(lineOffset);
  const nearEndLine = Math.max(1, maxLine - REMEMBERED_EOF_NEAR_THRESHOLD_LINES + 1);
  if (clampedLine < nearEndLine) {
    return {
      line: clampedLine,
      lineOffset: normalizedOffset,
      adjustedForEof: false
    };
  }
  return {
    line: Math.max(1, clampedLine - REMEMBERED_EOF_BACKOFF_LINES),
    lineOffset: 0,
    adjustedForEof: true
  };
}

function getRememberedViewPositionMap(workspaceState: vscode.Memento): Record<string, RememberedViewPosition> {
  const stored = workspaceState.get<unknown>(REMEMBERED_VIEW_POSITIONS_STATE_KEY);
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
    return {};
  }

  const entries: Record<string, RememberedViewPosition> = {};
  for (const [key, value] of Object.entries(stored as Record<string, unknown>)) {
    if (typeof key !== 'string' || !key) {
      continue;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      continue;
    }
    const record = value as Partial<RememberedViewPosition>;
    const line = Number(record.line);
    const lineOffset = Number(record.lineOffset);
    const updatedAt = Number(record.updatedAt);
    if (!Number.isFinite(line) || !Number.isFinite(updatedAt)) {
      continue;
    }
    entries[key] = {
      line: Math.max(1, Math.floor(line)),
      lineOffset: normalizeLineOffset(lineOffset),
      updatedAt: Math.floor(updatedAt)
    };
  }
  return entries;
}

function pruneRememberedViewPositionMap(
  entries: Record<string, RememberedViewPosition>
): Record<string, RememberedViewPosition> {
  const sortedEntries = Object.entries(entries)
    .sort(([, left], [, right]) => right.updatedAt - left.updatedAt)
    .slice(0, MAX_REMEMBERED_VIEW_POSITIONS);
  return Object.fromEntries(sortedEntries);
}

async function applyDocumentChanges(
  document: MarkdownCustomDocument,
  message: ApplyChangesMessage,
  sendDocChanged: () => Promise<boolean>,
  sendApplied: (version: number) => Promise<boolean>,
  sendAppliedFailed: () => Promise<boolean>,
  noteOwnAppliedText: () => void,
  explicitIntentEdit: boolean
): Promise<void> {
  if (message.baseVersion !== document.version) {
    await sendDocChanged();
    return;
  }

  const sortedChanges = [...message.changes].sort((a, b) => b.from - a.from);
  const documentText = document.getText();
  const normalizedLength = explicitIntentEdit ? documentText.replace(/\r\n/g, '\n').length : 0;
  const countIntentEdit = explicitIntentEdit && !getReadOnlyEnabled() && Boolean(readIntentMetadata(documentText)) &&
    Number.isSafeInteger(message.baseVersion) && sortedChanges.length > 0 &&
    sortedChanges.every((change, index) =>
      Number.isSafeInteger(change.from) && Number.isSafeInteger(change.to) && typeof change.insert === 'string' &&
      change.from >= 0 && change.to >= change.from && change.to <= normalizedLength &&
      (index === 0 || change.to <= sortedChanges[index - 1].from));
  const mappedOffsetCache = new Map<number, number>();
  const mapOffset = (offset: number): number => {
    const cached = mappedOffsetCache.get(offset);
    if (typeof cached === 'number') {
      return cached;
    }
    const mapped = mapNormalizedOffsetToDocumentOffset(documentText, offset);
    mappedOffsetCache.set(offset, mapped);
    return mapped;
  };

  const replacements = sortedChanges.map((change) => {
    const mappedFrom = mapOffset(change.from);
    const mappedTo = mapOffset(change.to);
    return {
      startOffset: Math.min(mappedFrom, mappedTo),
      endOffset: Math.max(mappedFrom, mappedTo),
      insert: change.insert
    };
  });

  const applied = await document.applyReplacements(replacements);

  if (!applied) {
    await sendAppliedFailed();
    return;
  }

  if (countIntentEdit && document.getText() !== documentText && readIntentMetadata(document.getText())) {
    trackTelemetry('sherpa.intent_edited');
  }

  noteOwnAppliedText();
  await sendApplied(document.version);
}

function mapNormalizedOffsetToDocumentOffset(documentText: string, normalizedOffset: number): number {
  const target = Number.isFinite(normalizedOffset) ? Math.max(0, normalizedOffset) : documentText.length;
  if (target === 0) {
    return 0;
  }

  let normalizedIndex = 0;
  let documentIndex = 0;

  while (documentIndex < documentText.length && normalizedIndex < target) {
    if (documentText.charCodeAt(documentIndex) === 13) {
      if (documentText.charCodeAt(documentIndex + 1) === 10) {
        documentIndex += 2;
      } else {
        documentIndex += 1;
      }
      normalizedIndex += 1;
      continue;
    }

    documentIndex += 1;
    normalizedIndex += 1;
  }

  return documentIndex;
}

function mapDocumentOffsetToNormalizedOffset(documentText: string, documentOffset: number): number {
  const target = Number.isFinite(documentOffset) ? Math.max(0, Math.min(documentOffset, documentText.length)) : 0;
  if (target === 0) {
    return 0;
  }

  let normalizedIndex = 0;
  let documentIndex = 0;

  while (documentIndex < target) {
    if (documentText.charCodeAt(documentIndex) === 13) {
      if (documentText.charCodeAt(documentIndex + 1) === 10 && documentIndex + 1 < target) {
        documentIndex += 2;
      } else {
        documentIndex += 1;
      }
      normalizedIndex += 1;
      continue;
    }

    documentIndex += 1;
    normalizedIndex += 1;
  }

  return normalizedIndex;
}

function normalizeDiagnosticCode(code: vscode.Diagnostic['code']): string | undefined {
  if (typeof code === 'string' || typeof code === 'number') {
    return String(code);
  }
  if (code && typeof code === 'object' && 'value' in code) {
    return String(code.value);
  }
  return undefined;
}

function clampDiagnosticRange(from: number, to: number, textLength: number): { from: number; to: number } | null {
  const clampedFrom = Math.max(0, Math.min(Math.floor(from), textLength));
  let clampedTo = Math.max(0, Math.min(Math.floor(to), textLength));
  if (clampedTo < clampedFrom) {
    clampedTo = clampedFrom;
  }
  if (clampedTo === clampedFrom && clampedFrom < textLength) {
    clampedTo = clampedFrom + 1;
  }
  if (clampedTo === clampedFrom && clampedFrom > 0) {
    return { from: clampedFrom - 1, to: clampedFrom };
  }
  if (clampedTo === clampedFrom) {
    return null;
  }
  return { from: clampedFrom, to: clampedTo };
}

function serializeDiagnostics(document: MarkdownCustomDocument): SerializedDiagnostic[] {
  const diagnostics = vscode.languages.getDiagnostics(document.uri);
  if (!diagnostics.length) {
    return [];
  }

  const documentText = document.getText();
  const normalizedTextLength = documentText.replace(/\r\n?/g, '\n').length;
  const serialized: SerializedDiagnostic[] = [];

  for (const diagnostic of diagnostics) {
    const from = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(diagnostic.range.start));
    const to = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(diagnostic.range.end));
    const range = clampDiagnosticRange(from, to, normalizedTextLength);
    if (!range) {
      continue;
    }

    const severity = diagnostic.severity;
    serialized.push({
      from: range.from,
      to: range.to,
      severity: severity === 0 || severity === 1 || severity === 2 || severity === 3 ? severity : 0,
      message: diagnostic.message,
      source: diagnostic.source,
      code: normalizeDiagnosticCode(diagnostic.code)
    });
  }

  return serialized;
}

async function resolveDiagnosticSuggestions(
  document: MarkdownCustomDocument,
  request: RequestDiagnosticSuggestionsMessage
): Promise<DiagnosticSuggestionsResultMessage> {
  const emptyResponse: DiagnosticSuggestionsResultMessage = {
    type: 'diagnosticSuggestionsResult',
    requestId: request.requestId,
    from: request.from,
    to: request.to,
    suggestions: []
  };

  if (!document.textDocument) {
    return emptyResponse;
  }

  const documentText = document.getText();
  const normalizedTextLength = documentText.replace(/\r\n?/g, '\n').length;
  const requestedRange = clampDiagnosticRange(request.from, request.to, normalizedTextLength);
  if (!requestedRange) {
    return emptyResponse;
  }

  const mappedFrom = mapNormalizedOffsetToDocumentOffset(documentText, requestedRange.from);
  const mappedTo = mapNormalizedOffsetToDocumentOffset(documentText, requestedRange.to);
  const range = new vscode.Range(
    document.positionAt(Math.min(mappedFrom, mappedTo)),
    document.positionAt(Math.max(mappedFrom, mappedTo))
  );

  if (!hasMatchingDiagnostic(document, request, requestedRange)) {
    return emptyResponse;
  }

  const actions = await vscode.commands.executeCommand<Array<vscode.Command | vscode.CodeAction>>(
    'vscode.executeCodeActionProvider',
    document.uri,
    range,
    vscode.CodeActionKind.QuickFix.value,
    64
  );
  const suggestions: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(actions)) {
    for (const action of actions) {
      const replacement = simpleReplacementFromCodeAction(document, requestedRange, action);
      if (replacement === null || seen.has(replacement)) {
        continue;
      }
      seen.add(replacement);
      suggestions.push(replacement);
      if (suggestions.length >= MAX_DIAGNOSTIC_SUGGESTIONS) {
        break;
      }
    }
  }

  return {
    ...emptyResponse,
    suggestions
  };
}

function hasMatchingDiagnostic(
  document: MarkdownCustomDocument,
  request: RequestDiagnosticSuggestionsMessage,
  requestedRange: { from: number; to: number }
): boolean {
  const documentText = document.getText();
  return vscode.languages.getDiagnostics(document.uri).some((diagnostic) => {
    const from = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(diagnostic.range.start));
    const to = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(diagnostic.range.end));
    const range = clampDiagnosticRange(from, to, documentText.replace(/\r\n?/g, '\n').length);
    if (!range || range.from !== requestedRange.from || range.to !== requestedRange.to) {
      return false;
    }
    if (diagnostic.message !== request.message) {
      return false;
    }
    if ((diagnostic.source ?? undefined) !== (request.source ?? undefined)) {
      return false;
    }
    return (normalizeDiagnosticCode(diagnostic.code) ?? undefined) === (request.code ?? undefined);
  });
}

function simpleReplacementFromCodeAction(
  document: MarkdownCustomDocument,
  requestedRange: { from: number; to: number },
  action: vscode.Command | vscode.CodeAction
): string | null {
  if ('disabled' in action && action.disabled) {
    return null;
  }

  let edit: vscode.TextEdit;
  if ('edit' in action && action.edit) {
    const entries = action.edit.entries();
    if (entries.length !== 1) {
      return null;
    }
    const [uri, edits] = entries[0];
    if (uri.toString() !== document.uri.toString() || edits.length !== 1) {
      return null;
    }
    [edit] = edits;
  } else {
    const commandEdit = cspellReplacementEdit(action, document.uri.toString(), document.version);
    if (!commandEdit) {
      return null;
    }
    edit = new vscode.TextEdit(new vscode.Range(
      commandEdit.range.start.line,
      commandEdit.range.start.character,
      commandEdit.range.end.line,
      commandEdit.range.end.character
    ), commandEdit.newText);
  }

  const documentText = document.getText();
  const editFrom = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(edit.range.start));
  const editTo = mapDocumentOffsetToNormalizedOffset(documentText, document.offsetAt(edit.range.end));
  const editRange = clampDiagnosticRange(editFrom, editTo, documentText.replace(/\r\n?/g, '\n').length);
  if (!editRange || editRange.from !== requestedRange.from || editRange.to !== requestedRange.to) {
    return null;
  }

  return edit.newText;
}

async function handleSaveImageFromClipboard(
  message: SaveImageFromClipboardMessage,
  documentUri: vscode.Uri
): Promise<SavedImagePathMessage> {
  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders || workspaceFolders.length === 0) {
    return {
      type: 'savedImagePath',
      requestId: message.requestId,
      success: false,
      error: 'No workspace folder open'
    };
  }

  const workspaceRoot = (vscode.workspace.getWorkspaceFolder(documentUri) ?? workspaceFolders[0]).uri;
  if (workspaceRoot.scheme !== 'file') {
    return {
      type: 'savedImagePath',
      requestId: message.requestId,
      success: false,
      error: 'Pasted images require a local workspace'
    };
  }

  const config = vscode.workspace.getConfiguration(EXTENSION_CONFIG_SECTION);
  const imageFolder = config.get<string>('imageFolder', 'assets');
  const decoded = decodePastedImageData(message.imageData);
  const filePath = resolvePastedImagePath(workspaceRoot.fsPath, imageFolder, message.fileName);
  if (!decoded || !filePath) {
    return {
      type: 'savedImagePath',
      requestId: message.requestId,
      success: false,
      error: !decoded ? 'Clipboard data is not a supported image' : 'Invalid image destination'
    };
  }

  try {
    const assetsFolderPath = path.dirname(filePath);
    const assetsFolderUri = vscode.Uri.file(assetsFolderPath);
    try {
      await vscode.workspace.fs.stat(assetsFolderUri);
    } catch {
      await vscode.workspace.fs.createDirectory(assetsFolderUri);
    }

    const [canonicalRoot, canonicalFolder] = await Promise.all([
      realpath(workspaceRoot.fsPath),
      realpath(assetsFolderPath)
    ]);
    if (!isPathInside(canonicalRoot, canonicalFolder)) {
      throw new Error('Image folder escapes the workspace');
    }
    try {
      if ((await lstat(filePath)).isSymbolicLink()) {
        throw new Error('Image destination is a symbolic link');
      }
    } catch (error) {
      if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
    }

    await vscode.workspace.fs.writeFile(vscode.Uri.file(filePath), decoded.bytes);

    const relativePath = path.relative(path.dirname(documentUri.fsPath), filePath);

    return {
      type: 'savedImagePath',
      requestId: message.requestId,
      success: true,
      path: relativePath.replace(/\\/g, '/')
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to save image';
    return {
      type: 'savedImagePath',
      requestId: message.requestId,
      success: false,
      error: errorMessage
    };
  }
}
