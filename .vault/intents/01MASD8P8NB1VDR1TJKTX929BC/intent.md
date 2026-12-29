---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::60
priority: medium
project: CATA
seq: 60
status: needs-review
title: Define a portable Atomic UI system and agent integration
uid: 01MASD8P8NB1VDR1TJKTX929BC
view: feral-truth-0d57
entry_type: intent
content_hash: 5GOKTNX23RV2VVDPIQDMGZ3IYJ6WE5GHHRKXCRT7RAEIFAAOWPLA
created_at: 2026-12-26T14:57:22.902423+00:00
updated_at: 2026-12-26T14:57:22.902423+00:00
---
:::why
Applications and agents need a portable way to reproduce Sherpa's review hierarchy without embedding editor code or inventing styles.
:::

:::acceptance-criterion{#01MASD8P8NB1VDR1TJKTX929BC-ac-1 status=met verifiedBy="npm test, npm run build, Chromium and separate npm pack consumer" evidence="Five tests passed, typed library and Tailwind demo built, offline AI SDK replay rendered four KPIs at 360 and 1200px without document overflow. Installed tarball rendered sample through MessageParts. AGENTS.md explains the hierarchy."}
Standalone kit builds with scoped CSS, Tailwind tokens and typed React components. A validated json-render hierarchy works with AI SDK UI, with runnable examples, agent guidance and tests of invalid trees and rendering.
:::

:::task{#01MASD8P8NB1VDR1TJKTX929BC-1 status=done criteria=01MASD8P8NB1VDR1TJKTX929BC-ac-1}
Extract the portable review family from the following read-only references into the empty atomic-ui-kit project; add adapters, documentation and verify the package and demo.
::file-ref{path=webview/src/review/review.css}
::file-ref{path=webview/src/review/visuals/SummaryHero.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
:::

:::scope-in
New package, examples, tests and agent instructions in /Users/leefaus/Runnables/design/atomic-ui-kit.
:::

:::scope-out
No extension migration, publishing, live provider or editor commands. Charts and diff engines stay in Sherpa; streamed partial trees are not rendered until complete.
:::

:::constraint
CSS usable without React, no global resets, no generated executable markup or arbitrary actions.
:::
