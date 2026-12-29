import * as path from 'node:path';
import { realpath } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import * as vscode from 'vscode';
import { registerAtomicSourceControl } from './atomic/sourceControl';
import { registerIntentExplorer } from './intents/explorer';
import { initializeTelemetry, trackTelemetry } from './telemetry';
import { initializeUpdateChecker } from './extension/updateChecker';
import {
  AGENT_REVIEW_FILE_OVERRIDE_CLEANUP_DELAY_MS,
  AGENT_REVIEW_POST_REOPEN_DEDUP_DELAY_MS,
  AGENT_REVIEW_REOPEN_ON_CLOSE_DELAY_MS,
  AgentReviewHandoffController
} from './agents/reviewHandoff';
import {
  areAgentReviewTextsEquivalent,
  findLikelyAgentReviewState,
  getComparableFileUri,
  isLikelyAgentReviewUri,
  resolveAgentReviewRedirectState
} from './agents/reviewState';
import {
  getComparableResourceKey,
  getOpenTextDocumentForComparableKey,
  getOpenTextDocumentForUri,
  getPreferredCommandUri
} from './agents/resourceMatching';
import { AgentReviewOverrideController } from './agents/reviewOverrides';
import { AgentReviewDocumentPrimer, isMarkdownFileUri } from './agents/documentPrimer';
import {
  EXTENSION_CONFIG_SECTION,
  LINE_NUMBERS_LEGACY_SETTING_KEY,
  LINE_NUMBERS_LEGACY_VISIBLE_SETTING_KEY,
  LINE_NUMBERS_SETTING_KEY,
  OUTLINE_VISIBLE_KEY,
  VIM_MODE_BEHAVIOR_SETTING_KEY,
  VIM_MODE_SETTING_KEY,
  CODE_BLOCKS_VSCODE_THEME_SETTING_KEY,
  CONTENT_MAX_WIDTH_SETTING_KEY,
  READ_ONLY_SETTING_KEY,
  getReadOnlyEnabled,
  setReadOnlyEnabled,
  getUseVscodeThemeForCodeBlocks,
  getCodeBlockVscodeTheme,
  syncEditorAssociations,
  type ExportHtmlImageMode,
  getExportHtmlImageMode,
  getExportEditorFontEnvironment,
  getExportPdfBrowserPath,
  getLineNumbersEnabled,
  getOutlinePosition,
  getOutlineVisible,
  getContentMaxWidthEnabled,
  getThemeSettings,
  getVimKeybindings,
  getVimLeaderKey,
  getVimModeEnabled,
  getKeymapBindings,
  KEYMAP_SETTING_KEY,
  isMarkdownDocumentPath,
  migrateLegacyToggleSettings,
  resetThemeSettingsToDefault
} from './shared/extensionConfig';
import { createPanelSessionController, type ExportFormat, type PanelSession } from './extension/panelSession';
import { resolveCriterionDestination } from './extension/criterionNavigation';
import { MarkdownCustomDocument } from './extension/markdownCustomDocument';
import { defaultThemeSettings, serializeThemeSettings, themePresets, type ThemeSettings, validateThemePayload } from './shared/themeDefaults';
import {
  runWithTimedUiTimeout,
  showTimedErrorMessage,
  showTimedInformationMessage,
  showTimedQuickPick,
  showTimedWarningMessage,
  showTimedWarningMessageWithItems
} from './shared/timedUi';
import type { ExportStyleEnvironment } from './export/runtime';

const VIEW_TYPE = 'sherpaIntent.editor';
const TICKET_VIEW_TYPE = 'sherpaIntent.ticket';
const ACTIVE_EDITOR_CONTEXT_KEY = 'sherpaIntent.activeEditor';
const FIND_OPTIONS_STATE_KEY = 'findOptions';
const CUSTOM_THEMES_STATE_KEY = 'customThemes';

type FindOptionsState = {
  wholeWord: boolean;
  caseSensitive: boolean;
};

type ThemeSource = 'built-in' | 'imported';

type ThemeQuickPickItem = vscode.QuickPickItem & {
  theme: ThemeSettings;
  source: ThemeSource;
};

type ImportedThemeQuickPickItem = vscode.QuickPickItem & {
  theme: ThemeSettings;
};

type ExportRuntimeModule = {
  renderExportHtmlDocument: (options: {
    markdownText: string;
    sourceDocumentPath: string;
    workspaceRoot?: string;
    outputFilePath: string;
    target: ExportFormat;
    htmlImageMode: ExportHtmlImageMode;
    theme: ThemeSettings;
    styleEnvironment?: ExportStyleEnvironment;
    editorFontEnvironment?: {
      editorFontFamily?: string;
      editorFontWeight?: string;
      editorFontSizePx?: number;
    };
    mermaidRuntimeSrc: string;
    katexStylesHref: string;
    baseHref: string;
    title: string;
  }) => { htmlDocument: string; hasMermaid: boolean; hasMath: boolean };
  writeFinalizedHtmlExport: (options: {
    htmlDocument: string;
    outputHtmlPath: string;
    browserExecutablePath?: string;
    puppeteerRuntimeModulePath?: string;
    timeoutMs?: number;
    skipHeadlessFinalize?: boolean;
  }) => Promise<void>;
  renderPdfFromHtmlExport: (options: {
    htmlDocument: string;
    outputPdfPath: string;
    browserExecutablePath?: string;
    puppeteerRuntimeModulePath?: string;
    timeoutMs?: number;
  }) => Promise<void>;
};

let exportRuntimeModulePromise: Promise<ExportRuntimeModule> | null = null;

