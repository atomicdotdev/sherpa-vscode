---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::67
priority: high
project: CATA
seq: 67
status: needs-review
title: Port Sherpa Provenance execution bar-chart view and Change Graph radial starburst view into atomic-ui-kit
uid: 01MASGRZTJ2QCYR4JCENQC1WE3
view: feral-truth-0d57
entry_type: intent
content_hash: 2VU3AG4PH5WDWWSWLIEOHLTYDQVKTY4O7BJMPHIOHYRUWPFAGTAQ
created_at: 2026-12-26T16:01:38.514161+00:00
updated_at: 2026-12-26T16:01:38.514161+00:00
---
:::why
In Sherpa, the **Provenance** tab and the **Change Graph** view are two distinct, iconic visualizations: (1) **Provenance** (`webview/src/atomicGraphView.ts`) shows "HOW THE AGENT GOT THERE" — a vertical duration bar chart across chronological step groups (`Request`, `Explore`, `Run tools`, `Implement`, `Decision`) paired with `Prev group` / `Next group`, a `HISTORY` step list, and a step detail inspector; and (2) **Change Graph** (`webview/src/atomicIntentGraph.ts`) is the standalone **ATOMIC GRAPH** view with `TRANSITIVE REDUCTION` / `FULL GRAPH` / `Reset view`, glowing circular nodes that bloom into a symmetric left/right radial starburst with predicate+label pills on click, and a `Node details` sidebar with `RECORDED AI USAGE`, `OUTGOING RELATIONSHIPS`, and `INCOMING RELATIONSHIPS`. Porting both faithfully into `/Users/leefaus/Runnables/design/atomic-ui-kit` aligns the design system 1:1 with Sherpa.
:::

:::acceptance-criterion{#01MASGRZTJ2QCYR4JCENQC1WE3-ac-1 status=met verifiedBy="npm test (tests/journey.test.tsx) & Chromium au-journey.png inspection" evidence="Created src/journey.tsx and journey.css exporting ProvenanceJourney (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css) matching Sherpa Image 2: HOW THE AGENT GOT THERE header, kind legend including hollow Decision bars, vertical duration bar chart with active pink underline, GROUP X OF Y banner with Prev/Next group buttons, HISTORY step list, and STEP M OF N detail inspector." }
`src/journey.tsx` and `journey.css` export `ProvenanceJourney` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`), rendering Sherpa's exact Provenance execution view: `HOW THE AGENT GOT THERE` header + kind legend (`Request`, `Explore`, `Run tools`, `Implement`, `Verify`, `Decision` hollow outline), interactive vertical duration bar chart with active pink underline, `GROUP X OF Y` banner with `Prev group` / `Next group` buttons, `HISTORY` step list, and `STEP M OF N` detail inspector with tool badge and duration.
:::

:::acceptance-criterion{#01MASGRZTJ2QCYR4JCENQC1WE3-ac-2 status=met verifiedBy="npm test (tests/changeGraph.test.tsx) & Chromium au-change-graph-dark2.png / au-change-graph-light.png inspection" evidence="Created src/changeGraph.tsx and changeGraph.css exporting ChangeGraph (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css) matching Sherpa Image 3: ATOMIC GRAPH header, TRANSITIVE REDUCTION / FULL GRAPH / Reset view controls, collapsible Scope & evidence notes, symmetric left/right radial starburst bloom with predicate+label pills fitting cleanly with zero clipping, and Node details sidebar with RECORDED AI USAGE, facts, and clickable OUTGOING/INCOMING relationships." }
`src/changeGraph.tsx` and `changeGraph.css` export `ChangeGraph` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`), rendering Sherpa's exact standalone `ATOMIC GRAPH` view: `TRANSITIVE REDUCTION` (default, using `computeTransitiveReduction` on change records) / `FULL GRAPH` / `Reset view`, collapsible `Scope & evidence notes`, circular typed nodes that bloom into a symmetric left/right radial starburst with predicate+label pills when selected, and a `Node details` sidebar with node dropdown, `Clear`, `RECORDED AI USAGE`, facts, and clickable `OUTGOING RELATIONSHIPS` / `INCOMING RELATIONSHIPS`.
:::

