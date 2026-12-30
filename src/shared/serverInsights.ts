// Presentation-only DTOs for insights read from the server a project is pushed to.
// No tokens, identities' keys or raw server responses cross the webview boundary.

export type ServerUsage = {
  records: number;
  costMicroUsd: number;
  tokens: { input: number; output: number; reasoning: number; cacheRead: number; cacheWrite: number; total: number };
};
export type ServerUsageRow = { label: string; usage: ServerUsage };
export type ServerIntentRow = { key: string; title: string; status?: string; sessions?: number; usage: ServerUsage };
export type ServerDay = { date: string; changes: number; aiChanges: number; usage: ServerUsage };

/** What a snapshot covers. A draft view is never a target: its numbers are still moving. */
export type ServerInsightsTarget = { scope: 'project' } | { scope: 'view'; view: string };

export type ServerInsightsSnapshot = {
  target: ServerInsightsTarget;
  server: string;
  /** The local identity's name the snapshot was read as; never its key. */
  identity?: string;
  workspace: string;
  project: string;
  /** The view the server counted; for a project this is the server's default view. */
  view: string;
  total: ServerUsage;
  changes: number;
  aiChanges: number;
  days: ServerDay[];
  models: ServerUsageRow[];
  tools: ServerUsageRow[];
  intents: ServerIntentRow[];
  /** What this view's own intents cost; the total can be higher, since usage without an intent counts too. */
  intentCostMicroUsd: number;
  /** Project only: intents across every view, including work not yet in the default view. */
  work?: { intents: number; inProgress: number; done: number; sessions: number; usage: ServerUsage };
  /** Rows the server could not fully count; shown so a low total is not read as a small one. */
  notes: string[];
  fetchedAt: number;
};

export type ServerInsightsReason = 'no-remote' | 'not-a-project' | 'insecure' | 'identity' | 'unauthorized'
  | 'not-found' | 'unsupported' | 'offline' | 'failed';

export type ServerInsightsState =
  | { status: 'loading' }
  // `problem` is set when a refresh failed and the snapshot is the last one that was read.
  | { status: 'ready'; snapshot: ServerInsightsSnapshot; refreshing: boolean; problem?: string }
  | { status: 'unavailable'; reason: ServerInsightsReason; message: string };

export type ServerInsightsEvent = { type: 'serverInsights'; target: ServerInsightsTarget; state: ServerInsightsState };

export const sameTarget = (a: ServerInsightsTarget, b: ServerInsightsTarget): boolean =>
  a.scope === 'project' ? b.scope === 'project' : b.scope === 'view' && a.view === b.view;
