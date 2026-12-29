---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::64
priority: medium
project: CATA
seq: 64
status: needs-review
title: Clean up benign Rollup/Vite build warnings during atomic-ui-kit server startup
uid: 01MASF5WENT9W5GGTC61E0FP59
view: feral-truth-0d57
entry_type: intent
content_hash: PFDPVGE4YPRGKGRJW4XDXJFXSZJVINF5NT7LHCSWPXAKAJPRBNLQ
created_at: 2026-12-26T15:25:35.688546+00:00
updated_at: 2026-12-26T15:25:35.688546+00:00
---
:::why
Running `npm run start` in `/Users/leefaus/Runnables/design/atomic-ui-kit` triggers Vite's client bundle build before launching the server, which prints noisy Rollup warnings about `"use client"` directives (`MODULE_LEVEL_DIRECTIVE`), Zod v4 `@__PURE__` comments (`INVALID_ANNOTATION`), and `outDir` outside root (`emptyOutDir`), making normal startup look like a build failure. Configuring `emptyOutDir: true` and filtering only those benign known warnings in `examples/vite.config.ts` makes startup output clean while still surfacing genuine build warnings and errors.
:::

:::acceptance-criterion{#01MASF5WENT9W5GGTC61E0FP59-ac-1 status=met verifiedBy="npm run build" evidence="Updated examples/vite.config.ts with build.emptyOutDir: true and build.rollupOptions.onwarn filtering only 'use client' MODULE_LEVEL_DIRECTIVE and node_modules/zod INVALID_ANNOTATION warnings while forwarding all other warnings via warn(warning)." }
`examples/vite.config.ts` sets `build.emptyOutDir: true` and configures `build.rollupOptions.onwarn` to suppress only `"use client"` `MODULE_LEVEL_DIRECTIVE` warnings and `node_modules/zod` `INVALID_ANNOTATION` warnings while forwarding all other Rollup warnings unchanged.
:::

:::acceptance-criterion{#01MASF5WENT9W5GGTC61E0FP59-ac-2 status=met verifiedBy="npm run build && npm test && npm run test:browser" evidence="npm run build produced zero Rollup/Vite warnings (203 modules built in 632ms), npm test passed 40/40 tests, and npm run test:browser passed in Chromium." }
`npm run build`, `npm test`, and `npm run test:browser` in `/Users/leefaus/Runnables/design/atomic-ui-kit` complete cleanly with zero Rollup warnings and exit code 0.
:::

:::task{#01MASF5WENT9W5GGTC61E0FP59-1 status=done criteria=01MASF5WENT9W5GGTC61E0FP59-ac-1,01MASF5WENT9W5GGTC61E0FP59-ac-2}
Update `examples/vite.config.ts` to enable `emptyOutDir: true` and filter only the benign `"use client"` and `node_modules/zod` Rollup warnings, then verify `npm run build`, `npm test`, and `npm run test:browser`.
::file-ref{path=examples/vite.config.ts}
:::

:::scope-in
Vite build configuration in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/vite.config.ts`.
:::

:::scope-out
No removal of `"use client"` directives from library components (Next.js/RSC consumers need them) and no suppression of real Rollup/TypeScript errors or warnings.
:::

:::constraint
Keep `"use client"` intact in published `dist/` files and preserve all genuine Rollup warnings via `warn(warning)`.
:::
