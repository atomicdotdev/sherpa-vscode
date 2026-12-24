---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::56
priority: high
project: CATA
seq: 56
status: needs-review
title: Remove redundant Blast Radius inspector and v1 Impact details duplication; keep only unique coverage and risk context
uid: 01MAHN0DQQ2B05K5DKVJMAESBW
view: feral-truth-0d57
entry_type: intent
content_hash: 6HNJX2HZKIQ72RMUP3DK6NK4E3KTZ34BGATYZCXWZYMG2ZBLL4RQ
created_at: 2026-12-23T14:37:01.012971+00:00
updated_at: 2026-12-23T14:37:01.012971+00:00
---
:::why
Below the Blast Radius call-flow graph, two redundant surfaces clutter the Review webview: (1) an always-visible 3-column inspector pre-selected to the first changed function (`renderApp`) that repeats callers/callees already shown in the graph, and (2) an old v1-styled `Impact details, callers & risk model` disclosure containing redundant `Changed functions`, `Imports and module boundaries`, and `Observed callers after the change` cards that duplicate the graph. Removing the default inspector and all graph-duplicating v1 lists — while keeping only unique caller-coverage caveats and v2-styled risk drivers/limitations — makes Blast Radius clean, cohesive, and non-redundant.
:::

:::acceptance-criterion{#01MAHN0DQQ2B05K5DKVJMAESBW-ac-1 status=met verifiedBy="npm run test:atomic:review:browser & Chromium blast-radius-clean.png inspection" evidence="Removed defaultInspectedNode and the redundant 3-column cf-inspector card from webview/src/review/visuals/CallFlowGraph.tsx; verified [data-viz='call-flow-inspector'] is absent, [data-viz='call-flow-focus'] stays hidden until a node is clicked, and reveals compact on-click Jump to definition / Open in What changed / SIG Δ / MOVED? strip inside the graph card." }
`webview/src/review/visuals/CallFlowGraph.tsx` removes the default always-visible 3-column `cf-inspector` card (`defaultInspectedNode`); when no node is clicked, nothing extra renders below the graph, and when a node is explicitly clicked (`validFocusId`), only a compact single-row focus bar inside the graph card offers `Open in What changed`, `Jump to definition`, and any non-graph `SIG Δ` parameter delta or `MOVED?` peer note.
:::

:::acceptance-criterion{#01MAHN0DQQ2B05K5DKVJMAESBW-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & Chromium blast-radius-clean.png inspection" evidence="Replaced v1 source-impact-details (and all duplicated Changed functions / Observed callers / Imports v1 cards) in webview/src/review/SourceReviewAnalysis.tsx with v2 dark .blast-coverage-card ([data-viz='blast-coverage']) and collapsed v2 disclosure source-risk-details containing only risk drivers, module paths when present alongside functions, and risk model caveats." }
`webview/src/review/SourceReviewAnalysis.tsx` removes the v1 `Changed functions`, `Imports and module boundaries`, `Observed callers after the change`, and `Before-change callers and after-change callees` duplication and replaces `source-impact-details` with a crisp v2-styled dark coverage notice bar (`Caller coverage is incomplete` / `Only statically bound calls are covered`, unresolved references, files searched, and honesty disclaimer) plus a collapsed v2 disclosure (`source-risk-details`) containing only unique risk drivers, module-boundary paths (when present alongside functions), and risk model limitations.
:::

:::acceptance-criterion{#01MAHN0DQQ2B05K5DKVJMAESBW-ac-3 status=met verifiedBy="Full test suite, host/browser smoke, Chromium screenshot & VSIX verify" evidence="Inspected blast-radius-clean.png in Chromium; updated scripts/atomicReviewBrowserSmoke.mjs and scripts/atomicReviewHostSmoke.mjs; passed npm run typecheck, npm run test:atomic (210 pass), bun scripts/atomicReviewHostSmoke.mjs, npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix." }
Live Chromium screenshot confirms the streamlined v2 Blast Radius tab has zero duplicated lists or v1 cards; `scripts/atomicReviewBrowserSmoke.mjs` verifies absence of default inspector and v1 lists plus presence of coverage caveats and collapsed `source-risk-details`; `npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAHN0DQQ2B05K5DKVJMAESBW-1 status=done criteria=01MAHN0DQQ2B05K5DKVJMAESBW-ac-1}
Remove `defaultInspectedNode` and the redundant 3-column `cf-inspector` in `webview/src/review/visuals/CallFlowGraph.tsx`, replacing it with a compact on-click focus strip inside the graph card shown only when `validFocusId` is active.
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
:::

:::task{#01MAHN0DQQ2B05K5DKVJMAESBW-2 status=done criteria=01MAHN0DQQ2B05K5DKVJMAESBW-ac-2}
Replace the v1 `source-impact-details` block in `webview/src/review/SourceReviewAnalysis.tsx` with a v2 dark coverage strip + collapsed `source-risk-details` disclosure (risk drivers, model limitations, and non-empty module paths only) and add crisp v2 styles in `webview/src/review/review.css`.
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MAHN0DQQ2B05K5DKVJMAESBW-3 status=done criteria=01MAHN0DQQ2B05K5DKVJMAESBW-ac-3}
Update `scripts/atomicReviewBrowserSmoke.mjs`, visually inspect live Chromium screenshot of the Blast Radius tab, run all test/build suites, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Blast Radius tab below-graph cleanup in `CallFlowGraph.tsx`, `SourceReviewAnalysis.tsx`, `review.css`, browser smoke assertions, screenshot verification, and VSIX repackage.
:::

:::scope-out
No changes to the SVG call-flow graph layout, horizontal scroller, module-level empty card (`call-flow-empty`), Metrics tab, Audits tab, Overview tab, or Change/Intent webviews.
:::

:::constraint
Preserve all safety/honesty caveats (unresolved references, files searched, "This is not proof that no other code is affected", and risk limitations) without overclaiming isolation; maintain WCAG AA >= 4.5 contrast and zero horizontal overflow across 360px–1920px.
:::
