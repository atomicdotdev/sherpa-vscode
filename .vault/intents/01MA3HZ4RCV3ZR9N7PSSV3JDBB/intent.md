---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::22
priority: medium
project: CATA
seq: 22
status: needs-review
title: Bring Atomic visual review report and theme parity to sherpa-vscode
uid: 01MA3HZ4RCV3ZR9N7PSSV3JDBB
view: feral-truth-0d57
entry_type: intent
content_hash: FF2AJB7BYDTBH6BZULMLVMEPHCV4XSPXV6XYACPPVFXQF2MJERTA
created_at: 2026-12-18T03:44:42.255039+00:00
updated_at: 2026-12-18T03:44:42.255039+00:00
---
:::why
Sherpa's VS Code review webview currently renders generic VS Code fallback colors and a simplified text/card summary that diverges from `atomic review --html`. Reviewers switching between CLI HTML review reports and Sherpa lose visual continuity, traceability graphs, risk threshold gauges, treemap/metric delta visuals, anti-slop file triage with metric anomalies, and the focused layered direct-call blast-radius graph. Achieving full visual, thematic, and structural parity while preserving Sherpa's native workflow controls and strict DTO boundary gives reviewers one cohesive, high-signal review experience directly inside VS Code.
:::

:::acceptance-criterion{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-1 status=met verifiedBy="npm run test:atomic:review:browser (Chromium getComputedStyle WCAG AA audit)" evidence="Verified --canvas #07041a, --paper #0c0726, --accent #ff0a8c, diff lines .diff-add rgb(11,38,29) / .diff-del rgb(46,16,34) / .diff-hunk rgb(23,14,51), and >= 4.5 contrast across all rendered pills and badges."}
`webview/src/review/review.css` applies the canonical Atomic dark palette (`--canvas: #07041a`, `--paper: #0c0726`, `--raised: #130a36`, `--viz-bg: #09051f`, `--viz-card: #110930`, `--viz-border: #ffffff26`, `--viz-muted: #c4b9da`, `--viz-blue: #60a5fa`, `--ink: #f4eefe`, `--muted: #f4eefea8`, `--line: #ffffff24`, `--accent: #ff0a8c`, `--violet: #8c2eff`, `--green: #4ade80`, `--amber: #ffd166`, `--danger: #ff4ea8`) with WCAG AA >= 4.5 contrast across pills, badges, diff lines (`.diff-add #0b261d`, `.diff-del #2e1022`, `.diff-hunk #170e33`), anomaly cards, and SVG labels.
:::

:::acceptance-criterion{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-2 status=met verifiedBy="bun test scripts/atomicReviewDashboard.test.mjs scripts/atomicSourceReview.test.mjs scripts/atomicReviewAnalysis.test.mjs" evidence="33/33 unit tests passed verifying intentCard, tasks (non-vault touchesFile), riskModel profile/facts, call-edge contract flags, unsupportedLanguages detection, bounded fileDiffs, and strict isReviewRequest/isReviewData validation including review/openLocation."}
The strict native DTO projection (`src/atomic/sourceReviewAnalysis.ts`, `src/shared/review.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/sourceControl.ts`, `src/atomic/diffEditor.ts`) validates and projects `intentCard`, `tasks`, `riskModel`, call-edge contract flags (`targetPresent`, `visibilityCompatible`, `configurationDependent`), `unsupportedLanguages`, bounded `fileDiffs`, and the `review/openLocation` host action without leaking raw host JSON or relaxing validation.
:::

:::acceptance-criterion{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-3 status=met verifiedBy="npm run test:atomic:review:browser" evidence="Chromium smoke verified Overview exact section order (SummaryHero -> ConformanceTrace -> RiskGauges -> ComponentTreemap -> MetricDeltas, no CallFlow on Overview), Audits file-only sidebar + SlopTriage anomalies/Why/Measurements dropdown/hidden <anonymous@>/unified diff, and Blast radius CallFlowGraph SVG with <module> top-level/module init, moved? hints, stable coordinates across diff/before/broken, 1-hop focus, NO RESOLVED DIRECT CALLS SHOWN, and openLocation emission."}
Modular React visual components under `webview/src/review/visuals/` render with exact structural parity across the Overview tab (Summary Hero, Intent Conformance card + 5-column Traceability SVG, Risk Policy Threshold Gauges SVG, Component & File Footprint Treemap SVG, Before -> After Metric Deltas SVG — no Direct-Call Blast Radius on Overview and no Guided Code Tour), Audits tab (file-only left sidebar with findings/anomalies/+add/-del stats, Slop Triage panel with all 8 deterministic anomaly detectors and Jump/Why disclosures, Measurements dropdown with file overview + method cards and anonymous callback filtering, unified file diff and Open in Editor jump), and Blast radius tab (Focused Layered Direct-Call Graph SVG with Callers/Changed/Callees, cycle-safe topological sub-layers, file cluster containers, stable coordinates across After & diff / Before / Broken toggles, 1 hop / All hops / Show all focus, possible-move dotted amber connectors, NO RESOLVED DIRECT CALLS SHOWN disclaimer, and click-to-focus/jump).
:::

