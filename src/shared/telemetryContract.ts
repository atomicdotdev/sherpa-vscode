export const TELEMETRY_EVENTS = [
  'sherpa.activation',
  'sherpa.repository_connected',
  'sherpa.intent_opened',
  'sherpa.change_inspected',
  'sherpa.change_recorded',
  'sherpa.intent_searched',
  'sherpa.intent_filtered',
  'sherpa.intent_sorted',
  'sherpa.intent_filters_cleared',
  'sherpa.file_added',
  'sherpa.view_created',
  'sherpa.view_switched',
  'sherpa.view_deleted',
  'sherpa.view_pushed',
  'sherpa.view_pulled',
  'sherpa.view_inserted',
  'sherpa.remote_added',
  'sherpa.history_opened',
  'sherpa.project_opened',
  'sherpa.project_insights_opened',
  'sherpa.view_insights_opened',
  'sherpa.insights_refreshed',
  'sherpa.file_diff_opened',
  'sherpa.review_opened',
  'sherpa.review_started',
  'sherpa.change_graph_opened',
  'sherpa.blast_radius_used',
  'sherpa.attestation_inspected',
  'sherpa.signed_document_opened',
  'sherpa.markdown_opened',
  'sherpa.intent_edited',
  'sherpa.editor_mode_changed',
  'sherpa.read_only_toggled',
  'sherpa.outline_toggled',
  'sherpa.line_numbers_toggled',
  'sherpa.content_width_toggled',
  'sherpa.default_editor_set',
  'sherpa.theme_selected',
  'sherpa.theme_reset',
  'sherpa.theme_imported',
  'sherpa.theme_exported',
  'sherpa.theme_deleted',
  'sherpa.html_exported',
  'sherpa.pdf_exported',
  'sherpa.update_download_clicked',
  'sherpa.update_dismissed',
] as const;

export type TelemetryEventName = typeof TELEMETRY_EVENTS[number];
export type TelemetryOs = 'darwin' | 'linux' | 'win32' | 'other';
export type TelemetryEditor = 'vscode' | 'cursor' | 'windsurf' | 'vscodium' | 'other';

export type TelemetryEvent = {
  schema: 1;
  event: TelemetryEventName;
  installationId: string;
  extensionVersion: string;
  os: TelemetryOs;
  editor: TelemetryEditor;
  editorVersion?: string;
};

export const MAX_TELEMETRY_BYTES = 1024;
const eventNames: Record<TelemetryEventName, true> = {
  'sherpa.activation': true,
  'sherpa.repository_connected': true,
  'sherpa.intent_opened': true,
  'sherpa.change_inspected': true,
  'sherpa.change_recorded': true,
  'sherpa.intent_searched': true,
  'sherpa.intent_filtered': true,
  'sherpa.intent_sorted': true,
  'sherpa.intent_filters_cleared': true,
  'sherpa.file_added': true,
  'sherpa.view_created': true,
  'sherpa.view_switched': true,
  'sherpa.view_deleted': true,
  'sherpa.view_pushed': true,
  'sherpa.view_pulled': true,
  'sherpa.view_inserted': true,
  'sherpa.remote_added': true,
  'sherpa.history_opened': true,
  'sherpa.project_opened': true,
  'sherpa.project_insights_opened': true,
  'sherpa.view_insights_opened': true,
  'sherpa.insights_refreshed': true,
  'sherpa.file_diff_opened': true,
  'sherpa.review_opened': true,
  'sherpa.review_started': true,
  'sherpa.change_graph_opened': true,
  'sherpa.blast_radius_used': true,
  'sherpa.attestation_inspected': true,
  'sherpa.signed_document_opened': true,
  'sherpa.markdown_opened': true,
  'sherpa.intent_edited': true,
  'sherpa.editor_mode_changed': true,
  'sherpa.read_only_toggled': true,
  'sherpa.outline_toggled': true,
  'sherpa.line_numbers_toggled': true,
  'sherpa.content_width_toggled': true,
  'sherpa.default_editor_set': true,
  'sherpa.theme_selected': true,
  'sherpa.theme_reset': true,
  'sherpa.theme_imported': true,
  'sherpa.theme_exported': true,
  'sherpa.theme_deleted': true,
  'sherpa.html_exported': true,
  'sherpa.pdf_exported': true,
  'sherpa.update_download_clicked': true,
  'sherpa.update_dismissed': true,
};
const fields: Record<string, true> = { schema: true, event: true, installationId: true, extensionVersion: true, os: true, editor: true, editorVersion: true };
const operatingSystems: Record<TelemetryOs, true> = { darwin: true, linux: true, win32: true, other: true };
const editors: Record<TelemetryEditor, true> = { vscode: true, cursor: true, windsurf: true, vscodium: true, other: true };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const version = /^\d{1,5}\.\d{1,5}\.\d{1,5}(?:-[0-9A-Za-z]+(?:[.-][0-9A-Za-z]+)*)?$/;

export function isTelemetryEventName(value: unknown): value is TelemetryEventName {
  return typeof value === 'string' && Object.hasOwn(eventNames, value);
}

/** Sanitizes a host editor version to the allowlisted semver-like format, dropping anything else. */
export function cleanTelemetryEditorVersion(value: unknown): string | undefined {
  return typeof value === 'string' && value.length <= 64 && version.test(value) ? value : undefined;
}

/** Exact, content-free wire schema shared by the extension and ingestion function.
 * Six required fields plus optional `editorVersion` so pre-editorVersion clients remain compatible. */
export function isTelemetryEvent(value: unknown): value is TelemetryEvent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  return keys.length === (record.editorVersion === undefined ? 6 : 7) && keys.every(key => Object.hasOwn(fields, key)) &&
    record.schema === 1 && isTelemetryEventName(record.event) &&
    typeof record.installationId === 'string' && uuid.test(record.installationId) &&
    typeof record.extensionVersion === 'string' && record.extensionVersion.length <= 64 && version.test(record.extensionVersion) &&
    typeof record.os === 'string' && Object.hasOwn(operatingSystems, record.os) &&
    typeof record.editor === 'string' && Object.hasOwn(editors, record.editor) &&
    (record.editorVersion === undefined || cleanTelemetryEditorVersion(record.editorVersion) !== undefined);
}
