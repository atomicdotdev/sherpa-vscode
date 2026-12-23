---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::38
priority: medium
project: CATA
seq: 38
status: needs-review
title: Hide legacy Blast Radius card beneath What changed workspace by default
uid: 01MACV4WRGCE6JK26Y7P0C8H2N
view: feral-truth-0d57
entry_type: intent
content_hash: QHT26KYTLQFXWGHJQ24WNRNBOJUX6UQ5PIK5QDLMKBTYMUTGBHWA
created_at: 2026-12-21T17:44:23.558188+00:00
updated_at: 2026-12-21T17:44:23.558188+00:00
---
:::why
When viewing a real change's `What changed` tab, the legacy `BLAST RADIUS` card below the Unified File Diff adds unnecessary clutter (blast radius now lives cleanly inside the dedicated Atomic Review screen). Hiding `.changed-card` by default when the 2-column `What changed` workspace is active keeps the `What changed` tab clean and focused while still letting the header `Open change graph` button reveal the graph on demand.
:::

:::acceptance-criterion{#01MACV4WRGCE6JK26Y7P0C8H2N-ac-1 status=met verifiedBy="webview/src/atomicGraphView.ts & npm run test:atomic:graph" evidence="When hasWorkspace is true, changed.hidden is set to true so the legacy BLAST RADIUS card is absent beneath the What changed workspace; clicking header Open change graph unhides it on demand."}
When `renderWhatChangedWorkspace` renders in `webview/src/atomicGraphView.ts`, the bottom `.changed-card` (containing the legacy `BLAST RADIUS` matrix) is hidden by default (`changed.hidden = true`) and is only revealed if the user explicitly clicks `Open change graph` in the header.
:::

:::acceptance-criterion{#01MACV4WRGCE6JK26Y7P0C8H2N-ac-2 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MACV4WRGCE6JK26Y7P0C8H2N-1 status=done criteria=01MACV4WRGCE6JK26Y7P0C8H2N-ac-1}
Hide `.changed-card` when `hasWorkspace` is true in `webview/src/atomicGraphView.ts` and unhide it if `Open change graph` is clicked in the top bar.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::scope-in
Hiding the legacy `BLAST RADIUS` card beneath the `What changed` workspace in `webview/src/atomicGraphView.ts`, verification, and VSIX repackage.
:::

:::scope-out
No changes to the Review webview Blast Radius tab, Provenance tab, Trust tab, or synthetic test fixtures without `fileAnalysis`/`fileDiffs`.
:::

:::constraint
Keep the header `Open change graph` action functional on demand and preserve 100% compatibility with existing smoke/unit tests.
:::
