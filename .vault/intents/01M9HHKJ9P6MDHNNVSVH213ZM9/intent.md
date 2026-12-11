---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::21
priority: medium
project: CATA
seq: 21
status: needs-review
title: Restore authenticated SCM pushes through native sync
uid: 01M9HHKJ9P6MDHNNVSVH213ZM9
view: sparkling-pebble-8f62
entry_type: intent
content_hash: E645QX3D5GTR4ZA4EGMZT7UJ2TN2YMKXV77E32ED3WIBOXWYDPGA
created_at: 2026-12-11T13:35:08.955219+00:00
updated_at: 2026-12-11T13:35:08.955219+00:00
---
:::why
SCM pushes omit an identity override and therefore select the prod profile's revoked reviewer agent, whereas the user's successful CLI command explicitly selects continuouslee. The GUI needs the same explicit identity control without changing global credentials or silently increasing authority.
:::

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1 status=met verifiedBy="Bun unit/isolated host tests; TypeScript helper check; Bun extension build" evidence="Latest focused sync identity suite: 10 passed, 80 assertions. Standalone strict TypeScript check and extension bundle pass. Source-control plus errors suites: 29 passed, 1 existing generated-enum test fails on absent @atomicdotdev/nodeatomic. Full typecheck remains blocked by that missing dependency. No production push or installed-editor test performed."}
Push and pull support an optional explicit identity, cancel before sync when dismissed, and remember only explicitly chosen non-secret overrides per repository. Blank input retains native selection on legacy SDKs; preview-enabled flows re-preview native selection and pin the confirmed name without remembering an inferred override.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-1 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1}
Add a testable repository-scoped sync identity prompt and wire it into source control push/pull. Add regression tests using existing source-control test infrastructure and explain the revoked-agent diagnosis and operator control in documentation.
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=src/atomic/syncIdentity.ts}
::file-ref{path=scripts/atomicSourceControl.test.mjs}
::file-ref{path=scripts/atomicSyncIdentityHostSmoke.mjs}
::file-ref{path=README.md}
:::

:::scope-in
Sherpa SCM identity selection UI and focused tests/documentation. User-authorized extension across Atomic atomic-remote/libatomic and nodeatomic to expose the exact native resolution as a read-only preview.
:::

:::scope-out
No global identity/server binding changes, grants, renewal, revocation, production pushes, public publishing, runtime activation, installation into the user's active editor/runtime, or unrelated existing work. User requested local test releases: release-mode builds, isolated staging dependency installation and local versioned SDK/runtime/VSIX packages are authorized. Keep source stable-version manifests unchanged and label builds local/pre-release. Do not claim Catalyst is deployed or fixed until installed and verified separately.
:::

