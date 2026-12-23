---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::46
priority: medium
project: CATA
seq: 46
status: needs-review
title: Redesign Intent and Review ticket view to full-width Atomic layout with Hero progress, pinned evidence cards, and framed sidebar
uid: 01MAD0RDY2K4HRYBT773BYMY0P
view: feral-truth-0d57
entry_type: intent
content_hash: QKSX2YTAIJWVYOXNXZHUQMF5VLZNMPKND3OYGKKTXZ672HEC6ZYQ
created_at: 2026-12-21T19:29:47.897766+00:00
updated_at: 2026-12-21T19:29:47.897766+00:00
---
:::why
The Intent & Review ticket view (`atomicTicket.ts` / `styles.css`) currently caps width at `1180px`, uses older rounded 10px cards with thick left stripes, and renders multi-kilobyte `Pinned criterion evidence` JSON blobs inline inside review task cards. Upgrading it to the full-width edge-to-edge Atomic layout—flush top breadcrumb bar (`View source ↗`), framed dark-gradient Hero Banner with `TASKS DONE` / `CRITERIA MET` progress bar + `Edit intent` + `Open review`, sharp 3px task/criterion cards with truncated ID chips + `Copy ID` + crisp `PINNED EVIDENCE` summary + collapsed `Raw evidence JSON` + pink-outlined `Open original criterion ↗`, and 4 separate sharp sidebar cards (`DETAILS`, `ACTIVITY`, `VALIDATION AND ATTESTATION`, `TECHNICAL METADATA`)—unifies Intent, Review Ticket, Review Webview, and Change Webview into one cohesive full-width experience.
:::

