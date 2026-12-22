---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::52
priority: high
project: CATA
seq: 52
status: needs-review
title: Render clean baseline Metrics cards and module-level Blast radius card for small or single-file changes
uid: 01MAFAMKNKHXBAYYRKKKYE9H3D
view: feral-truth-0d57
entry_type: intent
content_hash: Q6MM5BVCH2N5FQMKUX6YK6BY4GXHLUFXEGFTJ3CONLGC7JKVKTTQ
created_at: 2026-12-22T16:58:44.116171+00:00
updated_at: 2026-12-22T16:58:44.116171+00:00
---
:::why
On small changes with a single top-level file like `src/index.ts` (zero function/class declarations, all file-level measurements at `0`, zero changed functions in `impact.functions`), the Review webview's `Metrics` tab omits both the treemap and inspector leaving an empty hole above the unavailable-measurements disclosure, and the `Blast radius` tab omits the main Direct-Call card completely leaving only the collapsed/expanded secondary details disclosure. Rendering a clean baseline Metrics summary card when measured observations are all zero/unchanged and a crisp module-level Blast Radius card when `impact.functions` is empty ensures consistent, informative UI for small changes too.
:::

:::acceptance-criterion{#01MAFAMKNKHXBAYYRKKKYE9H3D-ac-1 status=met verifiedBy="npm run test:atomic:review:browser & live Chromium demo-5 screenshot" evidence="MetricsTreemap renders data-viz='metrics-baseline' with 3 baseline KPI cards (PUBLIC EXPORTS, DECLARED DEPENDENCIES, REPEATED CODE TOKENS showing new -> 0), '0 threshold exceedances' badge, and Open in What changed / Open in editor actions on demo-5 (7IQETWCTIENP) and in atomicReviewBrowserSmoke.mjs." }
When `MetricsTreemap` in `webview/src/review/visuals/MetricsTreemap.tsx` has zero non-zero delta/new/removed treemap blocks (`blocks.length === 0`) but has measured observations (e.g. `src/index.ts` with `dependency_fan_out: 0`, `public_surface: 0`, `duplicated_tokens: 0`), it renders a crisp framed baseline card (`data-viz="metrics-baseline"`) showing the measured baseline KPI cards (`new → 0` / `0 → 0`), file path, and `Open in What changed` / `Open in editor` actions instead of leaving the tab blank.
:::

:::acceptance-criterion{#01MAFAMKNKHXBAYYRKKKYE9H3D-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & live Chromium demo-5 screenshot" evidence="CallFlowGraph renders data-viz='call-flow-empty' with blastRadiusHeadline ('Module-level change in src/index.ts — no function declarations or direct calls to trace.'), stat pills (0 contract checks, 0 broken, 0 changed functions, 1 module file), clickable MODULE BOUNDARY card for src/index.ts, and collapsed Impact details disclosure on demo-5 (7IQETWCTIENP) and in atomicReviewBrowserSmoke.mjs." }
When `CallFlowGraph` in `webview/src/review/visuals/CallFlowGraph.tsx` has `impact` with `0` changed functions (`buildCallFlowModel` returns `null`, such as a top-level script `src/index.ts` in `impact.modulePaths`), `CallFlowGraph` and `blastRadiusHeadline` render a crisp framed module-level Blast Radius card (`data-viz="call-flow-empty"`) with the narrative headline (`Module-level change in src/index.ts — no function declarations or direct calls to trace.`), stat pills (`0 contract checks`, `0 broken`, `0 changed functions`, `N module file(s)`), clickable module cards (`Open in What changed` + `Open in editor`), and truthful explanation while keeping `Impact details` cleanly collapsed below.
:::

:::acceptance-criterion{#01MAFAMKNKHXBAYYRKKKYE9H3D-ac-3 status=met verifiedBy="Full test suite, Chromium screenshot inspection & VSIX verify" evidence="Inspected live Chromium screenshots demo5-metrics.png and demo5-blast-radius.png against demo-5 (7IQETWCTIENP); npm run typecheck, npm run test:atomic (209 pass), bun test scripts/atomicChangeDashboard.test.mjs (11 pass), npm run test:atomic:graph, npm run test:atomic:review:browser (including 360px/1500px overflow checks), npm run package:vsix, and npm run verify:vsix all passed." }
Live Chromium screenshots of both `Metrics` and `Blast radius` on `/Users/leefaus/Runnables/workshop/demo-5` (`7IQETWCTIENP`) visually confirm crisp, balanced UI with zero empty holes, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAFAMKNKHXBAYYRKKKYE9H3D-1 status=done criteria=01MAFAMKNKHXBAYYRKKKYE9H3D-ac-1}
Add clean zero/unchanged baseline Metrics summary card (`data-viz="metrics-baseline"`) in `webview/src/review/visuals/MetricsTreemap.tsx` and styles in `webview/src/review/review.css`.
::file-ref{path=webview/src/review/visuals/MetricsTreemap.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MAFAMKNKHXBAYYRKKKYE9H3D-2 status=done criteria=01MAFAMKNKHXBAYYRKKKYE9H3D-ac-2}
Add framed module-level Blast Radius card (`data-viz="call-flow-empty"`) and module-level headline in `webview/src/review/visuals/CallFlowGraph.tsx` and styles in `webview/src/review/review.css`.
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MAFAMKNKHXBAYYRKKKYE9H3D-3 status=done criteria=01MAFAMKNKHXBAYYRKKKYE9H3D-ac-3}
Verify live Chromium screenshots of `Metrics` and `Blast radius` on `~/Runnables/workshop/demo-5` (`7IQETWCTIENP`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Empty/zero-delta baseline Metrics card (`MetricsTreemap.tsx`), zero-function module-level Blast Radius card (`CallFlowGraph.tsx`), `review.css` styling, live screenshot verification on `demo-5`, tests, and VSIX repackage.
:::

:::scope-out
No changes to non-empty treemap or non-empty Direct-Call graph layouts, Change webview, or Intent Ticket webview.
:::

:::constraint
Never misrepresent unavailable measurements as zero; distinguish measured `0` baseline values truthfully from unavailable/not-applicable observations, and preserve 100% of `atomicReviewBrowserSmoke.mjs` assertions.
:::
