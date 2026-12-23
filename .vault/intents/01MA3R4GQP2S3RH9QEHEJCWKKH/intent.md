---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::29
priority: medium
project: CATA
seq: 29
status: needs-review
title: Use native file URI for review diff/editor jumps when recorded bytes match workspace
uid: 01MA3R4GQP2S3RH9QEHEJCWKKH
view: feral-truth-0d57
entry_type: intent
content_hash: NQX7GHCSCW5GOTGE56BFDNB7LFA54PBH3W7J7WXPQIUATXU65DLA
created_at: 2026-12-18T04:59:30.378198+00:00
updated_at: 2026-12-18T04:59:30.378198+00:00
---
:::why
Opening both sides of a review diff as virtual `atomic-diff://` URIs prevents TypeScript, Rust, and other language servers from attaching to the right pane, breaking native VS Code IDE features like Cmd-click Go to Definition, hover types, and Find References. Additionally, custom pink editor decorations fight VS Code's native diff styling. Using the real `file://` workspace URI on the right pane whenever on-disk bytes match the recorded `after` bytes (and opening newly added files directly as real `file://` documents) restores 100% native VS Code diff and IDE behavior without sacrificing recorded-evidence integrity.
:::

:::acceptance-criterion{#01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1 status=met verifiedBy="npm run typecheck & bun scripts/atomicDiffHostSmoke.mjs" evidence="openReviewLocation verifies lstat/realpath containment and exact UTF-8 equality with diff.after, passing vscode.Uri.file(canonical) to AtomicDiffEditor.change so modified files open native vscode.diff(before, file://) and added files open file:// directly, falling back to atomic-diff:// when disk differs."}
When `openReviewLocation` in `src/atomic/sourceControl.ts` opens a recorded file diff whose realpath-verified workspace file matches `diff.after` byte-for-byte, `AtomicDiffEditor.change` binds the real `file://` workspace URI on the right pane of `vscode.diff` (or opens it directly via `showTextDocument` for newly added files where `diff.before === ''`), restoring native Cmd-click Go to Definition and language-server support. When disk bytes differ or the file is absent, it safely falls back to the immutable `atomic-diff://` snapshot.
:::

:::acceptance-criterion{#01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2 status=met verifiedBy="src/atomic/diffEditor.ts inspection & npm run typecheck" evidence="All TextEditorDecorationType instances removed from AtomicDiffEditor; reveal() sets native vscode.Selection and calls revealRange(range, InCenter)."}
All custom pink `TextEditorDecorationType` overlays/rails/tags are removed from `src/atomic/diffEditor.ts`; jumped locations rely solely on VS Code's native selection and centered `revealRange` so diffs look and behave like native VS Code diffs.
:::

:::acceptance-criterion{#01MA3R4GQP2S3RH9QEHEJCWKKH-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun scripts/atomicDiffHostSmoke.mjs && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All gates passed (208/208 Atomic tests, native diff host smoke, Chromium browser smoke, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `bun scripts/atomicDiffHostSmoke.mjs`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.
:::

:::task{#01MA3R4GQP2S3RH9QEHEJCWKKH-1 status=done criteria=01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1}
Update `openReviewLocation` in `src/atomic/sourceControl.ts` to resolve and byte-verify the workspace file against `diff.after` and pass its `vscode.Uri` to `AtomicDiffEditor.change`.
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MA3R4GQP2S3RH9QEHEJCWKKH-2 status=done criteria=01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2}
Remove custom pink decorations from `src/atomic/diffEditor.ts`, support passing the verified `workingFile` URI on `change()`, open newly added files directly with `showTextDocument`, and reveal the native selection centered in view.
::file-ref{path=src/atomic/diffEditor.ts}
:::

:::scope-in
Native `file://` right-pane binding when recorded bytes match workspace in `src/atomic/sourceControl.ts` and `src/atomic/diffEditor.ts`, removal of custom pink decorations, verification, and VSIX repackage.
:::

:::scope-out
No mutation of user `settings.json` / `workbench.colorCustomizations`; no substitution of unverified or diverged working-copy bytes for historical recorded snapshots.
:::

:::constraint
Only pass a workspace `file://` URI as the recorded `after` pane when the file passes `lstat` (regular, non-symlink), `realpath` containment inside `owner.session.root`, and exact UTF-8 equality with `diff.after`.
:::