export function activate(context: vscode.ExtensionContext): void {
  initializeTelemetry(context);
  initializeUpdateChecker(context, trackTelemetry);
  registerAtomicSourceControl(context);
  registerIntentExplorer(context);
  void vscode.commands.executeCommand('setContext', ACTIVE_EDITOR_CONTEXT_KEY, false);
  const useAsDefault = vscode.workspace.getConfiguration(EXTENSION_CONFIG_SECTION).get<boolean>('useAsDefault', false);
  void syncEditorAssociations(useAsDefault);

  const agentReviewHandoff = new AgentReviewHandoffController({
    viewType: VIEW_TYPE,
    getComparableResourceKey,
    getOpenTextDocumentForUri,
    hasLikelyReviewState: (targetUri, targetText) =>
      Boolean(findLikelyAgentReviewState(targetUri, getComparableResourceKey, getOpenTextDocumentForUri, targetText))
  });
  const agentReviewOverrides = new AgentReviewOverrideController(context, {
    getComparableResourceKey,
    getOpenTextDocumentForComparableKey,
    isLikelyAgentReviewUri
  });
  const agentReviewPrimer = new AgentReviewDocumentPrimer({
    getComparableResourceKey,
    getOpenTextDocumentForUri,
    overrides: agentReviewOverrides
  });
  void agentReviewOverrides.syncNow();

  const provider = new MarkdownWebviewProvider(context, agentReviewHandoff);

  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(VIEW_TYPE, provider, {
      supportsMultipleEditorsPerDocument: false,
      webviewOptions: { retainContextWhenHidden: true }
    })
  );
  context.subscriptions.push(vscode.window.registerCustomEditorProvider(TICKET_VIEW_TYPE, provider, {
    supportsMultipleEditorsPerDocument: false,
    webviewOptions: { retainContextWhenHidden: true }
  }));

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.useAsDefault`)) {
        const shouldUseAsDefault = vscode.workspace
          .getConfiguration(EXTENSION_CONFIG_SECTION)
          .get<boolean>('useAsDefault', false);
        void syncEditorAssociations(shouldUseAsDefault);
      }

      void provider.handleConfigurationChanged(event);
    })
  );

  context.subscriptions.push(
    vscode.window.onDidChangeActiveColorTheme(() => {
      provider.notifyThemeChanged();
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument((document) => {
      if (isMarkdownFileUri(document.uri)) {
        void agentReviewPrimer.ensureReady(document.uri);
      }
      if (!isLikelyAgentReviewUri(document.uri)) {
        return;
      }
      void agentReviewOverrides.syncNow();
      void agentReviewPrimer.whenIdle().then(() => {
        if (getOpenTextDocumentForUri(document.uri)) {
          return provider.redirectOpenEditorsForCopilotReview(document.uri);
        }
      }).catch((error) => {
        console.error('[MEO] redirectOpenEditorsForCopilotReview', error);
      });
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidCreateFiles((event) => {
      for (const uri of event.files) {
        void provider.refreshFileBackedDocument(uri);
        void agentReviewPrimer.ensureReady(uri);
      }
    })
  );

  const markdownFileWatcher = vscode.workspace.createFileSystemWatcher('**/*.{md,markdown,mdx,mdc}');
  context.subscriptions.push(
    markdownFileWatcher,
    markdownFileWatcher.onDidCreate((uri) => {
      void provider.refreshFileBackedDocument(uri);
      void agentReviewPrimer.ensureReady(uri);
    }),
    markdownFileWatcher.onDidChange((uri) => {
      void provider.refreshFileBackedDocument(uri);
      if (agentReviewHandoff.hasRecentMEOOwnedFileChangeForUri(uri)) {
        return;
      }
      if (getOpenTextDocumentForUri(uri)) {
        return;
      }
      void agentReviewPrimer.ensureReady(uri);
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidCloseTextDocument((document) => {
      if (!isLikelyAgentReviewUri(document.uri)) {
        return;
      }
      agentReviewOverrides.scheduleSync(AGENT_REVIEW_FILE_OVERRIDE_CLEANUP_DELAY_MS);
      const targetUri = getComparableFileUri(document.uri, getComparableResourceKey);
      if (targetUri) {
        const targetPath = (targetUri.path || targetUri.fsPath || '').toLowerCase();
        if (isMarkdownDocumentPath(targetPath)) {
          const openTargetDocument = getOpenTextDocumentForUri(targetUri);
          const reviewApplied = areAgentReviewTextsEquivalent(document.getText(), openTargetDocument?.getText());
          if (reviewApplied && agentReviewHandoff.hasOpenNativeTextTabForUri(targetUri)) {
            agentReviewHandoff.scheduleDeferredReopen(targetUri);
          }
        }

        agentReviewHandoff.notePendingMEOtabDedup(targetUri);
        agentReviewHandoff.scheduleMEOtabDedup(targetUri, AGENT_REVIEW_POST_REOPEN_DEDUP_DELAY_MS);
      }
      agentReviewHandoff.scheduleFlushDeferredReopens(AGENT_REVIEW_REOPEN_ON_CLOSE_DELAY_MS);
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument((event) => {
      const isAgentReviewDocument = isLikelyAgentReviewUri(event.document.uri);
      if (isAgentReviewDocument) {
        agentReviewOverrides.scheduleSync();
      }
      if (!agentReviewPrimer.isPriming && !agentReviewHandoff.hasRecentMEOOwnedFileChangeForUri(event.document.uri)) {
        void provider.redirectOpenEditorsForCopilotReview(event.document.uri);
      }

      const shouldReevaluate = agentReviewHandoff.shouldReevaluateDeferredReopen(
        event.document.uri,
        isAgentReviewDocument
      );
      if (!shouldReevaluate) {
        return;
      }

      if (!isAgentReviewDocument) {
        agentReviewOverrides.scheduleSync();
      }
      agentReviewHandoff.scheduleFlushDeferredReopens();
    })
  );

  context.subscriptions.push(
    vscode.window.tabGroups.onDidChangeTabs((event) => {
      agentReviewHandoff.noteRecentTextDiffActivity(event.opened);
      agentReviewHandoff.noteRecentTextDiffActivity(event.changed);
      if (!agentReviewPrimer.isPriming) {
        for (const tab of [...event.opened, ...event.changed]) {
          void primeDiffTabResources(tab, agentReviewPrimer);
        }
      }
      void agentReviewHandoff.flushPendingMEOtabDedups();
      if (!agentReviewHandoff.hasPendingDeferredReopens()) {
        return;
      }
      agentReviewHandoff.scheduleFlushDeferredReopens();
    })
  );

  void migrateLegacyToggleSettings(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.open', async (uriLike?: unknown) => {
      const targetUri = getPreferredCommandUri(uriLike);
      if (!targetUri) {
        return;
      }
      const targetPath = (targetUri.path || targetUri.fsPath || '').toLowerCase();
      if (!isMarkdownDocumentPath(targetPath)) {
        return;
      }
      const pendingReview = findLikelyAgentReviewState(
        targetUri,
        getComparableResourceKey,
        getOpenTextDocumentForUri,
        getOpenTextDocumentForUri(targetUri)?.getText()
      );
      await agentReviewPrimer.ensureReady(targetUri);
      try {
        await vscode.commands.executeCommand('vscode.openWith', targetUri, VIEW_TYPE);
      } catch {
        await agentReviewPrimer.ensureReady(targetUri, { forceNative: true });
        await vscode.commands.executeCommand('vscode.openWith', targetUri, VIEW_TYPE);
      }
      if (pendingReview) {
        agentReviewHandoff.scheduleDeferredReopen(targetUri);
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.setDefaultEditor', async () => {
      const previous = vscode.workspace.getConfiguration('workbench')
        .inspect<Record<string, string>>('editorAssociations')?.globalValue;
      await syncEditorAssociations(true);
      const current = vscode.workspace.getConfiguration('workbench')
        .inspect<Record<string, string>>('editorAssociations')?.globalValue;
      const markdownPatterns = ['*.md', '*.markdown', '*.mdx', '*.mdc'];
      if (markdownPatterns.some((pattern) => previous?.[pattern] !== VIEW_TYPE) &&
          markdownPatterns.every((pattern) => current?.[pattern] === VIEW_TYPE)) {
        trackTelemetry('sherpa.default_editor_set');
      }
      void showTimedInformationMessage('Markdown Editor Optimized is now set as the default editor for Markdown files.');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.resetThemeToDefault', async () => {
      const previous = JSON.stringify(serializeThemeSettings(getThemeSettings()));
      await resetThemeSettingsToDefault();
      const current = JSON.stringify(serializeThemeSettings(getThemeSettings()));
      if (current !== previous && current === JSON.stringify(serializeThemeSettings(defaultThemeSettings))) {
        trackTelemetry('sherpa.theme_reset');
      }
      provider.notifyThemeChanged();
      void showTimedInformationMessage('Markdown Editor Optimized theme was reset to default.');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.selectTheme', async () => {
      const themeItems = buildThemeQuickPickItems(context);
      const selectedTheme = await showTimedQuickPick(
        themeItems,
        { title: 'Select Theme', placeHolder: 'Select & apply a theme preset.' },
        0
      );

      if (!selectedTheme) {
        return;
      }

      const config = vscode.workspace.getConfiguration(EXTENSION_CONFIG_SECTION);
      const previous = JSON.stringify(serializeThemeSettings(getThemeSettings()));
      try {
        await config.update('theme', serializeThemeSettings(selectedTheme.theme), vscode.ConfigurationTarget.Global);
      } catch {
        void showTimedErrorMessage('Failed to apply theme preset.');
        return;
      }

      const current = JSON.stringify(serializeThemeSettings(getThemeSettings()));
      if (current !== previous && current === JSON.stringify(serializeThemeSettings(selectedTheme.theme))) {
        trackTelemetry('sherpa.theme_selected');
      }
      provider.notifyThemeChanged();
      const sourceSuffix = selectedTheme.source === 'imported' ? ' (imported)' : '';
      void showTimedInformationMessage(`Selected theme: ${selectedTheme.theme.name}${sourceSuffix}`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.importTheme', async () => {
      const openFiles = await vscode.window.showOpenDialog({
        title: 'Import Theme JSON',
        filters: { 'Theme JSON': ['json'] },
        canSelectMany: false
      });

      if (!openFiles?.length) {
        return;
      }

      const fileUri = openFiles[0];
      try {
        const fileContent = await vscode.workspace.fs.readFile(fileUri);
        const payload = JSON.parse(new TextDecoder().decode(fileContent));
        const validated = validateThemePayload(payload);
        if (!validated.success) {
          void showTimedErrorMessage(
            `Invalid theme file: ${validated.errors[0] || 'payload does not match schema.'}`
          );
          return;
        }

        const config = vscode.workspace.getConfiguration(EXTENSION_CONFIG_SECTION);
        const previousTheme = JSON.stringify(serializeThemeSettings(getThemeSettings()));
        const previousImports = JSON.stringify(getImportedThemes(context));
        await config.update('theme', serializeThemeSettings(validated.theme), vscode.ConfigurationTarget.Global);
        await upsertImportedTheme(context, validated.theme);
        if (JSON.stringify(getImportedThemes(context)) !== previousImports ||
            JSON.stringify(serializeThemeSettings(getThemeSettings())) !== previousTheme) {
          trackTelemetry('sherpa.theme_imported');
        }
        provider.notifyThemeChanged();
        void showTimedInformationMessage(`Imported theme: ${validated.theme.name}`);
      } catch (error) {
        void showTimedErrorMessage(`Failed to import theme: ${error instanceof Error ? error.message : String(error)}`);
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.exportTheme', async () => {
      const uri = await vscode.window.showSaveDialog({
        title: 'Export Theme JSON',
        filters: { 'Theme JSON': ['json'] },
        defaultUri: vscode.Uri.file('meo-theme.json'),
        saveLabel: 'Export Theme'
      });

      if (!uri) {
        return;
      }

      const theme = serializeThemeSettings(getThemeSettings());
      try {
        await vscode.workspace.fs.writeFile(
          uri,
          new TextEncoder().encode(`${JSON.stringify(theme, null, 2)}\n`)
        );
        trackTelemetry('sherpa.theme_exported');
        void showTimedInformationMessage(`Theme exported to ${uri.fsPath}`);
      } catch (error) {
        void showTimedErrorMessage(`Failed to export theme: ${error instanceof Error ? error.message : String(error)}`);
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.deleteImportedTheme', async () => {
      const importedThemes = getImportedThemes(context);
      if (!importedThemes.length) {
        void showTimedInformationMessage('No imported themes to delete.');
        return;
      }

      const selected = await showTimedQuickPick(
        importedThemes.map((theme) => ({
          label: theme.name,
          description: theme.id,
          theme
        } satisfies ImportedThemeQuickPickItem)),
        {
          title: 'Delete Imported Theme',
          placeHolder: 'Select an imported theme to delete'
        }
      );
      if (!selected) {
        return;
      }

      const confirm = await showTimedWarningMessageWithItems(
        `Delete imported theme "${selected.theme.name}"?`,
        { modal: true },
        ['Delete'] as const
      );
      if (confirm !== 'Delete') {
        return;
      }

      const deleted = await deleteImportedThemeById(context, selected.theme.id);
      if (!deleted) {
        void showTimedWarningMessage(`Could not find imported theme "${selected.theme.name}" to delete.`);
        return;
      }

      trackTelemetry('sherpa.theme_deleted');

      const currentTheme = getThemeSettings();
      const deletingActiveTheme = normalizeThemeId(currentTheme.id) === normalizeThemeId(selected.theme.id);
      const collidesWithBuiltIn = isBuiltInThemeId(selected.theme.id);
      if (deletingActiveTheme && !collidesWithBuiltIn) {
        const config = vscode.workspace.getConfiguration(EXTENSION_CONFIG_SECTION);
        await config.update('theme', serializeThemeSettings(themePresets[0] as ThemeSettings), vscode.ConfigurationTarget.Global);
        provider.notifyThemeChanged();
        void showTimedInformationMessage(`Deleted imported theme: ${selected.theme.name}. Active theme reset to ${themePresets[0].name}.`);
        return;
      }

      void showTimedInformationMessage(`Deleted imported theme: ${selected.theme.name}`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.toggleReadOnly', async () => {
      await provider.toggleReadOnly();
    }),
    vscode.commands.registerCommand('sherpaIntent.toggleMode', async () => {
      await provider.toggleActiveEditorMode();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.exportHtml', async () => {
      await provider.exportActiveDocument('html');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('sherpaIntent.exportPdf', async () => {
      await provider.exportActiveDocument('pdf');
    })
  );
}

export class MarkdownWebviewProvider implements vscode.CustomEditorProvider<MarkdownCustomDocument> {
  private readonly activePanels = new Set<vscode.WebviewPanel>();
  private readonly panelSessions = new Map<vscode.WebviewPanel, PanelSession>();
  private readonly customDocuments = new Map<string, MarkdownCustomDocument>();
  private readonly customDocumentChangeEmitter = new vscode.EventEmitter<
    vscode.CustomDocumentContentChangeEvent<MarkdownCustomDocument>
  >();
  readonly onDidChangeCustomDocument = this.customDocumentChangeEmitter.event;
  private lastActivePanel: vscode.WebviewPanel | null = null;
  private readonly pendingCriteria = new Map<string, string>();

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly agentReviewHandoff: AgentReviewHandoffController
  ) {
    this.context.subscriptions.push(this.customDocumentChangeEmitter);
    this.context.subscriptions.push(
      vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.contentChanges.length === 0) {
          return;
        }
        const customDocument = this.customDocuments.get(event.document.uri.toString());
        if (!customDocument) {
          return;
        }
        customDocument.notifyExternalChange(event.document);
      }),
      vscode.workspace.onDidCloseTextDocument((textDocument) => {
        const customDocument = this.customDocuments.get(textDocument.uri.toString());
        if (!customDocument) {
          return;
        }
        customDocument.detachTextDocument(textDocument);
        void this.refreshFileBackedDocument(textDocument.uri);
      }),
      vscode.workspace.onDidSaveTextDocument((textDocument) => {
        this.customDocuments.get(textDocument.uri.toString())?.noteSavedTextDocument(textDocument);
      })
    );
  }

  async openCustomDocument(
    uri: vscode.Uri,
    openContext: vscode.CustomDocumentOpenContext,
    _token: vscode.CancellationToken
  ): Promise<MarkdownCustomDocument> {
    const customDocument = await MarkdownCustomDocument.open(uri, openContext);
    customDocument.bindLifecycle(() => {
      if (this.customDocuments.get(uri.toString()) === customDocument) {
        this.customDocuments.delete(uri.toString());
      }
    });
    this.customDocuments.set(uri.toString(), customDocument);
    customDocument.onDidChangeContent((kind) => {
      if (kind === 'edit') {
        this.customDocumentChangeEmitter.fire({ document: customDocument });
      }
    });
    return customDocument;
  }

  async resolveCustomEditor(
    document: MarkdownCustomDocument,
    panel: vscode.WebviewPanel,
    token: vscode.CancellationToken
  ): Promise<void> {
    await this.resolveMarkdownEditor(document, panel, token);
  }

  async saveCustomDocument(document: MarkdownCustomDocument): Promise<void> {
    await this.prepareDocumentSave(document);
    await document.save();
  }

  async saveCustomDocumentAs(document: MarkdownCustomDocument, destination: vscode.Uri): Promise<void> {
    await this.prepareDocumentSave(document);
    await document.save(destination);
  }

  private async prepareDocumentSave(document: MarkdownCustomDocument): Promise<void> {
    const session = Array.from(this.panelSessions.values()).find((candidate) => candidate.document === document);
    if (session && !await session.prepareSave()) {
      throw new Error(`Cannot save ${document.uri.fsPath || document.uri.toString()}: pending editor changes were not applied.`);
    }
  }

  async revertCustomDocument(document: MarkdownCustomDocument): Promise<void> {
    await document.revert();
  }

  async backupCustomDocument(
    document: MarkdownCustomDocument,
    context: vscode.CustomDocumentBackupContext,
    _token: vscode.CancellationToken
  ): Promise<vscode.CustomDocumentBackup> {
    return document.backup(context.destination);
  }

  async refreshFileBackedDocument(uri: vscode.Uri): Promise<void> {
    try {
      await this.customDocuments.get(uri.toString())?.refreshFromDisk();
    } catch (error) {
      console.error('[MEO] refreshFileBackedDocument', error);
    }
  }

  async exportActiveDocument(format: ExportFormat): Promise<void> {
    const session = this.getActiveSession();
    if (!session) {
      void showTimedWarningMessage('Open a Markdown file in Markdown Editor Optimized before exporting.');
      return;
    }

    await this.exportSessionDocument(session, format);
  }

  async redirectOpenEditorsForCopilotReview(triggerUri: vscode.Uri): Promise<void> {
    const reviewState = resolveAgentReviewRedirectState(
      triggerUri,
      getComparableResourceKey,
      getOpenTextDocumentForUri
    );
    if (!reviewState) {
      return;
    }

    const reviewKey = getComparableResourceKey(reviewState.uri);
    if (!reviewKey) {
      return;
    }

    for (const session of Array.from(this.panelSessions.values())) {
      if (getComparableResourceKey(session.documentUri) !== reviewKey) {
        continue;
      }

      if (this.agentReviewHandoff.hasRecentTextDiffActivityForUri(session.documentUri)) {
        continue;
      }

      if (this.agentReviewHandoff.hasOpenTextDiffTabForUri(session.documentUri)) {
        continue;
      }

      if (areAgentReviewTextsEquivalent(reviewState.text, session.document.getText())) {
        continue;
      }

      this.agentReviewHandoff.scheduleDeferredReopen(session.documentUri);
      await this.redirectCopilotReviewToNativeEditor(session.documentUri, session.panel);
    }
  }

  async handleConfigurationChanged(event: vscode.ConfigurationChangeEvent): Promise<void> {
    if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${READ_ONLY_SETTING_KEY}`)) {
      this.broadcast({ type: 'readOnlyChanged', enabled: getReadOnlyEnabled() });
    }

    if (
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${LINE_NUMBERS_SETTING_KEY}`) ||
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${LINE_NUMBERS_LEGACY_SETTING_KEY}`) ||
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${LINE_NUMBERS_LEGACY_VISIBLE_SETTING_KEY}`)
    ) {
      this.broadcast({ type: 'lineNumbersChanged', enabled: getLineNumbersEnabled(this.context) });
    }

    if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${CONTENT_MAX_WIDTH_SETTING_KEY}`)) {
      this.broadcast({ type: 'contentMaxWidthChanged', enabled: getContentMaxWidthEnabled(this.context) });
    }

    if (
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${VIM_MODE_BEHAVIOR_SETTING_KEY}`) ||
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${VIM_MODE_SETTING_KEY}`) ||
      event.affectsConfiguration('vim.enable')
    ) {
      this.broadcast({ type: 'vimModeChanged', enabled: getVimModeEnabled(this.context) });
    }

    if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${KEYMAP_SETTING_KEY}`)) {
      this.broadcast({ type: 'keymapChanged', keymap: getKeymapBindings() });
    }

    if (
      event.affectsConfiguration('vim.normalModeKeyBindings') ||
      event.affectsConfiguration('vim.normalModeKeyBindingsNonRecursive') ||
      event.affectsConfiguration('vim.insertModeKeyBindings') ||
      event.affectsConfiguration('vim.insertModeKeyBindingsNonRecursive') ||
      event.affectsConfiguration('vim.visualModeKeyBindings') ||
      event.affectsConfiguration('vim.visualModeKeyBindingsNonRecursive') ||
      event.affectsConfiguration('vim.leader')
    ) {
      this.broadcast({ type: 'vimKeybindingsChanged', keybindings: getVimKeybindings(), leaderKey: getVimLeaderKey() });
    }

    if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.outline.position`)) {
      this.broadcast({ type: 'outlinePositionChanged', position: getOutlinePosition() });
    }

    if (
      event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.theme`)
    ) {
      this.broadcast({ type: 'themeChanged', theme: getThemeSettings(), codeTheme: getCodeBlockVscodeTheme() });
    }

    if (event.affectsConfiguration(`${EXTENSION_CONFIG_SECTION}.${CODE_BLOCKS_VSCODE_THEME_SETTING_KEY}`)) {
      this.broadcast({
        type: 'shikiCodeBlocksChanged',
        enabled: getUseVscodeThemeForCodeBlocks(),
        codeTheme: getCodeBlockVscodeTheme()
      });
    }
  }

  notifyThemeChanged(): void {
    this.broadcast({ type: 'themeChanged', theme: getThemeSettings(), codeTheme: getCodeBlockVscodeTheme() });
  }

  async toggleActiveEditorMode(): Promise<void> {
    const session = this.getActiveSession();
    if (!session) {
      return;
    }

    this.lastActivePanel = session.panel;
    await session.ensureInitDelivered();
    await session.panel.webview.postMessage({ type: 'toggleMode' });
  }

  async toggleReadOnly(): Promise<void> {
    const previous = getReadOnlyEnabled();
    await setReadOnlyEnabled(!previous);
    if (getReadOnlyEnabled() !== previous) trackTelemetry('sherpa.read_only_toggled');
  }

  async resolveMarkdownEditor(
    document: MarkdownCustomDocument,
    panel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    const pendingReview = findLikelyAgentReviewState(
      document.uri,
      getComparableResourceKey,
      getOpenTextDocumentForUri,
      document.getText()
    );
    if (pendingReview) {
      this.agentReviewHandoff.scheduleDeferredReopen(document.uri);
      await this.redirectCopilotReviewToNativeEditor(document.uri, panel, true);
      return;
    }

    this.activePanels.add(panel);

    const documentUri = document.uri;
    const distRoot = vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist');
    panel.webview.options = {
      enableScripts: true,
      localResourceRoots: collectLocalResourceRoots(distRoot, documentUri)
    };

    const controller = createPanelSessionController({
      panel,
      document,
      documentUri,
      context: this.context,
      agentReviewHandoff: this.agentReviewHandoff,
      onExportDocument: (session, format) => this.exportSessionDocument(session, format),
      getFindOptions: () => this.getFindOptions(),
      setFindOptions: (options) => this.setFindOptions(options),
      setOutlineVisible: (visible) => this.setOutlineVisible(visible),
      onPanelActivated: (activePanel) => {
        this.lastActivePanel = activePanel;
      },
      onPanelViewStateChanged: () => {
        this.updateActiveEditorContext();
      },
      onPanelDisposed: (disposedPanel) => {
        this.activePanels.delete(disposedPanel);
        this.panelSessions.delete(disposedPanel);
        if (this.lastActivePanel === disposedPanel) {
          this.lastActivePanel = null;
        }
        this.updateActiveEditorContext();
      },
      onOpenCriterion: async (reference) => {
        if (!this.activePanels.has(panel)) return;
        try {
          const destination = await resolveCriterionDestination(documentUri, document.getText(), reference, async uri => {
            const session = await this.findCriterionSession(uri);
            if (session) return session.document.getText();
            for (const current of this.customDocuments.values()) if (await this.sameCriterionResource(current.uri, uri)) return current.getText();
            return undefined;
          });
          if (this.activePanels.has(panel)) await this.openCriterion(destination.uri, destination.criterion);
        } catch (error) {
          if (this.activePanels.has(panel)) void vscode.window.showWarningMessage(error instanceof Error ? error.message : 'The linked criterion could not be opened.');
        }
      },
    });

    panel.webview.html = this.getWebviewHtml(panel.webview);
    this.panelSessions.set(panel, controller.session);
    const criterionKey = getComparableResourceKey(documentUri) || documentUri.toString();
    const criterion = this.pendingCriteria.get(criterionKey);
    if (criterion) {
      this.pendingCriteria.delete(criterionKey);
      void controller.session.revealCriterion(criterion).catch(() => vscode.window.showWarningMessage('The linked criterion could not be revealed.'));
    }
    if (panel.active) {
      this.lastActivePanel = panel;
    }
    this.updateActiveEditorContext();
    if (/(?:^|\/)(?:intent\.md|[^/]+\.intent\.md)$/.test(documentUri.path)) trackTelemetry('sherpa.intent_opened');
    else trackTelemetry('sherpa.markdown_opened');
  }

  private broadcast(message: Record<string, unknown>): void {
    for (const panel of this.activePanels) {
      void panel.webview.postMessage(message);
    }
  }

  private async sameCriterionResource(left: vscode.Uri, right: vscode.Uri): Promise<boolean> {
    if (left.scheme !== 'file' || right.scheme !== 'file') return false;
    const key = getComparableResourceKey(left);
    if (key && key === getComparableResourceKey(right)) return true;
    const [a, b] = await Promise.all([realpath(left.fsPath).catch(() => undefined), realpath(right.fsPath).catch(() => undefined)]);
    return a !== undefined && a === b;
  }

  private async findCriterionSession(uri: vscode.Uri): Promise<PanelSession | undefined> {
    const sessions = [...this.panelSessions.values()].sort((a, b) => Number(b.panel.active) - Number(a.panel.active));
    for (const session of sessions) if (await this.sameCriterionResource(session.documentUri, uri) && this.panelSessions.get(session.panel) === session) return session;
    return undefined;
  }

  private async openCriterion(uri: vscode.Uri, criterion: string): Promise<void> {
    const existing = await this.findCriterionSession(uri);
    if (existing) {
      existing.panel.reveal();
      await existing.revealCriterion(criterion);
      return;
    }
    let target = uri.with({ fragment: '' });
    for (const document of vscode.workspace.textDocuments) if (await this.sameCriterionResource(document.uri, uri)) { target = document.uri.with({ fragment: '' }); break; }
    const key = getComparableResourceKey(target) || target.toString();
    if (!this.pendingCriteria.has(key) && this.pendingCriteria.size >= 128) throw new Error('Too many criterion links are waiting for editors to open. Try again after those editors are ready.');
    this.pendingCriteria.set(key, criterion);
    try {
      // Use the normal opener/primer, but never a fragment-bearing document URI:
      // a fragment must not create a second dirty custom-document model.
      await vscode.commands.executeCommand('sherpaIntent.open', target);
      const session = await this.findCriterionSession(target);
      if (session && this.pendingCriteria.get(key) === criterion) {
        this.pendingCriteria.delete(key); await session.revealCriterion(criterion);
      }
    } catch (error) {
      if (this.pendingCriteria.get(key) === criterion) this.pendingCriteria.delete(key);
      throw error;
    }
  }

  private getFindOptions(): FindOptionsState {
    const stored = this.context.globalState.get<Partial<FindOptionsState> | undefined>(FIND_OPTIONS_STATE_KEY);
    return {
      wholeWord: stored?.wholeWord === true,
      caseSensitive: stored?.caseSensitive === true
    };
  }

  private async setFindOptions(options: FindOptionsState): Promise<void> {
    const nextOptions: FindOptionsState = {
      wholeWord: options.wholeWord === true,
      caseSensitive: options.caseSensitive === true
    };
    const currentOptions = this.getFindOptions();
    if (
      currentOptions.wholeWord === nextOptions.wholeWord &&
      currentOptions.caseSensitive === nextOptions.caseSensitive
    ) {
      return;
    }

    await this.context.globalState.update(FIND_OPTIONS_STATE_KEY, nextOptions);
    this.broadcast({ type: 'findOptionsChanged', findOptions: nextOptions });
  }

  private async setOutlineVisible(visible: boolean): Promise<void> {
    const nextVisible = visible === true;
    if (getOutlineVisible(this.context) === nextVisible) {
      return;
    }

    await this.context.globalState.update(OUTLINE_VISIBLE_KEY, nextVisible);
    trackTelemetry('sherpa.outline_toggled');
    this.broadcast({ type: 'outlineVisibilityChanged', visible: nextVisible });
  }

  private updateActiveEditorContext(): void {
    const hasActiveMEOEditor = Array.from(this.panelSessions.keys()).some((panel) => panel.active);
    void vscode.commands.executeCommand('setContext', ACTIVE_EDITOR_CONTEXT_KEY, hasActiveMEOEditor);
  }

  private getActiveSession(): PanelSession | null {
    if (this.lastActivePanel && this.panelSessions.has(this.lastActivePanel)) {
      return this.panelSessions.get(this.lastActivePanel) ?? null;
    }

    for (const panel of this.activePanels) {
      if (panel.active && this.panelSessions.has(panel)) {
        this.lastActivePanel = panel;
        return this.panelSessions.get(panel) ?? null;
      }
    }

    const first = this.panelSessions.values().next();
    return first.done ? null : first.value;
  }

  private async exportSessionDocument(session: PanelSession, format: ExportFormat): Promise<void> {
    this.lastActivePanel = session.panel;

    if (session.documentUri.scheme !== 'file') {
      void showTimedWarningMessage('Export is only supported for local Markdown files in the current version.');
      return;
    }

    const saveUri = await this.promptExportTargetUri(session.documentUri, format);
    if (!saveUri) {
      return;
    }

    try {
      await runWithTimedUiTimeout(() =>
        vscode.window.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            cancellable: false,
            title: format === 'html' ? 'Exporting Markdown to HTML' : 'Exporting Markdown to PDF'
          },
          async (progress) => {
            progress.report({ message: 'Collecting editor content…' });
            const snapshot = await session.requestExportSnapshot();

            progress.report({ message: 'Rendering export document…' });
            const exportRuntime = await loadExportRuntimeModule(this.context.extensionUri);
            const exportRender = await this.buildExportHtmlDocument(exportRuntime, {
              markdownText: snapshot.text,
              sourceDocumentUri: session.documentUri,
              outputFileUri: saveUri,
              target: format,
              htmlImageMode: getExportHtmlImageMode(),
              styleEnvironment: snapshot.environment
            });

            const browserExecutablePath = getExportPdfBrowserPath();
            const puppeteerRuntimeModulePath = vscode.Uri.joinPath(
              this.context.extensionUri,
              'dist',
              'puppeteer-runtime.mjs'
            ).fsPath;
            progress.report({ message: format === 'html' ? 'Finalizing HTML…' : 'Rendering PDF in headless browser…' });

            if (format === 'html') {
              await exportRuntime.writeFinalizedHtmlExport({
                htmlDocument: exportRender.htmlDocument,
                outputHtmlPath: saveUri.fsPath,
                browserExecutablePath,
                puppeteerRuntimeModulePath,
                skipHeadlessFinalize: !exportRender.hasMermaid
              });
              trackTelemetry('sherpa.html_exported');
              return;
            }

            await exportRuntime.renderPdfFromHtmlExport({
              htmlDocument: exportRender.htmlDocument,
              outputPdfPath: saveUri.fsPath,
              browserExecutablePath,
              puppeteerRuntimeModulePath
            });
            trackTelemetry('sherpa.pdf_exported');
          }
        )
      );

      void vscode.window.setStatusBarMessage(
        `${format.toUpperCase()} export completed: ${saveUri.fsPath}`,
        5000
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Export failed';
      void showTimedErrorMessage(`${format.toUpperCase()} export failed: ${message}`);
    }
  }

  private async promptExportTargetUri(documentUri: vscode.Uri, format: ExportFormat): Promise<vscode.Uri | undefined> {
    const defaultUri = vscode.Uri.file(replaceFileExtension(documentUri.fsPath, format === 'html' ? '.html' : '.pdf'));
    return vscode.window.showSaveDialog({
      defaultUri,
      filters: format === 'html'
        ? { HTML: ['html', 'htm'] }
        : { PDF: ['pdf'] },
      saveLabel: format === 'html' ? 'Export HTML' : 'Export PDF'
    });
  }

  private async buildExportHtmlDocument(
    exportRuntime: ExportRuntimeModule,
    params: {
      markdownText: string;
      sourceDocumentUri: vscode.Uri;
      outputFileUri: vscode.Uri;
      target: ExportFormat;
      htmlImageMode: ExportHtmlImageMode;
      styleEnvironment?: ExportStyleEnvironment;
    }
  ): Promise<{ htmlDocument: string; hasMermaid: boolean; hasMath: boolean }> {
    const mermaidRuntimeSrc = pathToFileURL(
      vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'mermaid.min.js').fsPath
    ).toString();
    const katexStylesHref = pathToFileURL(
      vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'katex', 'katex.min.css').fsPath
    ).toString();
    const baseHref = pathToFileURL(`${path.dirname(params.outputFileUri.fsPath)}${path.sep}`).toString();
    const workspaceRoot = vscode.workspace.getWorkspaceFolder(params.sourceDocumentUri)?.uri.fsPath
      ?? path.dirname(params.sourceDocumentUri.fsPath);
    return exportRuntime.renderExportHtmlDocument({
      markdownText: params.markdownText,
      sourceDocumentPath: params.sourceDocumentUri.fsPath,
      workspaceRoot,
      outputFilePath: params.outputFileUri.fsPath,
      target: params.target,
      htmlImageMode: params.htmlImageMode,
      theme: getThemeSettings(),
      styleEnvironment: params.styleEnvironment,
      editorFontEnvironment: getExportEditorFontEnvironment(),
      mermaidRuntimeSrc,
      katexStylesHref,
      baseHref,
      title: path.basename(params.outputFileUri.fsPath)
    });
  }

  private async redirectCopilotReviewToNativeEditor(
    uri: vscode.Uri,
    panel: vscode.WebviewPanel,
    preserveFocus = false
  ): Promise<void> {
    const viewColumn = panel.viewColumn ?? vscode.ViewColumn.Active;
    await vscode.commands.executeCommand(
      'vscode.openWith',
      uri,
      'default',
      {
        viewColumn,
        preserveFocus,
        preview: true
      }
    );
    panel.dispose();
  }

  private getWebviewHtml(webview: vscode.Webview): string {
    const scriptUri = webview
      .asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'index.js'))
      .toString();
    const styleUri = webview
      .asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'index.css'))
      .toString();
    const katexStyleUri = webview
      .asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'katex', 'katex.min.css'))
      .toString();
    const mermaidRuntimeUri = webview
      .asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, 'webview', 'dist', 'mermaid.min.js'))
      .toString();
    const nonce = getNonce();
    const initialHtmlClass = getContentMaxWidthEnabled(this.context)
      ? ' class="meo-content-max-width-enabled meo-toolbar-aligning"'
      : '';
    const csp = [
      "default-src 'none'",
      `img-src ${webview.cspSource} https:`,
      `font-src ${webview.cspSource}`,
      `style-src ${webview.cspSource} 'unsafe-inline'`,
      `script-src ${webview.cspSource} 'nonce-${nonce}' 'wasm-unsafe-eval'`
    ].join('; ');

    return `<!DOCTYPE html>
    <html lang="en"${initialHtmlClass}>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta http-equiv="Content-Security-Policy" content="${csp};" />
        <title>Markdown Editor Optimized</title>
        <style>${getWebviewPreloadShellCss()}</style>
        <link href="${katexStyleUri}" rel="stylesheet" />
        <link href="${styleUri}" rel="stylesheet" />
      </head>
      <body data-meo-mermaid-src="${mermaidRuntimeUri}">
        <div id="app" class="editor-root">
          ${getWebviewPreloadShellMarkup()}
        </div>
        <script type="module" nonce="${nonce}" src="${scriptUri}"></script>
      </body>
    </html>`;
  }
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let i = 0; i < 32; i += 1) {
    nonce += chars[Math.floor(Math.random() * chars.length)];
  }
  return nonce;
}

function getWebviewPreloadShellCss(): string {
  return `
      html, body {
        margin: 0;
        padding: 0;
        height: 100%;
      }
      body {
        background: var(--meo-background, var(--vscode-editor-background));
      }
      #app {
        min-height: 100%;
        display: flex;
        flex-direction: column;
      }
      #app > .mode-toolbar.meo-preload-toolbar {
        min-height: 40px;
        box-sizing: border-box;
        background: var(--vscode-sideBar-background);
      }
      #app > .editor-wrapper.meo-preload-editor-shell {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      #app > .editor-wrapper.meo-preload-editor-shell > .editor-host {
        flex: 1;
        min-width: 0;
        min-height: 0;
        background: var(--meo-background, var(--vscode-editor-background));
      }
    `;
}

function getWebviewPreloadShellMarkup(): string {
  return `
          <div class="mode-toolbar meo-preload-toolbar" role="presentation" aria-hidden="true"></div>
          <div class="editor-wrapper meo-preload-editor-shell" role="presentation" aria-hidden="true">
            <div class="editor-host"></div>
          </div>
        `;
}

async function loadExportRuntimeModule(extensionUri: vscode.Uri): Promise<ExportRuntimeModule> {
  if (!exportRuntimeModulePromise) {
    const runtimePath = vscode.Uri.joinPath(extensionUri, 'dist', 'export-runtime.js').fsPath;
    const runtimeUrl = pathToFileURL(runtimePath).toString();
    exportRuntimeModulePromise = import(runtimeUrl)
      .then((mod: unknown) => unwrapExportRuntimeModule(mod))
      .catch((error) => {
        exportRuntimeModulePromise = null;
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to load export runtime (${runtimePath}). Run the extension build to regenerate it. ${message}`);
      });
  }

  return exportRuntimeModulePromise;
}

