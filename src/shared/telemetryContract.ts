export const TELEMETRY_EVENTS = [
  'sherpa.activation',
  'sherpa.repository_connected',
  'sherpa.intent_opened',
  'sherpa.change_inspected',
  'sherpa.change_recorded',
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
};

export const MAX_TELEMETRY_BYTES = 1024;
const eventNames: Record<TelemetryEventName, true> = {
  'sherpa.activation': true,
  'sherpa.repository_connected': true,
  'sherpa.intent_opened': true,
  'sherpa.change_inspected': true,
  'sherpa.change_recorded': true,
};
const fields: Record<string, true> = { schema: true, event: true, installationId: true, extensionVersion: true, os: true, editor: true };
const operatingSystems: Record<TelemetryOs, true> = { darwin: true, linux: true, win32: true, other: true };
const editors: Record<TelemetryEditor, true> = { vscode: true, cursor: true, windsurf: true, vscodium: true, other: true };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const version = /^\d{1,5}\.\d{1,5}\.\d{1,5}(?:-[0-9A-Za-z]+(?:[.-][0-9A-Za-z]+)*)?$/;

export function isTelemetryEventName(value: unknown): value is TelemetryEventName {
  return typeof value === 'string' && Object.hasOwn(eventNames, value);
}

/** Exact, content-free wire schema shared by the extension and ingestion function. */
export function isTelemetryEvent(value: unknown): value is TelemetryEvent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  return keys.length === 6 && keys.every(key => Object.hasOwn(fields, key)) &&
    record.schema === 1 && isTelemetryEventName(record.event) &&
    typeof record.installationId === 'string' && uuid.test(record.installationId) &&
    typeof record.extensionVersion === 'string' && record.extensionVersion.length <= 64 && version.test(record.extensionVersion) &&
    typeof record.os === 'string' && Object.hasOwn(operatingSystems, record.os) &&
    typeof record.editor === 'string' && Object.hasOwn(editors, record.editor);
}
