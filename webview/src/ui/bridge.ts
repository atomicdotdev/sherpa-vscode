/** Acquire once per document; never expose the privileged API on window. */
type WebviewApi = { postMessage(value: unknown): void; getState(): unknown; setState(value: unknown): void };
declare function acquireVsCodeApi(): WebviewApi;
const api = acquireVsCodeApi();
export const bridge = {
  post: (value: unknown) => api.postMessage(value),
  read: () => api.getState(),
  write: (value: unknown) => { api.setState(value); },
};
