---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::27
priority: medium
project: CATA
seq: 27
status: needs-review
title: Preserve active tab and expose inline Refresh analysis in Blast radius
uid: 01MA3Q6QMBAVX3R74AHCZBCHB4
view: feral-truth-0d57
entry_type: intent
content_hash: FIXJCARRANU6NDK2TPHBM4Q73SRMQAOUDLQFFQQCV4KTZCUSYB5Q
created_at: 2026-12-18T04:42:06.827803+00:00
updated_at: 2026-12-18T04:42:06.827803+00:00
---
:::why
When clicking Refresh analysis while inspecting a stored review on the Blast radius tab, `main.tsx` remounts `ReviewApp` on the new `data.revision` and resets the active tab back to Overview, making it feel like the blast radius graph did not update. Preserving the active tab on same-scope in-page data updates and placing an inline Refresh analysis button directly in the Call-Flow header lets reviewers refresh stale stored-review graphs in place without losing context.
:::

:::acceptance-criterion{#01MA3Q6QMBAVX3R74AHCZBCHB4-ac-1 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Chromium verified same-scope postMessage revision update preserves vscode-tabs.selectedIndex === 3 (Blast radius) while reload with foreign/old state still resets cleanly."}
When `main.tsx` receives a new `ReviewData` with the same `scope` (such as after `refreshAnalysis`), the currently selected review tab is preserved in place (while reload with stale/corrupt persisted state in `restoreUi` continues to reset cleanly).
:::

:::acceptance-criterion{#01MA3Q6QMBAVX3R74AHCZBCHB4-ac-2 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Chromium verified [data-call-refresh=\"true\"] inside CallFlowGraph header emits review/action refreshAnalysis."}
`CallFlowGraph` displays an inline `Refresh analysis` control whenever `onRefreshAnalysis` is provided so reviewers viewing a stored review's Blast radius graph can recompute live analysis with the installed Atomic runtime directly from the Blast radius tab.
:::

:::acceptance-criterion{#01MA3Q6QMBAVX3R74AHCZBCHB4-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Typecheck, 208/208 Atomic tests, Chromium browser smoke, and universal VSIX packaging/verification all passed (releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser` (including asserting tab preservation across same-scope revision update and inline refresh button click), `npm run package:vsix`, and `npm run verify:vsix` pass.
:::

:::task{#01MA3Q6QMBAVX3R74AHCZBCHB4-1 status=done criteria=01MA3Q6QMBAVX3R74AHCZBCHB4-ac-1}
Preserve the active tab across same-scope live `review/data` updates in `webview/src/review/main.tsx` and `webview/src/review/ReviewApp.tsx` while keeping `restoreUi` strict on reload.
::file-ref{path=webview/src/review/main.tsx}
::file-ref{path=webview/src/review/ReviewApp.tsx}
:::

:::task{#01MA3Q6QMBAVX3R74AHCZBCHB4-2 status=done criteria=01MA3Q6QMBAVX3R74AHCZBCHB4-ac-2}
Pass `onRefreshAnalysis` from `SourceReviewSurface.tsx` through `SourceReviewAnalysis.tsx` into `CallFlowGraph.tsx` and render an inline Refresh analysis button in the Call-Flow header.
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
:::

:::task{#01MA3Q6QMBAVX3R74AHCZBCHB4-3 status=done criteria=01MA3Q6QMBAVX3R74AHCZBCHB4-ac-3}
Add browser smoke coverage in `scripts/atomicReviewBrowserSmoke.mjs` verifying in-place tab preservation on same-scope data refresh and inline refresh click, then run full verification and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Same-scope tab preservation in `main.tsx` / `ReviewApp.tsx`, inline Refresh analysis button in `CallFlowGraph.tsx`, browser smoke tests, and VSIX repackage.
:::

:::scope-out
No changes to `restoreUi` reload validation rules, DTO boundaries, or stored review reuse invariants.
:::

:::constraint
Cross-scope and reload-with-stale-revision resets in `restoreUi` must remain strict and unchanged.
:::
