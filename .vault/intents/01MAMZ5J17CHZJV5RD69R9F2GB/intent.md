---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::59
kind: bug
priority: medium
project: CATA
seq: 59
status: needs-review
title: Adopt FindSourceReviews, signed view-snapshot matching, and fresh review flow
uid: 01MAMZ5J17CHZJV5RD69R9F2GB
view: feral-truth-0d57
entry_type: intent
content_hash: QAQDUYBRTQ3NCEC7ECOBBDVBPBOFLM7N37ZUKHRCCCW22JA4NGVA
created_at: 2026-12-24T21:52:16.096944+00:00
updated_at: 2026-12-24T21:52:16.096944+00:00
---
:::why
When opening a governed change whose source intent was signed `done` via a historical view-snapshot review, Sherpa currently rejects the retained view-snapshot subject during change-level lookup and throws "The source intent is done, but no retained review matches this exact change", and `openReviewForIntent` ignores view-snapshot reviews altogether. Sherpa also has no client path to call Atomic's shared `FindSourceReviews` RPC, display post-drift applicability status, or explicitly start a fresh review (`fresh: true`) after recorded content drift without rewriting historical signed reviews.
:::

:::acceptance-criterion{#01MAMZ5J17CHZJV5RD69R9F2GB-ac-1 status=met verifiedBy="npm run typecheck && npm run test:atomic + full-stack E2E" evidence="212/212 tests pass including new FindSourceReviews, signed view-snapshot fallback, drift banner, and SourceReviewOpening.preview({ fresh }) tests; full-stack E2E against rebuilt libatomic + nodeatomic passed"}
`src/atomic/sourceReview.ts` prefers `client.findSourceReviews` when available (with backward-compatible fallback matching verified signed `done` view-snapshot reviews whose `subject.members` includes `pair.change`), derives `isViewReview` from the retained subject itself while verifying membership coverage for change-level pairs, emits accurate warnings without falsely claiming missing `plan_id`, surfaces `currently_applicable === false` drift status from `FindSourceReviews` / `existingReview`, and forwards `{ fresh }` through `SourceReviewOpening.preview`.
:::

:::acceptance-criterion{#01MAMZ5J17CHZJV5RD69R9F2GB-ac-2 status=met verifiedBy="npm run typecheck && bun run build:extension:review && bun run build:extension:main + full-stack E2E" evidence="openReviewForChange displays retained signed reviews with explicit human-confirmed Start fresh review action on drift; openReviewForIntent opens view-snapshot reviews via governed-change discovery or direct stored display; webview and extension bundle cleanly"}
`src/atomic/sourceControl.ts` and the review surface display retained signed reviews (including signed view-snapshot reviews and drifted `currently_applicable === false` reviews) instead of throwing "no retained review matches this exact change", offer an explicit human-confirmed "Start fresh review" action (`preview(..., { fresh: true })` → `openReview`) when coverage drifted, and open view-snapshot reviews from `openReviewForIntent` instead of reporting no review found.
:::

:::acceptance-criterion{#01MAMZ5J17CHZJV5RD69R9F2GB-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic" evidence="tsc --noEmit passed across root, webview, and netlify tsconfigs; 212/212 tests across 18 files passed"}
TypeScript typechecking (`npm run typecheck`) and Atomic source-review tests (`bun test scripts/atomicSourceReview.test.mjs ...`, including new tests for `FindSourceReviews`, signed view-snapshot fallback, drift applicability, and `fresh: true` preview/open) pass cleanly.
:::

:::task{#01MAMZ5J17CHZJV5RD69R9F2GB-1 status=done criteria=01MAMZ5J17CHZJV5RD69R9F2GB-ac-1}
Update `src/atomic/sourceReview.ts` and `src/shared/review.ts` to adopt `FindSourceReviews`, backward-compatible signed view-snapshot matching, subject-driven `isViewReview`, drift applicability metadata/banners, and `{ fresh }` forwarding in `SourceReviewOpening.preview`.
::file-ref{path=src/atomic/sourceReview.ts}
::file-ref{path=src/shared/review.ts}
:::

:::task{#01MAMZ5J17CHZJV5RD69R9F2GB-2 status=done criteria=01MAMZ5J17CHZJV5RD69R9F2GB-ac-2}
Update `src/atomic/sourceControl.ts` and `webview/src/review/SourceReviewSurface.tsx` to display retained signed reviews with drift notice + explicit human-confirmed "Start fresh review" action, and support view-snapshot reviews in `openReviewForIntent`.
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
:::

:::task{#01MAMZ5J17CHZJV5RD69R9F2GB-3 status=done criteria=01MAMZ5J17CHZJV5RD69R9F2GB-ac-3}
Extend `scripts/sourceReviewFixture.mjs` and `scripts/atomicSourceReview.test.mjs` and verify typecheck and unit/native tests.
::file-ref{path=scripts/sourceReviewFixture.mjs}
::file-ref{path=scripts/atomicSourceReview.test.mjs}
:::

:::scope-in
Source review lookup, subject projection, fresh-review preview/open flow, `openReviewForChange` / `openReviewForIntent` handling, review webview drift/fresh action display, and unit/smoke tests in `sherpa-vscode`.
:::

:::scope-out
Modifying unrelated pre-existing working-copy changes in `sherpa-vscode` (`package.json`, `README.md`, `CHANGELOG.md`, `webview/src/review/SourceReviewAnalysis.tsx`, `CallFlowGraph.tsx`, `review.css`, etc.), publishing a VSIX, or mutating signed review documents in place.
:::

:::constraint
Keep opaque `VersionedBytes` intact across preview/open; never rewrite or re-sign historical signed reviews; require explicit human modal confirmation before calling `openReview` for a fresh review; keep typecheck compatible with both older and rebuilt `@atomicdotdev/nodeatomic` runtimes.
:::
