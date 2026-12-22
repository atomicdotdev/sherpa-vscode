---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::53
priority: medium
project: CATA
seq: 53
status: needs-review
title: Hide Open review CTA when Intent webview is already displaying a review intent
uid: 01MAFBX37N2RWGT18KRV9WKY3Q
view: feral-truth-0d57
entry_type: intent
content_hash: QERM7HXWRE5O6NCAKDUGV3YPWU55HNTYBHM37NBEMV3GHCR5NAWA
created_at: 2026-12-22T17:16:32.188439+00:00
updated_at: 2026-12-22T17:16:32.188439+00:00
---
:::why
When the Intent webview (`webview/src/helpers/atomicTicket.ts`) renders a review intent (`kind: review`, or containing `::review-card` / cross-intent criterion tasks), the hero action bar still renders an `Open review` button even though the user is already viewing the review itself. Hiding `Open review` for review intents while preserving it on source work intents removes confusing redundant navigation.
:::

:::acceptance-criterion{#01MAFBX37N2RWGT18KRV9WKY3Q-ac-1 status=met verifiedBy="bun test scripts/atomicIntentView.test.mjs" evidence="Updated webview/src/helpers/atomicTicket.ts to pass isReviewIntent (checking metadata.kind === 'review', ::review-card directives, or review tasks without local acceptance criteria) into header() and omit Open review when isReviewIntent is true while preserving Edit intent and Intent graph." }
In `webview/src/helpers/atomicTicket.ts`, `header(intent, rootSections, isReviewIntent)` omits the `Open review` button whenever `isReviewIntent` is true (`metadata.kind === 'review'`, any `::review-card` directive, or review tasks without local acceptance criteria), while continuing to render `Open review` on non-review intents and keeping `Edit intent` and `Intent graph` intact on all intents.
:::

:::acceptance-criterion{#01MAFBX37N2RWGT18KRV9WKY3Q-ac-2 status=met verifiedBy="npm run typecheck && npm run test:atomic && npm run package:vsix && npm run verify:vsix" evidence="Added unit test in scripts/atomicIntentView.test.mjs verifying hero actions on source intents (['Edit intent', 'Open review', 'Intent graph']) vs kind:review and ::review-card review intents (['Edit intent', 'Intent graph']); all 210 Atomic tests, typecheck, and universal VSIX packaging/verification passed." }
Unit tests in `scripts/atomicIntentView.test.mjs` verify that `Open review` is absent on review intents (`kind: review` and review-card intents) and present on standard source intents, and `npm run typecheck`, `npm run test:atomic`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAFBX37N2RWGT18KRV9WKY3Q-1 status=done criteria=01MAFBX37N2RWGT18KRV9WKY3Q-ac-1}
Pass `isReviewIntent` into `header()` in `webview/src/helpers/atomicTicket.ts` (including `review-card` directive detection) and render `Open review` only when `!isReviewIntent`.
::file-ref{path=webview/src/helpers/atomicTicket.ts}
:::

:::task{#01MAFBX37N2RWGT18KRV9WKY3Q-2 status=done criteria=01MAFBX37N2RWGT18KRV9WKY3Q-ac-2}
Add unit tests in `scripts/atomicIntentView.test.mjs`, run full typecheck + Atomic test suite, and rebuild/verify `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicIntentView.test.mjs}
:::

:::scope-in
Hero action bar button visibility for review intents in `webview/src/helpers/atomicTicket.ts`, unit tests in `scripts/atomicIntentView.test.mjs`, and VSIX repackage.
:::

:::scope-out
No changes to the Change webview Trust tab, Review webview, or `Intent graph` / `Edit intent` buttons.
:::

:::constraint
Preserve exact button order (`Edit intent` first in `.atomic-ticket-title-row`) so existing tests and keyboard navigation remain unaffected.
:::
