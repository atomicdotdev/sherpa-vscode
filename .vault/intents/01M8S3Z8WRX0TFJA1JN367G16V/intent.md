---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::13
priority: medium
project: CATA
seq: 13
status: needs-review
title: Build a draft-view scoped review dashboard from native reports
uid: 01M8S3Z8WRX0TFJA1JN367G16V
view: brave-field-51dd
entry_type: intent
content_hash: N73DPEB5VZE4KVOMHIFC75B5SC3MC62NXDWJJ5BT53UGVNZO3RDQ
created_at: 2026-12-01T16:39:44.080059+00:00
updated_at: 2026-12-01T16:39:44.080059+00:00
---
:::why
The user supplied a revised review-dashboard reference and corrected its subject: reviews inspect a draft view, not an intent. Replace the publish-first HTML-wrapper flow with a read-only, explicitly draft-scoped native report dashboard. Intents are supporting conformance evidence, never invented review owners; inspection must not fail merely because no linked work is ready for publication.
:::

:::acceptance-criterion{#01M8S3Z8WRX0TFJA1JN367G16V-ac-1 status=met verifiedBy="reviewer-first dense-data renderer and Chromium checks" evidence="User-rejected linear presentation replaced: full-width responsive 3/2/1-column card layout, distinct semantic summary states, issue-prioritized compact audit cards, measured-first grouped metrics, reason-grouped gaps, searchable Code/Vault filename-folder rows and filtered criteria. Dense fixture reproduces 27 paths, 12 completed/78 skipped checks, 10 measured/80 unavailable observations and 187 criteria; screenshots under the user's dark-theme colors, normal/narrow/light layouts inspected. Native inspection/export/approval boundaries unchanged."}
Review Draft View generates the selected known draft's recorded snapshot in-process via nodeatomic, without CLI fallback, view switching or automatic publication. A reference-led dashboard presents Overview, Anti-slop, Conformance and Blast radius tabs, observed audit/metric coverage, findings, files and immutable source/state/membership pins; intents are context only. Missing/skipped/partial evidence and absent reviewer/approval data are explicit, not fabricated readiness.
:::

:::acceptance-criterion{#01M8S3Z8WRX0TFJA1JN367G16V-ac-2 status=met verifiedBy="TypeScript, 155 Atomic tests, dense Chromium workflow, native smoke and VSIX byte verification" evidence="Typecheck and 155 Atomic tests pass. Chromium asserts semantic color differences, actual grid-column changes at 1920/1270/1065/760/600/360 widths, bounded dense content, audit/path/criterion filtering, measured-first disclosure hierarchy, keyboard/CSP/export-only messaging and actual native finding priority. Vendored and packaged active/inactive native tests pass. Real version 0.0.3 VSIX rebuilt and verified, archived assets match dist, extracted native smoke passes. Full suite 253 passed with 1 unchanged root npm-list dependency-tree failure."}
Native report admission rejects malformed, oversized, mismatched-schema/view/scope payloads. Nonce-CSP rendering escapes all untrusted data, tabs and disclosures are keyboard responsive, and JSON export is limited to exact admitted snapshot bytes through a user-chosen host save dialog. Host trust/owner/selection checks survive async generation; targeted unit/host, browser and type checks pass and the extension builds.
:::

:::task{#01M8S3Z8WRX0TFJA1JN367G16V-1 status=done criteria=01M8S3Z8WRX0TFJA1JN367G16V-ac-1}
Project the native versioned view report into a bounded display model, implement the dashboard and wire the selected draft view action to read-only generation. Retain explicit legacy publication helpers but do not invoke them from inspection.
::file-ref{path=src/atomic/reviewSnapshot.ts}
::file-ref{path=src/atomic/reviewDashboard.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=src/atomic/reviewDashboardStyle.ts}
::file-ref{path=src/atomic/model.ts}
:::

:::task{#01M8S3Z8WRX0TFJA1JN367G16V-2 status=done criteria=01M8S3Z8WRX0TFJA1JN367G16V-ac-2}
Add parser/coverage/security and draft-boundary tests, verify UI interactions with Chromium and a real native temporary snapshot, document changed workflow and build the extension.
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
::file-ref{path=README.md}
::file-ref{path=scripts/atomicReviewNativeSmoke.mjs}
::file-ref{path=vendor/nodeatomic/NOTICE}
::file-ref{path=package.json}
::file-ref{path=.atomicignore}
:::

:::scope-in
Sherpa draft-view review dashboard, read-only report adapter, context menu/host routing, exact JSON export, tests, docs, extension build and local VSIX validation. Refresh the built vendored nodeatomic artifact to the already-implemented GenerateReview contract, record its provenance, align Atomic/Git ignore exceptions so the vendored build is recorded, and install only its declared protobufjs 8 runtime dependency locally with scripts disabled; do not repair the unrelated root dependency tree.
:::

:::task{#01M8S3Z8WRX0TFJA1JN367G16V-3 status=done criteria=01M8S3Z8WRX0TFJA1JN367G16V-ac-1}
Correct the user-rejected text-heavy layout: semantic status colors, adaptive full-width card layout, compact audit cards, measured-first grouped metrics with unavailable observations collapsed by reason, filtered/searchable filename/folder rows, and secondary conformance context rather than an overflowing permanent sidebar. Preserve every report fact and existing safety boundary.
::file-ref{path=src/atomic/reviewDashboard.ts}
::file-ref{path=src/atomic/reviewDashboardStyle.ts}
::file-ref{path=src/atomic/reviewPresentation.ts}
:::

:::task{#01M8S3Z8WRX0TFJA1JN367G16V-4 status=done criteria=01M8S3Z8WRX0TFJA1JN367G16V-ac-2}
Exercise realistic dense data (27 paths, 90 metrics including 80 unavailable observations, 187 criteria and multiple context intents) at wide, normal and narrow editor sizes. Verify local filtering/search/disclosures, visible density, semantic colors, keyboard/CSP/export guards, then rebuild and verify a fresh VSIX.
::file-ref{path=scripts/reviewDashboardFixture.mjs}
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
::file-ref{path=package.json}
::file-ref{path=package-lock.json}
::file-ref{path=CHANGELOG.md}
:::

:::scope-out
Producer/nodeatomic source or contract changes, native runtime installation, automatic review-intent creation, review approval/signing/reviewer assignment, intent mutation, application recording/switching/pushing, external analyzer execution, general/root dependency repair, unrelated change dashboard and public publication. Native recording/view switches are allowed only to provision disposable test repositories, never the reviewed user repository.
:::

:::constraint
Scope is the exact selected draft view and pinned recorded snapshot, never inferred intent ownership or working-copy files. Readiness/clean status must reflect actual completed checks and limitations; zero findings is not proof of clean unexecuted rules or acceptance. Preserve report pins and exact JSON bytes. Do not use the mockup's invented reviewers/intent-based subject or active signing affordance. Keep restrictive CSP, bounded projection, text escaping and a minimal export-only host message surface; respect unrelated changes.
:::

## Review evidence

The dashboard subject is the selected known Draft view and its native recorded state, membership hash and source reference. Existing explicit publication helpers remain tested but are no longer called by the tree command. No linked-needs-review precondition is imposed on inspection. Shared/unknown-scope views are excluded from the draft-review command, not silently coerced. Intent definitions appear only as conformance context; author declarations, native assessments, skipped rules and human approval remain separate. No sign/approve control is fabricated.

Admission preserves exact valid UTF-8 JSON bytes through a host string round-trip and SHA-256 anchor. Native envelope/snapshot/analysis/graph schemas and selected scope pins must agree; unsupported, mismatched, oversized and malformed reports fail closed. Payload bound 64 MiB, field bound 32 KiB, array bounds 65536 and visible table limits 200 with explicit notes. Raw source pins and unrendered native fields remain in the exact JSON export. Nonce-only script/style CSP; every native string escaped; no embedded native HTML, unsafe-inline/eval, command URIs or generic native/path bridge. Export only opens a user-chosen host save dialog and rechecks trust, owner validity and disposal.

Validation: npm run typecheck passed; npm run test:atomic passed 150 tests; 16 focused review tests passed; npm run test:atomic:review:browser passed with real native report JSON and desktop/360px/light/reduced-motion checks; npm run test:atomic:review:native and the same command with -- --packaged passed in Node. The real native tests use disposable repositories, include an actual recorded TypeScript empty-catch finding and empty conformance intent set, inspect active and inactive drafts, and compare unchanged database/dirty file bytes and working-copy view. Actual Catalyst/Electron host testing remains human work.

Full npm test: 249 tests, 248 passed, 1 failed. The only failure is the existing source-manifest/icon packaging test invoking npm list against root invalid/extraneous dependencies. Root node_modules and package-lock were not reinstalled/repaired. Log: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-review-full-tests.log.

Visual screenshots inspected: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-review-dashboard.png, atomic-review-dashboard-narrow.png and atomic-review-dashboard-light.png. A previous nonce policy persisted when the browser harness reused document.write for a second report; navigating to a new document resets CSP correctly without weakening the product policy.

## Vendored consumer and package handoff

The installed development link exposed GenerateReview but vendor/nodeatomic was still the older v0.22.0 artifact. Refreshed the vendor from the already-built nodeatomic@0.1.0 npm pack output (no Cargo or source regeneration). Artifact SHA-256 8a72b56e114ad32bf344141158a954b9d9a9fb9eedc35a38c4f00a7518fd5de9; descriptor 57dcfea85171b61fa59b772fe7b2b93a669e3b21d25ec14d44ce9a6cc6b9e7d2. NOTICE labels it a local development artifact with checkout and producer provenance, not an official published release. Updated installation guidance to remove the incorrect guaranteed v0.22.0 match. Added the same vendor/dist ignore exceptions already in .gitignore to .atomicignore so hooks record the required built consumer.

A direct vendored-native test exposed root protobufjs 7 resolving the protobufjs 8 generated codecs (reader.tag is not a function). Installed only vendor/nodeatomic's declared protobufjs@8.8.1 locally using --ignore-scripts --omit=dev --no-save --package-lock=false; those ignored dependencies do not ship. The vendored codec round-trip and real native tests now pass. Original vendor contents are preserved at /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/review-vendor.V5w9yU/previous-vendor.tar.gz.

Full package command env -u ATOMIC_RUNTIME_DIR -u LIBATOMIC_ADDON -u ATOMIC_BIN npm run package:vsix succeeded. Artifact releases/atomic-sherpa-0.0.2.vsix is 5.89 MB, 112 entries; SHA-256 5d8805b7ef2406b75adbb402d1b5b0368245e191410294d076393a5e84b7a94a. Universal contents/no-native validation and explicit extracted native smoke passed; archived extension.js, nodeatomic/index.mjs and graph JS/CSS were byte-compared with the current build. Previous change-dashboard VSIX preserved in the same temporary backup directory. No version bump, editor installation, native installation or public publication was performed.

## User-rejected initial presentation and reviewer-workflow correction

The user explicitly rejected the initial dashboard after running it on a 27-path draft: weak color use, a non-responsive fixed-width report, a wrapping metadata path wall, and 90 raw metric observations (80 unavailable) drowning the actual measurements. The earlier small-fixture/browser pass above was insufficient evidence of usability. It did not constitute human visual acceptance. Reopened this intent and its acceptance criteria for the correction rather than treating the complaint as a separate completed feature.

Replaced the linear audit/metric report and permanent context sidebar with a fluid reviewer workspace. Green, amber, red, purple, cyan and pink have distinct state/navigation roles; current host background/foreground remain theme-aware. Wide editors get three content columns, normal editors two, narrow editors one. Summary controls point to findings/checks/gaps/criteria, while overview audit cards prioritize actual findings/errors or otherwise completed checks. All/With checks/Not run filters retain the remaining rules; red errors are never hidden behind the default completed filter. No automated approval or threshold claim was added.

Metrics show grouped measured values/ranges and exact observation counts first. Repeated unavailable/not-applicable observations are grouped by reason with the original observations behind disclosures; zero remains a valid measurement, never substituted for unavailable. Recorded paths use source-first filename/folder rows, Code & other/Vault/All filters, local search and a bounded scroller. Full paths expand explicitly; this does not pretend to open a diff unsupported by the snapshot API. Intent context/pass/diagnostic text is secondary. Criteria are searchable/status-filtered in a bounded pane. The native JSON and report pins remain unchanged and complete for exact export; local limits remain visible.

Validation uses a dense fixture matching the reported workload: 27 paths (9 Code & other, 18 Vault), 90 rule checks (12 completed, 78 skipped), 90 metric observations (10 measured, 80 unavailable grouped into two reasons), six context intents and 187 criteria. Chromium now checks actual three/two/one grid-column changes at 1920/1270/1065/760/600/360 pixels, bounded card heights, distinct semantic colors under the user's dark-theme palette, grouped gaps, file/criterion search and filters, evidence disclosures, keyboard/CSP/export-only boundaries, light theme and reduced motion. It additionally renders the actual native report/finding case. Screenshots inspected: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-review-reworked.png, atomic-review-reworked-normal.png, atomic-review-reworked-narrow.png and atomic-review-reworked-light.png.

Final checks: npm run test:atomic passed 155 tests; typecheck passed; browser dense-data workflow passed; real active/inactive native review tests passed with both vendored and bundled consumers, preserving database/dirty-file bytes and working-copy selection. Full npm test now reports 253 passed and the same one root npm-list dependency-tree packaging-test failure; no general dependency repair was attempted. Full output: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-review-reworked-tests.log.

Built a real manifest/lockfile version 0.0.3 and added a dated changelog entry. An existing file named atomic-sherpa-0.0.3.vsix actually contained version 0.0.2; preserved and byte-compared it at /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/review-vendor.V5w9yU/previous-named-0.0.3-internal-0.0.2.vsix before writing the new package. New artifact: releases/atomic-sherpa-0.0.3.vsix, 5.89 MB, 112 entries, SHA-256 83d41e9a9a07dbbbeefc85db357bd2c1f6f49dad35289afdc81d6e2b18db0ab8. Verified actual internal version 0.0.3, no native/platform target, explicit extracted native smoke and exact archived current extension/consumer/graph asset bytes. No editor installation, native installation or public publication was performed. Human Catalyst visual acceptance remains pending.
