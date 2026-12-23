---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::23
priority: medium
project: CATA
seq: 23
status: needs-review
title: Highlight jumped review line range clearly in VS Code diff and editor
uid: 01MA3NA91EGMT6JRRW0RDMJBVE
view: feral-truth-0d57
entry_type: intent
content_hash: 7XRBYFKLMA453EYFZXW65JGBSLIX56RWAJHTNBEUAKIPJ2LLS3YQ
created_at: 2026-12-18T04:10:55.822044+00:00
updated_at: 2026-12-18T04:10:55.822044+00:00
---
:::why
When clicking a Call-Flow node, anomaly, or finding on a newly added (or heavily modified) file, VS Code paints the entire added pane green (`diffEditor.insertedTextBackground`), making a bare zero-width cursor selection virtually invisible against the green background. Applying a high-contrast Atomic accent `TextEditorDecorationType` across the exact `startLine..endLine` range and centering it in view makes the jumped target unmistakably visible over full-file green/red diffs.
:::

:::acceptance-criterion{#01MA3NA91EGMT6JRRW0RDMJBVE-ac-1 status=met verifiedBy="bun test scripts/atomicReviewDashboard.test.mjs & npm run test:atomic:review:browser" evidence="Unit tests verified isReviewRequest accepts valid endLine >= line and rejects endLine < line / floats; Chromium smoke confirmed CallFlowGraph node click emits review/openLocation with line: 1 and endLine: 14."}
`review/openLocation` supports optional `endLine` (strictly validated as `>= line` in `isReviewRequest`), and all review jump handlers (`CallFlowGraph`, `SlopTriage`, `ImpactResults`) pass the exact `startLine..endLine` range when available.
:::

:::acceptance-criterion{#01MA3NA91EGMT6JRRW0RDMJBVE-ac-2 status=met verifiedBy="npm run typecheck & src/atomic/diffEditor.ts inspection" evidence="AtomicDiffEditor.highlight applies a reusable whole-line TextEditorDecorationType (rgba(255,10,140,0.24) background, 4px #ff0a8c left border, #ff0a8c overview ruler), reveals InCenter, handles async visible-editor attachment, clears prior decorations, and disposes cleanly."}
`AtomicDiffEditor` and `openReviewLocation` apply a high-contrast Atomic pink whole-line `TextEditorDecorationType` (`rgba(255, 10, 140, 0.22)` background, `3px` left `#ff0a8c` border, `#ff0a8c` overview ruler marker) over the exact `line..endLine` range, reveal it centered in the target editor, clear prior focus decorations on subsequent jumps, and dispose cleanly.
:::

:::acceptance-criterion{#01MA3NA91EGMT6JRRW0RDMJBVE-ac-3 status=met verifiedBy="npm run typecheck && bun test && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Typecheck, 33/33 review tests, Chromium browser smoke, and universal VSIX packaging/verification all passed, outputting releases/atomic-sherpa-0.2.0.vsix (5.99 MB, 125 files)."}
`npm run typecheck`, review unit tests, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass and produce an updated `releases/atomic-sherpa-0.2.0.vsix`.
:::

:::task{#01MA3NA91EGMT6JRRW0RDMJBVE-1 status=done criteria=01MA3NA91EGMT6JRRW0RDMJBVE-ac-1}
Extend `review/openLocation` in `src/shared/review.ts` and webview click handlers to carry optional `endLine` with strict validation (`endLine >= line`).
::file-ref{path=src/shared/review.ts}
::file-ref{path=webview/src/review/ReviewApp.tsx}
::file-ref{path=webview/src/review/SourceReviewSurface.tsx}
::file-ref{path=webview/src/review/SourceReviewAnalysis.tsx}
::file-ref{path=webview/src/review/visuals/CallFlowGraph.tsx}
::file-ref{path=webview/src/review/visuals/SlopTriage.tsx}
:::

:::task{#01MA3NA91EGMT6JRRW0RDMJBVE-2 status=done criteria=01MA3NA91EGMT6JRRW0RDMJBVE-ac-2}
Add Atomic pink range decoration and centered reveal in `src/atomic/diffEditor.ts`, `src/atomic/reviewPanel.ts`, and `src/atomic/sourceControl.ts` for both recorded diff editors and fallback workspace text editors.
::file-ref{path=src/atomic/diffEditor.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01MA3NA91EGMT6JRRW0RDMJBVE-3 status=done criteria=01MA3NA91EGMT6JRRW0RDMJBVE-ac-3}
Add unit and browser smoke assertions for `endLine` validation and emission, then verify and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Range-aware `review/openLocation` (`line`, optional `endLine`), Atomic focus decoration & centered reveal in `AtomicDiffEditor` and `openReviewLocation`, unit/browser tests, and VSIX repackaging.
:::

:::scope-out
No modification to VS Code user theme settings or `diffEditor.insertedTextBackground` workspace configuration; no alteration of previously attested intent `CATA::continuouslee::22`.
:::

:::constraint
Decorations must use a single reusable `TextEditorDecorationType` that is cleared on subsequent jumps and disposed with `AtomicDiffEditor` so no editor decorations leak. Strict `isReviewRequest` validation must reject `endLine < line`, non-integers, or unknown fields.
:::
