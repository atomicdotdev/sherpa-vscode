---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::12
priority: medium
project: CATA
seq: 12
status: needs-review
title: Reshape change evidence webview around the provenance dashboard reference
uid: 01M8S0NGNGX3Q0FK0RXZ1185W7
view: brave-field-51dd
entry_type: intent
content_hash: UT7YBBEHYVBQRIKKWZPYHBVKAXRJAPEUEGBMEHUNQXFEPUS4SHOA
created_at: 2026-12-01T15:02:52.764616+00:00
updated_at: 2026-12-01T15:02:52.764616+00:00
---
:::why
The user supplied a compact dark provenance dashboard reference for the Atomic change webview. Reshape the existing continuous report into a prompt-to-change narrative with usage, activity, files/impact and trust panels while keeping the recorded evidence and safe navigation intact. This new design direction supersedes the previous presentation preference for a strictly linear no-card report, not its evidence or safety constraints.
:::

:::acceptance-criterion{#01M8S0NGNGX3Q0FK0RXZ1185W7-ac-1 status=met verifiedBy="focused renderer tests and Chromium visual inspection" evidence="Reference-led five-panel layout implemented; 7 new dashboard regressions cover hierarchy, recorded-kind grouping, raw chronology, safe file filtering/diffs, missing/multiple goals, unknown paths, untrusted text and stale controls. Desktop, 360px narrow and light-theme screenshots inspected; full ledger JSON and existing graph are retained; no native contract changes"}
The selected change matches the supplied hierarchy: compact breadcrumb/action header, recorded prompt or honestly labelled message fallback with causal chain, cost/attribution panel, expandable activity groups with raw ledger access, changed-file filtering and existing blast-radius graph, and a truthful trust panel. It remains responsive, keyboard accessible, theme-aware and CSP-safe without fabricated provenance, verification or line counts.
:::

:::acceptance-criterion{#01M8S0NGNGX3Q0FK0RXZ1185W7-ac-2 status=met verifiedBy="TypeScript, Bun, host doubles, Chromium and extracted VSIX verification" evidence="Typecheck, 74 focused tests and host/browser smokes passed; full suite 240 passed with 1 unrelated npm-list dependency failure. User-requested full package build succeeded with stale inherited runtime overrides removed. Universal 0.0.2 VSIX includes byte-identical current graph JS/CSS, extension and nodeatomic bundle; explicit extracted native smoke passed using the registered runtime. SHA-256 b294218cac723f5827720a781db1a26e409ff508205b770e7e546c13563e4fcc; no full-suite-green or editor-install claim"}
Typechecking, relevant unit/host and browser checks pass. Existing diff/intent/attestation/graph actions retain owner/view/hash fences, ledger chronology and unknown/partial states. Browser coverage verifies the new hierarchy at desktop and narrow widths; the extension graph assets build successfully.
:::

:::task{#01M8S0NGNGX3Q0FK0RXZ1185W7-1 status=done criteria=01M8S0NGNGX3Q0FK0RXZ1185W7-ac-1}
Implement the reference-led dashboard using existing bounded evidence DTOs; derive display groupings only from recorded node kinds, preserve raw evidence, exact usage accounting and explicit missing-data labels.
::file-ref{path=webview/src/atomicGraphView.ts}
::file-ref{path=webview/src/atomicGraph.css}
::file-ref{path=webview/src/changeNarrative.ts}
:::

:::task{#01M8S0NGNGX3Q0FK0RXZ1185W7-2 status=done criteria=01M8S0NGNGX3Q0FK0RXZ1185W7-ac-2}
Update focused renderer/browser regressions for the new presentation and validate real interactions, escaping, trust semantics and narrow layouts; build the graph and extension assets.
::file-ref{path=scripts/atomicEvidence.test.mjs}
::file-ref{path=scripts/atomicGraphSmoke.mjs}
::file-ref{path=scripts/atomicChangeDashboard.test.mjs}
::file-ref{path=scripts/atomicDraftView.test.mjs}
:::

:::scope-in
Sherpa Atomic change-detail webview layout/styles, small presentation helpers where needed, renderer and browser regressions, built graph/extension validation and user-requested local universal VSIX packaging. Preserve the existing native contract and service boundary.
:::

:::scope-out
Atomic producer or nodeatomic contracts, native installation, review publication semantics, source-control mutations, independent verification/signing/SHACL implementations, unrelated editor surfaces, public release or Marketplace publication.
:::

:::constraint
Never infer governing intent from shared paths or claim signatures/conformance were verified from a recorded command. Do not invent prompt, summary, phases, decision text, elapsed time, costs or line counts. Label UI groupings as presentation-only, retain raw ledger chronology, unknown/partial coverage and precision-safe usage. Render untrusted data as text; no inline-script CSP relaxation, external fonts/assets or stale-action bypasses. Respect existing user changes.
:::

## Review evidence and limitations

Reference layout: compact breadcrumb/date/author header with Raw ledger and Open change graph actions; request or clearly labelled change-message fallback and evidence chain beside exact recorded usage; activity, file/impact and trust cards beneath. Contiguous groups follow actual recorded kinds and preserve ledger boundaries/order; the last actually recorded decision is shown only when available. Unknown paths/costs/goals and missing/multiple governors remain explicit. Trust remains verification-incomplete: this query does not verify change signatures, SHACL, signer trust or human approval.

Validation commands: npm run typecheck; bun test scripts/atomicChangeDashboard.test.mjs scripts/atomicDraftView.test.mjs scripts/atomicChangeMetadata.test.mjs scripts/atomicPlanContext.test.mjs scripts/atomicEvidence.test.mjs scripts/atomicBlastRadius.test.mjs (74 passed); npm run test:atomic:graph (graph build, view/diff host checks and browser smoke passed); bun run build:extension:main passed. Browser smoke also passed with screenshot output and light-theme/reduced-motion/360px keyboard checks. Screenshot evidence: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-change-dashboard.png, atomic-change-dashboard-narrow.png and atomic-change-dashboard-light.png.

Full npm test: 241 tests, 240 passed, 1 failed. The failure is scripts/universalVsix.test.mjs's source-manifest/packaged-icon test: VSCE invokes npm list, which reports ELSPROBLEMS for existing invalid/extraneous installed dependencies (including nodeatomic and @lezer/highlight). Dependencies, lockfile, runtime installation and unrelated review-publication behavior were not changed. Full output: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-dashboard-full-tests.log. The initial UI pass rebuilt graph and extension-main assets; the following user-requested packaging pass produced the new VSIX.

## Local VSIX build follow-up

On the user's explicit request, reran the full build/package pipeline without changing the manifest version. The first attempt inherited the obsolete ATOMIC_RUNTIME_DIR=local-0.20.0-20261025 and correctly failed its contract check. The successful command was env -u ATOMIC_RUNTIME_DIR -u LIBATOMIC_ADDON -u ATOMIC_BIN npm run package:vsix; no runtime configuration or compatibility check was changed.

Artifact: /Users/leefaus/Projects/sherpa-vscode/releases/atomic-sherpa-0.0.2.vsix (112 entries, 5.88 MB). SHA-256: b294218cac723f5827720a781db1a26e409ff508205b770e7e546c13563e4fcc. Universal archive verification passed with no native binaries/platform target. Explicit verifyUniversalVsix(..., {native:true}) passed with all runtime overrides removed, loading the registered native runtime from the extracted consumer. Independently compared archived atomic-graph.js, atomic-graph.css, extension.js and nodeatomic/index.mjs bytes to the freshly built dist files; all matched. No installation, publishing, dependency repair or version bump was performed.
