---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::35
priority: medium
project: CATA
seq: 35
status: needs-review
title: Redesign Change Provenance screen with hero KPI strip, 4 tabs, duration bar chart, and step master-detail
uid: 01MACMWNX8SRY4E3DC98ZVRNXX
view: feral-truth-0d57
entry_type: intent
content_hash: TP77J327ZFOG3VTRXXKTZU2TRZSS7K4VIK53PRJRBVWUFTPZJ4PA
created_at: 2026-12-21T16:05:25.871017+00:00
updated_at: 2026-12-21T16:05:25.871017+00:00
---
:::why
The Change provenance dashboard needs a clean, focused, zero-clutter layout matching the target design: a unified hero banner (request goal + 2x2 Cost / Run Time / Steps / Files KPIs), a 5-column model/token/cost telemetry bar, four top-level tabs (`Provenance`, `What changed`, `Trust`, `Ledger`), a vertical duration bar chart ("Bar height is time spent") for the agent's chronological groups, and a History + structured Step Detail master-detail split pane beneath it.
:::

:::acceptance-criterion{#01MACMWNX8SRY4E3DC98ZVRNXX-ac-1 status=met verifiedBy="Chromium visual screenshot of train-tracks IYOGPUMGY5TC + npm run test:atomic:graph" evidence="Verified single-line header, magenta-bordered Hero Banner with 2x2 KPIs ($0.93, 4m 59s, 54 steps, 18 changed), 5-column Telemetry Strip, and 4 horizontal tabs (Provenance, What changed 18, Trust, Ledger)."}
The Change header, full-width Hero Banner (`REQUEST · RECORDED GOAL`, `VERIFICATION INCOMPLETE` pill, large title, intent/session line, and 2x2 `COST` / `RUN TIME` / `STEPS` / `FILES` KPIs), 5-column Telemetry Bar (`MODEL`, `VENDOR · TOOL`, `TOKENS IN / OUT`, `CACHE READ / WRITE`, `EXACT COST`), and 4 horizontal tabs (`Provenance`, `What changed <N>`, `Trust`, `Ledger`) render cleanly in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`.
:::

:::acceptance-criterion{#01MACMWNX8SRY4E3DC98ZVRNXX-ac-2 status=met verifiedBy="Chromium visual screenshot + bun test scripts/atomicChangeDashboard.test.mjs" evidence="Verified vertical duration bar chart SVG (23 groups, 298.9s), semantic legend, Group Banner with Prev/Next group buttons, and HISTORY + Step Detail Inspector rendering structured SKILL/CONTENT/COMMAND/OUTPUT/REASONING boxes with tool badge and duration."}
The `Provenance` tab renders the vertical duration bar chart SVG (`N groups, Xs. Bar height is time spent.`) with semantic legend (`Request`, `Explore`, `Run tools`, `Implement`, `Verify`, `Decision`), active group highlight + `Prev group` / `Next group` header banner, and a two-pane `HISTORY` + Step Detail Inspector displaying structured unescaped fields (`SKILL`, `COMMAND`, `TARGET`, `CONTENT`, `REASONING`, etc.) with tool badge and duration.
:::

:::acceptance-criterion{#01MACMWNX8SRY4E3DC98ZVRNXX-ac-3 status=met verifiedBy="npm run test:atomic:graph + Chromium screenshot visual match" evidence="Verified What changed, Trust, and Ledger tabs preserve openDiff, Open change graph, Run review, openIntent, Inspect stored attestation, Raw ledger, strict CSP, and XSS inertness while matching the target screenshot on live train-tracks IYOGPUMGY5TC data."}
The `What changed`, `Trust`, and `Ledger` tabs preserve all existing native actions (`openDiff`, `Open change graph`, `Run review`, `openIntent`, `Inspect stored attestation`, `Raw ledger`), pass strict CSP and XSS inertness, and visually match the reference screenshot on live `train-tracks` (`IYOGPUMGY5TC`) data.
:::

:::acceptance-criterion{#01MACMWNX8SRY4E3DC98ZVRNXX-ac-4 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MACMWNX8SRY4E3DC98ZVRNXX-1 status=done criteria=01MACMWNX8SRY4E3DC98ZVRNXX-ac-1}
Rebuild the Change dashboard structure in `webview/src/atomicGraphView.ts` with the Hero Banner + 2x2 KPIs, 5-column Telemetry Strip, and 4 tabs (`Provenance`, `What changed`, `Trust`, `Ledger`).
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MACMWNX8SRY4E3DC98ZVRNXX-2 status=done criteria=01MACMWNX8SRY4E3DC98ZVRNXX-ac-2}
Implement the vertical duration bar chart SVG (`Bar height is time spent`), Group Banner with `Prev group` / `Next group`, and `HISTORY` + structured Step Detail master-detail split pane in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MACMWNX8SRY4E3DC98ZVRNXX-3 status=done criteria=01MACMWNX8SRY4E3DC98ZVRNXX-ac-3}
Update `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs`, visually verify against a live Chromium screenshot of `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
::file-ref{path=scripts/atomicGraphSmoke.mjs}
:::

:::scope-in
Complete visual and interactive redesign of the Change / Provenance webview (`webview/src/atomicGraphView.ts`, `webview/src/atomicGraph.css`), updated dashboard/smoke tests, live screenshot check, and VSIX repackage.
:::

:::scope-out
No changes to Review webview, Intent Ticket webview, host RPC protocols, or `QUERY_NODE_COLORS`.
:::

:::constraint
All SVG and DOM rendering must use `createElement` / `createElementNS` and `textContent` (zero `innerHTML`, strict CSP compliance). Preserve zero horizontal overflow across 1450px, 1065px, 600px, and 360px viewports.
:::
