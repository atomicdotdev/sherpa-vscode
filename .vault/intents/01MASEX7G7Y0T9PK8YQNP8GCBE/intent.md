---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::63
priority: high
project: CATA
seq: 63
status: needs-review
title: Normalize nullish optional fields in atomic-ui-kit catalog and add live-model validation repair retry
uid: 01MASEX7G7Y0T9PK8YQNP8GCBE
view: feral-truth-0d57
entry_type: intent
content_hash: XPDWYX65WGBNQHVJFWT6DSKUK7AS5LVSVSVGRS6UOMSYJXRZYYGQ
created_at: 2026-12-26T15:22:19.399860+00:00
updated_at: 2026-12-26T15:22:19.399860+00:00
---
:::why
When testing a live LLM against `@atomicdotdev/ui-kit`'s `/api/chat` server, models naturally emit `null` for absent optional fields such as `oldLine: null` on added diff lines, `newLine: null` on deleted diff lines, or `detail: null` / `annotation: null`. Because `src/catalog.ts` marked these fields `.optional()` instead of `.nullish()`, valid LLM-generated diff and graph reports failed validation. Accepting `null` on optional fields (normalizing to `undefined` inside `parseReport` without breaking `z.toJSONSchema()`), adding a single fail-closed self-repair retry in `server/index.ts`, and allowing mode toggling between local deterministic scenarios and live LLM calls in the test server makes live model testing reliable while preserving strict catalog safety.
:::

:::acceptance-criterion{#01MASEX7G7Y0T9PK8YQNP8GCBE-ac-1 status=met verifiedBy="npm test (tests/integration.test.tsx) & npm run build" evidence="Updated src/catalog.ts and src/json-render.tsx so optional fields (oldLine, newLine, annotation, detail, props, children) accept null via .nullish() (remaining z.toJSONSchema()-compatible in agentPrompt()) and normalize null to undefined / {} / [] in parseReport() and registry wrappers while still rejecting invalid types and forbidden components." }
In `src/catalog.ts`, optional fields (`oldLine`, `newLine`, `annotation`, `detail`, and element `children`/`props` containers) accept `null` as well as `undefined`, normalize `null` to `undefined` (or `[]`/`{}`) in `parseReport()` without breaking `z.toJSONSchema()` / `agentPrompt()` or React component prop types, while still rejecting invalid types (negative/float line numbers, empty strings, unknown fields, forbidden components).
:::

:::acceptance-criterion{#01MASEX7G7Y0T9PK8YQNP8GCBE-ac-2 status=met verifiedBy="npm test (tests/server.test.tsx), npm run build & npm run test:browser" evidence="Added single fail-closed self-repair retry in server/index.ts (feeding exact parseReport errors back to the live model once) and added explicit mode ('local' | 'live') handling + UI toggle chip in examples/main.tsx when a live API key is configured." }
`server/index.ts` and `examples/main.tsx` support one automatic fail-closed self-repair retry when live LLM output fails `parseReport()` (feeding back the exact validation error to the model, still rejecting unvalidated output if the retry fails) AND expose a clean `Local scenarios` / `Live model` selector when a live API key is configured so developers can test either deterministic scenarios or live model generation on demand.
:::

:::acceptance-criterion{#01MASEX7G7Y0T9PK8YQNP8GCBE-ac-3 status=met verifiedBy="npm test (40 pass), npm run build & npm run test:browser" evidence="Added nullish-field regression test in tests/integration.test.tsx and mode=local override test in tests/server.test.tsx; all 40 tests, TypeScript + Vite build, and Chromium browser suite passed." }
Unit and integration tests in `tests/integration.test.tsx` and `tests/server.test.tsx` verify `oldLine: null`, `newLine: null`, `annotation: null`, `detail: null`, `children: null`, `agentPrompt()` JSON schema generation, and `mode: "local"` override on `POST /api/chat`; `npm test`, `npm run build`, and `npm run test:browser` all pass.
:::

:::task{#01MASEX7G7Y0T9PK8YQNP8GCBE-1 status=done criteria=01MASEX7G7Y0T9PK8YQNP8GCBE-ac-1}
Update `src/catalog.ts` and `src/json-render.tsx` so optional fields (`oldLine`, `newLine`, `annotation`, `detail`, `children`, `props`) accept `null` cleanly, remain JSON-Schema representable in `agentPrompt()`, and normalize `null` to `undefined` for React components.
::file-ref{path=src/catalog.ts}
::file-ref{path=src/json-render.tsx}
:::

:::task{#01MASEX7G7Y0T9PK8YQNP8GCBE-2 status=done criteria=01MASEX7G7Y0T9PK8YQNP8GCBE-ac-2}
Add single fail-closed validation repair retry and `mode` selection (`local` vs `live`) to `server/index.ts` and `examples/main.tsx`.
::file-ref{path=server/index.ts}
::file-ref{path=examples/main.tsx}
:::

:::task{#01MASEX7G7Y0T9PK8YQNP8GCBE-3 status=done criteria=01MASEX7G7Y0T9PK8YQNP8GCBE-ac-3}
Add regression tests in `tests/integration.test.tsx` and `tests/server.test.tsx`, then run `npm test`, `npm run build`, and `npm run test:browser`.
::file-ref{path=tests/integration.test.tsx}
::file-ref{path=tests/server.test.tsx}
:::

:::scope-in
Nullish optional field handling in `src/catalog.ts` / `src/json-render.tsx`, single fail-closed live-model repair retry and `local`/`live` toggle in `server/index.ts` / `examples/main.tsx`, and regression tests in `/Users/leefaus/Runnables/design/atomic-ui-kit`.
:::

:::scope-out
No changes to `sherpa-vscode` source, no weakening of catalog component allowlist or strict object validation, and no rendering of unvalidated model output.
:::

:::constraint
Keep `z.toJSONSchema(component.props)` working cleanly in `agentPrompt()`, keep `parseReport()` 100% fail-closed, and keep `DiffViewer`, `CallFlowGraph`, `LineageGraph`, and `ProvenanceTimeline` strictly typed with `undefined` (not `null`) for absent optional fields.
:::
