---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::49
priority: medium
project: CATA
seq: 49
status: needs-review
title: Embed interactive atomic intent graph lineage viewer in Change webview Graph tab and Intent/Review ticket panel
uid: 01MAD98HMTX0DXZKH7Q22HHP4T
view: feral-truth-0d57
entry_type: intent
content_hash: 35JD6RDMPBRZB7FLSUK3QWCO3FHDQGCT33YLFMGNHFW6TYPHR7YA
created_at: 2026-12-21T21:58:26.065321+00:00
updated_at: 2026-12-21T21:58:26.065321+00:00
---
:::why
`atomic intent graph <id> --html` surfaces an intent's full semantic change lineage (intents, criteria, tasks, files, implementing/recording/dependency changes, provenance graphs, sessions, findings, and AI usage) in an interactive force-directed graph with a Node details inspector. Embedding this exact interactive semantic lineage graph directly inside the Change webview (`Graph` tab) and making it one-click accessible from the Intent/Review ticket hero (`Intent graph` button opening a dedicated full-screen graph panel) brings complete lineage visibility inside Catalyst without leaving the editor.
:::

:::acceptance-criterion{#01MAD98HMTX0DXZKH7Q22HHP4T-ac-1 status=met verifiedBy="npm run typecheck & live Chromium test on train-tracks IYOGPUMGY5TC" evidence="Added IntentGraphData, IntentGraphNode, and IntentGraphEdge DTOs in src/shared/atomicEvidence.ts and readIntentGraph in src/atomic/intentGraph.ts using execFile with strict SAFE_INTENT_ID validation, bounded 250-node/600-edge normalization, and graceful fallback."}
`src/shared/atomicEvidence.ts` defines strict presentation DTOs (`IntentGraphData`, `IntentGraphNode`, `IntentGraphEdge`) and `src/atomic/intentGraph.ts` safely invokes read-only `atomic intent graph <id> --json` via `execFile` (strict ID validation, no shell interpolation, bounded output, graceful fallback when unavailable) to project the semantic lineage graph.
:::

:::acceptance-criterion{#01MAD98HMTX0DXZKH7Q22HHP4T-ac-2 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks Graph tab" evidence="webview/src/atomicIntentGraph.ts renders the bundled D3 force-directed <canvas> with zoom/pan/drag, hover tooltips, Scope and evidence notes disclosure, NODE TYPES legend, click-to-pin 1-hop neighborhood highlight, Escape/Clear reset, and right-hand Node details inspector (Select a node dropdown, type badges, RECORDED AI USAGE card, metadata facts, and clickable Outgoing/Incoming relationship links)."}
`webview/src/atomicIntentGraph.ts` renders the interactive CSP-safe D3 force-directed `<canvas>` lineage graph (zoom/pan/drag, hover tooltips, `Scope and evidence notes` disclosure, `NODE TYPES` legend, click-to-pin neighborhood highlight, `Escape`/Clear reset) paired with the right-hand `Node details` inspector (`Select a node` dropdown, type badges, metadata, AI usage card, clickable Outgoing/Incoming relationship links).
:::

:::acceptance-criterion{#01MAD98HMTX0DXZKH7Q22HHP4T-ac-3 status=met verifiedBy="npm run typecheck & npm run test:atomic & bun test scripts/atomicChangeDashboard.test.mjs" evidence="EvidenceExplorer.enrichIntentGraph loads change.intentGraph in parallel with enrichTrustSummary, atomicGraphView.ts adds the 4th Graph tab (and wires Open change graph to it), atomicTicket.ts adds the Intent graph hero button, and documentLinks.ts + sourceControl.ts + intentGraphPanel.ts open a dedicated full-screen interactive graph webview panel."}
`src/atomic/evidenceExplorer.ts` and `webview/src/atomicGraphView.ts` enrich real changes with optional `change.intentGraph`, surface a `Graph` tab in the Change webview (and wire `Open change graph` to it when available), while `webview/src/helpers/atomicTicket.ts`, `src/shared/documentLinks.ts`, `src/atomic/intentGraphPanel.ts`, and `src/atomic/sourceControl.ts` add an `Intent graph` hero button on Intent/Review tickets opening a dedicated full-screen interactive graph panel.
:::

:::acceptance-criterion{#01MAD98HMTX0DXZKH7Q22HHP4T-ac-4 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot on /Users/leefaus/Projects/train-tracks (IYOGPUMGY5TC / TRAI::continuouslee::1) verified the 54-node/85-edge Graph tab, 1-hop neighborhood highlight, NODE TYPES legend, and Node details + AI usage inspector; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed (208/208 Atomic tests, 11/11 ChangeDashboard tests)."}
Live Chromium screenshot of the Change webview's `Graph` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC` / `TRAI::continuouslee::1`) visually matches the `atomic intent graph --html` layout and Node details inspector, unit tests cover `IntentGraph` rendering & selection, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAD98HMTX0DXZKH7Q22HHP4T-1 status=done criteria=01MAD98HMTX0DXZKH7Q22HHP4T-ac-1}
Define `IntentGraphData` DTOs in `src/shared/atomicEvidence.ts` and implement read-only `readIntentGraph` loader in `src/atomic/intentGraph.ts`.
::file-ref{path=src/shared/atomicEvidence.ts}
::file-ref{path=src/atomic/intentGraph.ts}
:::

:::task{#01MAD98HMTX0DXZKH7Q22HHP4T-2 status=done criteria=01MAD98HMTX0DXZKH7Q22HHP4T-ac-2}
Build the interactive D3 force-directed semantic lineage graph + `Node details` inspector in `webview/src/atomicIntentGraph.ts` and style it in `webview/src/atomicGraph.css`.
::file-ref{path=webview/src/atomicIntentGraph.ts}
::file-ref{path=webview/src/atomicGraph.css}
:::

:::task{#01MAD98HMTX0DXZKH7Q22HHP4T-3 status=done criteria=01MAD98HMTX0DXZKH7Q22HHP4T-ac-3}
Wire `change.intentGraph` into `src/atomic/evidenceExplorer.ts` and `Graph` tab into `webview/src/atomicGraphView.ts` + `webview/src/atomicGraph.ts`, and add `Intent graph` hero button + standalone `AtomicIntentGraphPanel` (`src/atomic/intentGraphPanel.ts`, `webview/src/helpers/atomicTicket.ts`, `src/shared/documentLinks.ts`, `src/atomic/sourceControl.ts`).
::file-ref{path=src/atomic/evidenceExplorer.ts}
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.ts}
::file-ref{path=src/atomic/intentGraphPanel.ts}
::file-ref{path=webview/src/helpers/atomicTicket.ts}
::file-ref{path=src/shared/documentLinks.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MAD98HMTX0DXZKH7Q22HHP4T-4 status=done criteria=01MAD98HMTX0DXZKH7Q22HHP4T-ac-4}
Add unit test coverage in `scripts/atomicChangeDashboard.test.mjs`, verify live Chromium screenshot on `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
Read-only `atomic intent graph --json` loader, bundled D3 canvas + Node details inspector (`atomicIntentGraph.ts`), Change webview `Graph` tab, Intent/Review ticket `Intent graph` hero button + standalone webview panel, tests, screenshot verification, and VSIX repackage.
:::

:::scope-out
No CDN scripts, no raw HTML injection from CLI `--html`, no mutations to `.vault/`, and no changes to the Review webview.
:::

:::constraint
All graph labels, summaries, metadata, and relationships must be rendered strictly with `textContent` and canvas `fillText` (zero `innerHTML`, strict CSP compliance). `readIntentGraph` must validate intent IDs strictly, invoke `execFile` without a shell, and degrade cleanly when `atomic` CLI or graph data is unavailable.
:::
