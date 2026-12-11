import {
  isTelemetryEvent, isTelemetryEventName, MAX_TELEMETRY_BYTES,
  type TelemetryEditor, type TelemetryEvent, type TelemetryEventName, type TelemetryOs,
} from '../shared/telemetryContract';

export const TELEMETRY_INSTALLATION_KEY = 'sherpa.telemetry.installationId';
export const MAX_PENDING_TELEMETRY = 20;
export const TELEMETRY_REQUEST_TIMEOUT_MS = 3000;

type Disposable = { dispose(): void };
type Sender = {
  sendEventData(eventName: string, data?: Record<string, unknown>): void;
  sendErrorData(error: Error, data?: Record<string, unknown>): void;
};
type Logger = Disposable & {
  readonly isUsageEnabled: boolean;
  logUsage(eventName: string): void;
  onDidChangeEnableStates(listener: () => void): Disposable;
};

export type TelemetryDependencies = {
  extensionId: string;
  extensionVersion: unknown;
  appName: string;
  platform: string;
  readSettings(): { enabled: boolean; endpoint: string };
  isIdeTelemetryEnabled(): boolean;
  storage: {
    get(): unknown;
    update(value: string | undefined): PromiseLike<void>;
  };
  randomUUID(): string;
  createLogger(sender: Sender, options: {
    ignoreBuiltInCommonProperties: true;
    ignoreUnhandledErrors: true;
  }): Logger;
  post(endpoint: string, body: string, signal: AbortSignal): Promise<void>;
  scheduleTimeout(callback: () => void, milliseconds: number): () => void;
};

const editorNames: Record<string, TelemetryEditor> = {
  'visual studio code': 'vscode',
  'visual studio code - insiders': 'vscode',
  cursor: 'cursor',
  windsurf: 'windsurf',
  vscodium: 'vscodium',
  'vscodium - insiders': 'vscodium',
};
const operatingSystems: Record<string, TelemetryOs> = { darwin: 'darwin', linux: 'linux', win32: 'win32' };
const validationId = '00000000-0000-4000-8000-000000000000';

