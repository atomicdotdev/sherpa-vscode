export const OPEN_VSX_LATEST_URL = 'https://open-vsx.org/api/atomicdotdev/atomic-sherpa/latest';
export const OPEN_VSX_HOST = 'open-vsx.org';
export const UPDATE_CHECK_STARTUP_DELAY_MS = 15_000;
export const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

export const LAST_CHECKED_KEY = 'sherpa.updateCheck.lastCheckedAt';
export const NOTIFIED_VERSION_KEY = 'sherpa.updateCheck.notifiedVersion';

type TimerHandle = { dispose(): void };

export type AvailableUpdate = {
  currentVersion: string;
  latestVersion: string;
  downloadUrl: string;
  releaseNotesUrl: string;
};

export type UpdateCheckDependencies = {
  currentVersion: string;
  isEnabled(): boolean;
  fetchJson(url: string): Promise<unknown>;
  storage: {
    get(key: string): unknown;
    update(key: string, value: unknown): PromiseLike<unknown>;
  };
  now(): number;
  setTimer(callback: () => void, milliseconds: number): TimerHandle;
  showUpdateAvailable(update: AvailableUpdate): Promise<void>;
  showUpToDate(currentVersion: string): Promise<void> | void;
  showCheckFailed(): Promise<void> | void;
};

export function parseSemver(value: unknown): { major: number; minor: number; patch: number; prerelease: boolean } | undefined {
  if (typeof value !== 'string') return undefined;
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/.exec(value);
  if (!match) return undefined;
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: value.includes('-') };
}

/** Positive when a is newer than b. Malformed versions never compare as newer. */
export function compareVersions(a: string, b: string): number {
  const left = parseSemver(a);
  const right = parseSemver(b);
  if (!left || !right) return 0;
  if (left.major !== right.major) return left.major - right.major;
  if (left.minor !== right.minor) return left.minor - right.minor;
  if (left.patch !== right.patch) return left.patch - right.patch;
  if (left.prerelease === right.prerelease) return 0;
  return left.prerelease ? -1 : 1;
}

function safeDownloadUrl(raw: unknown, version: string): string {
  if (typeof raw === 'string') {
    try {
      const url = new URL(raw);
      if (url.protocol === 'https:' && url.hostname === OPEN_VSX_HOST &&
          url.pathname.startsWith('/api/atomicdotdev/atomic-sherpa/') && !url.username && !url.password) {
        return url.href;
      }
    } catch {
      // Fall through to the canonical Open VSX artifact URL.
    }
  }
  return `https://open-vsx.org/api/atomicdotdev/atomic-sherpa/${version}/file/atomicdotdev.atomic-sherpa-${version}.vsix`;
}

export function parseLatestRelease(payload: unknown): Omit<AvailableUpdate, 'currentVersion'> | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const record = payload as { version?: unknown; files?: { download?: unknown } | null };
  if (!parseSemver(record.version)) return undefined;
  const version = record.version as string;
  return {
    latestVersion: version,
    downloadUrl: safeDownloadUrl(record.files?.download, version),
    releaseNotesUrl: `https://github.com/atomicdotdev/sherpa-vscode/releases/tag/v${version}`,
  };
}

export type UpdatePromptTelemetry = 'sherpa.update_download_clicked' | 'sherpa.update_dismissed';

/** Maps an update notification choice to a content-free funnel event; Release Notes is intentionally untracked. */
export function updatePromptTelemetry(choice: string | undefined, downloadLabel: string, releaseNotesLabel: string): UpdatePromptTelemetry | undefined {
  if (choice === downloadLabel) return 'sherpa.update_download_clicked';
  if (choice === undefined) return 'sherpa.update_dismissed';
  return undefined;
}

/** Background Open VSX checks plus a manual Check for Updates command. Never downloads or installs code itself. */
export class UpdateChecker {
  private timer: TimerHandle | undefined;
  private inFlight: Promise<void> | undefined;
  private notifying = false;
  private disposed = false;
  private started = false;

  constructor(private readonly deps: UpdateCheckDependencies) {}

  start(): void {
    if (this.started || this.disposed) return;
    this.started = true;
    this.scheduleNext();
  }

  reschedule(): void {
    if (!this.started || this.disposed) return;
    this.timer?.dispose();
    this.timer = undefined;
    this.scheduleNext();
  }

  dispose(): void {
    this.disposed = true;
    this.timer?.dispose();
    this.timer = undefined;
  }

  checkNow(manual = true): Promise<void> {
    if (this.disposed) return Promise.resolve();
    if (this.inFlight) return this.inFlight;
    const work = this.runCheck(manual).catch(() => {
      if (manual && !this.disposed) return this.deps.showCheckFailed();
    }).finally(() => {
      if (this.inFlight === work) this.inFlight = undefined;
    });
    this.inFlight = work;
    return work;
  }

  private scheduleNext(): void {
    if (!this.deps.isEnabled()) return;
    const lastChecked = this.deps.storage.get(LAST_CHECKED_KEY);
    const age = typeof lastChecked === 'number' && Number.isFinite(lastChecked) ? this.deps.now() - lastChecked : Infinity;
    const delay = age >= UPDATE_CHECK_INTERVAL_MS ? UPDATE_CHECK_STARTUP_DELAY_MS : UPDATE_CHECK_INTERVAL_MS - Math.max(0, age);
    this.timer = this.deps.setTimer(() => {
      this.timer = undefined;
      void this.checkNow(false).finally(() => {
        if (!this.disposed) this.scheduleNext();
      });
    }, delay);
  }

  private async runCheck(manual: boolean): Promise<void> {
    if (!manual && !this.deps.isEnabled()) return;
    const release = parseLatestRelease(await this.deps.fetchJson(OPEN_VSX_LATEST_URL));
    if (!release) throw new Error('Invalid Open VSX response');
    if (this.disposed) return;
    await Promise.resolve(this.deps.storage.update(LAST_CHECKED_KEY, this.deps.now()));
    if (compareVersions(release.latestVersion, this.deps.currentVersion) <= 0) {
      if (manual && !this.disposed) await this.deps.showUpToDate(this.deps.currentVersion);
      return;
    }
    if (!manual && this.deps.storage.get(NOTIFIED_VERSION_KEY) === release.latestVersion) return;
    if (this.notifying || this.disposed) return;
    this.notifying = true;
    try {
      await Promise.resolve(this.deps.storage.update(NOTIFIED_VERSION_KEY, release.latestVersion));
      if (!this.disposed) await this.deps.showUpdateAvailable({ currentVersion: this.deps.currentVersion, ...release });
    } finally {
      this.notifying = false;
    }
  }
}
