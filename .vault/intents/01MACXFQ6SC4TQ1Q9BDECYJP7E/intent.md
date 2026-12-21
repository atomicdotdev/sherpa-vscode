---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::41
priority: medium
project: CATA
seq: 41
status: needs-review
title: Make Change webview full-width edge-to-edge to match Review webview
uid: 01MACXFQ6SC4TQ1Q9BDECYJP7E
view: feral-truth-0d57
entry_type: intent
content_hash: DA6X5I5CCGSLIGXJWAU45Q54I4JBT4DBIBSDH4BPE6PBWYLMJA4Q
created_at: 2026-12-21T18:25:05.228245+00:00
updated_at: 2026-12-21T18:25:05.228245+00:00
---
:::why
The Review webview spans 100% of the editor width edge-to-edge (`.review-layout { width: 100%; padding: clamp(14px, 1.5vw, 28px); }`), whereas the Change webview caps `.view-overview` at `max-width: 1480px`, leaving wasted margins on wide screens when inspecting Provenance step details, Unified File Diffs, or Trust cards. Removing the width cap brings full-width edge-to-edge parity between both webviews.
:::

:::acceptance-criterion{#01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-1 status=met verifiedBy="webview/src/atomicGraph.css & npm run test:atomic:graph" evidence="Removed max-width: 1480px on .view-overview (now width: 100%; max-width: none; margin: 0;) and aligned body/.overview-toolbar horizontal padding with .review-layout (clamp(14px, 1.5vw, 28px))."}
`webview/src/atomicGraph.css` removes the `1480px` `max-width` cap on `.view-overview` (`width: 100%; max-width: none; margin: 0;`) and aligns outer horizontal padding with `.review-layout` (`clamp(14px, 1.5vw, 28px)`), keeping `.overview-toolbar` flush edge-to-edge and zero horizontal overflow across narrow and ultrawide viewports.
:::

:::acceptance-criterion{#01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-2 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="scripts/atomicGraphSmoke.mjs asserts .view-overview width > 1800px at 1920px viewport with zero horizontal overflow; all 7 verification gates and universal VSIX build passed."}
`scripts/atomicGraphSmoke.mjs` verifies `.view-overview` expands beyond `1480px` at a `1920px` viewport without horizontal overflow, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACXFQ6SC4TQ1Q9BDECYJP7E-1 status=done criteria=01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-1}
Remove `max-width: 1480px` from `.view-overview` and align fluid horizontal padding in `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MACXFQ6SC4TQ1Q9BDECYJP7E-2 status=done criteria=01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-2}
Add a `1920px` full-width layout check in `scripts/atomicGraphSmoke.mjs`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Full-width layout CSS in `webview/src/atomicGraph.css`, ultrawide check in `scripts/atomicGraphSmoke.mjs`, verification, and VSIX repackage.
:::

:::scope-out
No changes to Review webview, Intent Ticket webview, or host TypeScript code.
:::

:::constraint
Preserve zero horizontal overflow at 360px, 600px, 1065px, 1450px, and 1920px viewports.
:::
