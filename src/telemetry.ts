import { randomUUID } from 'node:crypto';
import * as vscode from 'vscode';
import { TelemetryCollector, TELEMETRY_INSTALLATION_KEY } from './telemetry/collector';
import {
  DISABLE_ANALYTICS, KEEP_ANALYTICS_ENABLED, TELEMETRY_NOTICE_KEY, TelemetryOnboarding,
} from './telemetry/onboarding';
import type { TelemetryEventName } from './shared/telemetryContract';

let activeCollector: TelemetryCollector | undefined;

export function initializeTelemetry(context: vscode.ExtensionContext): void {
  if (activeCollector) return;
  let collector: TelemetryCollector | undefined;
  let onboarding: TelemetryOnboarding | undefined;
  const subscriptions: vscode.Disposable[] = [];
  try {
    const disclosure = new TelemetryOnboarding({
      readCompletion: () => context.globalState.get<unknown>(TELEMETRY_NOTICE_KEY),
      isEnabled: () => vscode.workspace.getConfiguration('sherpa.telemetry').get<boolean>('enabled', true) &&
        vscode.env.isTelemetryEnabled,
      showNotice: () => vscode.window.showInformationMessage(
        'Sherpa analytics are enabled by default. Sherpa sends feature-use events and a random installation ID ' +
        'to help improve the extension, never your code, repository details, or document content. ' +
        'You can disable analytics now or anytime in settings. Your editor telemetry preference is always respected.',
        DISABLE_ANALYTICS, KEEP_ANALYTICS_ENABLED,
      ),
      disableAnalytics: () => vscode.workspace.getConfiguration('sherpa.telemetry')
        .update('enabled', false, vscode.ConfigurationTarget.Global),
      persistCompletion: () => context.globalState.update(TELEMETRY_NOTICE_KEY, true),
      onDidComplete: () => collector?.refresh(),
    });
    onboarding = disclosure;
    collector = new TelemetryCollector({
      extensionId: context.extension.id,
      extensionVersion: context.extension.packageJSON.version,
      appName: vscode.env.appName,
      platform: process.platform,
      readSettings: () => {
        const settings = vscode.workspace.getConfiguration('sherpa.telemetry');
        return {
          enabled: disclosure.isComplete && settings.get<boolean>('enabled', true),
          endpoint: settings.get<string>('endpoint', ''),
        };
      },
      isIdeTelemetryEnabled: () => vscode.env.isTelemetryEnabled,
      storage: {
        get: () => context.globalState.get<unknown>(TELEMETRY_INSTALLATION_KEY),
        update: value => context.globalState.update(TELEMETRY_INSTALLATION_KEY, value),
      },
      randomUUID,
      createLogger: (sender, options) => vscode.env.createTelemetryLogger(sender, options),
      post: async (endpoint, body, signal) => {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          signal,
          redirect: 'error',
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
        });
        // Neither successful nor failed responses are retried or parsed as client data.
        await response.body?.cancel();
      },
      scheduleTimeout: (callback, milliseconds) => {
        const timer = setTimeout(callback, milliseconds);
        timer.unref();
        return () => clearTimeout(timer);
      },
    });
    const session = collector;
    const refresh = () => {
      session.refresh();
      disclosure.refresh();
    };
    subscriptions.push(vscode.env.onDidChangeTelemetryEnabled(refresh));
    subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('sherpa.telemetry')) refresh();
    }));
    context.subscriptions.push({
      dispose: () => {
        if (activeCollector === session) activeCollector = undefined;
        disclosure.dispose();
        session.dispose();
        for (const subscription of subscriptions) {
          try { subscription.dispose(); } catch { /* Host cleanup must not affect shutdown. */ }
        }
      },
    });
    activeCollector = session;
    disclosure.refresh();
  } catch {
    onboarding?.dispose();
    collector?.dispose();
    for (const subscription of subscriptions) {
      try { subscription.dispose(); } catch { /* Initialization failure remains isolated. */ }
    }
  }
}

/** Adoption events accept no document, repository, command argument, or arbitrary property data. */
export function trackTelemetry(event: TelemetryEventName): void {
  activeCollector?.track(event);
}