function httpsEndpoint(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** No editor APIs, network globals, or process-global test doubles are needed by this core. */
export class TelemetryCollector implements Disposable {
  private readonly logger: Logger;
  private readonly loggerSubscription: Disposable;
  private readonly metadata: Pick<TelemetryEvent, 'schema' | 'extensionVersion' | 'os' | 'editor'>;
  private endpoint: string | undefined;
  private allowed = false;
  private disposed = false;
  private initialized = false;
  private activationRecorded = false;
  private generation = 0;
  private readonly queue: TelemetryEventName[] = [];
  private draining = false;
  private identity: Promise<string | undefined> | undefined;
  private storageWork: Promise<void> = Promise.resolve();
  private inFlight: AbortController | undefined;

  constructor(private readonly dependencies: TelemetryDependencies) {
    const appName = dependencies.appName.toLowerCase();
    this.metadata = {
      schema: 1,
      extensionVersion: typeof dependencies.extensionVersion === 'string' ? dependencies.extensionVersion : '',
      os: Object.hasOwn(operatingSystems, dependencies.platform) ? operatingSystems[dependencies.platform] : 'other',
      editor: Object.hasOwn(editorNames, appName) ? editorNames[appName] : 'other',
    };
    const prefix = `${dependencies.extensionId}/`;
    this.logger = dependencies.createLogger({
      // VS Code prefixes usage events with the exact extension identifier. Never accept an arbitrary prefix.
      // All sender data is deliberately ignored, even when a host supplies common properties despite the options.
      sendEventData: eventName => {
        try {
          const name = eventName.startsWith(prefix) ? eventName.slice(prefix.length) : eventName;
          if (isTelemetryEventName(name) && this.canCollect()) this.enqueue(name);
        } catch {
          // Telemetry must not affect extension features.
        }
      },
      sendErrorData: () => { /* Error and stack-trace collection is intentionally unsupported. */ },
    }, { ignoreBuiltInCommonProperties: true, ignoreUnhandledErrors: true });
    this.loggerSubscription = this.logger.onDidChangeEnableStates(() => this.refresh());
    this.refresh();
  }

  refresh(): void {
    if (this.disposed) return;
    let endpoint: string | undefined;
    let allowed = false;
    try {
      const settings = this.dependencies.readSettings();
      endpoint = httpsEndpoint(settings.endpoint);
      allowed = settings.enabled === true && !!endpoint && this.dependencies.isIdeTelemetryEnabled() &&
        this.logger.isUsageEnabled && isTelemetryEvent({ ...this.metadata, event: 'sherpa.activation', installationId: validationId });
    } catch {
      // A failed permission/settings read fails closed.
    }
    if (this.initialized && this.allowed === allowed && this.endpoint === endpoint) return;
    this.initialized = true;
    this.generation++;
    this.allowed = allowed;
    this.endpoint = endpoint;
    this.queue.length = 0;
    this.identity = undefined;
    this.inFlight?.abort();
    if (!allowed) this.clearIdentity();
    else this.track('sherpa.activation');
  }

  track(event: TelemetryEventName): void {
    try {
      if (!isTelemetryEventName(event) || !this.canCollect()) return;
      if (event === 'sherpa.activation') {
        if (this.activationRecorded) return;
        this.activationRecorded = true;
      }
      this.logger.logUsage(event);
    } catch {
      // Native logging and transport failures must not escape into commands or views.
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.generation++;
    this.allowed = false;
    this.queue.length = 0;
    this.identity = undefined;
    this.inFlight?.abort();
    try { this.loggerSubscription.dispose(); } catch { /* Best-effort host cleanup. */ }
    try { this.logger.dispose(); } catch { /* No sender flush: queued events are discarded. */ }
  }

  private canCollect(generation = this.generation): boolean {
    if (this.disposed || !this.allowed || generation !== this.generation || !this.endpoint) return false;
    try {
      const settings = this.dependencies.readSettings();
      if (settings.enabled === true && httpsEndpoint(settings.endpoint) === this.endpoint &&
          this.dependencies.isIdeTelemetryEnabled() && this.logger.isUsageEnabled) return true;
    } catch {
      // Revoke collection when a host permission lookup fails.
    }
    this.refresh();
    return false;
  }

  private enqueue(event: TelemetryEventName): void {
    if (this.queue.length >= MAX_PENDING_TELEMETRY) return;
    this.queue.push(event);
    this.startDrain();
  }

  private clearIdentity(): void {
    // Serialize deletion after any pending create. A late storage completion cannot resurrect an opted-out identity.
    this.storageWork = this.storageWork.then(() => this.dependencies.storage.update(undefined)).then(() => {}, () => {});
  }

  private getIdentity(generation: number): Promise<string | undefined> {
    if (this.identity) return this.identity;
    const work = this.storageWork.then(async () => {
      if (!this.canCollect(generation)) return undefined;
      const stored = this.dependencies.storage.get();
      if (typeof stored === 'string' && isTelemetryEvent({ ...this.metadata, event: 'sherpa.activation', installationId: stored })) return stored;
      const installationId = this.dependencies.randomUUID();
      if (!isTelemetryEvent({ ...this.metadata, event: 'sherpa.activation', installationId }) || !this.canCollect(generation)) return undefined;
      await this.dependencies.storage.update(installationId);
      return this.canCollect(generation) ? installationId : undefined;
    });
    this.storageWork = work.then(() => {}, () => {});
    this.identity = work.catch(() => undefined);
    return this.identity;
  }

  private startDrain(): void {
    if (this.draining || !this.queue.length) return;
    this.draining = true;
    const generation = this.generation;
    void this.drain(generation).catch(() => {
      // Drop this batch on storage/transport failure; nothing is retried or persisted.
      if (generation === this.generation) this.queue.length = 0;
    }).finally(() => {
      this.draining = false;
      if (this.canCollect() && this.queue.length) this.startDrain();
    });
  }

  private async drain(generation: number): Promise<void> {
    const installationId = await this.getIdentity(generation);
    if (!installationId) {
      if (generation === this.generation) this.queue.length = 0;
      return;
    }
    while (this.canCollect(generation) && this.queue.length) {
      const event = this.queue.shift()!;
      const envelope: TelemetryEvent = { ...this.metadata, event, installationId };
      if (!isTelemetryEvent(envelope)) continue;
      const body = JSON.stringify(envelope);
      // Every string admitted by the shared schema is ASCII, so code units equal UTF-8 bytes.
      if (body.length > MAX_TELEMETRY_BYTES) continue;
      const endpoint = this.endpoint!;
      const controller = new AbortController();
      this.inFlight = controller;
      const { promise, resolve } = Promise.withResolvers<void>();
      let cancelTimeout: (() => void) | undefined;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        controller.signal.removeEventListener('abort', finish);
        cancelTimeout?.();
        resolve();
      };
      controller.signal.addEventListener('abort', finish, { once: true });
      try {
        cancelTimeout = this.dependencies.scheduleTimeout(() => controller.abort(), TELEMETRY_REQUEST_TIMEOUT_MS);
        Promise.resolve(this.dependencies.post(endpoint, body, controller.signal)).then(finish, finish);
      } catch {
        finish();
      }
      await promise;
      if (this.inFlight === controller) this.inFlight = undefined;
    }
  }
}
