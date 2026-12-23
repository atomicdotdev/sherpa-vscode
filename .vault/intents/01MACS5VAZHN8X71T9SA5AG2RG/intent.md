---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::36
priority: medium
project: CATA
seq: 36
status: needs-review
title: Redesign What changed tab with FILES sidebar, Slop Triage, Measurements, and Unified File Diff
uid: 01MACS5VAZHN8X71T9SA5AG2RG
view: feral-truth-0d57
entry_type: intent
content_hash: FUM2R6SUON7MJCNHQR3TT6LHSBDNLXICDWGV2NNGW6VOEKHT7KTA
created_at: 2026-12-21T17:16:38.621215+00:00
updated_at: 2026-12-21T17:16:38.621215+00:00
---
:::why
The "What changed" tab on the Change screen currently shows a flat path list without inline diffs, anomaly triage, or before/after metric measurements. Upgrading it to a 2-column file-first workspace (FILES sidebar with anomaly & +add/-del stats on the left; Recorded Diff header + Open in editor, What Stands Out in This File triage with Jump/Why, Measurements dropdown + KPI cards + Changed Methods chips, and inline Unified File Diff on the right) brings full visual and functional parity with the target design.
:::

:::acceptance-criterion{#01MACS5VAZHN8X71T9SA5AG2RG-ac-1 status=met verifiedBy="npm run test:atomic & live Chromium render on train-tracks IYOGPUMGY5TC" evidence="EvidenceExplorer.enrichFileAnalysis optionally calls read-only generateReview({ change }), projects fileAnalysis via sourceReviewAnalysis, populates bounded fileDiffs (with Myers fallback via diffLines.ts), and preserves atomicFileDiff.test.mjs zero-content-leak invariant when generateReview is absent."}
`src/shared/atomicEvidence.ts`, `src/atomic/diffLines.ts`, and `src/atomic/evidenceExplorer.ts` compute bounded per-file unified diffs (`fileDiffs`) from `detail.fileContents` and optionally enrich selected changes with read-only `fileAnalysis` (findings, before/after metric comparisons, metric definitions) via `client.generateReview({ change })` projected through `sourceReviewAnalysis`, degrading cleanly when unavailable.
:::

:::acceptance-criterion{#01MACS5VAZHN8X71T9SA5AG2RG-ac-2 status=met verifiedBy="Chromium visual screenshot of train-tracks What changed tab" evidence="Verified 2-column workspace: FILES [4] sidebar (src/App.tsx 3 anomalies +367 -72, src/puzzle.ts 2 anomalies +171 -0, tests/puzzle.test.ts, src/index.css), RECORDED DIFF + Open in editor, WHAT STANDS OUT IN THIS FILE (0 ANTI-SLOP FINDINGS, 3 ANOMALIES, COMPLEXITY / LONG FUNCTION badges, Jump L... & Why?), MEASUREMENTS (File overview dropdown, 3 KPI boxes, CHANGED METHODS chips), and inline UNIFIED FILE DIFF."}
The `What changed` tab in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` renders the 2-column workspace matching the reference screenshot: left `FILES` sidebar (`[N]`, anomaly count / `no slop signals`, `+add -del` stats), right `RECORDED DIFF` header + `Open in editor` button (with optional line jump + verified native `file://` right pane in `src/atomic/graphPanel.ts`), `WHAT STANDS OUT IN THIS FILE` (anti-slop findings + anomaly pills, solid severity badges, `Jump L...` highlighting/scrolling the inline diff, `Why?` disclosure), `MEASUREMENTS` (File overview / method dropdown, metric KPI boxes, `CHANGED METHODS` chips), and inline `UNIFIED FILE DIFF`, plus preserved Blast Radius & Change Dependency Graph below.
:::

:::acceptance-criterion{#01MACS5VAZHN8X71T9SA5AG2RG-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix) and Chromium screenshot visually matched reference."}
Live Chromium screenshot of the `What changed` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC`) visually matches the reference design, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACS5VAZHN8X71T9SA5AG2RG-1 status=done criteria=01MACS5VAZHN8X71T9SA5AG2RG-ac-1}
Add bounded Myers unified diff computation (`src/atomic/diffLines.ts`), extend `ChangeEvidence` in `src/shared/atomicEvidence.ts` with optional `fileDiffs` and `fileAnalysis`, enrich `inspectHistoryHash` in `src/atomic/evidenceExplorer.ts`, and support optional `line`/`endLine` + matching workspace `file://` URI in `src/atomic/graphPanel.ts`.
::file-ref{path=src/atomic/diffLines.ts}
::file-ref{path=src/shared/atomicEvidence.ts}
::file-ref{path=src/atomic/evidenceExplorer.ts}
::file-ref{path=src/atomic/graphPanel.ts}
:::

:::task{#01MACS5VAZHN8X71T9SA5AG2RG-2 status=done criteria=01MACS5VAZHN8X71T9SA5AG2RG-ac-2}
Build the 2-column `What changed` workspace (`FILES` sidebar, `WHAT STANDS OUT IN THIS FILE`, `MEASUREMENTS`, `UNIFIED FILE DIFF`, and Blast Radius) in `webview/src/whatChangedWorkspace.ts`, `webview/src/atomicGraphView.ts`, and `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/whatChangedWorkspace.ts}
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MACS5VAZHN8X71T9SA5AG2RG-3 status=done criteria=01MACS5VAZHN8X71T9SA5AG2RG-ac-3}
Verify live Chromium screenshot of `What changed` on `train-tracks` (`IYOGPUMGY5TC`), update tests if needed, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Per-file unified diff computation, optional read-only review analysis enrichment in `EvidenceExplorer`, 2-column `What changed` tab UI in `atomicGraphView.ts` / `atomicGraph.css`, `openDiff` line support in `graphPanel.ts`, live screenshot verification, and VSIX repackage.
:::

:::scope-out
No mutations to `.vault/` or stored review intents; no changes to the Provenance tab, Review webview, or Intent Ticket webview.
:::

:::constraint
All diff lines, anomaly cards, and measurement text must be rendered strictly with `textContent` (zero `innerHTML`, strict CSP compliance). `generateReview` enrichment in `EvidenceExplorer` must be optional, read-only, fenced by generation token, and fail gracefully without breaking changes when unavailable.
:::