:::acceptance-criterion{#01MAD0RDY2K4HRYBT773BYMY0P-ac-1 status=met verifiedBy="npm run test:atomic & Chromium screenshots of train-tracks TRAI::continuouslee::2 and TRAI::continuouslee::1" evidence="atomicTicket.ts and styles.css render both regular and review intents at 100% full width edge-to-edge with flush breadcrumb topbar (View source ↗), dark-gradient Hero Banner (status/priority pills, author · updated, title, TASKS DONE / CRITERIA MET progress bar, Edit intent, Open review), and 4 separate sharp framed sidebar cards (DETAILS with magenta View, ACTIVITY with stacked absolute + relative dates, VALIDATION AND ATTESTATION, and collapsed TECHNICAL METADATA)."}
`webview/src/helpers/atomicTicket.ts` and `webview/src/styles.css` render both regular intents and review intents at 100% full width edge-to-edge (`max-width: none; width: 100%`), with the flush breadcrumb bar (`Atomic / <project> / [<id>]` + `View source ↗`), framed dark-gradient Hero Banner (boxed status & priority pills, `author · updated ...`, large title, right-hand `TASKS DONE` / `CRITERIA MET` progress metric + green progress bar + `Edit intent` + `Open review`), and 4 separate sharp sidebar cards (`DETAILS` with magenta `View`, `ACTIVITY` with stacked absolute + relative dates, `VALIDATION AND ATTESTATION`, and collapsed `TECHNICAL METADATA`).
:::

:::acceptance-criterion{#01MAD0RDY2K4HRYBT773BYMY0P-ac-2 status=met verifiedBy="npm run test:atomic & Chromium screenshots of train-tracks TRAI::continuouslee::2 and TRAI::continuouslee::1" evidence="Task and criterion cards render with sharp 3px #0b0622 framing, truncated blake3/short ID chips + Copy ID button, boxed status selects + Edit button, clean PINNED EVIDENCE summary box + collapsed Raw evidence JSON and Review judgment disclosures without modifying Markdown source, and pink-outlined Open original criterion ↗ buttons."}
Task and acceptance-criterion cards in `webview/src/helpers/atomicTicket.ts` render with sharp `3px` dark `#0b0622` framing, truncated ID chip (`blake3:6bdf1a8b…ad3bfc` or `#ac-1`) + `Copy ID` button, sharp boxed status select (`DONE ▾` / `MET ▾` / etc.) + `Edit` button, clean `PINNED EVIDENCE` summary box + collapsed `Raw evidence JSON` disclosure when review task bodies contain `Pinned criterion evidence:` JSON fences (without mutating underlying Markdown source), and pink-outlined `Open original criterion ↗` / criterion / file links.
:::

:::acceptance-criterion{#01MAD0RDY2K4HRYBT773BYMY0P-ac-3 status=met verifiedBy="npm run typecheck & npm run test:atomic" evidence="src/shared/documentLinks.ts routes atomic-open-review: to sherpaAtomic.openReviewForIntent registered in src/atomic/sourceControl.ts, which resolves the matching review or source intent via vault.listIntents and getReview and opens the Review webview."}
`src/shared/documentLinks.ts` and `src/atomic/sourceControl.ts` wire the `atomic-open-review:` link action (`sherpaAtomic.openReviewForIntent`) so clicking `Open review` from either a review intent or regular intent safely opens the matching Atomic Review webview.
:::

:::acceptance-criterion{#01MAD0RDY2K4HRYBT773BYMY0P-ac-4 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshots of both TRAI::continuouslee::2 (review intent) and TRAI::continuouslee::1 (regular intent) visually matched the reference full-width layout, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed (208/208 Atomic tests including atomicIntentView.test.mjs)."}
Live Chromium screenshots of both `TRAI::continuouslee::2` (review intent) and `TRAI::continuouslee::1` (regular intent) on `/Users/leefaus/Projects/train-tracks` visually match the reference layout at full width, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAD0RDY2K4HRYBT773BYMY0P-1 status=done criteria=01MAD0RDY2K4HRYBT773BYMY0P-ac-1,01MAD0RDY2K4HRYBT773BYMY0P-ac-2}
Redesign `webview/src/helpers/atomicTicket.ts` and `webview/src/styles.css` with the full-width topbar, dark-gradient Hero Banner + progress bar + `Edit intent`/`Open review`, sharp 3px task/criterion cards (`Copy ID`, `PINNED EVIDENCE` + collapsed `Raw evidence JSON`, pink-outlined `Open original criterion ↗`), and 4 sharp framed sidebar cards.
::file-ref{path=webview/src/helpers/atomicTicket.ts}
::file-ref{path=webview/src/styles.css}
:::

:::task{#01MAD0RDY2K4HRYBT773BYMY0P-2 status=done criteria=01MAD0RDY2K4HRYBT773BYMY0P-ac-3}
Wire `atomic-open-review:` in `src/shared/documentLinks.ts` and `sherpaAtomic.openReviewForIntent` in `src/atomic/sourceControl.ts` so `Open review` opens the matching Atomic Review webview.
::file-ref{path=src/shared/documentLinks.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MAD0RDY2K4HRYBT773BYMY0P-3 status=done criteria=01MAD0RDY2K4HRYBT773BYMY0P-ac-4}
Verify live Chromium screenshots of both `TRAI::continuouslee::2` (review) and `TRAI::continuouslee::1` (intent), run all unit/browser verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicIntentView.test.mjs}
::file-ref{path=scripts/browserSmoke.mjs}
:::

:::scope-in
Full-width Atomic Intent & Review ticket layout (`webview/src/helpers/atomicTicket.ts`, `webview/src/styles.css`), `Open review` command wiring (`src/shared/documentLinks.ts`, `src/atomic/sourceControl.ts`), live screenshot verification, tests, and VSIX repackage.
:::

:::scope-out
No mutations to underlying `.vault/intents/*/intent.md` Markdown format or directive syntax; no changes to Review webview or Change webview.
:::

:::constraint
Preserve all existing selectors and interactions tested by `scripts/atomicIntentView.test.mjs` and `scripts/browserSmoke.mjs` (`.atomic-ticket-title`, `.atomic-ticket-title-row button`, `.atomic-ticket-card`, `.atomic-ticket-link`, `[data-directive="task"]`, `[data-directive="acceptance-criterion"]`, `[data-directive="file-ref"]`, undo/redo, dirty draft safety, XSS-safe rendering with `textContent` for raw JSON and `html: false` MarkdownIt).
:::
