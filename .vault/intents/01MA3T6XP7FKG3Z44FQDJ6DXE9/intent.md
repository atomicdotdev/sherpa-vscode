---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::32
priority: medium
project: CATA
seq: 32
status: needs-review
title: Redesign Change dashboard layout with full-width swimlane journey SVG and spacious 2-column lower split
uid: 01MA3T6XP7FKG3Z44FQDJ6DXE9
view: feral-truth-0d57
entry_type: intent
content_hash: 7NJOD4AH5RFSCEIDLCWRF4BB5KPWQKEZF6YEKC74MV5YV2XTIKKA
created_at: 2026-12-18T05:38:08.298752+00:00
updated_at: 2026-12-18T05:38:08.298752+00:00
---
:::why
Squeezing "How the agent got there", "What changed", and "Can I trust it?" into three narrow equal-height columns crushed the journey chart into unclickable 18px toothpicks, wrapped directory hunk text into unreadable vertical 1-word shards, and produced an awkward ragged 2+1 button stack in the Trust card. Giving the Change dashboard an intentional full-width editorial layout—full-width swimlane Agent Journey SVG + filterable step grid above a spacious 62%/38% split for What Changed and Can I Trust It?—uses the available viewport cleanly and makes every chart, path, and button genuinely usable.
:::

:::acceptance-criterion{#01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-1 status=met verifiedBy="Chromium visual screenshot of train-tracks IYOGPUMGY5TC + npm run test:atomic:graph" evidence="Verified .journey-card spans 100% width above a spacious 62%/38% split for .changed-card and .trust-card, and all .file-summary directory rows render cleanly on full-width sub-lines with zero vertical 1-word wrapping."}
`.change-evidence-grid` places `.journey-card` full-width (`grid-column: 1 / -1`) above a spacious 2-column lower split (`minmax(0, 1.55fr) minmax(360px, 1fr)`) for `.changed-card` and `.trust-card`, and fixes `.file-summary[data-kind="directory"]` so directory metadata renders cleanly on a full-width sub-line with zero 1-word vertical wrapping.
:::

:::acceptance-criterion{#01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-2 status=met verifiedBy="Chromium visual screenshot of train-tracks IYOGPUMGY5TC + bun test scripts/atomicChangeDashboard.test.mjs" evidence="Verified 6-lane interactive Swimlane Timeline SVG (Request, Explore, Run tools, Implement, Verify, Decision) with wide clickable bars, phase filter pills, 2-column step grid, and Trust card full-width primary Run Review button above a 2-column secondary action row."}
The full-width Agent Journey visual (`[data-viz="journey-history"]`) renders an interactive horizontal Swimlane Timeline SVG (one row per active kind: Request, Explore, Run tools, Implement, Verify, Decision) with wide, comfortably clickable chronological phase bars, step axis markers, and interactive phase filter pills above a 2-column step-group grid; the Trust card renders a clean full-width primary "Run Review" button above an aligned 2-column secondary action row.
:::

:::acceptance-criterion{#01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed plus full-page Chromium screenshot verified on real train-tracks IYOGPUMGY5TC data; universal VSIX packaged at releases/atomic-sherpa-0.2.0.vsix."}
`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph` (plus visual screenshot inspection), `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MA3T6XP7FKG3Z44FQDJ6DXE9-1 status=done criteria=01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-1}
Redesign `.change-evidence-grid`, `.file-summary[data-kind="directory"]`, `.trust-actions`, and `.provenance-flow-frame` layout rules in `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MA3T6XP7FKG3Z44FQDJ6DXE9-2 status=done criteria=01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-2}
Upgrade `renderJourney` and `renderStory` in `webview/src/atomicGraphView.ts` to render a full-width interactive Swimlane Timeline SVG, phase filter pills, 2-column step grid, and clean untruncated Provenance Flow cards.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MA3T6XP7FKG3Z44FQDJ6DXE9-3 status=done criteria=01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-3}
Verify layout visually via Chromium screenshot, run all unit/browser/VSIX checks, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Layout redesign of `.change-evidence-grid`, full-width swimlane journey SVG + phase filters + 2-column step grid, fixed directory file rows, clean Trust CTA hierarchy, visual verification, and VSIX repackaging.
:::

:::scope-out
No changes to host RPC contracts, Review webview, Intent Ticket webview, or native data projection.
:::

:::constraint
Preserve all existing test hooks (`.change-top-grid > .dashboard-card` = 2, `.change-evidence-grid > .dashboard-card` = 3, `.provenance-chain li` = 5, `show('all')` default filter, strict CSP, zero `innerHTML`, zero horizontal overflow at 1450/1065/600/360px).
:::
