import type { ServerInsightsState, ServerInsightsTarget } from '../shared/serverInsights';
import type { TelemetryEventName } from '../shared/telemetryContract';

/** What the person did that led to a snapshot being read; undefined when they did nothing, as after a push. */
export type InsightsCause = 'opened' | 'refreshed' | undefined;

/**
 * The adoption event a published state counts as, if any. Only the name is ever sent:
 * nothing about the project, the view, the server or the numbers.
 */
export function insightsTelemetryEvent(cause: InsightsCause, target: ServerInsightsTarget,
  state: ServerInsightsState): TelemetryEventName | undefined {
  if (!cause || state.status !== 'ready') return undefined;
  if (cause === 'opened') return target.scope === 'project' ? 'sherpa.project_insights_opened' : 'sherpa.view_insights_opened';
  // Numbers kept on screen while newer ones are read, or because reading them failed, are not a refresh yet.
  return state.refreshing || state.problem ? undefined : 'sherpa.insights_refreshed';
}
