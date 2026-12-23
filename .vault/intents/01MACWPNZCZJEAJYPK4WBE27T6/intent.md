---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::40
priority: medium
project: CATA
seq: 40
status: needs-review
title: Redesign Review Overview screen with Hero/KPI strip, 4-column Traceability Graph+Table+Callouts, Risk Policy Gauges, and Stacked File Footprint
uid: 01MACWPNZCZJEAJYPK4WBE27T6
view: feral-truth-0d57
entry_type: intent
content_hash: NB6B5F6RGZH4E6DJFKKWELHPJM2HKJJ6DZI6NO5764DLED66NLBQ
created_at: 2026-12-21T18:18:56.162719+00:00
updated_at: 2026-12-21T18:18:56.162719+00:00
---
:::why
The current Review Overview screen scatters summary pills, stacked coverage bars, an intent card, a cramped 5-column traceability graph, a treemap, and a metric-delta section down the page. Redesigning it into the cohesive Atomic Overview layout—a framed Hero Banner with right-aligned action stack, a 5-column KPI strip (`RISK`, `ACCEPTANCE CRITERIA`, `AUDIT COVERAGE`, `FINDINGS`, `UNRESOLVED EXPRESSIONS`), clean tab headers with counts, a 4-column interactive `TRACEABILITY` card (`GRAPH` / `TABLE` toggle, amber multi-task overlap highlights, and 3-column `FINDINGS` / `COVERAGE GAP` / `OVERLAP` callouts), a crisp 3x2 `RISK POLICY` gauge grid (`MODERATE`/`BELOW`/`HIGH` pills + threshold ticks), and a `COMPONENT AND FILE FOOTPRINT` horizontal stacked bar + file table—delivers immediate visual clarity and exact reference parity.
:::

