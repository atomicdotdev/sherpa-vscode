---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::26
priority: medium
project: CATA
seq: 26
status: needs-review
title: Preserve CallFlowGraph node focus and verify 5-column promotion with hop dimming
uid: 01MA3PPTTWDR7AER96MJ1GRYCH
view: feral-truth-0d57
entry_type: intent
content_hash: A4KD47XT7AIL6THFIQMKNPPB67GZK74N4KJUBEZO35ILIG5UAQBA
created_at: 2026-12-18T04:34:06.023058+00:00
updated_at: 2026-12-18T04:34:06.023058+00:00
---
:::why
When exploring a multi-layer direct-call blast radius graph, node focus and hop mode (`1 hop` / `All hops` / `Show all`) should persist cleanly across review tab switches, respond to `Escape` to clear focus, and reliably dim unrelated nodes/edges without shifting coordinates while promoting 2-hop changed-function chains across `CALLERS`, `CHANGED · ENTRY`, `CHANGED · CALLED (1)`, `CHANGED · CALLED (2)`, and `CALLEES`. We also need live end-to-end verification that the synced `0.23.2` `libatomic.dylib` runtime yields the full 43-contract-check / 26-connection graph on `train-tracks`.
:::

:::acceptance-criterion{#01MA3PPTTWDR7AER96MJ1GRYCH-ac-1 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Chromium verified clicking a node in CallFlowGraph focuses 1 hop, switches cleanly across All hops / Show all / Clear, persists focus when switching to Overview and returning to Blast radius, and keeps node coordinates invariant."}
`focusedNodeId` and `hopMode` state are lifted into `SourceReviewSurface` and passed to `ImpactResults` / `CallFlowGraph` so node focus and `[1 hop] [All hops] [Show all]` selection survive tab switches inside the review panel, support `Escape` to clear focus, and dim nodes/edges outside the selected hop neighborhood with zero coordinate movement.
:::

:::acceptance-criterion{#01MA3PPTTWDR7AER96MJ1GRYCH-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & live prepareSourceReview verification on train-tracks" evidence="Chromium verified all 5 columns (CALLERS, CHANGED · ENTRY, CHANGED · CALLED (1), CHANGED · CALLED (2), CALLEES) and progressive hop dimming; live prepareSourceReview via 0.23.2-local-ff217175 libatomic.dylib confirmed 43 contract checks, 26 connections, App->Game->TrackPieces->TrackArt, Game->createInitialBoard, and assertValidRoute->directionBetween with 3/3/10/5/1 column distribution."}
`scripts/atomicReviewBrowserSmoke.mjs` verifies a 5-column graph (`CALLERS` -> `CHANGED · ENTRY` -> `CHANGED · CALLED (1)` -> `CHANGED · CALLED (2)` -> `CALLEES`), confirms `1 hop` fades distant nodes while `All hops` and `Show all` progressively reveal them with stable coordinates, and confirms live `prepareSourceReview` via the synced `0.23.2` `libatomic.dylib` runtime reports 43 contract checks and all expected JSX/arrow-function/hook call edges on `train-tracks`.
:::

:::acceptance-criterion{#01MA3PPTTWDR7AER96MJ1GRYCH-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && npm run test:atomic:runtime && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 6 gates passed (208/208 Atomic tests, native runtime dispatch smoke, Chromium browser smoke, and universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:runtime`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MA3PPTTWDR7AER96MJ1GRYCH-1 status=done criteria=01MA3PPTTWDR7AER96MJ1GRYCH-ac-1}
Lift `focusedCallNode` and `callHopMode` state into `webview/src/review/SourceReviewSurface.tsx`, thread through `webview/src/review/SourceReviewAnalysis.tsx` into `webview/src/review/visuals/CallFlowGraph.tsx`, and add `Escape` key clear support.
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
:::

:::task{#01MA3PPTTWDR7AER96MJ1GRYCH-2 status=done criteria=01MA3PPTTWDR7AER96MJ1GRYCH-ac-2}
Extend `scripts/atomicReviewBrowserSmoke.mjs` to assert 5-column sub-layer promotion (`CHANGED · ENTRY`, `CHANGED · CALLED (1)`, `CHANGED · CALLED (2)`, `CALLEES`) and `1 hop` / `All hops` / `Show all` dimming stability, and verify live 0.23.2 runtime output + VSIX rebuild.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Controlled focus/hop state in `CallFlowGraph.tsx`, `SourceReviewAnalysis.tsx`, `SourceReviewSurface.tsx`, browser smoke coverage for 5-column promotion & hop dimming, and VSIX rebuild/verification.
:::

:::scope-out
No changes to `atomic-semantic` Rust sources (already compiled and staged in `~/.local/share/atomic/runtimes/0.23.2-local-ff217175-20261218T034040Z`); no mutation of stored review intents on disk.
:::

:::constraint
Node coordinates in `CallFlowGraph` must remain strictly invariant across `After & diff` / `Before` / `Broken` and `1 hop` / `All hops` / `Show all` toggles.
:::
