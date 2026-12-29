import * as vscode from 'vscode';
import { UpdateChecker, updatePromptTelemetry } from '../updateCheck';
import type { TelemetryEventName } from '../shared/telemetryContract';

const DOWNLOAD_BUTTON = 'Download Update';
const RELEASE_NOTES_BUTTON = 'Release Notes';

export function initializeUpdateChecker(context: vscode.ExtensionContext, track: (event: TelemetryEventName) => void): void {
  const checker = new UpdateChecker({
    currentVersion: String(context.extension.packageJSON.version ?? ''),
    isEnabled: () => vscode.workspace.getConfiguration('sherpa.updateCheck').get<boolean>('enabled', true),
    fetchJson: async url => {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
        redirect: 'error',
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw new Error(`Open VSX returned ${response.status}`);
      return response.json();
    },
    storage: {
      get: key => context.globalState.get(key),
      update: (key, value) => context.globalState.update(key, value),
    },
    now: () => Date.now(),
    setTimer: (callback, milliseconds) => {
      const timer = setTimeout(callback, milliseconds);
      timer.unref?.();
      return { dispose: () => clearTimeout(timer) };
    },
    showUpdateAvailable: async update => {
      const choice = await vscode.window.showInformationMessage(
        `Atomic Sherpa ${update.latestVersion} is available (you are on ${update.currentVersion}). ` +
        'Because Sherpa is not on the VS Code Marketplace, this installation may not update automatically.',
        DOWNLOAD_BUTTON,
        RELEASE_NOTES_BUTTON,
      );
      const telemetryEvent = updatePromptTelemetry(choice, DOWNLOAD_BUTTON, RELEASE_NOTES_BUTTON);
      if (telemetryEvent) track(telemetryEvent);
      if (choice === DOWNLOAD_BUTTON) {
        await vscode.env.openExternal(vscode.Uri.parse(update.downloadUrl));
      } else if (choice === RELEASE_NOTES_BUTTON) {
        await vscode.env.openExternal(vscode.Uri.parse(update.releaseNotesUrl));
      }
    },
    showUpToDate: currentVersion => {
      void vscode.window.showInformationMessage(`Atomic Sherpa is up to date (v${currentVersion}).`);
    },
    showCheckFailed: () => {
      void vscode.window.showWarningMessage('Atomic Sherpa could not check Open VSX for updates. Check your connection and try again.');
    },
  });

  context.subscriptions.push(
    { dispose: () => checker.dispose() },
    vscode.commands.registerCommand('sherpa.checkForUpdates', () => checker.checkNow(true)),
    vscode.workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('sherpa.updateCheck')) checker.reschedule();
    }),
  );
  checker.start();
}
