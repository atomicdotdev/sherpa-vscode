export const TELEMETRY_NOTICE_KEY = 'sherpa.telemetry.noticeShown';
export const DISABLE_ANALYTICS = 'Disable Analytics';
export const KEEP_ANALYTICS_ENABLED = 'Keep Enabled';

type OnboardingDependencies = {
  readCompletion(): unknown;
  isEnabled(): boolean;
  showNotice(): PromiseLike<string | undefined>;
  disableAnalytics(): PromiseLike<void>;
  persistCompletion(): PromiseLike<void>;
  onDidComplete(): void;
};

/** Disclosure is a separate, fail-closed gate; it never grants native telemetry permission. */
export class TelemetryOnboarding {
  private completed = false;
  private pending = false;
  private failed = false;
  private disposed = false;

  constructor(private readonly dependencies: OnboardingDependencies) {
    try { this.completed = dependencies.readCompletion() === true; }
    catch { this.failed = true; }
  }

  get isComplete(): boolean {
    return this.completed && !this.failed && !this.disposed;
  }

  refresh(): void {
    if (this.disposed || this.completed || this.pending || this.failed) return;
    try {
      if (!this.dependencies.isEnabled()) return;
      this.pending = true;
      void this.disclose();
    } catch {
      // A failed settings/permission lookup cannot authorize collection.
    }
  }

  dispose(): void {
    this.disposed = true;
  }

  private async disclose(): Promise<void> {
    try {
      const choice = await this.dependencies.showNotice();
      if (this.disposed) return;
      // Never write true: dismissal and Keep Enabled preserve the current setting,
      // including an opt-out made while the notice was open.
      if (choice === DISABLE_ANALYTICS) {
        await this.dependencies.disableAnalytics();
        if (this.disposed) return;
      }
      await this.dependencies.persistCompletion();
      if (this.disposed) return;
      this.completed = true;
      this.dependencies.onDidComplete();
    } catch {
      // Do not retry a failed notice or persistence operation in this session.
      this.failed = true;
    }
  }
}
