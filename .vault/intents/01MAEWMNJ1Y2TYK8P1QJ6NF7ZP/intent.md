---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::50
priority: medium
project: CATA
seq: 50
status: needs-review
title: Default Intent Graph to Transitive Reduction of last 10 view changes with click-to-reveal relationships
uid: 01MAEWMNJ1Y2TYK8P1QJ6NF7ZP
view: feral-truth-0d57
entry_type: intent
content_hash: MNHS7HRJKFKXFGSM4ABHOTWNSWMG4IMUYDPXSWDZXQAOQ7FAJIWQ
created_at: 2026-12-22T12:57:13.487894+00:00
updated_at: 2026-12-22T12:57:13.487894+00:00
---
:::why
Rendering all 50+ semantic nodes and redundant change-dependency shortcuts at once turns the Intent Graph into a dense cloud, and on shared views with 1,000+ changes, unbounded history forces developers to hunt for recent work. Starting the graph in a `Transitive reduction` mode scoped to the last 10 changes in the view—showing only the minimal change-record DAG backbone initially, and dynamically expanding all semantic relationships when a node is clicked—makes lineage immediately readable at any repository scale.
:::

:::acceptance-criterion{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1 status=met verifiedBy="npm run typecheck & npm run test:atomic & live train-tracks Chromium test" evidence="Extended IntentGraphData with viewName, viewChangeIds, and selectedChangeId; implemented buildViewChangeGraph in src/atomic/intentGraph.ts using client.log({ view, allViews: false, budget: { maxItems: 10 } }) sliced to 10 changes and merged with readIntentGraph, wired into EvidenceExplorer and SourceControl with zero extra RPCs on synthetic test doubles."}
`src/shared/atomicEvidence.ts` and `src/atomic/intentGraph.ts` scope the change backbone to at most the last 10 changes in the active view (`client.log({ view, limit: 10 })` sliced to 10, preserving the currently inspected change if outside the top 10), merge any `readIntentGraph` semantic lineage nodes/edges, and record `viewName` and `viewChangeIds` on `IntentGraphData` without enumerating full shared-view history or making extra RPCs on synthetic test doubles.
:::

:::acceptance-criterion{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshots on train-tracks" evidence="Implemented cycle-safe computeTransitiveReduction in webview/src/atomicIntentGraph.ts, defaulted to Transitive reduction mode laying out only the <=10 change records in a clean topological DAG with directional arrows and hash pills, dynamically blooming all connected semantic relationships on node click (and collapsing on Clear/Escape), plus a TRANSITIVE REDUCTION | FULL GRAPH mode toggle."}
`webview/src/atomicIntentGraph.ts` computes an exact cycle-safe `computeTransitiveReduction` over visible `atomic:Change` dependency edges, defaults to `Transitive reduction` mode showing only the ≤ 10 scoped change records and their reduced dependency edges (with readable hash labels), expands to show all connected relationships (intents, tasks, criteria, files, provenance, findings, and non-reduced dependencies) whenever a node is clicked, collapses back on `Clear`/`Escape`, and provides a `Transitive reduction | Full graph` mode toggle.
:::

:::acceptance-criterion{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="scripts/atomicChangeDashboard.test.mjs verifies exact transitive reduction shortcut elimination, default change-only visibility, click-to-reveal relationships, and Full graph toggle (11/11 pass); live Chromium screenshots on train-tracks confirmed both the clean 9-change reduced DAG and 16-relationship fan-out around IYOGPUMGY5TC; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
`scripts/atomicChangeDashboard.test.mjs` verifies exact transitive reduction edge elimination, default change-only visibility, click-to-reveal relationships, and mode switching; live Chromium screenshots on `/Users/leefaus/Projects/train-tracks` confirm both default Transitive Reduction and clicked-node relationship expansion; and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-1 status=done criteria=01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1}
Extend `IntentGraphData` in `src/shared/atomicEvidence.ts`, implement `buildViewChangeGraph` (last 10 changes in view merged with intent lineage) in `src/atomic/intentGraph.ts`, and wire it into `src/atomic/evidenceExplorer.ts` and `src/atomic/sourceControl.ts`.
::file-ref{path=src/shared/atomicEvidence.ts}
::file-ref{path=src/atomic/intentGraph.ts}
::file-ref{path=src/atomic/evidenceExplorer.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-2 status=done criteria=01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2}
Implement `computeTransitiveReduction`, default `Transitive reduction` change-only mode, click-to-reveal all relationships, and `Transitive reduction | Full graph` toggle in `webview/src/atomicIntentGraph.ts` and `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/atomicIntentGraph.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-3 status=done criteria=01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-3}
Add unit tests in `scripts/atomicChangeDashboard.test.mjs`, inspect live Chromium screenshots on `/Users/leefaus/Projects/train-tracks`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
Last-10-changes view-scoped backbone in `src/atomic/intentGraph.ts`, cycle-safe transitive reduction + click-to-reveal relationships + mode toggle in `webview/src/atomicIntentGraph.ts` and `webview/src/atomicGraph.css`, unit tests, live screenshot check, and VSIX repackage.
:::

:::scope-out
No unbounded history enumeration on shared views, no mutations to `.vault/`, no changes to Review or Intent Ticket layout beyond what `openIntentGraph` displays.
:::

:::constraint
Strictly slice `client.log` results to at most 10 entries (O(10) change lookups regardless of total view size); never call `log`/`change` on synthetic test doubles without `generateReview`; render all labels and relationship details strictly with `textContent` and canvas `fillText`.
:::
