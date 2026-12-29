---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::61
priority: medium
project: CATA
seq: 61
status: needs-review
title: Expand standalone Atomic UI Kit across nine component families
uid: 01MASDS9JYP4ZFQKHA489A3MY9
view: feral-truth-0d57
entry_type: intent
content_hash: FZVHF2JBE5DJV4LQVIUPJYNRYH4D2D5HD3UZ2RGZS57YTGZTF3QQ
created_at: 2026-12-26T15:04:47.027803+00:00
updated_at: 2026-12-26T15:04:47.027803+00:00
---
:::why
Developers and agents need reusable review, change and intent interfaces without depending on Sherpa or reimplementing the same patterns.
:::

:::acceptance-criterion{#01MASDS9JYP4ZFQKHA489A3MY9-ac-1 status=met verifiedBy="npm test, build, test:browser and clean tarball installs" evidence="33 tests passed. Chromium exercised keyboard tabs, graph selection and panning, diff navigation, controls and AI replay at 360/1200/1920. Package exports 39 React components, 19 catalog entries, recipes and skill. React-only and extended consumer rendered separately."}
The standalone kit exports the requested families and three compositions, ships validated agent examples and a skill, and passes tests, typed build and browser interaction checks.
:::

:::task{#01MASDS9JYP4ZFQKHA489A3MY9-1 status=done criteria=01MASDS9JYP4ZFQKHA489A3MY9-ac-1}
Parallelize foundations, primitives, data, visualization, graph, code and governance modules. Integrate dashboard compositions, catalog, recipes, demo and package tests. File references are relative to the external kit.
::file-ref{path=src/index.tsx}
::file-ref{path=src/catalog.ts}
::file-ref{path=src/json-render.tsx}
::file-ref{path=examples/main.tsx}
:::

:::scope-in
Standalone /Users/leefaus/Runnables/design/atomic-ui-kit only.
:::

:::scope-out
No publishing, repository mutations from controls, verification engine, editor integration or live providers. Syntax coloring is lexical, not parsing. Agent reports exclude arbitrary actions and authority-bearing controls.
:::

:::constraint
Preserve prior APIs, scoped CSS, theme contrast, keyboard navigation, safe text rendering and incomplete data states.
:::