:::acceptance-criterion{#01MACWPNZCZJEAJYPK4WBE27T6-ac-1 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2" evidence="SourceReviewSurface.tsx and SummaryHero.tsx render the framed dark-gradient Hero Banner (status/priority pills, title, problem description, stage note, stacked Open review judgments / Refresh analysis / Open recorded change actions), the 5-column KPI strip (RISK, ACCEPTANCE CRITERIA, AUDIT COVERAGE with dual-tone bar, FINDINGS, UNRESOLVED EXPRESSIONS), conditional unsupported-language notice, and Audits/Criteria tab counts."}
`webview/src/review/SourceReviewSurface.tsx` and `webview/src/review/visuals/SummaryHero.tsx` render the framed Review Hero Banner (status/priority pills, title, problem description, stage note, and right-aligned `Open review judgments` / `Refresh analysis` / `Open recorded change` action stack), the 5-column KPI strip (`RISK`, `ACCEPTANCE CRITERIA`, `AUDIT COVERAGE` with dual-tone progress bar, `FINDINGS`, `UNRESOLVED EXPRESSIONS`), conditional unsupported-language notice, and tab headers with counts (`Audits <N>`, `Criteria <N>`).
:::

:::acceptance-criterion{#01MACWPNZCZJEAJYPK4WBE27T6-ac-2 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2" evidence="ConformanceTrace.tsx renders the TRACEABILITY card with chain pills, working GRAPH/TABLE toggle, legend, 4-column interactive DAG (INTENT, CRITERIA, TASKS, FILES) with amber N TASKS badges and click-to-trace full chain highlight, plus the 3-column FINDINGS / COVERAGE GAP / OVERLAP callouts linking to Audits."}
`webview/src/review/visuals/ConformanceTrace.tsx` renders the `TRACEABILITY` card with chain pills (`1 intent → N criteria → N tasks → N files`), `GRAPH`/`TABLE` toggle, legend, interactive 4-column DAG (`INTENT`, `CRITERIA`, `TASKS`, `FILES`) highlighting shared 2+-task files in amber with `N TASKS` badges and click-to-trace chain highlighting, plus the 3-column `FINDINGS` / `COVERAGE GAP` / `OVERLAP` callout strip linking directly to `Audits`.
:::

:::acceptance-criterion{#01MACWPNZCZJEAJYPK4WBE27T6-ac-3 status=met verifiedBy="npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2" evidence="RiskGauges.tsx renders the 3x2 RISK POLICY grid with dynamic summary headline, threshold legend, MODERATE/BELOW/HIGH/UNAVAILABLE badges, and slim progress tracks with vertical tick markers; ComponentTreemap.tsx renders the COMPONENT AND FILE FOOTPRINT headline (components/files/lines changed), component swatch legend, horizontal stacked proportional bar, and clickable FILE/COMPONENT/FUNCTIONS/LINES table."}
`webview/src/review/visuals/RiskGauges.tsx` and `webview/src/review/visuals/ComponentTreemap.tsx` match the reference `RISK POLICY` card (`N over high, N at moderate, N below.`, `| Moderate threshold  | High threshold`, 3x2 cards with `MODERATE`/`BELOW`/`HIGH` badges and slim progress tracks with tick markers) and `COMPONENT AND FILE FOOTPRINT` card (headline with components/files/lines changed, component legend, horizontal stacked proportional bar, and clickable `FILE / COMPONENT / FUNCTIONS / LINES` table), and `AnalysisOverview` ends cleanly after Component & File Footprint + collapsed analysis limitations.
:::

:::acceptance-criterion{#01MACWPNZCZJEAJYPK4WBE27T6-ac-4 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot on /Users/leefaus/Projects/train-tracks (TRAI::continuouslee::2) visually matched the reference screenshot across Hero, KPI strip, Traceability, Risk Policy, and Component & File Footprint, and all 7 verification gates passed including WCAG AA >= 4.5 contrast, 360px-1920px zero overflow, strict CSP, and universal VSIX releases/atomic-sherpa-0.2.0.vsix."}
Live Chromium screenshot of the redesigned Review Overview on `/Users/leefaus/Projects/train-tracks` (`TRAI::continuouslee::2`) visually matches the reference design, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MACWPNZCZJEAJYPK4WBE27T6-1 status=done criteria=01MACWPNZCZJEAJYPK4WBE27T6-ac-1}
Update `webview/src/review/SourceReviewSurface.tsx`, `webview/src/review/visuals/SummaryHero.tsx`, and `webview/src/review/visuals/visualModels.ts` with the framed Review Hero Banner, right action stack (including `Open recorded change`), 5-column KPI Strip, and tab counts.
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/visuals/SummaryHero.tsx}
::file-ref{path=webview/src/review/visuals/visualModels.ts}
:::

:::task{#01MACWPNZCZJEAJYPK4WBE27T6-2 status=done criteria=01MACWPNZCZJEAJYPK4WBE27T6-ac-2}
Rebuild `webview/src/review/visuals/ConformanceTrace.tsx` with the 4-column interactive Traceability Graph (`INTENT`, `CRITERIA`, `TASKS`, `FILES`), `GRAPH`/`TABLE` toggle, amber shared-file overlap badges/edges, click-to-trace chain highlight, and 3-column `FINDINGS` / `COVERAGE GAP` / `OVERLAP` callouts.
::file-ref{path=webview/src/review/visuals/ConformanceTrace.tsx}
::file-ref{path=webview/src/review/visuals/visualModels.ts}
:::

:::task{#01MACWPNZCZJEAJYPK4WBE27T6-3 status=done criteria=01MACWPNZCZJEAJYPK4WBE27T6-ac-3}
Update `webview/src/review/visuals/RiskGauges.tsx`, `webview/src/review/visuals/ComponentTreemap.tsx`, `webview/src/review/SourceReviewAnalysis.tsx`, and `webview/src/review/review.css` to match the Risk Policy 3x2 grid and Component & File Footprint stacked bar + table.
::file-ref{path=webview/src/review/visuals/RiskGauges.tsx}
::file-ref{path=webview/src/review/visuals/ComponentTreemap.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/review.css}
:::

:::task{#01MACWPNZCZJEAJYPK4WBE27T6-4 status=done criteria=01MACWPNZCZJEAJYPK4WBE27T6-ac-4}
Update `scripts/atomicReviewBrowserSmoke.mjs` for the redesigned Overview assertions, visually verify live Chromium screenshot on `/Users/leefaus/Projects/train-tracks`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Review Overview screen (`SourceReviewSurface.tsx`, `SourceReviewAnalysis.tsx`, `SummaryHero.tsx`, `ConformanceTrace.tsx`, `RiskGauges.tsx`, `ComponentTreemap.tsx`, `visualModels.ts`, `review.css`), browser smoke updates, live Chromium screenshot check, and VSIX repackage.
:::

:::scope-out
No changes to Audits, Metrics, Blast radius, or Criteria tab internals, Change/Intent webviews, or host DTO/RPC contracts.
:::

:::constraint
Keep strict XSS/CSP safety (pure React JSX text rendering, zero dangerouslySetInnerHTML), WCAG AA >= 4.5 contrast across all pills/badges, truthful zero/unavailable/skipped representations, and zero horizontal overflow from 360px to 1920px.
:::
