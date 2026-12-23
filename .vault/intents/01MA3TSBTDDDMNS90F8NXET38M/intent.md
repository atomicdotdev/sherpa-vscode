---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::33
priority: medium
project: CATA
seq: 33
status: needs-review
title: Replace 2-column journey accordion with single-box show/hide detail inspector under swimlane
uid: 01MA3TSBTDDDMNS90F8NXET38M
view: feral-truth-0d57
entry_type: intent
content_hash: 2X5PUT2EJ2ECOEBGMOGYBRR2PSMWHWRKKRI6NIT3NUNPRIYDWBDQ
created_at: 2026-12-18T05:47:04.304651+00:00
updated_at: 2026-12-18T05:47:04.304651+00:00
---
:::why
Rendering all 23 journey step groups in a 2-column accordion wall below the Swimlane Timeline creates visual clutter and causes awkward dual-column expansion when opening one row. Replacing the 2-column list with a clean master-detail show/hide inspector directly underneath the swimlane shows only the clicked timeline box in larger, comfortable typography (14px–15px), lets reviewers step Prev/Next or hide it on click, and brings What Changed and Can I Trust It? cleanly into view.
:::

:::acceptance-criterion{#01MA3TSBTDDDMNS90F8NXET38M-ac-1 status=met verifiedBy="Chromium visual screenshot of train-tracks IYOGPUMGY5TC + bun test scripts/atomicChangeDashboard.test.mjs" evidence="Verified 2-column accordion removed; only 1 .journey-group:not([hidden]) renders at a time inside .journey-inspector with 14.5px–15px typography and Prev/Next/Hide/Show all controls."}
Under the Swimlane Timeline SVG in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`, only the selected timeline box is shown at a time in a full-width single-box detail inspector with large, crisp typography (`14px–15px` step summaries, `13px` monospace details/commands, clean `Prev` / `Next` / `Hide` / `Show all` controls), removing the 2-column accordion grid.
:::

:::acceptance-criterion{#01MA3TSBTDDDMNS90F8NXET38M-ac-2 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs + Chromium visual screenshot" evidence="Verified clicking active swimlane bar (.is-selected) toggles .journey-inspector data-mode between 'single' and 'hidden', clicking another bar switches selection, and phase filter pills dim non-matching bars (.is-faded)."}
Clicking any swimlane bar highlights that bar on the SVG timeline and reveals only that box's details underneath; clicking the active bar again (or clicking `Hide`) hides the detail panel cleanly; clicking a phase filter pill dims unrelated swimlane bars and selects the first matching box.
:::

:::acceptance-criterion{#01MA3TSBTDDDMNS90F8NXET38M-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed plus full-page Chromium screenshot of train-tracks IYOGPUMGY5TC visually verified; universal VSIX packaged at releases/atomic-sherpa-0.2.0.vsix."}
Visual Chromium screenshot on live `train-tracks` (`IYOGPUMGY5TC`) confirms clean spacing and legible typography, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MA3TSBTDDDMNS90F8NXET38M-1 status=done criteria=01MA3TSBTDDDMNS90F8NXET38M-ac-1}
Replace the 2-column `.journey-groups-grid` in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` with a single-box master-detail inspector (`.journey-inspector`) supporting `Prev`/`Next`, `Hide`, and optional `Show all` single-column mode with larger typography.
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MA3TSBTDDDMNS90F8NXET38M-2 status=done criteria=01MA3TSBTDDDMNS90F8NXET38M-ac-2}
Wire swimlane bar click-to-toggle selection, active SVG bar highlighting, and phase filter pill swimlane dimming in `webview/src/atomicGraphView.ts`.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MA3TSBTDDDMNS90F8NXET38M-3 status=done criteria=01MA3TSBTDDDMNS90F8NXET38M-ac-3}
Verify show/hide master-detail behavior in unit tests, visually inspect the real `train-tracks` Chromium render, run all test suites, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
Master-detail show/hide inspector under the Swimlane Timeline SVG in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`, unit test coverage, visual screenshot verification, and VSIX repackage.
:::

:::scope-out
No changes to host RPCs, What Changed, Can I Trust It?, Review webview, or Intent Ticket webview.
:::

:::constraint
Preserve all existing test contracts (`.journey-group[data-kind="verification"].open === true` when a verification group exists, keyboard Enter toggle on visible `.journey-group > summary`, strict CSP, zero `innerHTML`, zero horizontal overflow down to 360px).
:::
