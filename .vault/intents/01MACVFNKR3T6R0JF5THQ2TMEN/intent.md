---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::39
priority: medium
project: CATA
seq: 39
status: needs-review
title: Upgrade Trust tab with real intent attestation verification and Run review to complete CTA
uid: 01MACVFNKR3T6R0JF5THQ2TMEN
view: feral-truth-0d57
entry_type: intent
content_hash: VQNSHGHXTBKBDJJTXPHYJ6YNIRNBSLPQXSNS3K266YBGYNKQ5YMQ
created_at: 2026-12-21T17:53:48.452175+00:00
updated_at: 2026-12-21T17:53:48.452175+00:00
---
:::why
The Trust tab currently shows a vague "Recorded evidence · verification incomplete" message alongside raw unverified placeholders and a raw markdown decision dump—failing to surface that the governing intent is cryptographically attested and fresh while clearly guiding the reviewer to run a review to complete the intent. Surfacing live native attestation verification (`getSignedIntent` + `inspectReviews`) and elevating a clear "Run review to complete this intent" call-to-action makes the Atomic trust story immediately clear and actionable.
:::

:::acceptance-criterion{#01MACVFNKR3T6R0JF5THQ2TMEN-ac-1 status=met verifiedBy="npm run test:atomic & live Chromium render on train-tracks IYOGPUMGY5TC" evidence="Added ChangeTrustSummary to src/shared/atomicEvidence.ts and implemented EvidenceExplorer.enrichTrustSummary in src/atomic/evidenceExplorer.ts using vault.getSignedIntent, vault.listIntents, getReview, and inspectReviews gated on client.generateReview, keeping all 208 Atomic unit tests passing with zero extra RPCs on synthetic doubles."}
`src/shared/atomicEvidence.ts` and `src/atomic/evidenceExplorer.ts` project optional read-only `trustSummary` (`intentId`, `intentTitle`, `intentStatus`, `signatureValid`, `sourceFresh`, `signerDid`, `reviewStatus`, `reviewId`) by verifying the governing intent's stored cryptographic attestation via `vault.getSignedIntent` and review approval status via `inspectReviews` / `vault.listIntents` when `generateReview` is available, without altering behavior on synthetic test doubles.
:::

:::acceptance-criterion{#01MACVFNKR3T6R0JF5THQ2TMEN-ac-2 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks Trust tab" evidence="Updated renderHeroAndTelemetry and renderTrust in webview/src/atomicGraphView.ts and webview/src/atomicGraph.css with green INTENT ATTESTED + amber REVIEW IN PROGRESS / NEEDS REVIEW pills, a prominent review-completion CTA banner (Run review to complete intent / Continue review / Open review + Open linked intent + Inspect stored attestation), a 2x2 verification grid (Governing Intent, Intent Attestation + signer DID, Independent Review, Change Signature & SHACL), and collapsed disclosures for Recorded decision and technical notes."}
The `Trust` tab and Hero badge in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` clearly separate verified intent provenance (`ATTESTED · FRESH` green badge + signer DID) from independent review completion (`Run review to complete this intent` / `Continue review` hero CTA banner + 2x2 verification grid), tucking technical notes and recorded decisions cleanly inside collapsed disclosures.
:::

:::acceptance-criterion{#01MACVFNKR3T6R0JF5THQ2TMEN-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot on /Users/leefaus/Projects/train-tracks (IYOGPUMGY5TC) confirmed verified TRAI::continuouslee::1 attestation + TRAI::continuouslee::2 in-progress review CTA, and all 7 verification gates passed (208/208 Atomic tests, 9/9 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
Live Chromium screenshot of the `Trust` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC`) confirms clean visual hierarchy and truthful attested-intent / needs-review status, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACVFNKR3T6R0JF5THQ2TMEN-1 status=done criteria=01MACVFNKR3T6R0JF5THQ2TMEN-ac-1}
Add optional `trustSummary` to `ChangeEvidence` in `src/shared/atomicEvidence.ts` and compute real read-only intent attestation + review status inside `EvidenceExplorer.enrichFileAnalysis` in `src/atomic/evidenceExplorer.ts`.
::file-ref{path=src/shared/atomicEvidence.ts}
::file-ref{path=src/atomic/evidenceExplorer.ts}
:::

:::task{#01MACVFNKR3T6R0JF5THQ2TMEN-2 status=done criteria=01MACVFNKR3T6R0JF5THQ2TMEN-ac-2}
Redesign `renderTrust` and Hero status pills in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` with the prominent Review Completion CTA card, 2x2 Trust Verification Grid, and collapsed technical disclosures.
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MACVFNKR3T6R0JF5THQ2TMEN-3 status=done criteria=01MACVFNKR3T6R0JF5THQ2TMEN-ac-3}
Verify live Chromium screenshot of the Trust tab on `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
Read-only `trustSummary` projection (`src/shared/atomicEvidence.ts`, `src/atomic/evidenceExplorer.ts`), redesigned `Trust` tab and Hero attestation/review badges (`webview/src/atomicGraphView.ts`, `webview/src/atomicGraph.css`), visual verification, and VSIX repackaging.
:::

:::scope-out
No fabrication of approval or signature trust; no changes to Review webview, Intent Ticket webview, or Provenance/What changed tabs.
:::

:::constraint
Author attestation must always be presented truthfully as author provenance, never independent reviewer acceptance; synthetic test doubles without `generateReview` must make zero extra vault/review RPCs.
:::
