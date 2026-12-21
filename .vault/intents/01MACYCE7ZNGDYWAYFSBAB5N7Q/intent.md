---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::43
priority: medium
project: CATA
seq: 43
status: needs-review
title: Redesign Review Metrics tab with normalized severity Treemap and interactive detail inspector
uid: 01MACYCE7ZNGDYWAYFSBAB5N7Q
view: feral-truth-0d57
entry_type: intent
content_hash: TWCIKVPEVFH6VL6RIZC2SNLRM4KSV67P7S64YCOU7Y6KOBDBXVAA
created_at: 2026-12-21T18:45:11.990423+00:00
updated_at: 2026-12-21T18:45:11.990423+00:00
---
:::why
The Review webview's `Metrics` tab currently dumps up to 200 stacked list rows without visual hierarchy, making it hard to spot which function or metric actually drove complexity or length growth. Replacing the top of the `Metrics` tab with a normalized severity squarified treemap (one block per measured change, sized relative to its large threshold and colored by Small / Notable / Large / New code / Removed) paired with an interactive 2-column detail inspector (`Before → After`, `Other changes to <subject>`, `Source region and counting convention`, `Open in What changed`, and `Open in editor`) brings immediate visual clarity and exact reference parity.
:::

:::acceptance-criterion{#01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-1 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Metrics tab" evidence="MetricsTreemap.tsx computes normalized threshold-scaled integer weights (avoiding squarifyTreemap's <1 weight clamping), classifies blocks into Large / Notable / Small / New code / Removed, generates dynamic headlines ('Game in src/App.tsx has the two biggest changes: length and decision paths.'), renders the interactive squarified SVG treemap with active white border, and drives the 2-column detail inspector with Before->After, Other changes to <subject>, Source region and counting convention, Open in What changed, and Open in editor."}
`webview/src/review/visuals/MetricsTreemap.tsx` builds normalized metric-change blocks (sizing each change relative to its metric's large threshold and classifying into `Large`, `Notable`, `Small`, `New code`, and `Removed`), renders the header (`METRICS · <N> MEASURED OBSERVATIONS`, dynamic headline, explanatory subtitle), the framed squarified treemap card (`<N> CHANGES` + 5-item legend + clickable blocks with white active outline), and the 2-column selected-change detail inspector (`Before → After` + severity badge, metric help text, `Other changes to <subject>` clickable rows, collapsed `Source region and counting convention`, `Open in What changed`, and `Open in editor`).
:::

:::acceptance-criterion{#01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & webview/src/review/SourceReviewAnalysis.tsx" evidence="MetricResults leads with MetricsTreemap wired to Open in What changed (switches to Audits tab at file/line) and Open in editor (emits review/openLocation), while keeping searchable All measured observations and Unavailable and not-applicable measurements cleanly collapsed below."}
`webview/src/review/SourceReviewAnalysis.tsx`, `webview/src/review/SourceReviewSurface.tsx`, and `webview/src/review/review.css` wire `MetricsTreemap` at the top of `#source-metrics` with working navigation (`Open in What changed` switching to `Audits` on the target file/line and `Open in editor` emitting `review/openLocation`), while retaining searchable measured observations and `Unavailable and not-applicable measurements` cleanly below.
:::

:::acceptance-criterion{#01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot of train-tracks TRAI::continuouslee::2 Metrics tab visually matched reference proportions and inspector layout, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
Live Chromium screenshot of the Review `Metrics` tab on `/Users/leefaus/Projects/train-tracks` (`TRAI::continuouslee::2`) visually matches the reference design, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACYCE7ZNGDYWAYFSBAB5N7Q-1 status=done criteria=01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-1}
Create `webview/src/review/visuals/MetricsTreemap.tsx` with normalized severity/threshold sizing, dynamic headline generation, squarified SVG treemap with click selection, and 2-column selected-change detail inspector.
::file-ref{path=webview/src/review/visuals/MetricsTreemap.tsx}
:::

:::task{#01MACYCE7ZNGDYWAYFSBAB5N7Q-2 status=done criteria=01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-2}
Wire `MetricsTreemap` into `MetricResults` in `webview/src/review/SourceReviewAnalysis.tsx` and `webview/src/review/SourceReviewSurface.tsx`, and add crisp dark Atomic treemap & inspector styles in `webview/src/review/review.css`.
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MACYCE7ZNGDYWAYFSBAB5N7Q-3 status=done criteria=01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-3}
Verify live Chromium screenshot of the Review `Metrics` tab on `train-tracks` (`TRAI::continuouslee::2`), confirm all test suites (including `scripts/atomicReviewBrowserSmoke.mjs`) pass with WCAG AA contrast and zero overflow, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
New `MetricsTreemap.tsx` visualization + inspector, `MetricResults` & `SourceReviewSurface` wiring, `review.css` styling, live screenshot check, tests, and VSIX repackage.
:::

:::scope-out
No changes to Overview, Audits, Blast radius, or Criteria tabs, Change/Intent webviews, or host RPC/DTO schemas.
:::

:::constraint
Preserve `#source-metrics` search input (`#source-metrics vscode-textfield`), `[data-metric-name="..."]`, and `[data-signal-detail="source-metric-gaps"]`, strict XSS/CSP safety, WCAG AA contrast, and zero horizontal overflow from 360px to 1920px.
:::
