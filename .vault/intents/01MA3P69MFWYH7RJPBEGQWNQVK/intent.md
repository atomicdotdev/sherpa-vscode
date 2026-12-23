---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::25
priority: medium
project: CATA
seq: 25
status: needs-review
title: Clean up Blast radius tab noise and add Refresh analysis action
uid: 01MA3P69MFWYH7RJPBEGQWNQVK
view: feral-truth-0d57
entry_type: intent
content_hash: P2U3SPKS6PQC7I2BK25YPC3ZMXESEQMR4ZA7Z3KYVA7C776ZTYGA
created_at: 2026-12-18T04:25:45.885611+00:00
updated_at: 2026-12-18T04:25:45.885611+00:00
---
:::why
The Blast radius tab currently renders noisy duplicate prose cards (Changed functions, Observed callers, Imports, Risk drivers) directly below the Direct-Call Blast Radius SVG, cluttering the visual graph. Additionally, stored in-progress reviews opened under an older Atomic runtime remain stuck showing pre-fix call-graph snapshots (e.g. missing JSX/arrow-function calls) with no read-only way for a reviewer to refresh visual analysis using the installed Atomic runtime without losing stored human judgments.
:::

:::acceptance-criterion{#01MA3P69MFWYH7RJPBEGQWNQVK-ac-1 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Chromium verified [data-signal-detail=\"source-impact-details\"].open === false by default while CallFlowGraph SVG and contract-break issues lead cleanly on the Blast radius tab."}
`ImpactResults` in `webview/src/review/SourceReviewAnalysis.tsx` shows only the heading, any contract-break issues, and `<CallFlowGraph />` expanded by default, with secondary coverage/function/caller/module/risk-driver details collapsed inside `<SignalDetails>` disclosures at the bottom.
:::

:::acceptance-criterion{#01MA3P69MFWYH7RJPBEGQWNQVK-ac-2 status=met verifiedBy="npm run test:atomic & npm run test:atomic:review:browser" evidence="isReviewRequest/isReviewData validate refreshAnalysis; browser smoke verified #refresh-analysis emits review/action refreshAnalysis; sourceControl merges fresh prepareSourceReview calculations while preserving stored review identity, judgments, signature, and retained JSON export."}
Stored reviews expose an explicit, opt-in `refreshAnalysis` action (`src/shared/review.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/sourceControl.ts`, `webview/src/review/SourceReviewSurface.tsx`) that recomputes visual analysis read-only via `prepareSourceReview` with the current installed Atomic runtime while preserving all stored review identity, human judgments, signature status, and retained export bytes untouched.
:::

:::acceptance-criterion{#01MA3P69MFWYH7RJPBEGQWNQVK-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Typecheck, 208/208 Atomic tests, Chromium browser smoke, and universal VSIX packaging/verification all passed (releases/atomic-sherpa-0.2.0.vsix, 5.99 MB, 125 files)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass with zero errors and output an updated `releases/atomic-sherpa-0.2.0.vsix`.
:::

:::task{#01MA3P69MFWYH7RJPBEGQWNQVK-1 status=done criteria=01MA3P69MFWYH7RJPBEGQWNQVK-ac-1}
Declutter `ImpactResults` in `webview/src/review/SourceReviewAnalysis.tsx` so `<CallFlowGraph />` (and any contract-break issues) lead cleanly without noisy expanded prose cards underneath.
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
:::

:::task{#01MA3P69MFWYH7RJPBEGQWNQVK-2 status=done criteria=01MA3P69MFWYH7RJPBEGQWNQVK-ac-2}
Add the strictly validated `refreshAnalysis` action to `src/shared/review.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/sourceControl.ts`, and `webview/src/review/SourceReviewSurface.tsx`, updating only the displayed analysis on explicit user click while preserving stored judgments and retained JSON export.
::file-ref{path=src/shared/review.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
:::

:::task{#01MA3P69MFWYH7RJPBEGQWNQVK-3 status=done criteria=01MA3P69MFWYH7RJPBEGQWNQVK-ac-3}
Update unit/browser tests (`scripts/atomicReviewDashboard.test.mjs`, `scripts/atomicReviewBrowserSmoke.mjs`) to verify the decluttered Blast radius tab and `refreshAnalysis` action, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Decluttering `ImpactResults`, adding opt-in read-only `refreshAnalysis` action for stored reviews, tests, and VSIX repackage.
:::

:::scope-out
No automatic regeneration when opening stored reviews; no mutation of stored review intents, judgments, or retained JSON export bytes.
:::

:::constraint
Existing `done` and `in_progress` review opening must never invoke `prepareSourceReview` automatically; refresh happens strictly on explicit human click of the Refresh analysis button and never overwrites stored review judgments or JSON export bytes.
:::
