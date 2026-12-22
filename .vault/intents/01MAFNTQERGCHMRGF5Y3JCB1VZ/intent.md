---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::55
priority: high
project: CATA
seq: 55
status: needs-review
title: Add right-click Review View Snapshot action on draft views in Atomic History & Views
uid: 01MAFNTQERGCHMRGF5Y3JCB1VZ
view: feral-truth-0d57
entry_type: intent
content_hash: YCTW23VS5R45KWTGJIEFVDNNPBNSHIPX7L2N3JZHH72ZE67F6ATQ
created_at: 2026-12-22T20:11:49.283169+00:00
updated_at: 2026-12-22T20:11:49.283169+00:00
---
:::why
In Atomic VCS, each prompt/turn produces one intent and one change (reviewed individually via Review Change), but reviewers also need a single read-only review snapshot covering the entire set of changes, files, audits, metrics, and intents in a draft view. Wiring a right-click **Review View Snapshot** action (`sherpaAtomic.reviewView`) on `atomicDraftView` nodes in Atomic History & Views exposes the existing validated `readDraftViewReview` snapshot dashboard without creating view-wide review work or mutating the vault.
:::

:::acceptance-criterion{#01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-1 status=met verifiedBy="bun scripts/atomicReviewHostSmoke.mjs" evidence="Registered sherpaAtomic.reviewView ('Atomic: Review View Snapshot', shortTitle 'Review View') in package.json contributes.commands and bound it in view/item/context strictly to 'view == sherpaAtomic.repository && viewItem == atomicDraftView', keeping sherpaAtomic.reviewChange scoped to 'viewItem == atomicChange'." }
`package.json` registers `sherpaAtomic.reviewView` ("Atomic: Review View Snapshot", shortTitle "Review View") in `contributes.commands` and adds it to `view/item/context` exclusively when `view == sherpaAtomic.repository && viewItem == atomicDraftView`, keeping `sherpaAtomic.reviewChange` scoped to `viewItem == atomicChange`.
:::

:::acceptance-criterion{#01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-2 status=met verifiedBy="bun scripts/atomicReviewHostSmoke.mjs & live demo-5 readDraftViewReview screenshot" evidence="Implemented openReviewForView and registered sherpaAtomic.reviewView in src/atomic/sourceControl.ts with workspace trust, owner validity, atomicDraftView selection guard, and requireReviewSupport() gating; opens read-only Atomic Draft Review webview via readDraftViewReview without mutating the vault or creating a review intent." }
`src/atomic/sourceControl.ts` registers `sherpaAtomic.reviewView`, enforces workspace trust, owner validity, `atomicDraftView` node selection, and `client.requireReviewSupport()`, runs `readDraftViewReview(owner.session.client, viewName)` inside `withProgress` + `owner.session.run`, and opens the read-only `Atomic Draft Review: <view>` webview via `this.reviews.show(snapshot, valid, { ownerKey: owner.session.root })` without mutating the vault, switching views, or creating a review intent.
:::

:::acceptance-criterion{#01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-3 status=met verifiedBy="Full test suite, host & browser smoke, and VSIX verify" evidence="Updated scripts/atomicReviewHostSmoke.mjs and passed npm run typecheck, npm run test:atomic (210 pass), bun scripts/atomicReviewHostSmoke.mjs, npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix." }
`scripts/atomicReviewHostSmoke.mjs` verifies `sherpaAtomic.reviewView` registration, `viewItem == atomicDraftView` manifest binding, rejection of non-draft nodes (`atomicSharedView`/`atomicChange`), runtime capability gating, and read-only view snapshot opening + JSON export; `npm run typecheck`, `npm run test:atomic`, `bun scripts/atomicReviewHostSmoke.mjs`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAFNTQERGCHMRGF5Y3JCB1VZ-1 status=done criteria=01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-1}
Add `sherpaAtomic.reviewView` command and `view/item/context` menu binding for `viewItem == atomicDraftView` in `package.json`.
::file-ref{path=package.json}
:::

:::task{#01MAFNTQERGCHMRGF5Y3JCB1VZ-2 status=done criteria=01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-2}
Implement `openReviewForView` and register `sherpaAtomic.reviewView` in `src/atomic/sourceControl.ts` using `readDraftViewReview` and `this.reviews.show`.
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MAFNTQERGCHMRGF5Y3JCB1VZ-3 status=done criteria=01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-3}
Update `scripts/atomicReviewHostSmoke.mjs` to test `sherpaAtomic.reviewView` end-to-end alongside `sherpaAtomic.reviewChange`, run all verification checks, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
:::

:::scope-in
Right-click `Review View Snapshot` command/menu on `atomicDraftView` nodes in Atomic History & Views, read-only `readDraftViewReview` host wiring, host smoke tests, and VSIX repackage.
:::

:::scope-out
No creation of view-wide review intents, no approval mutations, no changes to `sherpaAtomic.reviewChange` or shared-view admission rules (`view_scope === 'draft'`).
:::

:::constraint
Strictly read-only: must never call `openReview`, `views.switch`, `record`, or create any vault files; must enforce workspace trust, owner validity, and `requireReviewSupport()` before probing or showing progress.
:::