function unwrapExportRuntimeModule(mod: unknown): ExportRuntimeModule {
  let current: unknown = mod;
  for (let i = 0; i < 5; i += 1) {
    const candidate = current as Partial<ExportRuntimeModule> | undefined;
    if (
      candidate &&
      typeof candidate.renderExportHtmlDocument === 'function' &&
      typeof candidate.writeFinalizedHtmlExport === 'function' &&
      typeof candidate.renderPdfFromHtmlExport === 'function'
    ) {
      return candidate as ExportRuntimeModule;
    }

    if (!current || typeof current !== 'object' || !('default' in current)) {
      break;
    }
    current = (current as { default?: unknown }).default;
  }

  throw new Error('Loaded export runtime does not expose the expected export functions.');
}

function collectLocalResourceRoots(distRoot: vscode.Uri, documentUri: vscode.Uri): vscode.Uri[] {
  const roots = new Map<string, vscode.Uri>();
  roots.set(distRoot.toString(), distRoot);

  const documentDir = vscode.Uri.file(path.dirname(documentUri.fsPath));
  roots.set(documentDir.toString(), documentDir);

  for (const folder of vscode.workspace.workspaceFolders ?? []) {
    roots.set(folder.uri.toString(), folder.uri);
  }

  return Array.from(roots.values());
}

