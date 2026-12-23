---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::24
priority: medium
project: CATA
seq: 24
status: needs-review
title: Cap Risk Policy Threshold Gauges grid at 3 columns (2 rows)
uid: 01MA3NJ2H7XQ1S4FA2RP3J442J
view: feral-truth-0d57
entry_type: intent
content_hash: RY5QZUVRGS4CR3HXYRISVFKMLRCLA2A6EP72BETH55ECQ323RCOQ
created_at: 2026-12-18T04:12:42.717426+00:00
updated_at: 2026-12-18T04:12:42.717426+00:00
---
:::why
On wide VS Code editor layouts, `repeat(auto-fit, minmax(260px, 1fr))` collapses all 6 Risk Policy Threshold Gauges into a single narrow 6-column row where labels wrap awkwardly. Capping `.gauge-grid` at 3 columns renders the 6 gauges cleanly as a 3-column × 2-row grid on desktop, 2 columns on medium widths, and 1 column on narrow screens.
:::

:::acceptance-criterion{#01MA3NJ2H7XQ1S4FA2RP3J442J-ac-1 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Updated .gauge-grid in webview/src/review/review.css to repeat(3, minmax(0, 1fr)) on desktop, repeat(2, minmax(0, 1fr)) at <=980px, and minmax(0, 1fr) at <=700px."}
`.gauge-grid` in `webview/src/review/review.css` uses `repeat(3, minmax(0, 1fr))` on desktop/wide viewports (producing 2 rows for the 6 risk gauges), `repeat(2, minmax(0, 1fr))` at `max-width: 980px`, and `minmax(0, 1fr)` at `max-width: 700px`.
:::

:::acceptance-criterion{#01MA3NJ2H7XQ1S4FA2RP3J442J-ac-2 status=met verifiedBy="npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Chromium verified getComputedStyle(.gauge-grid).gridTemplateColumns has 3 columns at 1920px wide (2 rows for 6 gauges); universal VSIX repackaged and verified at releases/atomic-sherpa-0.2.0.vsix."}
`scripts/atomicReviewBrowserSmoke.mjs` asserts `.gauge-grid` renders with exactly 3 columns at 1700px wide (2 rows for 6 gauges), and `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass.
:::

:::task{#01MA3NJ2H7XQ1S4FA2RP3J442J-1 status=done criteria=01MA3NJ2H7XQ1S4FA2RP3J442J-ac-1}
Update `.gauge-grid` column rules in `webview/src/review/review.css` to max 3 columns (3 → 2 → 1 responsive breakpoints).
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MA3NJ2H7XQ1S4FA2RP3J442J-2 status=done criteria=01MA3NJ2H7XQ1S4FA2RP3J442J-ac-2}
Add wide-viewport 3-column / 2-row assertion for `.gauge-grid` in `scripts/atomicReviewBrowserSmoke.mjs`, run browser smoke, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
`.gauge-grid` responsive grid rules in `webview/src/review/review.css`, browser smoke assertion, and VSIX repackage.
:::

:::scope-out
No changes to risk gauge math, DTOs, or other grid layouts.
:::

:::constraint
Maintain zero horizontal overflow across 1700px, 1100px, 700px, and 360px viewports.
:::
