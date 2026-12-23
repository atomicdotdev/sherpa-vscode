---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::30
priority: medium
project: CATA
seq: 30
status: needs-review
title: Skin Intents ticket and Change graph webviews with cohesive Atomic palette
uid: 01MA3RM4KP88VR1T0TKA21BT1G
view: feral-truth-0d57
entry_type: intent
content_hash: EVG77GYY6UFLZDZBL6DCXWYRRIPJHK6X3NH54EQVZS2XLV2UCSAA
created_at: 2026-12-18T05:12:59.165024+00:00
updated_at: 2026-12-18T05:12:59.165024+00:00
---
:::why
The Review webview now renders with the canonical Atomic dark palette (`#07041a`, `#0c0726`, `#130a36`, `#110930`, `#ff0a8c`, `#8c2eff`, `#4ade80`, `#ffd166`, `#ff4ea8`, `#60a5fa`, `#f4eefe`, `#c4b9da`), while the Intent Ticket webview (`webview/src/styles.css`) and Change / Graph webview (`webview/src/atomicGraph.css`, `webview/src/atomicDependencyGraph.ts`) still use generic VS Code fallback grays. Skinning both surfaces with the exact same vibrant Atomic palette, cards, pills, and WCAG AA contrast creates one cohesive Atomic experience across Intents, Changes, and Reviews.
:::

:::acceptance-criterion{#01MA3RM4KP88VR1T0TKA21BT1G-ac-1 status=met verifiedBy="npm run test:atomic:graph & bun test scripts/atomicEvidence.test.mjs" evidence="Chromium verified atomicGraph.css renders --canvas #07041a, --paper #0c0726, --accent #ff0a8c, .dashboard-card rgb(17,9,48), body rgb(7,4,26), zero overflow at 360/600/1065/1450px, strict CSP, and intact QUERY_NODE_COLORS."}
`webview/src/atomicGraph.css` and `webview/src/atomicDependencyGraph.ts` apply the canonical Atomic dark palette (`--canvas: #07041a`, `--paper: #0c0726`, `--raised: #130a36`, `--viz-bg: #09051f`, `--viz-card: #110930`, `--accent: #ff0a8c`, `--violet: #8c2eff`, `--green: #4ade80`, `--amber: #ffd166`, `--danger: #ff4ea8`, `--viz-blue: #60a5fa`, `--ink: #f4eefe`, `--viz-muted: #c4b9da`) across the Change dashboard header, request/usage/journey/files/trust cards, provenance chain, blast-radius matrix, and dependency canvas without altering `QUERY_NODE_COLORS`.
:::

:::acceptance-criterion{#01MA3RM4KP88VR1T0TKA21BT1G-ac-2 status=met verifiedBy="bun test scripts/atomicIntentView.test.mjs & npm run build" evidence="Scoped Atomic dark palette, WCAG AA status/priority pills, directive-accented cards (why/acceptance-criterion/task/scope-in/scope-out/constraint), file/criterion chips, primary pink buttons, and matched ticket-active .mode-toolbar built cleanly in webview/dist and passed all intent ticket tests."}
The `.atomic-ticket` / `.atomic-ticket-active` rules in `webview/src/styles.css` apply the same canonical Atomic dark palette, vibrant WCAG AA status/priority pills, directive-accented cards (`why`, `acceptance-criterion`, `task`, `scope-in`, `scope-out`, `constraint`), file/criterion chips, primary pink actions, and matched `.mode-toolbar` chrome without changing normal non-ticket Markdown editor themes.
:::

:::acceptance-criterion{#01MA3RM4KP88VR1T0TKA21BT1G-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 6 gates passed (208/208 Atomic tests, Change/Graph browser smoke, Review browser smoke, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly with zero CSP/console errors and produce an updated `releases/atomic-sherpa-0.2.0.vsix`.
:::

:::task{#01MA3RM4KP88VR1T0TKA21BT1G-1 status=done criteria=01MA3RM4KP88VR1T0TKA21BT1G-ac-1}
Skin `webview/src/atomicGraph.css` and `webview/src/atomicDependencyGraph.ts` canvas theme colors with the canonical Atomic dark palette and vibrant card/pill/matrix styling while preserving `QUERY_NODE_COLORS`.
::file-ref{path=webview/src/atomicGraph.css}
::file-ref{path=webview/src/atomicDependencyGraph.ts}
:::

:::task{#01MA3RM4KP88VR1T0TKA21BT1G-2 status=done criteria=01MA3RM4KP88VR1T0TKA21BT1G-ac-2}
Skin the Atomic Intent Ticket surface (`.atomic-ticket-active`, `.atomic-ticket`, and ticket-active `.mode-toolbar`) in `webview/src/styles.css` with the canonical Atomic dark palette, vibrant directive cards, WCAG AA pills, and crisp focus states.
::file-ref{path=webview/src/styles.css}
:::

:::task{#01MA3RM4KP88VR1T0TKA21BT1G-3 status=done criteria=01MA3RM4KP88VR1T0TKA21BT1G-ac-3}
Verify contrast, CSP, and interactive behavior across Change/Graph, Intent Ticket, and Review tests, then repackage and verify `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Visual theme/skinning of `webview/src/atomicGraph.css`, `webview/src/atomicDependencyGraph.ts` (canvas foreground/background tokens), and `.atomic-ticket` / `.atomic-ticket-active` styles in `webview/src/styles.css`, plus verification and VSIX repackaging.
:::

:::scope-out
No changes to `QUERY_NODE_COLORS` / `QUERY_EDGE_COLORS`, no changes to regular Markdown document themes, and no changes to DTO contracts or native Atomic backend behavior.
:::

:::constraint
All pills, badges, buttons, and cards must maintain WCAG AA >= 4.5 text contrast on the dark Atomic surfaces; all existing CSP, XSS, and selector tests (`atomicGraphSmoke`, `atomicIntentView`, `atomicEvidence`, `atomicReviewBrowserSmoke`) must continue to pass.
:::