:::constraint
Native Atomic owns credential resolution, JWT signing and transport. Store only explicitly selected identity names, not tokens or keys. Never retry a denied push automatically with a more privileged identity; blank input must preserve native resolution. Preserve existing prompts and operation serialization. Do not overwrite existing changes in this checkout.
:::

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2 status=met verifiedBy="Native Rust build, complete atomic-remote unit suite and libatomic local service/sync integration tests" evidence="cargo build -p libatomic --features node succeeds. cargo test -p atomic-remote --lib: 283 passed. Latest cargo test -p libatomic --test local_sync_test --test local_service_test: 18 passed, including no identity-store initialization, no peer requests during preview, explicit missing identity behavior, URL-password non-disclosure, missing repository refusal and transport handler PermissionDenied. Metadata-only identity fixtures without private keys cover default fallback, case matching and active/expired/revoked agents. Real native preview reproduces revoked configured reviewer versus available explicit continuouslee."}
A native trusted-local read-only sync identity preview uses the same precedence/fallback policy as push, reports selection source and local delegation health, does not mint JWTs/read signing keys/contact the server/mutate configuration, and makes no server-authorization claim. Explicit missing identities never fall back; URL/environment/profile/default selection and revoked/expired delegations are tested. Network RPC callers cannot inspect ambient local identities. Preview is advisory: push re-resolves/checks credentials, and the confirmed identity name is explicitly passed to prevent selection drift to another identity.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-2 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2}
Extend shared native resolution metadata and add a local-only protobuf preview method with regression coverage and contract documentation.
::file-ref{path=/Users/leefaus/Projects/atomic/atomic-remote/src/auth/mod.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/atomic-remote/src/auth/delegation.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/src/local.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/src/daemon/services_sync.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_messages.proto}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_service.proto}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/tests/local_sync_test.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/tests/local_service_test.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/proto/CONTRACT.md}
:::

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-3 status=met verifiedBy="nodeatomic generator, TypeScript compiler and complete Node test suite" evidence="LIBATOMIC_ADDON=/Users/leefaus/Projects/atomic/target/debug/liblibatomic.dylib npm run build generated canonical codecs and compiled successfully. Full node --test test/*.test.mjs: 72 passed, 2 skipped, 0 failed. New wrapper test verifies canonical fields, immutable caller options, bound repository, credential/routing stripping and native error identity. Actual read-only native preview returned revoked default reviewer and available explicit continuouslee."}
nodeatomic generates the preview messages from the actual updated producer descriptor and exposes a repository-bound wrapper; no hand-copied schema, credentials, or routing overrides are accepted. Wrapper tests verify request/response propagation and error handling. No SDK is published or installed into Sherpa implicitly.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-3 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-3}
Generate canonical preview codecs and expose the typed SDK wrapper with tests and documentation.
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/repository.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/scripts/generate-proto.mjs}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/test/dispatch-unit.test.mjs}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/test/sync-identity-unit.test.mjs}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/index.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/README.md}
:::

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4 status=met verifiedBy="Bun unit/isolated host tests, strict helper TypeScript check and actual native→SDK→UI-helper smoke" evidence="10 focused sync identity tests pass (80 assertions), including trust/closed-repository host guards. Strict standalone tsc and extension bundle pass. Actual libatomic plus generated SDK plus compiled Sherpa helper displayed the revoked reviewer, blocked confirmation, re-previewed continuouslee and returned only the confirmed identity; no push occurred. Full Sherpa typecheck remains blocked by missing published @atomicdotdev/nodeatomic; temporary test-only mapping to this local SDK reduces errors to the pre-existing requireReviewSupport API mismatch."}
Sherpa shows the native effective identity, selection source, local status and override/reset/cancel controls after remote selection. Known invalid selections cannot proceed; changes re-preview. Remembered overrides are explicit and clearable. An older SDK without the preview method reports unavailable guidance and retains manual entry without guessing native selection. Actual native preview/contract failures block confirmation and surface their reason, never bypassing runtime checks. Tests cover cancellation, native failure, invalid/default/remembered identities, trust boundaries and no privilege fallback. Full deployed GUI verification and published dependency adoption remain separate.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-4 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4}
Replace the blank prompt with a native-backed identity confirmation and safe explicit-only compatibility path, preserving per-repository choices and native auth ownership.
::file-ref{path=src/atomic/syncIdentity.ts}
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=scripts/atomicSourceControl.test.mjs}
::file-ref{path=scripts/atomicSyncIdentityHostSmoke.mjs}
::file-ref{path=README.md}
:::

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-5 status=met verifiedBy="Separate optimized Rust producer builds; staged SDK/Sherpa suites; exact archived VSIX/native smoke; SHA256SUMS verification" evidence="Final verified bundle releases/sync-identity-local-20261211-3: release CLI/runtime 0.23.1, private scoped SDK 0.1.2-sync-identity.1, universal pre-release Sherpa 0.1.3. Staged SDK: 75/75 pass, no skips; Sherpa full typecheck and 203 tests pass; real native SCM/review smoke and exact archived consumer native dispatch pass. A fresh extraction of the final archived SDK reports server_agent revoked and explicit continuouslee available; archived notices disclose the private local SDK accurately. All six SHA256SUMS entries verify. Packager safety tests: 3 pass. Original CLI restored byte-for-byte (SHA256 36bff6ab12b01b5968813d7e951969e265f7527a827adac3b97d0602f4006d1b); registered runtime path/hash and source manifest versions unchanged. Handoff README, local-build disclosure, source snapshots and test-release manifest included. No editor install, global runtime activation, credentials/grants, public publish or production push."}
Produce a matched macOS ARM64 local test runtime archive (release-mode CLI, Node library and verified manifest), a versioned scoped SDK tarball, and a universal pre-release Sherpa VSIX containing the preview. Use isolated staging, accurate source/checksum provenance and non-overwriting artifact paths. Verify staged typechecking, focused tests, native dispatch, preview and archived VSIX behavior, and provide install/rollback/testing instructions without activating/installing/publishing anything. The local SDK deliberately retains its existing exact-descriptor contract; multi-version baseline compatibility of the public SDK is out of scope for this test package and the consequence (requires the matched local runtime) must be stated. Review capability checks must be metadata-only and verify the complete generated native contract, not stub success. Unsupported method errors must preserve the existing runtime error distinction. Do not fake release provenance or weaken integrity checks.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-5 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-5}
Close the local SDK capability/unsupported-method compatibility gaps; build a release-mode producer; generate/build and pack a local SDK in isolated staging; stage Sherpa with it, typecheck/test/build/verify the VSIX; write local handoff and checksums. Existing release-prep scripts require Git operations and public-branch assumptions, so do not run them; use the runtime packaging function directly with disclosed base revision and source overlay provenance.
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/native.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/repository.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/index.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/scripts/generate-proto.mjs}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/README.md}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/scripts/package-runtime.mjs}
::file-ref{path=/Users/leefaus/Projects/atomic/atomic-cli/build.rs}
::file-ref{path=package.json}
::file-ref{path=scripts/build-nodeatomic.mjs}
::file-ref{path=scripts/package-universal.mjs}
::file-ref{path=scripts/verify-universal-vsix.mjs}
::file-ref{path=scripts/atomicRuntimeSmoke.mjs}
::file-ref{path=scripts/atomicCompatibilityNativeSmoke.mjs}
::file-ref{path=scripts/prepare-local-sync-release.mjs}
::file-ref{path=scripts/localSyncRelease.test.mjs}
::file-ref{path=docs/LOCAL-SYNC-IDENTITY-TEST.md}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/test/runtime-capability.test.mjs}
::file-ref{path=THIRD_PARTY_NOTICES.md}
::file-ref{path=releases/sync-identity-local-20261211-3/README.md}
:::

