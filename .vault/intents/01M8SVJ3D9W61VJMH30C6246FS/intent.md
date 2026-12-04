---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::16
priority: medium
project: CATA
seq: 16
status: needs-review
title: Review recorded change and source intent pairs with completed review reuse
uid: 01M8SVJ3D9W61VJMH30C6246FS
view: brave-field-51dd
entry_type: intent
content_hash: 34SO5NIVGUS642PFAQKEGOGS7Y5NPQZIAOKT264LTCOQJZFLXJWA
created_at: 2026-12-01T23:12:17.565266+00:00
updated_at: 2026-12-01T23:12:17.565266+00:00
---
:::why
The user changed review authority from a spanning view review to a recorded change/source-intent combination. The old right-click action and report admission are view-only and deliberately ignore completed review work, causing the wrong subject and repeat review work. Integrate the updated local nodeatomic native review contract, move the entry point onto history changes, and reopen completed/existing exact-pair reviews before any preparation/opening of new work.
:::

:::acceptance-criterion{#01M8SVJ3D9W61VJMH30C6246FS-ac-1 status=met verifiedBy="change-row host workflow, source-review unit tests and real native governed fixture" evidence="Review Change is registered/menu-scoped to atomicChange rows carrying host-owned full hashes; view review command is removed. Native GetChange includes metadata for canonical governance; no shared-path ownership inference. Exact canonical source UID/change lookup includes done, prefers completed records and requires explicit duplicate choice; read errors never become absence. Host tests prohibit generation for completed work, preserve panel/judgments and reject source-done-only completion. Real fixture records governance, opens/prepares exact-pair work and uses fixture-only approval; repeated completed reuse is tested with generate/prepare/open/approve prohibited and unchanged DB/source/review bytes."}
Atomic History & Views exposes Review Change on actual recorded-change rows, not view rows. Host-bound full change identity and native governing/source intent bindings determine the exact pair, with explicit selection for ambiguity and no path/title heuristics. Completed matching pair work is shown with its retained review/evidence and completion label without generation, preparation, opening or mutation; incomplete existing work resumes without overwriting judgments. Source intent done alone is not pair approval. Read/validation failures and duplicate ambiguity never trigger replacement creation.
:::

:::acceptance-criterion{#01M8SVJ3D9W61VJMH30C6246FS-ac-2 status=met verifiedBy="268 tests, TypeScript, built Chromium/native-fixture UI, native runtime/archive and exact VSIX checks" evidence="268/268 unit/host tests and typechecks pass. Built-browser tests cover responsive original-AC/evidence/judgment/scope UI, completed-first display, no new-work action when done, exact host actions, state teardown/remount and CSP, including actual native completed fixture data. Opaque subject bytes and UUID survive uncertain-outcome retry with >MAX_SAFE_INTEGER evidence preserved in transport/export. Vendor refreshed from exact npm pack of NODE::6; full descriptor c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985 matches the prebuilt producer. Universal 0.0.6 VSIX and separate local macOS runtime archive built and verified together from a fresh runtime extraction. Exact archived UI/consumer bytes match dist. Registration remains byte-identical; no native installation, production approval, broader UI migration or Catalyst acceptance is claimed."}
Supported native prepare/open/get/inspection is used for new pair work, preserving opaque exact subject bytes, caller-owned idempotency metadata, cancellation, trust/owner/revision guards and explicit authorization for mutation. React Review clearly presents source intent, full recorded change, original AC judgments, retained evidence and unknown/verified completion states without claiming human approval from status. Existing exact exports/scoped persistence survive; no client signing, automatic approval, view-wide fallback or broad editor migration occurs. Vendored built JS/codecs/provenance match the updated producer; unit/host/browser/native tests, typecheck and a new local universal VSIX pass or honestly report runtime blockers.
:::

:::task{#01M8SVJ3D9W61VJMH30C6246FS-1 status=done criteria=01M8SVJ3D9W61VJMH30C6246FS-ac-1}
Refresh the built nodeatomic consumer with exact provenance. Implement bounded native source-review subject/detail/inventory admission and pair lookup including done records. Resolve source intents from recorded change context and wire change-row commands, safe existing-review navigation and explicitly authorized new native review opening.
::file-ref{path=vendor/nodeatomic/NOTICE}
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=src/atomic/sourceReview.ts}
::file-ref{path=package.json}
:::

:::task{#01M8SVJ3D9W61VJMH30C6246FS-2 status=done criteria=01M8SVJ3D9W61VJMH30C6246FS-ac-2}
Adapt shared Review DTOs/host panel and React components to native change/source-intent review work, retaining exact host-owned exports and presentation-only state. Add schema/pair/done/retry/menu/host/browser regressions, validate a disposable native fixture, document runtime compatibility, and build/verify a distinguishable VSIX.
::file-ref{path=src/shared/review.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=webview/src/review/ReviewApp.tsx}
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
:::

:::scope-in
Updated built nodeatomic JS/codecs/vendor notices and necessary lockfile refresh, change-row Review command/menu, native pair lifecycle reads and explicitly authorized opening, Review React presentation/state/exports, scoped regression tests, documentation/package version/local VSIX. Read-only inspection of installed/development runtime metadata; native integration mutations only in isolated disposable fixtures, not demo-1. Package a separate matching local macOS ARM64 runtime from existing prebuilt artifacts so the user can explicitly activate it; no native build or runtime registration/activation is performed.
:::

:::scope-out
No Intent/CodeMirror or Change UI migration, producer Rust edits/builds, automatic native installation/activation, automatic approval/signing/recording/push/insertion, legacy publisher invocation, duplicate cleanup, reviewer credential creation, generic native/webview path bridge, public publication or automatic editor install. Old view review records are not reinterpreted as exact-pair reviews. Runtime registration is not overwritten implicitly; incompatibility is surfaced.
:::

:::constraint
Reusing native source review is not just renaming view review. Preserve the reference workflow's original-AC identity, signed coverage separation, exact opaque bytes and idempotent mutation outcomes. Lookup done/existing work before any fresh preview/generation; never infer pair completion from source status, common paths or current report hash. Require human confirmation before opening absent review work, since prior Review was read-only; opening is not approval. Do not fall back to the old view generator or silently bypass descriptor/integrity checks. Keep all runtime-specific testing/release claims honest.
:::

## Implementation

The source-review adapter uses typed native GetChange metadata for governing identities, native vault listing plus GetReview for retained review detail, and InspectReviews for separately labelled signature facts. Canonical source UID and full recorded change are lifecycle identity; a view is only retained context and a human-key rename does not erase canonical matching. The current source's stored metadata and review's native node/frontmatter/revision pins must agree. Source-done-only, malformed/unknown/unreadable records, bounds and cancelled context fail closed rather than creating a substitute. Known v1/v2 spanning review artifacts remain untouched and are never converted into source-pair records. Duplicate completed records require a choice. No preference guesses oldest/latest.

Missing work uses PrepareSourceReview with the exact recorded change. The React preview shows the native original ACs, explicit anchors, criterion-card result pins and grouped coverage omissions. A fixed revision-bound action and modal host confirmation store only the originally returned opaque VersionedBytes. Pending uncertain requests retain UUID and subject bytes before awaiting native opening; no automatic retry or reserialization occurs. Previews/requests are capped at eight; closing an unsubmitted preview releases it, but closing an uncertain request does not discard its retry identity. Successful exact-pair readback clears pending state. Host restart checks native work before preparing anything new. No browser-selected ID/path/service method is accepted.

Stored source review displays the original criteria and native stored card outcomes/rationales/evidence, not derived pass checklists or inferred verdicts. Native signature verification is separate from stored done and explicitly not independent review/trust/current applicability. The frontend has no approval/signing controls. Safe canonical-UID document navigation reuses the existing Intent editor; there is no Intent or Change presentation migration. Native evidence remains host-side: previews export exact subject payload bytes, stored work exports exact detail payload bytes including node/body/subject. Display JSON marks unsafe integers rather than showing rounded facts; full native bytes including integers above MAX_SAFE_INTEGER survive request/export. Shared React controls/themes/CSP and scoped presentation state remain intact.

## Validation

npm test: 268 passed, 0 failed, 35 files. npm run typecheck: passed. Built Chromium Review smoke passes old dense presentation regressions plus new original-criterion/retained-completed/preview surfaces, narrow layout, persisted tabs/search/disclosures through actual document reload, exact fixed action messages and all-document CSP checks. It also loaded the actual completed native fixture snapshot, not just an invented JSON shape.

The new native smoke provisions an isolated repository/config/identity. Fixture-only local hook events record explicit source governance; the host adapter resolves that exact change, prepares/opens/gets the unchanged opaque subject, authors only the disposable fixture judgments, and calls native approval using only disposable fixture credentials. It then reads both source/review done and signature verification twice through an interface that throws on generate/prepare/open/approve. Reuse leaves database bytes and source/review documents unchanged. This passed against both the prebuilt addon and a complete runtime freshly extracted from the handoff archive, with the packaged consumer (exactly equal to the archived VSIX consumer). No user review or current implementation was approved by this test.

Legacy native active/inactive snapshot smoke also passes. Explicit demo-1 legacy reuse regression remains read-only and confirms the five historical reviews and one-versus-187 criterion comparison without changing DB bytes, intent IDs or intent documents. No actual demo review was opened/refreshed/approved/deleted.

npm audit --omit=dev: zero vulnerabilities. Five existing dev-tooling advisories remain (3 moderate/2 high); no broad audit fix was attempted.

## Package/runtime handoff

Vendor artifact: nodeatomic@0.1.0 npm pack SHA-256 2920c620f2bec377f2f0e22e07fd0310771c46bb4f7c3378538d15316807ee93. It includes NODE::continuouslee::6 complete-review work on Git HEAD 30c3bda6685465d9f1dbab8cc6ad675ed243fedb; the head alone is not a claim of exact reproduction. Producer prebuilt debug CLI and Node-enabled library identify local 0.22.1 / ed66f25271ec-dirty and full descriptor c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985. No native compilation occurred.

releases/atomic-sherpa-0.0.6.vsix: 6,078,290 bytes, 115 entries, SHA-256 0af30f07c924f1f86a962e1aa3f9f55f106d9b1802da9f098e7a079914a89a09. Universal JS-only archive verified; exact archived extension/consumer/Review JS/CSS/font/licenses equal current dist and its consumer loads the freshly extracted runtime.

releases/atomic-runtime-0.22.1-source-review-macos-arm64-local.tgz: 120,416,204 bytes, SHA-256 dce8cc0d68f8aeeaf6610315342382c1088072d53cb72adcbae86bc197cf2b38. Separate local development archive contains only the matching prebuilt CLI, Node library, producer-generated integrity manifest, Apache license and explicit activation/rollback README. Fresh extraction verified the library hash/descriptor and ran the complete source workflow with packaged consumer. Native binaries are not in the VSIX. No public release, cross-platform native validation or Catalyst/Electron interaction acceptance is claimed.

The installed registration remains byte-identical and still selects the older generation-only descriptor 57dcfea85171b61fa59b772fe7b2b93a669e3b21d25ec14d44ce9a6cc6b9e7d2. The user must explicitly activate the supplied matching runtime (or another exact-compatible installation), remove stale overrides and fully restart Catalyst; installing the VSIX alone cannot replace a loaded library. No shell profile, registered runtime, native installation or editor extension was changed automatically.

## Release-profile runtime follow-up (supersedes the debug runtime handoff)

After the user rebuilt the release library with Node support, directly loaded target/release/liblibatomic.dylib and verified call()/descriptor() exports and exact full descriptor c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985. Earlier release artifacts were not Node-enabled (Module did not self-register / no napi_register_module_v1), so timestamps/version alone were insufficient. No producer build was run by this agent.

New prebuilt release inputs: target/release/atomic, 69,918,464 bytes (mtime 2026-12-01T23:04:36.909Z), and target/release/liblibatomic.dylib, 51,970,928 bytes (mtime 2026-12-01T23:09:35.277Z). CLI reports atomic 0.22.1 (dev ed66f25271ec-dirty). Packaged through the producer's exported packageRuntime function, with no source compilation, into a fresh staging directory and then releases/atomic-runtime-0.22.1-source-review-macos-arm64-release-local.tgz. The library SHA-256 is 266f416009fc94d72b837025277b9d642c794632028f1f040662987b7b22622b. Runtime archive: 43,933,387 bytes (about 42 MiB), SHA-256 a41e48537920b40da9294971124608333ecd57b6fd423de9c9f90bf815190cfc. It contains the release CLI/library, producer-generated integrity manifest, license and activation/rollback README. The earlier debug archive is preserved, not overwritten.

Fresh extraction verified exact release CLI/library hashes and manifest/descriptor. The extracted release runtime passed the existing VSIX's archived consumer native smoke, the packaged-consumer governed source-review prepare/open/get/fixture approval/completed-first read-only reuse test, and legacy active/inactive snapshot generation. npm test again passed 268/268. The 0.0.6 VSIX remains byte-for-byte unchanged at SHA-256 0af30f07c924f1f86a962e1aa3f9f55f106d9b1802da9f098e7a079914a89a09, because no UI/contract change or codec regeneration was required. README and vendored notice now point to/record the release-profile handoff without rewriting the historical debug artifact provenance.

Registration was compared before/after archive validation and remains byte-identical. No runtime/extension installation, activation, shell edit or Catalyst interaction was performed. This is an optimized local development build, not a claim of an official public release or cross-platform/Electron acceptance. Activate this release-profile runtime rather than the earlier debug archive, then fully restart Catalyst before using the unchanged VSIX.
