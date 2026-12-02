---
intentId: CATA::continuouslee::16
sourceContentHash: blake3:f3c003d73822dde675ead8442e224019f543fa8210ccc61b1fca3c010fcddca1
entry_type: attestation
content_hash: DACUCNDUUTCUCCRVZLPFYXU67UJT32P4FJBX7RVVD5DFPJAMYJGA
created_at: 2026-12-01T23:12:23.385471+00:00
updated_at: 2026-12-01T23:12:23.385471+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8SVJ3D9W61VJMH30C6246FS",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f0a012a5afa6f3e20ae051fe822b8eb04e6ad9ba8da5dcd0d79981de648dba21",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Review Change is registered/menu-scoped to atomicChange rows carrying host-owned full hashes; view review command is removed. Native GetChange includes metadata for canonical governance; no shared-path ownership inference. Exact canonical source UID/change lookup includes done, prefers completed records and requires explicit duplicate choice; read errors never become absence. Host tests prohibit generation for completed work, preserve panel/judgments and reject source-done-only completion. Real fixture records governance, opens/prepares exact-pair work and uses fixture-only approval; repeated completed reuse is tested with generate/prepare/open/approve prohibited and unchanged DB/source/review bytes.",
      "text": "Atomic History & Views exposes Review Change on actual recorded-change rows, not view rows. Host-bound full change identity and native governing/source intent bindings determine the exact pair, with explicit selection for ambiguity and no path/title heuristics. Completed matching pair work is shown with its retained review/evidence and completion label without generation, preparation, opening or mutation; incomplete existing work resumes without overwriting judgments. Source intent done alone is not pair approval. Read/validation failures and duplicate ambiguity never trigger replacement creation.",
      "verifiedBy": "change-row host workflow, source-review unit tests and real native governed fixture"
    },
    {
      "@id": "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "268/268 unit/host tests and typechecks pass. Built-browser tests cover responsive original-AC/evidence/judgment/scope UI, completed-first display, no new-work action when done, exact host actions, state teardown/remount and CSP, including actual native completed fixture data. Opaque subject bytes and UUID survive uncertain-outcome retry with >MAX_SAFE_INTEGER evidence preserved in transport/export. Vendor refreshed from exact npm pack of NODE::6; full descriptor c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985 matches the prebuilt producer. Universal 0.0.6 VSIX and separate local macOS runtime archive built and verified together from a fresh runtime extraction. Exact archived UI/consumer bytes match dist. Registration remains byte-identical; no native installation, production approval, broader UI migration or Catalyst acceptance is claimed.",
      "text": "Supported native prepare/open/get/inspection is used for new pair work, preserving opaque exact subject bytes, caller-owned idempotency metadata, cancellation, trust/owner/revision guards and explicit authorization for mutation. React Review clearly presents source intent, full recorded change, original AC judgments, retained evidence and unknown/verified completion states without claiming human approval from status. Existing exact exports/scoped persistence survive; no client signing, automatic approval, view-wide fallback or broad editor migration occurs. Vendored built JS/codecs/provenance match the updated producer; unit/host/browser/native tests, typecheck and a new local universal VSIX pass or honestly report runtime blockers.",
      "verifiedBy": "268 tests, TypeScript, built Chromium/native-fixture UI, native runtime/archive and exact VSIX checks"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8svj3d9w61vjmh30c6246fs-constraint-1",
      "@type": "Constraint",
      "text": "Reusing native source review is not just renaming view review. Preserve the reference workflow's original-AC identity, signed coverage separation, exact opaque bytes and idempotent mutation outcomes. Lookup done/existing work before any fresh preview/generation; never infer pair completion from source status, common paths or current report hash. Require human confirmation before opening absent review work, since prior Review was read-only; opening is not approval. Do not fall back to the old view generator or silently bypass descriptor/integrity checks. Keep all runtime-specific testing/release claims honest."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8svj3d9w61vjmh30c6246fs-scope-in-1",
      "@type": "ScopeItem",
      "text": "Updated built nodeatomic JS/codecs/vendor notices and necessary lockfile refresh, change-row Review command/menu, native pair lifecycle reads and explicitly authorized opening, Review React presentation/state/exports, scoped regression tests, documentation/package version/local VSIX. Read-only inspection of installed/development runtime metadata; native integration mutations only in isolated disposable fixtures, not demo-1. Package a separate matching local macOS ARM64 runtime from existing prebuilt artifacts so the user can explicitly activate it; no native build or runtime registration/activation is performed."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8svj3d9w61vjmh30c6246fs-scope-out-1",
      "@type": "ScopeItem",
      "text": "No Intent/CodeMirror or Change UI migration, producer Rust edits/builds, automatic native installation/activation, automatic approval/signing/recording/push/insertion, legacy publisher invocation, duplicate cleanup, reviewer credential creation, generic native/webview path bridge, public publication or automatic editor install. Old view review records are not reinterpreted as exact-pair reviews. Runtime registration is not overwritten implicitly; incompatibility is surfaced."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8SVJ3D9W61VJMH30C6246FS-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-1"
      ],
      "taskStatus": "done",
      "text": "Refresh the built nodeatomic consumer with exact provenance. Implement bounded native source-review subject/detail/inventory admission and pair lookup including done records. Resolve source intents from recorded change context and wire change-row commands, safe existing-review navigation and explicitly authorized new native review opening.",
      "touchesFile": [
        "vendor/nodeatomic/NOTICE",
        "src/atomic/sourceControl.ts",
        "src/atomic/sourceReview.ts",
        "package.json"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8SVJ3D9W61VJMH30C6246FS-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-2"
      ],
      "taskStatus": "done",
      "text": "Adapt shared Review DTOs/host panel and React components to native change/source-intent review work, retaining exact host-owned exports and presentation-only state. Add schema/pair/done/retry/menu/host/browser regressions, validate a disposable native fixture, document runtime compatibility, and build/verify a distinguishable VSIX.",
      "touchesFile": [
        "src/shared/review.ts",
        "src/atomic/reviewPanel.ts",
        "webview/src/review/ReviewApp.tsx",
        "scripts/atomicReviewHostSmoke.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::16",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4fEbyqosVvEgG38RDTu9iaQTX2eD3AGDRWKgYY6sTgtUz7npQyubQhx6bdzQtsBor6XQaqwKrREL6W3gHzTCeN1b",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Review recorded change and source intent pairs with completed review reuse",
  "view": "brave-field-51dd",
  "why": "The user changed review authority from a spanning view review to a recorded change/source-intent combination. The old right-click action and report admission are view-only and deliberately ignore completed review work, causing the wrong subject and repeat review work. Integrate the updated local nodeatomic native review contract, move the entry point onto history changes, and reopen completed/existing exact-pair reviews before any preparation/opening of new work."
}