## Root-cause evidence

:::acceptance-criterion{#01M9HHKJ9P6MDHNNVSVH213ZM9-ac-6 status=met verifiedBy="Native policy/unit/integration tests; focused and full staged UI/SDK tests; exact archived consumer plus one-input helper smoke" evidence="284 atomic-remote tests and 18 libatomic service/sync tests pass. Focused identity suite: 11 pass. Updated local bundle releases/sync-identity-local-20261211-4: SDK 0.1.2-sync-identity.2 (75 tests), Sherpa 0.1.4 (204 tests and full typecheck), native SCM/review and universal archive smoke all pass. Fresh archived SDK plus actual native producer and compiled prompt shows continuouslee in exactly one input, validates a missing name inline, returns continuouslee on Enter, does not read/write stale preferences, and confirms default automation preview is still the revoked reviewer. All six SHA256SUMS entries pass. No production push, global config change or installation occurred."}
Interactive GUI sync defaults to the native server profile user identity, falling back to the global user default, not an automation/reviewer binding or agent environment override. This is an explicit additive preview policy; ordinary CLI/agent transport selection remains unchanged. Explicit overrides and URL userinfo remain intentional selectors; missing explicit identities and unusable agents never silently fall back. An implicit agent is not substituted for a missing user default. Sherpa presents one editable prefilled identity input; Enter validates and continues without a success QuickPick. Invalid choices show inline errors, cancellation performs no sync, the confirmed name is pinned, and current server defaults are not replaced by stale repository overrides. The simplified preview path deliberately stops remembering per-operation overrides; legacy manual-only compatibility is preserved. Tests cover these policy boundaries and show actual server user continuouslee rather than the reviewer.
:::

:::task{#01M9HHKJ9P6MDHNNVSVH213ZM9-6 status=done criteria=01M9HHKJ9P6MDHNNVSVH213ZM9-ac-6}
Apply screenshot feedback: add an explicit native interactive-user preview policy and receipt, expose it through generated SDK codecs, replace the multi-screen identity selector with a single validated editable prompt, and update focused/native/host regression coverage and documentation. Prior local release artifacts remain immutable; any refreshed bundle must get distinct local versions/provenance and retain the no-install/no-publish boundary.
::file-ref{path=/Users/leefaus/Projects/atomic/atomic-remote/src/auth/mod.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_messages.proto}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/src/local.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/tests/local_sync_test.rs}
::file-ref{path=/Users/leefaus/Projects/atomic/libatomic/proto/CONTRACT.md}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/ts/repository.ts}
::file-ref{path=/Users/leefaus/Projects/nodeatomic/test/sync-identity-unit.test.mjs}
::file-ref{path=src/atomic/syncIdentity.ts}
::file-ref{path=src/atomic/sourceControl.ts}
::file-ref{path=scripts/atomicSourceControl.test.mjs}
::file-ref{path=scripts/atomicSyncIdentityHostSmoke.mjs}
::file-ref{path=scripts/prepare-local-sync-release.mjs}
::file-ref{path=docs/LOCAL-SYNC-IDENTITY-TEST.md}
::file-ref{path=releases/sync-identity-local-20261211-4/README.md}
::file-ref{path=README.md}
:::

