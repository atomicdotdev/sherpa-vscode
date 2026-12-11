---
intentId: CATA::continuouslee::21
sourceContentHash: blake3:cadb461c160d539786a16ce60035d1a1ab958cb9efe9e51e77469c2ef5164722
entry_type: attestation
content_hash: YJX5I2CNEE2ZYXOZNCRXENWPLV7KJBWGRBLZNWUHBZV4FANM6GFA
created_at: 2026-12-11T13:35:16.082044+00:00
updated_at: 2026-12-11T13:35:16.082044+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a46af893b0b88cac14beba14223e3a50e080ed4b72b7649129601a3da611f573",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Latest focused sync identity suite: 10 passed, 80 assertions. Standalone strict TypeScript check and extension bundle pass. Source-control plus errors suites: 29 passed, 1 existing generated-enum test fails on absent @atomicdotdev/nodeatomic. Full typecheck remains blocked by that missing dependency. No production push or installed-editor test performed.",
      "text": "Push and pull support an optional explicit identity, cancel before sync when dismissed, and remember only explicitly chosen non-secret overrides per repository. Blank input retains native selection on legacy SDKs; preview-enabled flows re-preview native selection and pin the confirmed name without remembering an inferred override.",
      "verifiedBy": "Bun unit/isolated host tests; TypeScript helper check; Bun extension build"
    },
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "cargo build -p libatomic --features node succeeds. cargo test -p atomic-remote --lib: 283 passed. Latest cargo test -p libatomic --test local_sync_test --test local_service_test: 18 passed, including no identity-store initialization, no peer requests during preview, explicit missing identity behavior, URL-password non-disclosure, missing repository refusal and transport handler PermissionDenied. Metadata-only identity fixtures without private keys cover default fallback, case matching and active/expired/revoked agents. Real native preview reproduces revoked configured reviewer versus available explicit continuouslee.",
      "text": "A native trusted-local read-only sync identity preview uses the same precedence/fallback policy as push, reports selection source and local delegation health, does not mint JWTs/read signing keys/contact the server/mutate configuration, and makes no server-authorization claim. Explicit missing identities never fall back; URL/environment/profile/default selection and revoked/expired delegations are tested. Network RPC callers cannot inspect ambient local identities. Preview is advisory: push re-resolves/checks credentials, and the confirmed identity name is explicitly passed to prevent selection drift to another identity.",
      "verifiedBy": "Native Rust build, complete atomic-remote unit suite and libatomic local service/sync integration tests"
    },
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "LIBATOMIC_ADDON=/Users/leefaus/Projects/atomic/target/debug/liblibatomic.dylib npm run build generated canonical codecs and compiled successfully. Full node --test test/*.test.mjs: 72 passed, 2 skipped, 0 failed. New wrapper test verifies canonical fields, immutable caller options, bound repository, credential/routing stripping and native error identity. Actual read-only native preview returned revoked default reviewer and available explicit continuouslee.",
      "text": "nodeatomic generates the preview messages from the actual updated producer descriptor and exposes a repository-bound wrapper; no hand-copied schema, credentials, or routing overrides are accepted. Wrapper tests verify request/response propagation and error handling. No SDK is published or installed into Sherpa implicitly.",
      "verifiedBy": "nodeatomic generator, TypeScript compiler and complete Node test suite"
    },
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "10 focused sync identity tests pass (80 assertions), including trust/closed-repository host guards. Strict standalone tsc and extension bundle pass. Actual libatomic plus generated SDK plus compiled Sherpa helper displayed the revoked reviewer, blocked confirmation, re-previewed continuouslee and returned only the confirmed identity; no push occurred. Full Sherpa typecheck remains blocked by missing published @atomicdotdev/nodeatomic; temporary test-only mapping to this local SDK reduces errors to the pre-existing requireReviewSupport API mismatch.",
      "text": "Sherpa shows the native effective identity, selection source, local status and override/reset/cancel controls after remote selection. Known invalid selections cannot proceed; changes re-preview. Remembered overrides are explicit and clearable. An older SDK without the preview method reports unavailable guidance and retains manual entry without guessing native selection. Actual native preview/contract failures block confirmation and surface their reason, never bypassing runtime checks. Tests cover cancellation, native failure, invalid/default/remembered identities, trust boundaries and no privilege fallback. Full deployed GUI verification and published dependency adoption remain separate.",
      "verifiedBy": "Bun unit/isolated host tests, strict helper TypeScript check and actual native→SDK→UI-helper smoke"
    },
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-5",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Final verified bundle releases/sync-identity-local-20261211-3: release CLI/runtime 0.23.1, private scoped SDK 0.1.2-sync-identity.1, universal pre-release Sherpa 0.1.3. Staged SDK: 75/75 pass, no skips; Sherpa full typecheck and 203 tests pass; real native SCM/review smoke and exact archived consumer native dispatch pass. A fresh extraction of the final archived SDK reports server_agent revoked and explicit continuouslee available; archived notices disclose the private local SDK accurately. All six SHA256SUMS entries verify. Packager safety tests: 3 pass. Original CLI restored byte-for-byte (SHA256 36bff6ab12b01b5968813d7e951969e265f7527a827adac3b97d0602f4006d1b); registered runtime path/hash and source manifest versions unchanged. Handoff README, local-build disclosure, source snapshots and test-release manifest included. No editor install, global runtime activation, credentials/grants, public publish or production push.",
      "text": "Produce a matched macOS ARM64 local test runtime archive (release-mode CLI, Node library and verified manifest), a versioned scoped SDK tarball, and a universal pre-release Sherpa VSIX containing the preview. Use isolated staging, accurate source/checksum provenance and non-overwriting artifact paths. Verify staged typechecking, focused tests, native dispatch, preview and archived VSIX behavior, and provide install/rollback/testing instructions without activating/installing/publishing anything. The local SDK deliberately retains its existing exact-descriptor contract; multi-version baseline compatibility of the public SDK is out of scope for this test package and the consequence (requires the matched local runtime) must be stated. Review capability checks must be metadata-only and verify the complete generated native contract, not stub success. Unsupported method errors must preserve the existing runtime error distinction. Do not fake release provenance or weaken integrity checks.",
      "verifiedBy": "Separate optimized Rust producer builds; staged SDK/Sherpa suites; exact archived VSIX/native smoke; SHA256SUMS verification"
    },
    {
      "@id": "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-6",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "284 atomic-remote tests and 18 libatomic service/sync tests pass. Focused identity suite: 11 pass. Updated local bundle releases/sync-identity-local-20261211-4: SDK 0.1.2-sync-identity.2 (75 tests), Sherpa 0.1.4 (204 tests and full typecheck), native SCM/review and universal archive smoke all pass. Fresh archived SDK plus actual native producer and compiled prompt shows continuouslee in exactly one input, validates a missing name inline, returns continuouslee on Enter, does not read/write stale preferences, and confirms default automation preview is still the revoked reviewer. All six SHA256SUMS entries pass. No production push, global config change or installation occurred.",
      "text": "Interactive GUI sync defaults to the native server profile user identity, falling back to the global user default, not an automation/reviewer binding or agent environment override. This is an explicit additive preview policy; ordinary CLI/agent transport selection remains unchanged. Explicit overrides and URL userinfo remain intentional selectors; missing explicit identities and unusable agents never silently fall back. An implicit agent is not substituted for a missing user default. Sherpa presents one editable prefilled identity input; Enter validates and continues without a success QuickPick. Invalid choices show inline errors, cancellation performs no sync, the confirmed name is pinned, and current server defaults are not replaced by stale repository overrides. The simplified preview path deliberately stops remembering per-operation overrides; legacy manual-only compatibility is preserved. Tests cover these policy boundaries and show actual server user continuouslee rather than the reviewer.",
      "verifiedBy": "Native policy/unit/integration tests; focused and full staged UI/SDK tests; exact archived consumer plus one-input helper smoke"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m9hhkj9p6mdhnnvsvh213zm9-constraint-1",
      "@type": "Constraint",
      "text": "Native Atomic owns credential resolution, JWT signing and transport. Store only explicitly selected identity names, not tokens or keys. Never retry a denied push automatically with a more privileged identity; blank input must preserve native resolution. Preserve existing prompts and operation serialization. Do not overwrite existing changes in this checkout."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m9hhkj9p6mdhnnvsvh213zm9-scope-in-1",
      "@type": "ScopeItem",
      "text": "Sherpa SCM identity selection UI and focused tests/documentation. User-authorized extension across Atomic atomic-remote/libatomic and nodeatomic to expose the exact native resolution as a read-only preview."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m9hhkj9p6mdhnnvsvh213zm9-scope-out-1",
      "@type": "ScopeItem",
      "text": "No global identity/server binding changes, grants, renewal, revocation, production pushes, public publishing, runtime activation, installation into the user's active editor/runtime, or unrelated existing work. User requested local test releases: release-mode builds, isolated staging dependency installation and local versioned SDK/runtime/VSIX packages are authorized. Keep source stable-version manifests unchanged and label builds local/pre-release. Do not claim Catalyst is deployed or fixed until installed and verified separately."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add a testable repository-scoped sync identity prompt and wire it into source control push/pull. Add regression tests using existing source-control test infrastructure and explain the revoked-agent diagnosis and operator control in documentation.",
      "touchesFile": [
        "src/atomic/sourceControl.ts",
        "src/atomic/syncIdentity.ts",
        "scripts/atomicSourceControl.test.mjs",
        "scripts/atomicSyncIdentityHostSmoke.mjs",
        "README.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2"
      ],
      "taskStatus": "done",
      "text": "Extend shared native resolution metadata and add a local-only protobuf preview method with regression coverage and contract documentation.",
      "touchesFile": [
        "/Users/leefaus/Projects/atomic/atomic-remote/src/auth/mod.rs",
        "/Users/leefaus/Projects/atomic/atomic-remote/src/auth/delegation.rs",
        "/Users/leefaus/Projects/atomic/libatomic/src/local.rs",
        "/Users/leefaus/Projects/atomic/libatomic/src/daemon/services_sync.rs",
        "/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_messages.proto",
        "/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_service.proto",
        "/Users/leefaus/Projects/atomic/libatomic/tests/local_sync_test.rs",
        "/Users/leefaus/Projects/atomic/libatomic/tests/local_service_test.rs",
        "/Users/leefaus/Projects/atomic/libatomic/proto/CONTRACT.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-3"
      ],
      "taskStatus": "done",
      "text": "Generate canonical preview codecs and expose the typed SDK wrapper with tests and documentation.",
      "touchesFile": [
        "/Users/leefaus/Projects/nodeatomic/ts/repository.ts",
        "/Users/leefaus/Projects/nodeatomic/scripts/generate-proto.mjs",
        "/Users/leefaus/Projects/nodeatomic/test/dispatch-unit.test.mjs",
        "/Users/leefaus/Projects/nodeatomic/test/sync-identity-unit.test.mjs",
        "/Users/leefaus/Projects/nodeatomic/ts/index.ts",
        "/Users/leefaus/Projects/nodeatomic/README.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-4",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4"
      ],
      "taskStatus": "done",
      "text": "Replace the blank prompt with a native-backed identity confirmation and safe explicit-only compatibility path, preserving per-repository choices and native auth ownership.",
      "touchesFile": [
        "src/atomic/syncIdentity.ts",
        "src/atomic/sourceControl.ts",
        "scripts/atomicSourceControl.test.mjs",
        "scripts/atomicSyncIdentityHostSmoke.mjs",
        "README.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-5",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-5"
      ],
      "taskStatus": "done",
      "text": "Close the local SDK capability/unsupported-method compatibility gaps; build a release-mode producer; generate/build and pack a local SDK in isolated staging; stage Sherpa with it, typecheck/test/build/verify the VSIX; write local handoff and checksums. Existing release-prep scripts require Git operations and public-branch assumptions, so do not run them; use the runtime packaging function directly with disclosed base revision and source overlay provenance.",
      "touchesFile": [
        "/Users/leefaus/Projects/nodeatomic/ts/native.ts",
        "/Users/leefaus/Projects/nodeatomic/ts/repository.ts",
        "/Users/leefaus/Projects/nodeatomic/ts/index.ts",
        "/Users/leefaus/Projects/nodeatomic/scripts/generate-proto.mjs",
        "/Users/leefaus/Projects/nodeatomic/README.md",
        "/Users/leefaus/Projects/atomic/libatomic/scripts/package-runtime.mjs",
        "/Users/leefaus/Projects/atomic/atomic-cli/build.rs",
        "package.json",
        "scripts/build-nodeatomic.mjs",
        "scripts/package-universal.mjs",
        "scripts/verify-universal-vsix.mjs",
        "scripts/atomicRuntimeSmoke.mjs",
        "scripts/atomicCompatibilityNativeSmoke.mjs",
        "scripts/prepare-local-sync-release.mjs",
        "scripts/localSyncRelease.test.mjs",
        "docs/LOCAL-SYNC-IDENTITY-TEST.md",
        "/Users/leefaus/Projects/nodeatomic/test/runtime-capability.test.mjs",
        "THIRD_PARTY_NOTICES.md",
        "releases/sync-identity-local-20261211-3/README.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-6",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-6"
      ],
      "taskStatus": "done",
      "text": "Apply screenshot feedback: add an explicit native interactive-user preview policy and receipt, expose it through generated SDK codecs, replace the multi-screen identity selector with a single validated editable prompt, and update focused/native/host regression coverage and documentation. Prior local release artifacts remain immutable; any refreshed bundle must get distinct local versions/provenance and retain the no-install/no-publish boundary.",
      "touchesFile": [
        "/Users/leefaus/Projects/atomic/atomic-remote/src/auth/mod.rs",
        "/Users/leefaus/Projects/atomic/libatomic/proto/atomic/services/sync/sync_messages.proto",
        "/Users/leefaus/Projects/atomic/libatomic/src/local.rs",
        "/Users/leefaus/Projects/atomic/libatomic/tests/local_sync_test.rs",
        "/Users/leefaus/Projects/atomic/libatomic/proto/CONTRACT.md",
        "/Users/leefaus/Projects/nodeatomic/ts/repository.ts",
        "/Users/leefaus/Projects/nodeatomic/test/sync-identity-unit.test.mjs",
        "src/atomic/syncIdentity.ts",
        "src/atomic/sourceControl.ts",
        "scripts/atomicSourceControl.test.mjs",
        "scripts/atomicSyncIdentityHostSmoke.mjs",
        "scripts/prepare-local-sync-release.mjs",
        "docs/LOCAL-SYNC-IDENTITY-TEST.md",
        "releases/sync-identity-local-20261211-4/README.md",
        "README.md"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::21",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zyifKzAzY2cKtUCnnxVyLDuvWrHKPDMFWdvtFeBMLykYx6JgWrtLwKGMRgmoAnEL78hPz4uKqbC6sfAGA7epfApW",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Restore authenticated SCM pushes through native sync",
  "view": "sparkling-pebble-8f62",
  "why": "SCM pushes omit an identity override and therefore select the prod profile's revoked reviewer agent, whereas the user's successful CLI command explicitly selects continuouslee. The GUI needs the same explicit identity control without changing global credentials or silently increasing authority."
}
