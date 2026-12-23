---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::54
priority: high
project: CATA
seq: 54
status: needs-review
title: Fix Blast Radius call-flow SVG clipping and horizontal scrolling when graph has wide columns or right-hand loop edges
uid: 01MAFK5070D5Q06QP2J17KZE8S
view: feral-truth-0d57
entry_type: intent
content_hash: U4NVVVFU7IKSMHFGPM33KX7EX74J7XRBQBU453ISIURKRJMD5FZA
created_at: 2026-12-22T19:25:06.019246+00:00
updated_at: 2026-12-22T19:25:06.019246+00:00
---
:::why
In the Review webview's Blast Radius call-flow graph (`webview/src/review/visuals/CallFlowGraph.tsx`), two issues break readability on multi-hop call chains: (1) `MAX_CH_SUB = 2` collapses all call depths >= 3 into the rightmost `CHANGED · CALLED (2)` column, turning forward call chains into same-column arcs whose Bezier curves extend past the `viewBox` right edge and get clipped; and (2) `.viz-svg` forces `width: 100%; max-width: 100%`, shrinking wide multi-column graphs instead of letting `.cf-svg-frame` scroll horizontally with readable 1:1 node sizing and visible scroll affordances.
:::

:::acceptance-criterion{#01MAFK5070D5Q06QP2J17KZE8S-ac-1 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Raised MAX_CH_SUB to 8 in webview/src/review/visuals/CallFlowGraph.tsx so 6-hop chains render distinct columns through CHANGED · CALLED (5), and expanded SVG viewBox width W past rightmost self-loop/same-column Bezier arcs (verified vbWidth >= maxBBoxRight across all paths and rects in Chromium)." }
In `webview/src/review/visuals/CallFlowGraph.tsx`, topological sub-layering supports deeper multi-hop call chains (`MAX_CH_SUB = 8`) so forward chains lay out left-to-right into distinct columns (`CHANGED · CALLED (3)`, etc.) instead of collapsing into same-column loops, AND the computed SVG `viewBox` width `W` explicitly expands past any rightmost same-column, self-loop, or possible-move Bezier arc so zero curves or nodes clip at the right edge.
:::

:::acceptance-criterion{#01MAFK5070D5Q06QP2J17KZE8S-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & Chromium wide-callflow.png inspection" evidence="Set .viz-svg.cf-svg to width:100%; max-width:none; minWidth:${W}px inside .cf-svg-frame (overflow-x:auto, styled dark scrollbar, left/right overflow glow) and added .cf-scroll-bar with 'Scroll horizontally to view all N columns' and ← Left / Right → pan buttons; verified frameScrollW > frameClientW with documentElement.scrollWidth <= innerWidth at 1100px and 360px." }
The `.cf-svg-frame` container and `.cf-svg` element in `webview/src/review/visuals/CallFlowGraph.tsx` and `webview/src/review/review.css` preserve readable 1:1 node width (`minWidth: ${W}px`, `max-width: none`) and provide a smooth, clearly visible dark-themed horizontal scrollbar plus interactive horizontal pan controls (`‹` / `›` buttons + scroll indicator) whenever `scrollWidth > clientWidth`, while keeping `document.documentElement.scrollWidth <= window.innerWidth` across all viewports (360px–1920px).
:::

:::acceptance-criterion{#01MAFK5070D5Q06QP2J17KZE8S-ac-3 status=met verifiedBy="Full test suite, Chromium screenshot inspection & VSIX verify" evidence="Added wide multi-hop Blast Radius test in scripts/atomicReviewBrowserSmoke.mjs, visually inspected wide-callflow.png, and passed npm run typecheck, npm run test:atomic (210 pass), npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix." }
Browser tests in `scripts/atomicReviewBrowserSmoke.mjs` verify multi-hop column expansion, horizontal scrolling inside `.cf-svg-frame` without document overflow, and zero right-edge edge clipping, visually confirmed via Chromium screenshot; `npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAFK5070D5Q06QP2J17KZE8S-1 status=done criteria=01MAFK5070D5Q06QP2J17KZE8S-ac-1,01MAFK5070D5Q06QP2J17KZE8S-ac-2}
Update `webview/src/review/visuals/CallFlowGraph.tsx` to raise `MAX_CH_SUB` to `8`, expand `W` for rightmost same-column/self-loop arcs, set `.cf-svg` `minWidth: ${W}px`, and add `.cf-svg-frame` overflow detection with horizontal pan controls (`‹` / `›`) when the graph exceeds the frame width.
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
:::

:::task{#01MAFK5070D5Q06QP2J17KZE8S-2 status=done criteria=01MAFK5070D5Q06QP2J17KZE8S-ac-2}
Style `.cf-svg-frame`, `.cf-svg`, visible dark horizontal scrollbar, and `.cf-scroll-bar` pan controls in `webview/src/review/review.css` so scrolling stays strictly inside `.cf-svg-frame` with zero document overflow.
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MAFK5070D5Q06QP2J17KZE8S-3 status=done criteria=01MAFK5070D5Q06QP2J17KZE8S-ac-3}
Add multi-hop wide call-flow horizontal scrolling & non-clipping assertions to `scripts/atomicReviewBrowserSmoke.mjs`, visually inspect Chromium screenshot, run all verification suites, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Blast Radius Direct-Call graph layout width, horizontal scrolling frame + pan controls, right-edge curve clearance, browser smoke verification, and VSIX repackage.
:::

:::scope-out
No changes to the Change webview, Metrics treemap, Audits tab, Intent Ticket view, or module-level empty Blast Radius card.
:::

:::constraint
Preserve stable node coordinates across `diff`/`before`/`after`/`broken` mode toggles and hop toggles; never introduce page-level horizontal overflow at 360px–1920px.
:::
