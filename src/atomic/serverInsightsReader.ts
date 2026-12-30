import { ServerInsightsError, readServerInsights, type Fetch } from './serverInsights';
import { ServerRemoteError, parseProjectRemote, pickRemote, type ServerProject } from './serverRemote';
import { ServerIdentityError, ServerTokens, type AtomicCli } from './serverToken';
import type { ServerInsightsSnapshot, ServerInsightsState, ServerInsightsTarget } from '../shared/serverInsights';

/** What the reader needs from one repository. Nothing here touches the working copy. */
export type InsightsRepository = {
  remotes(): Promise<ReadonlyArray<{ name?: string | null; url?: string | null; default?: boolean | null }>>;
  /** The person's identity for this remote, when the runtime can say; otherwise undefined. */
  userIdentity(remote: string): Promise<string | undefined>;
  cli(): Promise<AtomicCli>;
};

const freshForMs = 60_000;
const keptSnapshots = 50;
/** How long reading the remotes may take before the panel says it is reading. */
const busyNoticeMs = 150;

/**
 * Reads a project's insights from the server it is pushed to, as the user's own identity.
 *
 * People click around constantly, so a snapshot that was read is shown at once and kept
 * for a minute; an older one is still shown while a newer one is read. Concurrent reads
 * of the same snapshot share one request.
 */
export class ServerInsightsReader {
  private readonly snapshots = new Map<string, ServerInsightsSnapshot>();
  private readonly reading = new Map<string, Promise<ServerInsightsSnapshot>>();
  private readonly tokens: ServerTokens;
  private readonly cli: AtomicCli;
  private epoch = 0;

  constructor(private readonly repository: InsightsRepository, private readonly fetcher: Fetch,
    private readonly now: () => number = Date.now) {
    // Resolved on every call, so a runtime installed or replaced later is the one that signs.
    this.cli = async (args, input) => (await repository.cli())(args, input);
    this.tokens = new ServerTokens(this.cli, now);
  }

  /** Forget what was read, for example after a push changed what the server holds. */
  invalidate(): void { this.epoch++; this.snapshots.clear(); this.reading.clear(); }

  async show(target: ServerInsightsTarget, publish: (state: ServerInsightsState) => void, force = false): Promise<void> {
    let project: ServerProject, remote: string, identity: string;
    // Reading the remotes waits its turn behind a push or a record; say so instead of showing nothing.
    const waiting = setTimeout(() => publish({ status: 'loading' }), busyNoticeMs);
    try {
      const listed = await this.repository.remotes();
      const picked = pickRemote(listed);
      if (!picked) {
        const ambiguous = listed.filter((item) => item && typeof item.name === 'string' && item.name &&
          typeof item.url === 'string' && item.url).length > 0;
        publish({ status: 'unavailable', reason: 'no-remote',
          message: ambiguous
            ? 'Several remotes are configured and none is the default. Set a default remote (or name one “origin”) and refresh to see its insights.'
            : 'This project is not pushed to a server yet. Add a remote and push to see its insights.' });
        return;
      }
      remote = picked.name;
      project = parseProjectRemote(picked.url);
      // Resolve before keying the cache: numbers read as one identity must never be served to another.
      identity = await this.repository.userIdentity(remote) ?? await defaultIdentity(this.cli);
    } catch (error) { publish(unavailable(error)); return; }
    finally { clearTimeout(waiting); }

    const key = JSON.stringify([project.origin, remote, identity, target]);
    const known = this.snapshots.get(key);
    const fresh = known && this.now() - known.fetchedAt < freshForMs;
    if (known && fresh && !force) { publish({ status: 'ready', snapshot: known, refreshing: false }); return; }
    publish(known ? { status: 'ready', snapshot: known, refreshing: true } : { status: 'loading' });
    const epoch = this.epoch;
    try {
      let running = this.reading.get(key);
      if (!running) {
        const started: Promise<ServerInsightsSnapshot> = this.read(project, identity, target)
          .finally(() => { if (this.reading.get(key) === started) this.reading.delete(key); });
        this.reading.set(key, running = started);
      }
      const snapshot = await running;
      // A read that began before a push may hold the numbers from before it: show it, do not keep it.
      if (epoch === this.epoch) this.remember(key, snapshot);
      publish({ status: 'ready', snapshot, refreshing: false });
    } catch (error) {
      // A read that began before a push must not evict or report over a newer snapshot either.
      if (epoch !== this.epoch) return;
      const failure = unavailable(error);
      // Keep the last numbers on screen when only the refresh failed, and say so.
      const keep = known && (failure.reason === 'offline' || failure.reason === 'failed');
      publish(keep ? { status: 'ready', snapshot: known, refreshing: false, problem: failure.message } : failure);
      if (!keep) this.snapshots.delete(key);
    }
  }

  private remember(key: string, snapshot: ServerInsightsSnapshot): void {
    this.snapshots.delete(key); // Re-insert so the oldest entry is the least recently read.
    this.snapshots.set(key, snapshot);
    for (const oldest of this.snapshots.keys()) {
      if (this.snapshots.size <= keptSnapshots) break;
      this.snapshots.delete(oldest);
    }
  }

  private async read(project: ServerProject, identity: string, target: ServerInsightsTarget): Promise<ServerInsightsSnapshot> {
    const tokens = this.tokens;
    const once = async () => ({ ...await readServerInsights(project, target, await tokens.token(project.audience, identity),
      this.fetcher, this.now), identity });
    try {
      try { return await once(); }
      catch (error) {
        if (!(error instanceof ServerInsightsError) || error.reason !== 'unauthorized') throw error;
        // The identity's key may have changed since the token was signed: sign once more, then report.
        tokens.forget(project.audience, identity);
        return await once();
      }
    } catch (error) {
      // Access is per identity, so say which one was refused.
      if (error instanceof ServerInsightsError && (error.reason === 'unauthorized' || error.reason === 'not-found')) {
        throw new ServerInsightsError(error.reason, `${error.message} Read as “${identity}”.`);
      }
      throw error;
    }
  }
}

async function defaultIdentity(cli: AtomicCli): Promise<string> {
  let name: unknown;
  try { name = (JSON.parse(await cli(['identity', 'whoami', '--format', 'json', '--no-color'])) as { name?: unknown }).name; }
  catch (error) { if (error instanceof ServerIdentityError) throw error; }
  if (typeof name !== 'string' || !name.trim()) {
    throw new ServerIdentityError('No Atomic identity is set up. Create one with `atomic identity new`, then refresh.');
  }
  return name;
}

function unavailable(error: unknown): Extract<ServerInsightsState, { status: 'unavailable' }> {
  if (error instanceof ServerInsightsError || error instanceof ServerRemoteError) {
    return { status: 'unavailable', reason: error.reason, message: error.message };
  }
  if (error instanceof ServerIdentityError) return { status: 'unavailable', reason: 'identity', message: error.message };
  return { status: 'unavailable', reason: 'failed', message: error instanceof Error ? error.message : String(error) };
}
