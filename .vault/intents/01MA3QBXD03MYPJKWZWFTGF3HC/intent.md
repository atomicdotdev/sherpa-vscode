---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::28
priority: medium
project: CATA
seq: 28
status: needs-review
title: Replace noisy pink line wash with clean left rail and direct view for added files
uid: 01MA3QBXD03MYPJKWZWFTGF3HC
view: feral-truth-0d57
entry_type: intent
content_hash: 7YDA3OMLCNMTYJBEPOADRJ4N7YWZJTSKEKGD7MSCHLMDVOUNLH6Q
created_at: 2026-12-18T04:44:50.955337+00:00
updated_at: 2026-12-18T04:44:50.955337+00:00
---
:::why
Applying a whole-line pink background wash and top/bottom border (`1px 0 1px 4px`) to every line of a multi-line function draws horizontal stripes across every line and blends with VS Code's green diff background into unreadable muddy haze. Similarly, opening a newly added file (empty `before`) inside `vscode.diff` paints the entire file hazy green next to an empty striped left pane. Opening added files directly as a clean read-only recorded document and marking jumped ranges with only a sleek 3px vertical left rail plus a subtle end-of-line tag on the start line keeps syntax highlighting 100% crisp and readable.
:::

:::acceptance-criterion{#01MA3QBXD03MYPJKWZWFTGF3HC-ac-1 status=met verifiedBy="npm run typecheck & bun scripts/atomicDiffHostSmoke.mjs" evidence="AtomicDiffEditor.highlight applies only a 3px left border rail (borderWidth '0 0 0 3px', #ff0a8c, overview ruler) with zero backgroundColor and zero top/bottom borders, plus a single start-line end-of-line tag (● L<start>–<end>)."}
`AtomicDiffEditor.highlight` uses zero background wash and zero horizontal top/bottom borders: it applies only a continuous `3px` vertical left border rail (`0 0 0 3px solid #ff0a8c`, plus `#ff0a8c` overview ruler mark) over `startLine..endLine`, plus a single clean end-of-line `after` tag on `startLine` (`● L<start>–<end>` or `● L<start>`), leaving code text and syntax highlighting completely unobstructed.
:::

:::acceptance-criterion{#01MA3QBXD03MYPJKWZWFTGF3HC-ac-2 status=met verifiedBy="bun scripts/atomicDiffHostSmoke.mjs & npm run typecheck" evidence="AtomicDiffEditor.open detects addedSingleView (!workingFile && line !== undefined && diff.before === '' && diff.after !== '') and opens the recorded after snapshot directly via showTextDocument while modified/deleted files and non-jump diffs remain side-by-side vscode.diff."}
When jumping to a line in a newly added recorded file (`diff.before === '' && diff.after !== ''`), `AtomicDiffEditor.change` opens the recorded `after` document directly via `vscode.window.showTextDocument` (eliminating the empty striped left pane and full-file hazy green diff wash), while modified/deleted files still open in side-by-side `vscode.diff`.
:::

:::acceptance-criterion{#01MA3QBXD03MYPJKWZWFTGF3HC-ac-3 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun scripts/atomicDiffHostSmoke.mjs && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="All gates passed (208/208 Atomic tests, native diff host smoke, Chromium browser smoke, universal VSIX releases/atomic-sherpa-0.2.0.vsix)."}
`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass cleanly and output an updated `releases/atomic-sherpa-0.2.0.vsix`.
:::

:::task{#01MA3QBXD03MYPJKWZWFTGF3HC-1 status=done criteria=01MA3QBXD03MYPJKWZWFTGF3HC-ac-1}
Replace the whole-line background/top-bottom border decoration in `src/atomic/diffEditor.ts` with a clean `0 0 0 3px` vertical left rail decoration plus a single start-line end-of-line badge (`● L…`) and clean disposal.
::file-ref{path=src/atomic/diffEditor.ts}
:::

:::task{#01MA3QBXD03MYPJKWZWFTGF3HC-2 status=done criteria=01MA3QBXD03MYPJKWZWFTGF3HC-ac-2}
Open newly added recorded files (`!diff.before && !!diff.after`) directly via `vscode.window.showTextDocument` on line jump in `src/atomic/diffEditor.ts` so reviewers see clean syntax highlighting without a full-file green diff wash.
::file-ref{path=src/atomic/diffEditor.ts}
:::

:::scope-in
`src/atomic/diffEditor.ts` focus decoration styling and direct read-only view for newly added files on review line jump, plus VSIX repackage.
:::

:::scope-out
No changes to `workingCopy` diffs, webview CSS, or non-jump graph diff behavior (when `line` is undefined, `change()` still opens `vscode.diff` as before).
:::

:::constraint
Never paint a background wash or top/bottom borders across multi-line ranges; dispose all `TextEditorDecorationType` instances on `AtomicDiffEditor.dispose()`.
:::
