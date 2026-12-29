---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::69
priority: high
project: CATA
seq: 69
status: needs-review
title: Integrate Pierre OSS coding view libraries into atomic-ui-kit code components
uid: 01MASJRNP3MB6Y25DZ1G57DQKJ
view: feral-truth-0d57
entry_type: intent
content_hash: NHOPNINQKQJCCGBOSW3OGSQ2MG27R36CYWEJQNGGMHKWGZVU2TGQ
created_at: 2026-12-26T16:33:55.281020+00:00
updated_at: 2026-12-26T16:33:55.281020+00:00
---
:::why
The kit's hand-rolled `CodeReview` / `DiffViewer` covers basic annotated lines, but production coding views need Shiki multi-language syntax highlighting, split and unified diff layouts, intra-line word diffs, line annotations, and virtualized path-first file trees with search and git-status badges. Integrating Pierre's open-source `@pierre/diffs` and `@pierre/trees` behind a clean, theme-synced `@atomicdotdev/ui-kit/pierre` entry point delivers IDE-grade coding views while keeping core `@atomicdotdev/ui-kit` optional-peer clean.
:::

:::acceptance-criterion{#01MASJRNP3MB6Y25DZ1G57DQKJ-ac-1 status=met verifiedBy="npm run build & package.json inspection" evidence="Installed @pierre/diffs@1.7.3 and @pierre/trees@1.5.0 as devDependencies and declared them as optional peerDependencies in package.json; exported ./pierre (./dist/pierre.js) and imported pierre.css from styles.css." }
`package.json` declares `@pierre/diffs` and `@pierre/trees` as optional `peerDependencies` (and `devDependencies` for local dev/build/testing) and exports `./pierre` (`./dist/pierre.js`) alongside `./styles.css` importing `pierre.css`.
:::

:::acceptance-criterion{#01MASJRNP3MB6Y25DZ1G57DQKJ-ac-2 status=met verifiedBy="npm test (tests/pierre.test.tsx) & Chromium dark/light screenshots" evidence="Created src/pierre.tsx and pierre.css exporting PierreFileTree, PierreDiffViewer, PierreFileViewer, PierreCodeWorkbench, and diffFileToFiles with live AtomicRoot data-theme synchronization (pierre-dark / pierre-light), dark-styled Shadow DOM tree search, Split/Unified/Wrap toggles, inline annotations, and SSR-safe fallback verified by renderToStaticMarkup." }
`src/pierre.tsx` and `pierre.css` export `PierreFileTree`, `PierreDiffViewer`, `PierreFileViewer`, `PierreCodeWorkbench`, and `diffFileToFiles` with dark/light theme synchronization (`pierre-dark` / `pierre-light`), Split vs Unified diff mode toggle, inline diff annotations, virtualized folder tree with file search and change-status indicators, and SSR-safe rendering (`renderToStaticMarkup` never throws).
:::

:::acceptance-criterion{#01MASJRNP3MB6Y25DZ1G57DQKJ-ac-3 status=met verifiedBy="npm run build && npm test (54 pass) && npm run test:browser & live screenshots" evidence="Added examples/pierreFiles.ts, Pierre code playground tab in examples/main.tsx, docs/pierre.md, README.md entry, tests/pierre.test.tsx, and Chromium checks in tests/browser.mjs; inspected au-pierre-dark2.png and au-pierre-light.png; all 54 tests, build, and browser suite passed." }
The playground (`examples/main.tsx`) includes a dedicated `Pierre code` tab showcasing `PierreCodeWorkbench` (multi-folder file tree + split/unified Shiki diffs + annotations + file viewer), `docs/pierre.md` and `README.md` document usage, `tests/pierre.test.tsx` and `tests/browser.mjs` verify SSR, theme switching, file selection, and Split/Unified diff rendering in Chromium (visually confirmed via dark/light screenshots); `npm run build`, `npm test`, and `npm run test:browser` all pass.
:::

:::task{#01MASJRNP3MB6Y25DZ1G57DQKJ-1 status=done criteria=01MASJRNP3MB6Y25DZ1G57DQKJ-ac-1}
Install `@pierre/diffs` and `@pierre/trees` in `/Users/leefaus/Runnables/design/atomic-ui-kit`, add optional `peerDependencies` and `./pierre` export in `package.json`, and inspect their exact React TypeScript exports.
::file-ref{path=package.json}
:::

:::task{#01MASJRNP3MB6Y25DZ1G57DQKJ-2 status=done criteria=01MASJRNP3MB6Y25DZ1G57DQKJ-ac-2}
Create `src/pierre.tsx` and `pierre.css` (imported from `styles.css`) implementing `PierreFileTree`, `PierreDiffViewer`, `PierreFileViewer`, `PierreCodeWorkbench`, and `diffFileToFiles` with Atomic `--au-*` chrome and automatic dark/light theme syncing.
::file-ref{path=src/pierre.tsx}
::file-ref{path=pierre.css}
::file-ref{path=styles.css}
:::

:::task{#01MASJRNP3MB6Y25DZ1G57DQKJ-3 status=done criteria=01MASJRNP3MB6Y25DZ1G57DQKJ-ac-3}
Add the `Pierre code` showcase tab in `examples/main.tsx`, write `docs/pierre.md`, update `README.md`, add `tests/pierre.test.tsx` and Chromium checks in `tests/browser.mjs`, visually inspect dark & light screenshots, and verify `npm run build`, `npm test`, and `npm run test:browser`.
::file-ref{path=examples/main.tsx}
::file-ref{path=docs/pierre.md}
::file-ref{path=tests/pierre.test.tsx}
::file-ref{path=tests/browser.mjs}
:::

:::scope-in
`@pierre/diffs` and `@pierre/trees` optional-peer integration (`@atomicdotdev/ui-kit/pierre`), playground `Pierre code` workbench, documentation, SSR/unit/Chromium verification in `/Users/leefaus/Runnables/design/atomic-ui-kit`.
:::

:::scope-out
No removal of zero-dependency `src/code.tsx` (`DiffViewer` / `CodeReview` / `SyntaxHighlight` stay intact for zero-peer consumers and `json-render`), no changes to `sherpa-vscode`, and no live filesystem editing or git mutations.
:::

:::constraint
Keep `@pierre/diffs` and `@pierre/trees` optional peers so core `@atomicdotdev/ui-kit` still works in React-only consumers without installing Pierre; ensure SSR (`renderToStaticMarkup`) never crashes when `window`/`customElements` are absent; maintain zero document-level horizontal overflow across 360px–1920px.
:::