function replaceFileExtension(filePath: string, ext: '.html' | '.pdf'): string {
  const parsed = path.parse(filePath);
  return path.join(parsed.dir, `${parsed.name}${ext}`);
}






function buildThemeQuickPickItems(context: vscode.ExtensionContext): ThemeQuickPickItem[] {
  const builtInItems: ThemeQuickPickItem[] = themePresets.map((theme) => ({
    label: theme.name,
    description: theme.id,
    detail: 'Built-in',
    theme,
    source: 'built-in'
  }));
  const importedItems: ThemeQuickPickItem[] = getImportedThemes(context).map((theme) => ({
    label: theme.name,
    description: theme.id,
    detail: 'Imported',
    theme,
    source: 'imported'
  }));

  return [...builtInItems, ...importedItems];
}

function getImportedThemes(context: vscode.ExtensionContext): ThemeSettings[] {
  const raw = context.globalState.get<unknown>(CUSTOM_THEMES_STATE_KEY);
  if (!Array.isArray(raw)) {
    return [];
  }

  const themesById = new Map<string, ThemeSettings>();
  for (const item of raw) {
    const validated = validateThemePayload(item);
    if (!validated.success) {
      continue;
    }
    themesById.set(normalizeThemeId(validated.theme.id), validated.theme);
  }

  return Array.from(themesById.values())
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function upsertImportedTheme(context: vscode.ExtensionContext, theme: ThemeSettings): Promise<void> {
  const importedThemes = getImportedThemes(context);
  const existingIndex = importedThemes.findIndex((item) => normalizeThemeId(item.id) === normalizeThemeId(theme.id));
  if (existingIndex >= 0) {
    importedThemes[existingIndex] = theme;
  } else {
    importedThemes.push(theme);
  }

  importedThemes.sort((a, b) => a.name.localeCompare(b.name));
  await context.globalState.update(
    CUSTOM_THEMES_STATE_KEY,
    importedThemes.map((item) => serializeThemeSettings(item))
  );
}

async function deleteImportedThemeById(context: vscode.ExtensionContext, themeId: string): Promise<boolean> {
  const normalizedThemeId = normalizeThemeId(themeId);
  const importedThemes = getImportedThemes(context);
  const nextImportedThemes = importedThemes.filter((item) => normalizeThemeId(item.id) !== normalizedThemeId);

  if (nextImportedThemes.length === importedThemes.length) {
    return false;
  }

  await context.globalState.update(
    CUSTOM_THEMES_STATE_KEY,
    nextImportedThemes.map((item) => serializeThemeSettings(item))
  );
  return true;
}

function isBuiltInThemeId(themeId: string): boolean {
  const normalizedThemeId = normalizeThemeId(themeId);
  return themePresets.some((item) => normalizeThemeId(item.id) === normalizedThemeId);
}

function normalizeThemeId(id: string): string {
  return id.trim().toLowerCase();
}

function primeDiffTabResources(tab: vscode.Tab, primer: AgentReviewDocumentPrimer): void {
  const input = tab.input;
  if (!(input instanceof vscode.TabInputTextDiff)) {
    return;
  }

  for (const uri of [input.original, input.modified]) {
    if (isMarkdownFileUri(uri)) {
      void primer.ensureReady(uri, { forceNative: true });
    }
  }
}

export function deactivate(): void {}
