---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::11
priority: medium
project: CATA
seq: 11
status: needs-review
title: Integrate view review intent creation and HTML review webview
uid: 01M8Q0W9H6P5YHDQ884HT6PP6B
view: royal-paper-6499
entry_type: intent
content_hash: 2MEXOZX6XQOGK5RKJ4HCA2BOVWTG534XQOKQYYXHLIBG354JGTKA
created_at: 2026-11-30T20:13:49.314210+00:00
updated_at: 2026-11-30T20:13:49.314210+00:00
---
:::why
Start Atomic's recorded-view review workflow directly from the view tree, creating a review intent and reading the CLI-generated HTML without leaving VS Code.
:::

:::acceptance-criterion{#01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1 status=met verifiedBy="Atomic review service/host tests, Chrome sandbox smoke and TypeScript compiler" evidence="npm run test:atomic: 142 pass; npm run typecheck: passed; bun run build:extension:main: passed; atomicReviewBrowserSmoke.mjs passed with real CLI-exported HTML; publishViewReview created a review intent and exported 236839-byte HTML in a disposable repository using the explicitly selected development CLI/library directory. Actual VS Code/Electron remains untested. Full npm test: 232 pass, one unrelated packaging failure from existing invalid/extraneous installed dependencies."}
Right-clicking a valid Atomic view offers Review, creates its review intent through the supported publisher, and displays the generated offline HTML in an isolated webview. Tests cover exact selection, errors, workspace trust and isolation; extension types and build pass.
:::

:::task{#01M8Q0W9H6P5YHDQ884HT6PP6B-1 status=done criteria=01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1}
Inspect nodeatomic and CLI review contracts, implement trusted host-side publishing and isolated HTML display, contribute the view context menu, and add tests and documentation.
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=src/atomic/review.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=package.json}
::file-ref{path=scripts/atomicReview.test.mjs}
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
::file-ref{path=scripts/atomicReviewHost.test.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
::file-ref{path=README.md}
:::

:::scope-in
View-tree Review command, host-side review publishing and HTML rendering, focused tests and documentation.
:::

:::scope-out
No automatic approval, signing, reviewer grants, pushing, inserting, source recording or sibling nodeatomic/native contract changes.
:::

:::constraint
Preserve existing work and select the explicit view without switching it. nodeatomic generateReview is read-only and cannot create intents or render HTML; use the matching installed CLI publisher explicitly, never as a native-operation fallback. Require workspace trust and isolate report scripts from host capabilities.
:::