- Sherpa's existing sync handlers passed no identity override. Current native local sync resolves credentials, contrary to the initial hypothesis that JavaScript should build auth headers.
- The global prod profile binds human identity continuouslee AND agent_identity continuouslee+reviewer-ylbv5d-20261118T222616Z-a7c9. `atomic server show prod` displays the human binding, not the agent binding.
- `atomic identity agent show continuouslee+reviewer-ylbv5d-20261118T222616Z-a7c9` reports a revoked delegation, expired 2026-11-18 23:29 UTC, limited to read/record on a separate review project/view.
- Atomic's native auth resolver prefers the agent binding; check_push_credentials checks key availability but attach_identity returns its unmodified config when token minting fails, permitting anonymous public metadata reads. A successful dry run therefore cannot rule out this revoked-agent cause.
- The active Catalyst extension host has the same registered libatomic dylib loaded as this terminal's consumer resolves. Relevant HOME/runtime/identity override checks revealed no differing override. There is no evidence of lost persisted credentials or a restart-specific token cache bug.
- A read-only local HTTP mock confirms the installed consumer/native runtime attaches a Bearer header with explicit continuouslee. A nonexistent explicit identity is rejected locally. No credential values were printed.

## Validation limits and handoff

Focused sync identity tests (4) and error-classification tests (8) pass, and the extension bundles to a temporary file. The source-control suite's pre-existing generated-enum test and discovery smoke fail because @atomicdotdev/nodeatomic is absent from node_modules during an existing dependency migration; full typechecking has the same blocker. No dependencies were installed, no existing user changes were reverted, and no production push or global config change was performed. Rebuild/package/install remains separate; choose continuouslee in the new identity prompt after deploying the updated extension.

## Native preview follow-up (current)

Implemented across Atomic atomic-remote/libatomic, nodeatomic and Sherpa after explicit user authorization. Native auth and preview share selection policy; the preview is metadata-only and refuses network RPC access. The SDK generates canonical request/response codecs from a locally built Node-enabled producer; generated artifacts remain ignored according to the SDK's existing build policy. Sherpa feature-detects preview, displays native facts, blocks known invalid identities, re-previews overrides/reset, preserves cancellation and trust boundaries, and pins the confirmed name without persisting inferred defaults.

Validation: 283 atomic-remote unit tests; 18 libatomic local service/sync tests; 72 nodeatomic tests passed with 2 skipped; 10 focused Sherpa sync tests with 80 assertions. Native Node build, SDK generation/TypeScript build, strict Sherpa helper compilation and extension bundle succeeded. A read-only actual native→SDK→Sherpa-helper smoke displayed the configured revoked reviewer then the explicit available continuouslee selection; no real push occurred.

Deployment is deliberately not performed. The currently pinned published SDK lacks this preview and is absent from this checkout's node_modules, so full Sherpa typechecking and its generated-enum test remain blocked. A temporary test-only TypeScript mapping to the updated local SDK leaves only the existing requireReviewSupport API mismatch between these checkouts; no package/lockfile or production runtime selection was changed. Publish/release the updated producer and SDK through their normal lifecycle, deliberately adopt the SDK dependency in Sherpa, and rebuild/install the extension before expecting native-backed confirmation in Catalyst. No grants, credentials, global bindings, production pushes, publications or installations were changed.

## Local test release handoff (supersedes the staged-build blockers above)

User authorized matched local release artifacts. Added the source SDK's missing metadata-only requireReviewSupport facade using its existing exact-descriptor loader, and generated the declared method-path list from the producer descriptor so unsupported methods retain ATOMIC_RUNTIME_CONTRACT distinction. No multi-version public SDK policy was emulated or weakened; this is a private exact-matched test package only. Native generation still requires complete ReviewService, capability checks issue no RPC, and unknown methods do not dispatch. Regression coverage verifies these properties.

