---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::34
priority: medium
project: CATA
seq: 34
status: needs-review
title: Format structured JSON provenance details as readable text in Change dashboard
uid: 01MA3V4DN9GE47CHHX0GVRY70A
view: feral-truth-0d57
entry_type: intent
content_hash: 6GGVMLG2FQRVNGO3YIHP6JYNZ6MS7KIRXSNYIAVZ2YO2ONGHTHXQ
created_at: 2026-12-18T05:50:55.712918+00:00
updated_at: 2026-12-18T05:50:55.712918+00:00
---
:::why
Provenance ledger details frequently arrive as JSON-encoded objects such as `{"output_summary":"..."}`, `{"reasoning_text":"...","reasoning_duration_ms":8948}`, or `{"target":"src","tool":"read"}`. Displaying the raw JSON string with literal `\n` and `\"` escapes makes journey step details and recorded decisions hard to read. Formatting recognized JSON text fields and structured key-value objects into clean unescaped plain text makes every detail immediately legible while keeping exact raw JSON available in the Raw ledger disclosure.
:::

:::acceptance-criterion{#01MA3V4DN9GE47CHHX0GVRY70A-ac-1 status=met verifiedBy="bun test scripts/atomicChangeDashboard.test.mjs" evidence="actionDetail unescapes and renders output_summary, reasoning_text, output/summary/message/text/content, target/tool, command, path, files, and generic JSON objects as clean plain text inserted strictly via textContent."}
`actionDetail` in `webview/src/atomicGraphView.ts` formats JSON objects containing `output_summary`, `reasoning_text`, `output`, `summary`, `message`, `text`, `content`, `target`/`tool`, `command`, `path`, `files`, or generic key-value fields into clean unescaped human-readable plain text (rendering actual newlines and unescaped quotes via safe `textContent`, never `innerHTML`).
:::

:::acceptance-criterion{#01MA3V4DN9GE47CHHX0GVRY70A-ac-2 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All 7 verification gates passed (8/8 ChangeDashboard tests including JSON detail rendering, 208/208 Atomic tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
Unit tests in `scripts/atomicChangeDashboard.test.mjs` verify JSON detail formatting (including `output_summary` with escaped newlines/quotes, `reasoning_text`, `target`/`tool`, generic objects, and XSS inertness), and `npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MA3V4DN9GE47CHHX0GVRY70A-1 status=done criteria=01MA3V4DN9GE47CHHX0GVRY70A-ac-1}
Enhance and export `actionDetail` in `webview/src/atomicGraphView.ts` to format structured JSON provenance details as clean unescaped text while preserving plain-text fallback and raw ledger JSON.
::file-ref{path=webview/src/atomicGraphView.ts}
:::

:::task{#01MA3V4DN9GE47CHHX0GVRY70A-2 status=done criteria=01MA3V4DN9GE47CHHX0GVRY70A-ac-2}
Add unit tests for JSON detail text rendering in `scripts/atomicChangeDashboard.test.mjs`, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
:::

:::scope-in
`actionDetail` JSON-to-text formatting in `webview/src/atomicGraphView.ts`, unit tests in `scripts/atomicChangeDashboard.test.mjs`, and VSIX repackage.
:::

:::scope-out
No changes to exact raw JSON preserved inside the Raw ledger (`Exact recorded ledger JSON`) disclosure; no HTML rendering of untrusted text (strict `textContent` only).
:::

:::constraint
All formatted output must be inserted strictly via `textContent` (never `innerHTML`) so `<skill_content>`, `<script>`, or other angle-bracket strings remain completely inert.
:::
