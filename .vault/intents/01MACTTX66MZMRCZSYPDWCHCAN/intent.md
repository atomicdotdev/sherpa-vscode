---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::37
priority: medium
project: CATA
seq: 37
status: needs-review
title: Remove redundant legacy What changed file list and remove Ledger tab
uid: 01MACTTX66MZMRCZSYPDWCHCAN
view: feral-truth-0d57
entry_type: intent
content_hash: 6BZ74Q3PFYQJQAIVSAPQYD4W6FZNLRWQ72Q2ORWTQC53CI3AZH7A
created_at: 2026-12-21T17:39:31.443673+00:00
updated_at: 2026-12-21T17:39:31.443673+00:00
---
:::why
With the new 2-column What changed workspace (FILES sidebar + Slop Triage + Measurements + Unified File Diff) active on real changes, the legacy `WHAT CHANGED` file list (`All / Code & other / Vault`, `.vault/attestations/...`) at the bottom is redundant noise. Likewise, the separate `Ledger` tab duplicates the header's `Raw ledger` toggle. Removing both leaves a cleaner 3-tab Change screen (`Provenance`, `What changed`, `Trust`).
:::

:::acceptance-criterion{#01MACTTX66MZMRCZSYPDWCHCAN-ac-1 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs & npm run test:atomic:graph" evidence="Verified .provenance-tab count is 3 (Provenance, What changed, Trust), Ledger tab removed, and header Raw ledger button toggles .raw-ledger directly."}
`webview/src/atomicGraphView.ts` renders only 3 tabs (`Provenance`, `What changed <N>`, `Trust`), removing the `Ledger` tab while keeping the header `Raw ledger` button toggling `.raw-ledger` directly.
:::

:::acceptance-criterion{#01MACTTX66MZMRCZSYPDWCHCAN-ac-2 status=met verifiedBy="webview/src/atomicGraphView.ts & npm run test:atomic" evidence="When renderWhatChangedWorkspace renders (fileAnalysis/fileDiffs present), legacy renderFiles is omitted beneath it, keeping only the 2-column workspace + Blast Radius while preserving legacy fallback for synthetic fixtures."}
When `renderWhatChangedWorkspace` renders the rich 2-column workspace (`fileAnalysis` / `fileDiffs` present), `webview/src/atomicGraphView.ts` omits the redundant legacy `WHAT CHANGED` file list section at the bottom (falling back to it only when neither `fileAnalysis` nor `fileDiffs` is returned).
:::

:::acceptance-criterion{#01MACTTX66MZMRCZSYPDWCHCAN-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MACTTX66MZMRCZSYPDWCHCAN-1 status=done criteria=01MACTTX66MZMRCZSYPDWCHCAN-ac-1}
Remove the `Ledger` tab from `.provenance-tabs` in `webview/src/atomicGraphView.ts` and keep `.raw-ledger` toggled by the header `Raw ledger` button.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MACTTX66MZMRCZSYPDWCHCAN-2 status=done criteria=01MACTTX66MZMRCZSYPDWCHCAN-ac-2}
Omit `renderFiles` beneath the new 2-column `What changed` workspace in `webview/src/atomicGraphView.ts` when `renderWhatChangedWorkspace` renders, keeping Blast Radius accessible.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MACTTX66MZMRCZSYPDWCHCAN-3 status=done criteria=01MACTTX66MZMRCZSYPDWCHCAN-ac-3}
Update tab-count assertions in `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs`, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Removing the `Ledger` tab and suppressing the redundant legacy `WHAT CHANGED` file list when the new 2-column workspace renders in `webview/src/atomicGraphView.ts`, updating tests, and repackaging the VSIX.
:::

:::scope-out
No changes to `whatChangedWorkspace.ts`, `Provenance` tab, `Trust` tab, host RPCs, or Review/Intent webviews.
:::

:::constraint
Keep `.raw-ledger` accessible via the header `Raw ledger` button (hidden until opened so it doesn't clutter the bottom of any tab), and preserve legacy fallback when `fileAnalysis`/`fileDiffs` are absent.
:::