:::acceptance-criterion{#01MASGRZTJ2QCYR4JCENQC1WE3-ac-3 status=met verifiedBy="npm run build && npm test (50 pass) && npm run test:browser & live screenshots" evidence="Registered ProvenanceJourney and ChangeGraph in src/catalog.ts and src/json-render.tsx (22 validated components), wired ProvenanceJourney into ChangeDashboard Provenance tab, added examples/provenance-journey.json and examples/change-graph.json + live /api/chat server scenarios + dedicated playground tabs, and verified 50/50 tests, zero-warning build, and Chromium browser suite." }
Both `ProvenanceJourney` and `ChangeGraph` are registered in `src/catalog.ts` and `src/json-render.tsx` (22 validated agent-selectable components), wired into `ChangeDashboard` (Provenance tab uses `ProvenanceJourney`), showcased in dedicated `Provenance` and `Change graph` playground tabs + live `/api/chat` server scenarios (`examples/provenance-journey.json`, `examples/change-graph.json`), and verified via `tests/journey.test.tsx`, `tests/changeGraph.test.tsx`, `tests/server.test.tsx`, `tests/browser.mjs`, and live Chromium dark/light screenshots; `npm run build`, `npm test`, and `npm run test:browser` all pass.
:::

:::task{#01MASGRZTJ2QCYR4JCENQC1WE3-1 status=done criteria=01MASGRZTJ2QCYR4JCENQC1WE3-ac-1}
Create `src/journey.tsx` and `journey.css` implementing `ProvenanceJourney` with Sherpa's duration bar chart, group navigation, history list, and step inspector.
::file-ref{path=src/journey.tsx}
::file-ref{path=journey.css}
:::

:::task{#01MASGRZTJ2QCYR4JCENQC1WE3-2 status=done criteria=01MASGRZTJ2QCYR4JCENQC1WE3-ac-2}
Create `src/changeGraph.tsx` and `changeGraph.css` implementing `ChangeGraph` with Sherpa's `ATOMIC GRAPH` header, `TRANSITIVE REDUCTION` / `FULL GRAPH` toggle, symmetric left/right radial starburst bloom with predicate+label pills, and `Node details` sidebar.
::file-ref{path=src/changeGraph.tsx}
::file-ref{path=changeGraph.css}
:::

:::task{#01MASGRZTJ2QCYR4JCENQC1WE3-3 status=done criteria=01MASGRZTJ2QCYR4JCENQC1WE3-ac-3}
Wire `ProvenanceJourney` and `ChangeGraph` into `src/graph.tsx`, `styles.css`, `src/compositions.tsx`, `src/catalog.ts`, `src/json-render.tsx`, `examples/provenance-journey.json`, `examples/change-graph.json`, `examples/dashboards.tsx`, `examples/main.tsx`, `server/scenarios.ts`, `docs/graph.md`, and `skills/atomic-ui/SKILL.md`; add tests and verify via Chromium screenshots and full test suite.
::file-ref{path=src/catalog.ts}
::file-ref{path=src/json-render.tsx}
::file-ref{path=examples/main.tsx}
::file-ref{path=server/scenarios.ts}
:::

:::scope-in
`ProvenanceJourney` (Sherpa Image 2), `ChangeGraph` (Sherpa Image 3), catalog + server + playground + ChangeDashboard integration, docs/skill updates, and automated + visual verification inside `/Users/leefaus/Runnables/design/atomic-ui-kit`.
:::

:::scope-out
No changes to `sherpa-vscode` source, no D3 runtime dependency, and no breaking removals of existing exports (`ProvenanceGraph`, `LineageGraph`, `CallFlowGraph`).
:::

:::constraint
Use `--au-*` tokens for full dark/light theme parity, keep SSR (`renderToStaticMarkup`) safe, preserve strict `parseReport()` catalog validation, and maintain zero document-level horizontal overflow at 360px–1920px.
:::