Produced final releases/sync-identity-local-20261211-3 with the runtime archive and expanded versioned runtime, atomicdotdev-nodeatomic-0.1.2-sync-identity.1.tgz, atomic-sherpa-0.1.3-sync-identity-local.vsix, checksums, source snapshots and installation/rollback instructions. Staged SDK generation/build and 75 tests, Sherpa full typecheck and 203 tests, full extension build, real native SCM/review fixture smoke, universal archive verification/native dispatch and actual read-only preview all passed. Checksums verify every final artifact and handoff file. A fresh extraction of the final archived consumer confirms the revoked default and available explicit continuouslee without a push; archived notices correctly disclose the private local SDK and Apache license option. Source snapshot digest: 2e148965e9b2938e4cd542b1a9f8a4bf3371cfb589746d52e4a825e5a66281ce.

The initial combined CLI+Node-library release command failed because Cargo feature unification linked N-API symbols into the CLI. Corrected by building/capturing the Node dylib separately and building the CLI without node. The original active source-tree CLI was preserved before compilation, then restored byte-for-byte after capturing the test executable. Existing registered runtime/library hash remained unchanged. Prefer separate Cargo target directories on future runs. The native build emitted local Homebrew/minimum-macOS linker warnings, so portability is explicitly limited to workstation testing, not a public macOS baseline claim.

An initial packaging attempt stopped at fs.cp's root-to-child guard even though releases/ was excluded; corrected by copying selected top-level children. That incomplete output directory is marked INCOMPLETE and is not the handoff. The second passed tests but retained stable-source published-SDK notice wording, so it was superseded by the third bundle with accurate local SDK notices and README disclosure; only the third is the final handoff. All output directories were non-overwriting. Stable source manifests remain Sherpa 0.1.2 and nodeatomic 0.1.0; local artifact versions are set only in isolated staging. Runtime manifest revision is explicitly a reference/base only, with actual source overlays/hashes disclosed rather than claiming a clean public revision. No public release tags, publishing, installation, global runtime registration, credentials/grants or production remote writes were performed.

## Screenshot feedback: one input and the server user default (current handoff)

The user rejected the multi-screen agent-default flow after testing 0.1.3. AC-6 supersedes that historical UI design: the native API now has an explicit additive interactive_user policy and receipt. It selects server.identity then the global user default, ignoring implicit agent environment/bindings and subdomain inference. Explicit overrides and URL userinfo remain intentional; missing explicit identities/unusable agents never trigger a silent human fallback. Normal CLI/agent transport behavior is unchanged, as verified by both policy tests and actual archived consumer queries.

Sherpa now uses one editable input prefilled with continuouslee for this server. It validates inline, rechecks after Enter and immediately continues with the pinned name; there is no Change identity or success QuickPick. Escape cancels. The preview-enabled path ignores stale repository preferences and no longer remembers per-operation overrides (intentional user-default UX change); existing preferences are neither deleted nor rewritten, and older manual-only SDK compatibility is retained. An old SDK that ignores the new flag cannot have its reviewer result mistaken for a user default because the receipt is required for prefilling.

Current artifacts are in releases/sync-identity-local-20261211-4: Sherpa 0.1.4 pre-release, private SDK 0.1.2-sync-identity.2, and the updated release-mode 0.23.1 Node library. The compatible previously tested standalone CLI is reused unchanged; its original source snapshot is included separately and disclosed in local-build.json/test-release.json. Both versions are exercised by fresh native SCM/review compatibility tests. Current source snapshot digest: 5ecc5414cbf899b5a78c2a44c0092a711317929f02f537cc2495eb52d40ebc55; CLI prior source snapshot digest: 2e148965e9b2938e4cd542b1a9f8a4bf3371cfb589746d52e4a825e5a66281ce.

Verified: 284 shared-auth unit tests, 18 native service/sync tests, 75 staged SDK tests, 204 staged Sherpa tests plus full typecheck, native SCM/review smoke, exact universal archive validation, checksums, and one-input actual native/archived-SDK/helper smoke. The latter confirms server_identity continuouslee under the user policy while ordinary transport preview still reports server_agent revoked. No actual push was issued by the smoke. Old test artifacts were not overwritten; no installation, public publication, global runtime selection, identity configuration or credentials/grants changed.
