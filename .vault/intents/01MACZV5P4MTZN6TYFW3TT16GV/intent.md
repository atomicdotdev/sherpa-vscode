---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::45
priority: medium
project: CATA
seq: 45
status: needs-review
title: Remove Criteria tab from Review webview and replace Traceability Graph/Table toggle with Open intent button
uid: 01MACZV5P4MTZN6TYFW3TT16GV
view: feral-truth-0d57
entry_type: intent
content_hash: 7S6G7REI6OLMGZCDGMGXMT4YB6IMK6IGYFPA4YDR7I3TVKZW7KHA
created_at: 2026-12-21T19:10:10.507211+00:00
updated_at: 2026-12-21T19:10:10.507211+00:00
---
:::why
Acceptance criteria are now surfaced directly inside the Overview tab's Traceability graph and KPI strip, making the standalone `Criteria` tab redundant. Meanwhile, replacing the Traceability card's `GRAPH | TABLE` toggle with an `Open intent` button lets reviewers jump straight from the Traceability graph to the full Intent Ticket webview (`sherpaIntent.open`) in one click.
:::

:::acceptance-criterion{#01MACZV5P4MTZN6TYFW3TT16GV-ac-1 status=met verifiedBy="npm run typecheck & npm run test:atomic & npm run test:atomic:review:browser" evidence="Added openIntent to ReviewAction/ReviewData/isReviewRequest/isReviewData in src/shared/review.ts, handled it in src/atomic/reviewPanel.ts, and wired openIntent: () => this.openReviewIntent(owner, pair.sourceUid) across refreshed, existing, and preview show() paths in src/atomic/sourceControl.ts."}
`src/shared/review.ts`, `src/atomic/reviewPanel.ts`, and `src/atomic/sourceControl.ts` add the strictly validated `openIntent` review action wired through `openReviewIntent(owner, pair.sourceUid)` so clicking `Open intent` safely opens the source intent document in the Intent Ticket webview (`sherpaIntent.open`).
:::

:::acceptance-criterion{#01MACZV5P4MTZN6TYFW3TT16GV-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Overview" evidence="SourceReviewSurface.tsx renders exactly 4 tabs (Overview, Audits <N>, Metrics, Blast radius) with safe fallback for persisted conformance state, and ConformanceTrace.tsx replaces the Graph/Table toggle with the Open intent button (#open-intent-webview) invoking openIntent."}
`webview/src/review/SourceReviewSurface.tsx` removes the `Criteria` tab (leaving 4 tabs: `Overview`, `Audits <N>`, `Metrics`, `Blast radius`, safely falling back to `overview` for any stale persisted `conformance` tab state), and `webview/src/review/visuals/ConformanceTrace.tsx` replaces the `GRAPH | TABLE` toggle with an `Open intent` button (`#open-intent-webview`) that invokes `openIntent`.
:::

:::acceptance-criterion{#01MACZV5P4MTZN6TYFW3TT16GV-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="scripts/atomicReviewBrowserSmoke.mjs verified 4 tabs and openIntent action emission, live Chromium screenshot confirmed 4 tabs + OPEN INTENT button, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
`scripts/atomicReviewBrowserSmoke.mjs` verifies the 4-tab Review shell and `openIntent` action emission, live Chromium screenshot confirms the updated Overview header/tabs/Traceability card, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACZV5P4MTZN6TYFW3TT16GV-1 status=done criteria=01MACZV5P4MTZN6TYFW3TT16GV-ac-1}
Add optional `openIntent` action to `ReviewAction` / `ReviewData` in `src/shared/review.ts`, dispatch it in `src/atomic/reviewPanel.ts`, and wire `openIntent: () => this.openReviewIntent(owner, pair.sourceUid)` in `src/atomic/sourceControl.ts`.
::file-ref{path=src/shared/review.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MACZV5P4MTZN6TYFW3TT16GV-2 status=done criteria=01MACZV5P4MTZN6TYFW3TT16GV-ac-2}
Remove the `Criteria` tab from `webview/src/review/SourceReviewSurface.tsx`, pass `onOpenIntent` through `webview/src/review/SourceReviewAnalysis.tsx`, and replace the `GRAPH | TABLE` toggle with the `Open intent` button in `webview/src/review/visuals/ConformanceTrace.tsx` and `webview/src/review/review.css`.
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/visuals/ConformanceTrace.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MACZV5P4MTZN6TYFW3TT16GV-3 status=done criteria=01MACZV5P4MTZN6TYFW3TT16GV-ac-3}
Update `scripts/atomicReviewBrowserSmoke.mjs` for 4-tab Review shell and `openIntent` action verification, inspect live Chromium screenshot, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Adding strictly validated `openIntent` review action, removing the `Criteria` tab in `SourceReviewSurface.tsx`, replacing Traceability `GRAPH | TABLE` with `Open intent` button, updating smoke tests, and repackaging VSIX.
:::

:::scope-out
No changes to legacy draft-view Review (`ReviewApp.tsx`), Audits/Metrics/Blast radius tab contents, Change webview, or Intent Ticket webview.
:::

:::constraint
`openIntent` must derive the target file strictly from the native stored `pair.sourceUid` (ULID-validated, `lstat`/`realpath` checked, never from a webview path).
:::
