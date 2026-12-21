---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::47
priority: medium
project: CATA
seq: 47
status: needs-review
title: Render vault-only changes in the new 2-column What changed workspace instead of falling back to legacy view
uid: 01MAD231MDYQ4SWKHKJJNC81B7
view: feral-truth-0d57
entry_type: intent
content_hash: UHYCEGYZ7BQVCI7D667I4ZJA4UUMLTZ6FMGHHSATCOYZXTFJ2XLQ
created_at: 2026-12-21T19:47:21.870594+00:00
updated_at: 2026-12-21T19:47:21.870594+00:00
---
:::why
When a recorded change only touches `.vault/` files (such as `WMBKGFGIBCUE` recording a review intent in `.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md`), `buildFileModels` in `webview/src/whatChangedWorkspace.ts` filters out all `.vault/` paths, producing 0 models and causing `renderWhatChangedWorkspace` to return `false`—which drops the user back into the deprecated legacy file list + Blast Radius view. Falling back to `.vault/` file paths inside `buildFileModels` when a change has no code paths keeps every real change in the modern 2-column `What changed` workspace with inline unified diff.
:::

:::acceptance-criterion{#01MAD231MDYQ4SWKHKJJNC81B7-ac-1 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks WMBKGFGIBCUE" evidence="buildFileModels in webview/src/whatChangedWorkspace.ts falls back to non-directory .vault/ file paths when codePaths is empty, rendering FILES [1] ('vault file · +71 -0'), RECORDED DIFF + Open in editor, and inline UNIFIED FILE DIFF while omitting code anti-slop triage and hiding legacy .changed-card."}
When a change has `fileAnalysis` or `fileDiffs` and zero non-vault code paths, `webview/src/whatChangedWorkspace.ts` falls back to non-directory `.vault/` file paths (`fileDiffs` / `diffPaths` / `affectedPaths`), renders them in the 2-column `FILES` sidebar + `RECORDED DIFF` + `UNIFIED FILE DIFF` workspace with a truthful vault-file note (instead of claiming code anti-slop checks ran), and keeps the legacy `.changed-card` hidden.
:::

:::acceptance-criterion{#01MAD231MDYQ4SWKHKJJNC81B7-ac-2 status=met verifiedBy="npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph" evidence="Changes touching non-vault code paths continue showing only code paths, and synthetic test fixtures without fileAnalysis/fileDiffs keep legacy fallback intact."}
Changes that DO touch non-vault code files continue showing only non-vault code files in the `What changed` workspace, and synthetic test fixtures lacking both `fileAnalysis` and `fileDiffs` continue preserving legacy fallback behavior.
:::

:::acceptance-criterion{#01MAD231MDYQ4SWKHKJJNC81B7-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Added vault-only workspace unit test in scripts/atomicChangeDashboard.test.mjs (10/10 passing), verified live Chromium screenshot of WMBKGFGIBCUE on /Users/leefaus/Projects/train-tracks, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
`scripts/atomicChangeDashboard.test.mjs` covers vault-only changes in the 2-column workspace, live Chromium screenshot of `WMBKGFGIBCUE` on `/Users/leefaus/Projects/train-tracks` confirms the new workspace renders cleanly, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAD231MDYQ4SWKHKJJNC81B7-1 status=done criteria=01MAD231MDYQ4SWKHKJJNC81B7-ac-1,01MAD231MDYQ4SWKHKJJNC81B7-ac-2}
Update `buildFileModels` and triage rendering in `webview/src/whatChangedWorkspace.ts` to support vault-only changes cleanly without mixing `.vault/` files into code changes.
::file-ref{path=webview/src/whatChangedWorkspace.ts}
:::

:::task{#01MAD231MDYQ4SWKHKJJNC81B7-2 status=done criteria=01MAD231MDYQ4SWKHKJJNC81B7-ac-3}
Add vault-only workspace coverage in `scripts/atomicChangeDashboard.test.mjs`, verify live Chromium screenshot of `WMBKGFGIBCUE`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
Vault-only fallback inside `webview/src/whatChangedWorkspace.ts`, unit test in `scripts/atomicChangeDashboard.test.mjs`, live screenshot verification on `WMBKGFGIBCUE`, and VSIX repackage.
:::

:::scope-out
No changes to Review webview, Intent Ticket webview, or host RPC/diff loading.
:::

:::constraint
Never claim automated anti-slop code checks ran on `.vault/` metadata files; render vault file paths and diff lines strictly via `textContent`.
:::
