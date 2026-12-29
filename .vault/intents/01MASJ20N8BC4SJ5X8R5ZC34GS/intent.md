---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::68
priority: high
project: CATA
seq: 68
status: needs-review
title: Bring Sherpa semantic graph colors to CallFlowGraph/LineageGraph and add 4-column TraceabilityGraph to atomic-ui-kit
uid: 01MASJ20N8BC4SJ5X8R5ZC34GS
view: feral-truth-0d57
entry_type: intent
content_hash: 6HJ6BVTK5ZJOXRH54TQG27KRDTBTXYJKISCGXDZXM2X535OZ6K4A
created_at: 2026-12-26T16:22:33.054524+00:00
updated_at: 2026-12-26T16:22:33.054524+00:00
---
:::why
In `/Users/leefaus/Runnables/design/atomic-ui-kit`, `CallFlowGraph` and `LineageGraph` currently render monotone dark boxes with gray arrows, and the kit lacks Sherpa's signature 4-column color-coded **Intent Traceability** flow (`INTENT → CRITERIA → TASKS → FILES` with violet coverage edges, magenta file-write edges, and amber shared-file badges). Bringing Sherpa's semantic node/edge color encoding (emerald added, magenta modified, dashed crimson removed, indigo callers/callees, amber shared files) to `CallFlowGraph`/`LineageGraph` and adding `TraceabilityGraph` brings full visual parity with Sherpa's Review and Intent flow views.
:::

:::acceptance-criterion{#01MASJ20N8BC4SJ5X8R5ZC34GS-ac-1 status=met verifiedBy="npm test (tests/graph.test.tsx) & Chromium au-callflow-dark2.png inspection" evidence="Upgraded CallFlowGraph and LineageGraph in src/graph.tsx and graph.css with semantic status borders/tints (added emerald, modified magenta, removed dashed danger, caller/callee blue/info, shared amber), topology-inferred defaults when status is omitted, SVG column headers, colored Bezier curves, and bottom color legend while passing all existing graph tests." }
`src/graph.tsx` and `graph.css` upgrade `CallFlowGraph` and `LineageGraph` with Sherpa-style semantic node and edge coloring (`added` emerald green, `modified` vibrant magenta, `removed` dashed danger, `caller`/`callee` indigo/info, `shared` amber), optional `status`/`subtitle`/`group`/`badge` props (with smart topology defaults when omitted so plain `{ id, label }` graphs are colorful too), layer column headers, file cluster framing, and a color legend — preserving 100% backward compatibility with existing `GraphProps` and tests.
:::

:::acceptance-criterion{#01MASJ20N8BC4SJ5X8R5ZC34GS-ac-2 status=met verifiedBy="npm test (tests/traceability.test.tsx) & Chromium au-trace-dark2.png / au-trace-light.png inspection" evidence="Created src/traceability.tsx and traceability.css exporting TraceabilityGraph (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css, registered in src/catalog.ts and src/json-render.tsx as the 23rd validated component) matching Sherpa's 4-column INTENT -> CRITERIA -> TASKS -> FILES layout with violet/blue coverage curves, magenta single-task files, amber shared-file borders + solid '3 TASKS' badge, and interactive chain highlighting." }
`src/traceability.tsx` and `traceability.css` export `TraceabilityGraph` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`, registered in `src/catalog.ts` and `src/json-render.tsx` as the 23rd validated component) matching Sherpa's 4-column Intent Traceability flow: `INTENT` → `CRITERIA` → `TASKS` → `FILES`, violet coverage curves, magenta single-task file edges/cards, amber shared-file edges/cards with solid amber `N TASKS` pill badge, legend + stat pills, and interactive click/hover chain highlighting.
:::

:::acceptance-criterion{#01MASJ20N8BC4SJ5X8R5ZC34GS-ac-3 status=met verifiedBy="npm run build && npm test (52 pass) && npm run test:browser & live dark/light screenshots" evidence="Updated examples/analysis.json, examples/dashboards.tsx (Review Overview + Blast radius + Intent ticket), examples/main.tsx, src/compositions.tsx, tests/traceability.test.tsx, tests/server.test.tsx, and tests/browser.mjs; inspected au-trace-dark2.png, au-trace-light.png, and au-callflow-dark2.png; all 52 tests, zero-warning build, and Chromium browser checks passed." }
`examples/analysis.json`, `examples/dashboards.tsx` (Review Overview + Blast radius + Intent ticket), `examples/main.tsx`, `server/scenarios.ts`, `tests/traceability.test.tsx`, `tests/server.test.tsx`, and `tests/browser.mjs` showcase and verify both colorful graphs; Chromium screenshots of dark and light themes confirm Sherpa visual parity; `npm run build`, `npm test`, and `npm run test:browser` all pass.
:::

:::task{#01MASJ20N8BC4SJ5X8R5ZC34GS-1 status=done criteria=01MASJ20N8BC4SJ5X8R5ZC34GS-ac-1}
Upgrade `CallFlowGraph` and `LineageGraph` in `src/graph.tsx` and `graph.css` with semantic status colors, file cluster headers, two-line cards, colored Bezier edges, and bottom legend while keeping full `GraphProps` backward compatibility.
::file-ref{path=src/graph.tsx}
::file-ref{path=graph.css}
:::

:::task{#01MASJ20N8BC4SJ5X8R5ZC34GS-2 status=done criteria=01MASJ20N8BC4SJ5X8R5ZC34GS-ac-2}
Create `src/traceability.tsx` and `traceability.css` implementing `TraceabilityGraph` (Sherpa's 4-column `INTENT → CRITERIA → TASKS → FILES` flow), wire exports into `src/graph.tsx`, `styles.css`, `src/catalog.ts`, and `src/json-render.tsx`.
::file-ref{path=src/traceability.tsx}
::file-ref{path=traceability.css}
::file-ref{path=src/catalog.ts}
::file-ref{path=src/json-render.tsx}
:::

:::task{#01MASJ20N8BC4SJ5X8R5ZC34GS-3 status=done criteria=01MASJ20N8BC4SJ5X8R5ZC34GS-ac-3}
Update `examples/analysis.json`, `examples/dashboards.tsx`, `examples/main.tsx`, `server/scenarios.ts`, `src/compositions.tsx`, docs/skill, and tests (`tests/traceability.test.tsx`, `tests/server.test.tsx`, `tests/browser.mjs`); visually inspect dark & light screenshots and verify all tests pass.
::file-ref{path=examples/analysis.json}
::file-ref{path=examples/dashboards.tsx}
::file-ref{path=tests/traceability.test.tsx}
::file-ref{path=tests/browser.mjs}
:::

:::scope-in
Semantic color upgrade of `CallFlowGraph` & `LineageGraph`, new 4-column `TraceabilityGraph`, catalog/server/playground/dashboard integration, and automated + visual verification inside `/Users/leefaus/Runnables/design/atomic-ui-kit`.
:::

:::scope-out
No changes to `sherpa-vscode` source and no breaking changes to existing `CallFlowGraph`, `LineageGraph`, `ProvenanceJourney`, or `ChangeGraph` APIs.
:::

:::constraint
Use `--au-*` tokens + `color-mix` tinting so both dark and light themes maintain WCAG AA >= 4.5 contrast with zero raw hex literals in component CSS and zero horizontal document overflow at 360px–1920px.
:::