:::acceptance-criterion{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-4 status=met verifiedBy="npm run typecheck, npm run test:atomic, npm run build, npm run test:atomic:runtime, npm run test:atomic:review:browser" evidence="Synced @atomicdotdev/nodeatomic and staged fresh local Atomic 0.23.2 runtime from /Users/leefaus/Projects/atomic (native dispatch smoke passed); typecheck, 208/208 Atomic tests (including 33/33 review tests), production build, and Chromium review browser smoke all passed with 0 console/page/CSP errors."}
`@atomicdotdev/nodeatomic` is synced/available and `npm run typecheck`, `bun test scripts/atomicReviewDashboard.test.mjs scripts/atomicSourceReview.test.mjs scripts/atomicReviewAnalysis.test.mjs`, `npm run build`, and `npm run test:atomic:review:browser` all pass with zero console/CSP errors, verified contrast, XSS inertness, and interactive clicks across all tabs.
:::

:::task{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-1 status=done criteria=01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-1}
Replace generic VS Code fallback colors in `webview/src/review/review.css` with the canonical Atomic dark palette and add all visual report styles (hero pills, stacked bars, intent cards, viz cards, risk gauges, slop triage, anomaly cards, metric panels, file sidebar, unified diff rows, and SVG focus/dim states) preserving WCAG AA >= 4.5 contrast.
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-2 status=done criteria=01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-2}
Extend `src/shared/review.ts`, `src/atomic/sourceReviewAnalysis.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/diffEditor.ts`, and `src/atomic/sourceControl.ts` to project and strictly validate `intentCard`, `tasks`, `riskModel`, `ReviewCall` contract flags, `unsupportedLanguages`, bounded `fileDiffs`, and the `review/openLocation` host navigation request.
::file-ref{path=src/shared/review.ts}
::file-ref{path=src/atomic/sourceReviewAnalysis.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/diffEditor.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-3 status=done criteria=01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-3}
Build modular React visual and triage components under `webview/src/review/visuals/` (`SummaryHero.tsx`, `ConformanceTrace.tsx`, `RiskGauges.tsx`, `ComponentTreemap.tsx`, `MetricDeltas.tsx`, `SlopTriage.tsx`, `CallFlowGraph.tsx`, `visualModels.ts`) and wire them into `SourceReviewAnalysis.tsx`, `SourceReviewSurface.tsx`, and `ReviewApp.tsx` while keeping Sherpa's native workflow controls and strict state persistence.
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/ReviewApp.tsx}
::file-ref{path=webview/src/review/visuals/visualModels.ts}
::file-ref{path=webview/src/review/visuals/SummaryHero.tsx}
::file-ref{path=webview/src/review/visuals/ConformanceTrace.tsx}
::file-ref{path=webview/src/review/visuals/RiskGauges.tsx}
::file-ref{path=webview/src/review/visuals/ComponentTreemap.tsx}
::file-ref{path=webview/src/review/visuals/MetricDeltas.tsx}
::file-ref{path=webview/src/review/visuals/SlopTriage.tsx}
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
:::

:::task{#01MA3HZ4RCV3ZR9N7PSSV3JDBB-4 status=done criteria=01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-4}
Sync `@atomicdotdev/nodeatomic` and local Atomic runtime capabilities from `/Users/leefaus/Projects/atomic`, update unit and browser smoke tests, and run full verification (`npm run typecheck`, unit tests, `npm run build`, `npm run test:atomic:review:browser`).
::file-ref{path=scripts/atomicReviewAnalysis.test.mjs}
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
::file-ref{path=scripts/sourceReviewFixture.mjs}
:::

:::scope-in
Review webview theme (`webview/src/review/review.css`), native DTO projection and strict boundary validation (`src/shared/review.ts`, `src/atomic/sourceReviewAnalysis.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/diffEditor.ts`, `src/atomic/sourceControl.ts`), modular React visual components under `webview/src/review/visuals/` wired into `SourceReviewAnalysis.tsx` / `SourceReviewSurface.tsx` / `ReviewApp.tsx`, `@atomicdotdev/nodeatomic` runtime sync, and review unit/browser tests.
:::

:::scope-out
No Guided Code Tour; no Direct-Call Blast Radius on the Overview tab; no Peer-View Collision Radar (not part of single-change source review); no modifications to non-review extension features (intent editor, telemetry, graph webview, or VSIX publishing); no weakening of CSP, XSS escaping, or strict DTO/host-only JSON isolation.
:::

:::constraint
All SVG and DOM content must be rendered purely with React JSX (no `dangerouslySetInnerHTML`, no inline scripts/styles violating strict CSP). Unavailable measurements must never be plotted or treated as zero. All DTO fields crossing the webview boundary must be strictly validated in `src/shared/review.ts`, and `review/openLocation` must enforce relative-path validation and repository-root containment.
:::
