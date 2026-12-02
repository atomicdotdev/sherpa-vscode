---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::14
kind: bug
priority: medium
project: CATA
seq: 14
status: needs-review
title: Reopen existing draft review evidence without creating duplicate review intents
uid: 01M8S8M77AH1A6X86ZSH77DR9C
view: brave-field-51dd
entry_type: intent
content_hash: VXI4B5NYJ6LI63NG6ZYDFEBVHSBWVRLTPY55PIRDUELGSZXATRHQ
created_at: 2026-12-01T17:49:16.455288+00:00
updated_at: 2026-12-01T17:49:16.455288+00:00
---
:::why
The user found five open review intents (DEMO::continuouslee::6–10) for the exact same draft state/membership in /Users/leefaus/Runnables/workshop/demo-1. Prior publisher deduplication used a changing report/subject hash; its reports recursively included earlier review checklists, doubling new checklist sizes from 6 to 96. Current read-only inspection avoids publication but does not reconnect the user to existing review work. Review must reopen the existing record and preserve its retained evidence/checklist, flagging stale pins rather than silently refreshing or creating another intent.
:::

:::acceptance-criterion{#01M8S8M77AH1A6X86ZSH77DR9C-ac-1 status=met verifiedBy="native review lookup tests, host workflow and actual demo-1 read-only regression" evidence="Native manifest review/status and stored frontmatter identity checked; structured subject references parsed outside code fences; retained project/view/report consistency gates reuse. One existing or explicitly chosen/preferred record reopens; ambiguity/cancellation never publishes. Actual demo-1 lookup resolves DEMO::6–10 and repeatedly reopens explicit DEMO::6 with its retained one-criterion report instead of current 187-criterion recursive context."}
Review Draft View resolves eligible existing review intents through native vault reads and explicit retained review-subject bindings to the selected project/view, never by title/shared paths. A single or user-selected/preferred existing review is reopened with its retained report and clear existing ID/freshness labels. Ambiguous duplicates require explicit selection; cancelled selection creates/changes nothing. Missing review work remains inspection-only, never automatic publication.
:::

:::acceptance-criterion{#01M8S8M77AH1A6X86ZSH77DR9C-ac-2 status=met verifiedBy="163 Atomic tests, TypeScript, Chromium, native read-only hashing and exact VSIX verification" evidence="163 Atomic tests/typechecks/browser checks pass. Host regressions verify same panel/UID, editor-local preference, explicit duplicate choice, stale preserved evidence, exact raw stored export, revision/trust/owner/disposal/path guards and safe checklist navigation. Demo-1 database, all intent IDs and on-disk intent hashes remain unchanged across repeated native reopening. Universal 0.0.4 VSIX built, archived assets byte-match current dist and extracted native smoke passes. Full suite 261 passed, 1 unchanged root npm-list dependency failure."}
Changed draft/context pins mark the selected retained review stale without overwriting checklist edits, changing its ID, resetting assessments or refreshing evidence. Repeated clicks reuse a project/view/review-scoped panel and selection. Exact stored review evidence can be exported with an honest format label; any open-checklist action is host-scoped to the validated review record. Unit/host/browser and actual demo-1 read-only tests verify no new intents, database changes or review-document edits; types/build and a new local VSIX pass.
:::

:::task{#01M8S8M77AH1A6X86ZSH77DR9C-1 status=done criteria=01M8S8M77AH1A6X86ZSH77DR9C-ac-1}
Implement bounded native-vault review lookup, parse only explicit structured subject references, validate retained project/view/snapshot consistency, compute pin staleness and wire explicit duplicate selection/preference into the draft review command.
::file-ref{path=src/atomic/reviewReuse.ts}
::file-ref{path=src/atomic/sourceControl.ts}
:::

:::task{#01M8S8M77AH1A6X86ZSH77DR9C-2 status=done criteria=01M8S8M77AH1A6X86ZSH77DR9C-ac-2}
Reuse panel state, label pinned retained evidence versus current analysis and stale source reasons, preserve exact stored export bytes, cover safety/idempotency regressions and validate the reported repository without mutating it. Rebuild a distinguishable local VSIX.
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=src/atomic/reviewDashboard.ts}
::file-ref{path=scripts/atomicReviewReuse.test.mjs}
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
::file-ref{path=scripts/atomicReviewReuseNativeSmoke.mjs}
::file-ref{path=src/atomic/reviewSnapshot.ts}
::file-ref{path=README.md}
::file-ref{path=package.json}
::file-ref{path=package-lock.json}
::file-ref{path=CHANGELOG.md}
:::

:::scope-in
Sherpa read-only existing-review resolution/reopening, explicit duplicate choice and editor-local preference, stale retained-evidence presentation, safe panel/checklist navigation/export, regressions, docs and local VSIX packaging. Read-only diagnosis/validation of the user-specified demo repository.
:::

:::scope-out
No deletion/merging/archiving of the user's duplicate review records, checklist or approval mutation, evidence refresh/repinning, new review-intent creation on inspection, signing, reviewer grants, producer/nodeatomic contracts or native installation, direct database parsing or filesystem evidence fallback. Native CLI publisher's upstream hash-only deduplication remains a separately identified producer issue, not claimed fixed by this client reopening path. No public publication or automatic editor install.
:::

:::constraint
User chose reopen-and-flag-stale, not automatic refresh. Match actual retained subject scope project/view and supported snapshot mode; do not infer ownership from titles, filenames or shared code paths. Preserve exact stored evidence and human work, keep stale evidence visibly separate from current returned pins, and require an explicit choice among multiple eligible existing reviews. All demo-1 operations remain read-only; no replaying its publisher. Keep trust/owner/disposal/path and narrow-message guards. Never present reconstructed retained report bytes as original GenerateReview response bytes.
:::

## Diagnosis and agreed policy

Read-only inspection of /Users/leefaus/Runnables/workshop/demo-1 confirmed five in-progress reviews for feral-meadow-7539: DEMO::continuouslee::6, 7, 8, 9 and 10. All share recorded state DLAWYI32U6C3YG27RNEKJ4ZQYKZO4SODE4RTOTJP74LNZRQUY5PA and membership VNVCTIN4XUUN5IJXB52AI4NXJEPG4P3R4T7SJVQOVQFKGTQO6AHA. Checklist criterion counts are 6, 12, 24, 48 and 96; retained report work-criterion counts are 1, 7, 19, 43 and 91. The current snapshot reports 187 criteria because newer review checklists recursively enter its conformance context. No duplicate record was deleted or modified.

The producer's open_review_intent implementation checks the exact reviewSubject/report hash, not a stable open draft-review identity. view_intent_sources includes prior review records, changing that report context without changing the recorded code. This is a separately identified producer issue: no Rust/producer mutation or claim of a direct CLI fix is made in this client change. The extension's current inspection command was already read-only; this fix reconnects it to actual existing work rather than substituting a new current report or invoking publication.

User explicitly chose Reopen, flag stale: preserve the selected existing intent/checklist/evidence and show staleness; do not automatically refresh, reset or repin it. Multiple pre-existing candidates require an explicit editor choice, remembered by validated UID in editor-local state scoped to physical repository/project/draft. A missing or malformed record is not replaced automatically. Historical completed reviews are not silently reopened as active work.

## Implementation and safety

reviewReuse.ts uses native list/get APIs, manifest kind/status, supported native vault bundles, exact stored frontmatter identity and an explicit top-level review-subject/ref directive parsed through the existing remark libraries. Code fences, prose, metadata view/title and shared paths never establish the binding. Retained workflow schema, selected project/view, view snapshot mode and scope/report pins must agree. Bounds: 250 active candidates, 2 MiB checklist body, 4 MiB intent bundle, 16 MiB raw retained evidence and 64 MiB retained bundle. Unsupported candidates are diagnosed, not replaced.

The exact stored workflow document is decoded from validated native content_bytes with fatal UTF-8 and checked against the returned body. The report object is reconstructed only for admission/display; export preserves the exact stored workflow bytes, including its report/work/source pins, with a stored-evidence label and SHA-256. Native GenerateReview bytes are exported only in the fresh inspection-only mode. No client canonical lifting, signature verification or approval is claimed.

Current native generation is used only to compare returned project/view state, membership, conformance/source inventory and audit/metric/risk evidence. Differences visibly flag retained evidence stale, never silently replace it. The dashboard identifies the reused record and retains its original report values. Panels are keyed by repository/project/draft/review UID, reuse unchanged UI state, and update stale labels without creating another record. Native checklist edits are never written. Open existing checklist uses only the stored validated UID, safe existing-file/realpath checks and a fixed host command; no webview path/ID is accepted. Export guards revision/trust/owner/disposal after the user save dialog. The only host actions are exact export, fixed-record checklist navigation and explicit existing-record selection.

## Verification and package

npm run test:atomic: 163 passed; npm run typecheck passed; reviewer browser smoke passed with dense data and retained/stale banner, export format and fixed-record actions at desktop/narrow sizes. Eight new reuse unit tests cover scope identity, stable IDs, unchanged exact evidence/human body, stale source/context/analysis, ambiguity, coded/ambiguous refs, closed/forged/mismatched records and cancelled context. Host smoke verifies repeat panel/UID reuse, choice cancellation/preference, no CLI/publisher, preserved checklist, exact stored export, revoked trust/revision races, unsafe message fields, safe existing checklist and symlink refusal. Existing actual native active/inactive draft read-only tests also pass.

Explicit real-data command: env -u ATOMIC_RUNTIME_DIR -u LIBATOMIC_ADDON -u ATOMIC_BIN npm run test:atomic:review:reuse -- --repository /Users/leefaus/Runnables/workshop/demo-1 --view feral-meadow-7539 --review DEMO::continuouslee::6. It repeatedly resolves the same five candidates and reopens DEMO::6 with its original one-criterion report, flags changed conformance pins stale, and proves unchanged database bytes, all intent IDs and all on-disk intent document hashes. It does not save an editor preference, run the publisher or modify the user's repository.

Full suite: 262 tests, 261 passed, one unchanged root npm-list dependency-tree packaging-test failure. Log: /private/var/folders/hl/fwbg_jc93tvgz43rj7t25x240000gn/T/opencode/atomic-review-reuse-tests.log. No general dependency repair was attempted.

Built manifest/lockfile version 0.0.4 and dated changelog entry. Full universal package build succeeded with stale inherited runtime overrides removed. Artifact releases/atomic-sherpa-0.0.4.vsix: 5.94 MB, 112 entries, SHA-256 ccb9f7e04ce4c539870c5094162f0d9c7b92ae4c7ebf91bf1b3896e285baae12. Verified internal version, no native/platform payload, exact current extension/consumer/graph assets and explicit extracted native loading. No native installation, editor installation, public publication, duplicate cleanup or evidence repinning was performed. Actual Catalyst interaction remains a human validation step.
