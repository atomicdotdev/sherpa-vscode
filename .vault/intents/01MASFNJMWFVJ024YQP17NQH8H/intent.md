---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::66
priority: high
project: CATA
seq: 66
status: needs-review
title: Port Sherpa interactive parent-child ProvenanceGraph with Transitive Reduction and bloomable relationships to atomic-ui-kit
uid: 01MASFNJMWFVJ024YQP17NQH8H
view: feral-truth-0d57
entry_type: intent
content_hash: 7E7EMWTEIGWDWMY5KOQH22XXU3LDUPWEZXUFNYF2B6YBY6ULARQA
created_at: 2026-12-26T15:42:30.598234+00:00
updated_at: 2026-12-26T15:42:30.598234+00:00
---
:::why
The current 3-node vertical `LineageGraph` in `@atomicdotdev/ui-kit` is too simple to showcase Atomic's real provenance story. Sherpa's interactive provenance graph (`webview/src/atomicIntentGraph.ts`) solves graph hairballs by showing a cycle-safe transitively reduced change DAG with parent-view → child-view hierarchy, click-to-bloom semantic relationships (intents, criteria, tasks, files, agents, memories), and a relationship-following inspector. Porting this as a zero-dependency React + SVG `ProvenanceGraph` component, adding it to the Vercel `json-render` catalog + test server scenarios + playground examples, gives developers and AI agents a first-class provenance graph.
:::

:::acceptance-criterion{#01MASFNJMWFVJ024YQP17NQH8H-ac-1 status=met verifiedBy="npm test (tests/provenance.test.tsx) & Chromium dark/light screenshots" evidence="Created src/provenance.tsx and provenance.css exporting computeTransitiveReduction and ProvenanceGraph (re-exported from src/graph.tsx and src/index.tsx, CSS imported in styles.css) with sticky PARENT VIEW -> CHILD VIEW swimlanes, cycle-safe Transitive Reduction vs Full graph toggle, centered click-to-bloom semantic bands, zoom/pan/reset, keyboard navigation, and relationship-following inspector." }
`/Users/leefaus/Runnables/design/atomic-ui-kit/src/provenance.tsx` and `provenance.css` export `computeTransitiveReduction` and `ProvenanceGraph` (re-exported from `src/graph.tsx` and `src/index.tsx`, CSS imported in `styles.css`) supporting parent-view → child-view swimlanes, cycle-safe Transitive Reduction (default) vs Full graph toggle, click-to-bloom semantic nodes around any selected change, pan/zoom/reset controls, keyboard navigation, dark/light `--au-*` token theming, and an interactive inspector with clickable parent/child and semantic relationship navigation.
:::

:::acceptance-criterion{#01MASFNJMWFVJ024YQP17NQH8H-ac-2 status=met verifiedBy="npm test (tests/provenance.test.tsx, tests/server.test.tsx) & npm run test:browser" evidence="Added ProvenanceGraph as the 20th validated component in src/catalog.ts and src/json-render.tsx; added examples/provenance.json (dev -> feral-truth-0d57 parent-child view DAG with 3 reduced shortcuts and 8 semantic entities), server/scenarios.ts provenance preset, Provenance graph playground tab + ChangeDashboard provenance support, and updated docs/graph.md, AGENTS.md, and skills/atomic-ui/SKILL.md." }
`src/catalog.ts` and `src/json-render.tsx` expose `ProvenanceGraph` as the 20th validated agent-selectable component (validating unique node IDs, valid edge endpoints, nullish optional fields, and strict object shapes); `examples/provenance.json`, `server/scenarios.ts`, `examples/dashboards.tsx`, `examples/main.tsx`, `docs/graph.md`, and `skills/atomic-ui/SKILL.md` showcase a rich parent-view → child-view provenance graph example in both the playground (`Provenance` tab + `Change` dashboard) and the live `/api/chat` test server (`Provenance graph` preset chip).
:::

:::acceptance-criterion{#01MASFNJMWFVJ024YQP17NQH8H-ac-3 status=met verifiedBy="npm run build && npm test (44 pass) && npm run test:browser & dark/light screenshot inspection" evidence="Added tests/provenance.test.tsx (4 tests), updated tests/server.test.tsx and tests/browser.mjs, visually inspected au-provenance-dark2.png and au-provenance-light2.png in Chromium, and passed npm run build (0 warnings), npm test (44/44 pass), and npm run test:browser." }
Unit tests (`tests/provenance.test.tsx`), updated server/integration tests (`tests/server.test.tsx`, `tests/integration.test.tsx`), and Chromium browser tests (`tests/browser.mjs`) verify transitive reduction edge elimination, parent/child view lanes, click-to-bloom node expansion, mode switching, inspector traversal, catalog validation, and 360px/1200px/1920px dark/light responsive layout with visually inspected screenshots; `npm test`, `npm run build`, and `npm run test:browser` all pass.
:::

:::task{#01MASFNJMWFVJ024YQP17NQH8H-1 status=done criteria=01MASFNJMWFVJ024YQP17NQH8H-ac-1}
Create `src/provenance.tsx` and `provenance.css` porting Sherpa's `computeTransitiveReduction`, parent/child view swimlane DAG layout, click-to-bloom semantic halo, zoom/pan/mode controls, and relationship-following inspector; wire exports into `src/graph.tsx`, `src/index.tsx`, and `styles.css`.
::file-ref{path=src/provenance.tsx}
::file-ref{path=provenance.css}
::file-ref{path=src/graph.tsx}
::file-ref{path=styles.css}
:::

:::task{#01MASFNJMWFVJ024YQP17NQH8H-2 status=done criteria=01MASFNJMWFVJ024YQP17NQH8H-ac-2}
Add `ProvenanceGraph` to `src/catalog.ts` and `src/json-render.tsx`, create `examples/provenance.json`, add the parent-child provenance scenario to `server/scenarios.ts`, wire the `Provenance` example + preset chip in `examples/main.tsx` and `examples/dashboards.tsx`, and update `docs/graph.md` and `skills/atomic-ui/SKILL.md`.
::file-ref{path=src/catalog.ts}
::file-ref{path=src/json-render.tsx}
::file-ref{path=examples/provenance.json}
::file-ref{path=server/scenarios.ts}
::file-ref{path=examples/main.tsx}
:::

:::task{#01MASFNJMWFVJ024YQP17NQH8H-3 status=done criteria=01MASFNJMWFVJ024YQP17NQH8H-ac-3}
Add `tests/provenance.test.tsx`, update `tests/server.test.tsx` and `tests/browser.mjs`, capture and visually inspect Chromium screenshots of the parent-child ProvenanceGraph in dark and light themes, and verify `npm test`, `npm run build`, and `npm run test:browser`.
::file-ref{path=tests/provenance.test.tsx}
::file-ref{path=tests/server.test.tsx}
::file-ref{path=tests/browser.mjs}
:::

:::scope-in
Portable `ProvenanceGraph` component with parent-child view lanes + Transitive Reduction + click-to-bloom relationships, catalog/json-render/server/playground integration, docs/skill updates, and automated + visual verification inside `/Users/leefaus/Runnables/design/atomic-ui-kit`.
:::

:::scope-out
No changes to `sherpa-vscode` source, no D3 runtime dependency, and no live repository/CLI access inside the UI kit.
:::

:::constraint
Use `--au-*` tokens only (full dark + light WCAG AA contrast), keep SSR (`renderToStaticMarkup`) safe with zero browser-only globals during render, and keep internal horizontal scrolling strictly inside the graph viewport at 360px–1920px.
:::
