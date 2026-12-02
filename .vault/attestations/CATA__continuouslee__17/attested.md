---
intentId: CATA::continuouslee::17
sourceContentHash: blake3:421719a3956108db7f14fd665ddee8bcd23681dea9a1a7fd716c9070a0ca798d
entry_type: attestation
content_hash: CYDE25X5EXU4EOFFEDJNRVLMVURWA67PQSU3K6UMDYUYTSC5CASA
created_at: 2026-12-01T23:22:25.055975+00:00
updated_at: 2026-12-01T23:22:25.055975+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8SYCDCNQJF7JXZHN6G5BYM4",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:51c5bbdcf3788bf977fe58efb5840bc121ee1bfca43fb386b83269cec01da27a",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8SYCDCNQJF7JXZHN6G5BYM4-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified a41e48537920b40da9294971124608333ecd57b6fd423de9c9f90bf815190cfc archive, extracted into new 0.22.1-source-review-ed66f252-release-20261201 directory and loaded call/descriptor exports against full consumer fingerprint before activation. Backed up exact old registration with COPYFILE_EXCL, guarded both reads against old registration SHA-256 9ec4dd96d510bb056d65eca7c21309c52589afdbc8f7d611c07d055e8b5667c9, fsynced staged registration and atomically renamed it into place. Old native library hash remains 2c74ae35d575995a2f51c88158612de5320d559fb1164ca7c49e65511e0f818e. No old library, application process, extension installation or source build was modified.",
      "text": "Verify the supplied release archive hash, stage its exact CLI/library/manifest into a new versioned user runtime directory, validate its descriptor and native loading before activation, preserve the old runtime and exact install record backup, and update only runtime discovery metadata with a concurrent-change guard. No native build, overwriting loaded libraries, credential/approval mutation, application quit or extension install occurs.",
      "verifiedBy": "archive hash, Node ABI/descriptor/integrity preflight, guarded registration activation and rollback-byte checks"
    },
    {
      "@id": "urn:atomic:ac:01M8SYCDCNQJF7JXZHN6G5BYM4-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "With all three runtime overrides removed, native verification of archived Sherpa 0.0.6 passes and the packaged consumer completes the disposable governed-source-review workflow, including completed reuse without regeneration/mutation. A fresh zsh login shell selects/loads the registration with no overrides. No matching persistent overrides exist in .zprofile/.zshenv/.zshrc/.profile or launchctl, so no profile edit was made. Installed atomicdotdev.atomic-sherpa@0.0.6 consumer byte-matches the package and performs a native vault read under Catalyst Electron 42.8.1 / Node 24.18.1 / Node-API 10 with ELECTRON_RUN_AS_NODE=1 and default registration. User's running GUI was not restarted; a full user-driven quit/reopen remains required.",
      "text": "With runtime/library/executable overrides removed, default registered discovery selects the installed release runtime and the packaged consumer passes native review workflow checks in a disposable project. Check shell-profile/launch overrides without exposing unrelated environment secrets, remove only confirmed stale entries if necessary with backups, and verify a fresh login shell. Where available, directly test the packaged consumer under Catalyst's Electron Node host without starting/quitting the user's editor. Document rollback and the full-restart requirement honestly; actual running-host restart remains the user's action.",
      "verifiedBy": "default-discovery VSIX/native workflow, fresh login shell and installed-extension consumer under Catalyst Electron Node"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8sycdcnqjf7jxzhn6g5bym4-constraint-1",
      "@type": "Constraint",
      "text": "User authorized activation, not disruption. Verify before activation, keep old runtime and original registration intact for rollback, guard against concurrent registration edits, and never weaken integrity/descriptor checks. Do not infer persistent shell configuration from an inherited process variable. Clear overrides only within verification subprocesses unless a confirmed stale persistent entry is found and backed up. Explain that already-running processes retain their environments and loaded libraries until the user fully restarts them."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8sycdcnqjf7jxzhn6g5bym4-scope-in-1",
      "@type": "ScopeItem",
      "text": "The explicitly authorized user-local runtime installation and discovery registration with exact rollback backup; targeted stale runtime override remediation only if inspection establishes an entry; validation and durable operational handoff notes. Repository UI/code and existing release archives remain unchanged."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8sycdcnqjf7jxzhn6g5bym4-scope-out-1",
      "@type": "ScopeItem",
      "text": "No native/source compilation, changes to producer code or runtime compatibility guards, replacing old mapped libraries or PATH CLI binaries, blanket shell-profile edits, killing/restarting Catalyst, automatic VSIX installation, production review approval/signing, grants, changing demo-1 or public release publication."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8SYCDCNQJF7JXZHN6G5BYM4-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SYCDCNQJF7JXZHN6G5BYM4-ac-1"
      ],
      "taskStatus": "done",
      "text": "Install the hash-verified complete release runtime into a fresh versioned directory, preserve old bytes and registration backup, and perform guarded activation after preflight loading.",
      "touchesFile": [
        "releases/atomic-runtime-0.22.1-source-review-macos-arm64-release-local.tgz",
        "/Users/leefaus/.local/state/atomic/install.json"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8SYCDCNQJF7JXZHN6G5BYM4-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SYCDCNQJF7JXZHN6G5BYM4-ac-2"
      ],
      "taskStatus": "done",
      "text": "Verify default installed discovery with the exact packaged consumer and real native source review fixture, clean login-shell selection and optional Electron Node compatibility. Record exact activation/rollback paths and restart instructions.",
      "touchesFile": [
        "scripts/atomicSourceReviewNativeSmoke.mjs",
        "scripts/verify-universal-vsix.mjs",
        "README.md"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::17",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5mzes4F1QhdVvQ4SYAEiHtmz5oYaKd744SxsPqmJznpab1jdbmHdxz6xjXYpweXEMxcuazxFFDQcPbC1oUf4e8on",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Activate the verified release review runtime with rollback and default-discovery checks",
  "view": "brave-field-51dd",
  "why": "The user's Catalyst screenshot reports an incompatible Atomic runtime after the source-review UI upgrade. Read-only diagnosis confirms the install record still selects the old generation-only descriptor, while the verified new release archive is packaged but not activated. The user explicitly authorized installing/registering the new runtime with backups and preserving the old installation, without interrupting Catalyst or unsaved work."
}
