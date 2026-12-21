---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::31
priority: medium
project: CATA
seq: 31
status: needs-review
title: Upgrade Change dashboard UX with readable typography, SVG history charts, and Run Review CTA
uid: 01MA3SEFA0YKKBGT0YV2MV9DTG
view: feral-truth-0d57
entry_type: intent
content_hash: YQOXETA3AGFTDNSZJRQEOC7CCTK6TDG7ETUWZG4QBWQXWGYLA3BQ
created_at: 2026-12-18T05:27:58.318224+00:00
updated_at: 2026-12-18T05:27:58.318224+00:00
---
:::why
The Change provenance dashboard currently uses microscopic 9.5px–11px fonts, plain CSS circle dots for the provenance chain, no visual history chart for how the agent reached the change, and no direct button to launch the Atomic Visual Review for the inspected change. Upgrading the typography scale, adding interactive inline SVG Provenance Flow and Agent Journey Timeline charts cohesive with the Review webview, and wiring a direct "Run Review" button makes inspecting a change and jumping into its review effortless and demo-ready.
:::

:::acceptance-criterion{#01MA3SEFA0YKKBGT0YV2MV9DTG-ac-1 status=met verifiedBy="npm run test:atomic:graph" evidence="Chromium verified body fontSize is 14px, all microscopic sub-11.5px text removed, and scrollWidth <= innerWidth across 1450px, 1065px, 600px, and 360px viewports."}
`webview/src/atomicGraph.css` upgrades the Change dashboard typography to a clean, legible scale (`14px` body, `12px–13px` labels/metadata/file rows/journey steps, zero sub-11px microscopic copy) while maintaining zero horizontal overflow across `1450px`, `1065px`, `600px`, and `360px` viewports.
:::

:::acceptance-criterion{#01MA3SEFA0YKKBGT0YV2MV9DTG-ac-2 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph" evidence="Verified [data-viz=\"provenance-flow\"] renders 5 connected SVG stage cards (plus 5 sr-only .provenance-chain li items) and [data-viz=\"journey-history\"] renders the proportional chronological SVG activity arc and clickable milestone nodes using pure createElementNS under strict CSP."}
`webview/src/atomicGraphView.ts` renders two interactive inline SVG visuals (pure `createElementNS`, zero `innerHTML`): (1) a 5-stage SVG Provenance Flow (`REQUEST -> INTENT -> AGENT RUN -> CHANGE -> SIGNATURE`) replacing the tiny dots at the top (with clickable Intent/Signature nodes while preserving the 5-item `.provenance-chain` list), and (2) an SVG Agent Journey History Chart at the top of "How the agent got there" showing proportional activity-phase segments and clickable milestones that open/focus the corresponding `.journey-group`.
:::

:::acceptance-criterion{#01MA3SEFA0YKKBGT0YV2MV9DTG-ac-3 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run typecheck" evidence="Verified header and Trust card Run Review buttons emit { action: 'runReview', id }, strictly validated as 64-char hex in AtomicGraphPanel and wired to openReviewForChange in AtomicSourceControl."}
A prominent "Run Review" button in the Change dashboard header and Trust card posts `{ action: 'runReview', id }` (strictly validated as a 64-char lowercase hex hash in `src/atomic/graphPanel.ts`) and triggers Sherpa's native source review workflow in `src/atomic/sourceControl.ts` for that exact recorded change.
:::

:::acceptance-criterion{#01MA3SEFA0YKKBGT0YV2MV9DTG-ac-4 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (208/208 Atomic tests, 7/7 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly and produce an updated `releases/atomic-sherpa-0.2.0.vsix`.
:::

:::task{#01MA3SEFA0YKKBGT0YV2MV9DTG-1 status=done criteria=01MA3SEFA0YKKBGT0YV2MV9DTG-ac-1}
Upgrade typography sizing and SVG chart frame styles in `webview/src/atomicGraph.css` for crisp readability and responsive overflow safety.
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MA3SEFA0YKKBGT0YV2MV9DTG-2 status=done criteria=01MA3SEFA0YKKBGT0YV2MV9DTG-ac-2}
Add pure inline SVG Provenance Flow and Agent Journey History Chart components to `webview/src/atomicGraphView.ts` with interactive click-to-expand and click-to-open handlers.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MA3SEFA0YKKBGT0YV2MV9DTG-3 status=done criteria=01MA3SEFA0YKKBGT0YV2MV9DTG-ac-3}
Wire the "Run Review" action from `webview/src/atomicGraphView.ts` through `src/atomic/graphPanel.ts` into `src/atomic/sourceControl.ts` so clicking Run Review opens the Atomic Visual Review for the selected change.
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=src/atomic/graphPanel.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MA3SEFA0YKKBGT0YV2MV9DTG-4 status=done criteria=01MA3SEFA0YKKBGT0YV2MV9DTG-ac-4}
Add unit and Chromium smoke assertions in `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs` for the SVG Provenance Flow, SVG Journey History Chart, and Run Review action, then verify and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Change dashboard typography (`webview/src/atomicGraph.css`), inline SVG Provenance Flow & Agent Journey History Chart (`webview/src/atomicGraphView.ts`), `runReview` host wiring (`src/atomic/graphPanel.ts`, `src/atomic/sourceControl.ts`), tests, and VSIX repackage.
:::

:::scope-out
No changes to Review webview DTOs or Intent Ticket layout; no weakening of CSP, XSS escaping, or hash validation.
:::

:::constraint
All SVG elements must be built strictly with `document.createElementNS` (no `innerHTML`); preserve `.provenance-chain li` (5 items), `.change-header-actions > button:first-child` (`Raw ledger`), and `.primary-action` (`Open change graph`) for existing test compatibility; validate `runReview` hash strictly as 64-char hex.
:::
