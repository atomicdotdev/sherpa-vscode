---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::42
priority: medium
project: CATA
seq: 42
status: needs-review
title: Bring Change webview What changed workspace design into Review webview Audits tab
uid: 01MACXS0F0JCKVS7EFT3D1H6TX
view: feral-truth-0d57
entry_type: intent
content_hash: C3R5T7LB6FBEIM67GY76C54PJCQOQKMWMNENTHHJBOC7FOKMVCNQ
created_at: 2026-12-21T18:33:37.575171+00:00
updated_at: 2026-12-21T18:33:37.575171+00:00
---
:::why
The Change webview's `What changed` tab now uses the sharp Atomic dark 2-column workspace (`FILES` sidebar with boxed count + anomaly/diff stats, `RECORDED DIFF` header + `Open in editor`, framed `WHAT STANDS OUT IN THIS FILE` card with outlined KPI pills & solid severity badges, `MEASUREMENTS` 3-column KPI boxes + `CHANGED METHODS` chips, and inline `UNIFIED FILE DIFF`). Bringing that exact layout and visual language into the Review webview's `Audits` tab unifies both webviews seamlessly while keeping audit rule coverage diagnostics accessible below.
:::

:::acceptance-criterion{#01MACXS0F0JCKVS7EFT3D1H6TX-ac-1 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Audits tab" evidence="SlopTriage.tsx and review.css render the exact 2-column What changed workspace: FILES [4] sidebar with purple active item and anomaly/diff stats, RECORDED DIFF header + Open in editor, framed WHAT STANDS OUT IN THIS FILE card with outlined KPI pills and solid severity badges (WCAG AA compliant), framed MEASUREMENTS card with 3-column dark KPI boxes and CHANGED METHODS chips, and framed UNIFIED FILE DIFF card with auto-scroll-to-highlight and clean hunk headers."}
`webview/src/review/visuals/SlopTriage.tsx` and `webview/src/review/review.css` match the Change webview's `What changed` 2-column workspace: left `FILES` sidebar (`[N]` boxed count, purple active item, anomaly/finding/diff stats), right `RECORDED DIFF` header + `Open in editor`, framed `WHAT STANDS OUT IN THIS FILE` card (boxed green/amber/danger pills, solid severity badges, `Jump L...` scrolling/highlighting inline diff + opening location, `Why?` disclosure), framed `MEASUREMENTS` card (scope dropdown, method counts, 3-column dark KPI boxes, `CHANGED METHODS` interactive chips), and framed `UNIFIED FILE DIFF` card with scroll-to-highlight.
:::

:::acceptance-criterion{#01MACXS0F0JCKVS7EFT3D1H6TX-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & webview/src/review/SourceReviewAnalysis.tsx" evidence="AuditResults leads immediately with SlopTriage 2-column workspace and places the collapsed Audit rule coverage disclosure (including truthful check counts, audit notice, and coverage gaps) cleanly framed below it."}
`webview/src/review/SourceReviewAnalysis.tsx` opens the `Audits` tab directly into the 2-column workspace and places the collapsed `Audit rule coverage` and coverage-gap notes cleanly below it in matching dark card framing, retaining truthful audit-check counts and notice text.
:::

:::acceptance-criterion{#01MACXS0F0JCKVS7EFT3D1H6TX-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot of train-tracks Review Audits tab visually matched the Change webview What changed workspace (and caught/fixed duplicate @@ hunk marker), and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
Live Chromium screenshot of the Review `Audits` tab on `/Users/leefaus/Projects/train-tracks` (`TRAI::continuouslee::2`) visually matches the Change webview's `What changed` workspace, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACXS0F0JCKVS7EFT3D1H6TX-1 status=done criteria=01MACXS0F0JCKVS7EFT3D1H6TX-ac-1}
Upgrade `webview/src/review/visuals/SlopTriage.tsx` and `webview/src/review/review.css` to match the Change webview's `What changed` 2-column workspace, including automatic scroll-to-highlight in the inline diff and WCAG AA compliant solid severity badges.
::file-ref{path=webview/src/review/visuals/SlopTriage.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MACXS0F0JCKVS7EFT3D1H6TX-2 status=done criteria=01MACXS0F0JCKVS7EFT3D1H6TX-ac-2}
Update `AuditResults` in `webview/src/review/SourceReviewAnalysis.tsx` so the 2-column workspace leads the `Audits` tab with collapsed `Audit rule coverage` and coverage notes cleanly framed below.
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
:::

:::task{#01MACXS0F0JCKVS7EFT3D1H6TX-3 status=done criteria=01MACXS0F0JCKVS7EFT3D1H6TX-ac-3}
Verify live Chromium screenshot of the Review `Audits` tab on `train-tracks` (`TRAI::continuouslee::2`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Review webview `Audits` tab workspace (`SlopTriage.tsx`, `AuditResults` in `SourceReviewAnalysis.tsx`, `review.css`), live Chromium visual verification, tests, and VSIX repackage.
:::

:::scope-out
No changes to Review Overview/Metrics/Blast radius/Criteria tabs, Change webview, or host DTO/RPC contracts.
:::

:::constraint
Preserve all existing test hooks (`data-viz="slop-triage"`, `data-file-path`, `data-anomaly`, `data-open-location`, `#file-metric-scope`, `.metric-stat-card`, `.focus-bar`, canonical `.diff-line` colors, WCAG AA >= 4.5 contrast, zero horizontal overflow from 360px to 1920px).
:::
