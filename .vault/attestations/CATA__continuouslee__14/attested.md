---
intentId: CATA::continuouslee::14
sourceContentHash: blake3:842fe17a0974378dbc3066ad4fa9465d71bbc621a166c555da90088300a1f179
entry_type: attestation
content_hash: SYGH5NZNTFZWHZZ5WBFNMESGU5E5UAW2JZLZXSUDL3S44UHJROLA
created_at: 2026-12-01T17:49:30.257548+00:00
updated_at: 2026-12-01T17:49:30.257548+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8S8M77AH1A6X86ZSH77DR9C",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:45813aa2f1ec3adf550eb910d5a1be4046ec79811167f1787f98223a39b07ea9",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8S8M77AH1A6X86ZSH77DR9C-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Native manifest review/status and stored frontmatter identity checked; structured subject references parsed outside code fences; retained project/view/report consistency gates reuse. One existing or explicitly chosen/preferred record reopens; ambiguity/cancellation never publishes. Actual demo-1 lookup resolves DEMO::6–10 and repeatedly reopens explicit DEMO::6 with its retained one-criterion report instead of current 187-criterion recursive context.",
      "text": "Review Draft View resolves eligible existing review intents through native vault reads and explicit retained review-subject bindings to the selected project/view, never by title/shared paths. A single or user-selected/preferred existing review is reopened with its retained report and clear existing ID/freshness labels. Ambiguous duplicates require explicit selection; cancelled selection creates/changes nothing. Missing review work remains inspection-only, never automatic publication.",
      "verifiedBy": "native review lookup tests, host workflow and actual demo-1 read-only regression"
    },
    {
      "@id": "urn:atomic:ac:01M8S8M77AH1A6X86ZSH77DR9C-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "163 Atomic tests/typechecks/browser checks pass. Host regressions verify same panel/UID, editor-local preference, explicit duplicate choice, stale preserved evidence, exact raw stored export, revision/trust/owner/disposal/path guards and safe checklist navigation. Demo-1 database, all intent IDs and on-disk intent hashes remain unchanged across repeated native reopening. Universal 0.0.4 VSIX built, archived assets byte-match current dist and extracted native smoke passes. Full suite 261 passed, 1 unchanged root npm-list dependency failure.",
      "text": "Changed draft/context pins mark the selected retained review stale without overwriting checklist edits, changing its ID, resetting assessments or refreshing evidence. Repeated clicks reuse a project/view/review-scoped panel and selection. Exact stored review evidence can be exported with an honest format label; any open-checklist action is host-scoped to the validated review record. Unit/host/browser and actual demo-1 read-only tests verify no new intents, database changes or review-document edits; types/build and a new local VSIX pass.",
      "verifiedBy": "163 Atomic tests, TypeScript, Chromium, native read-only hashing and exact VSIX verification"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8s8m77ah1a6x86zsh77dr9c-constraint-1",
      "@type": "Constraint",
      "text": "User chose reopen-and-flag-stale, not automatic refresh. Match actual retained subject scope project/view and supported snapshot mode; do not infer ownership from titles, filenames or shared code paths. Preserve exact stored evidence and human work, keep stale evidence visibly separate from current returned pins, and require an explicit choice among multiple eligible existing reviews. All demo-1 operations remain read-only; no replaying its publisher. Keep trust/owner/disposal/path and narrow-message guards. Never present reconstructed retained report bytes as original GenerateReview response bytes."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8s8m77ah1a6x86zsh77dr9c-scope-in-1",
      "@type": "ScopeItem",
      "text": "Sherpa read-only existing-review resolution/reopening, explicit duplicate choice and editor-local preference, stale retained-evidence presentation, safe panel/checklist navigation/export, regressions, docs and local VSIX packaging. Read-only diagnosis/validation of the user-specified demo repository."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8s8m77ah1a6x86zsh77dr9c-scope-out-1",
      "@type": "ScopeItem",
      "text": "No deletion/merging/archiving of the user's duplicate review records, checklist or approval mutation, evidence refresh/repinning, new review-intent creation on inspection, signing, reviewer grants, producer/nodeatomic contracts or native installation, direct database parsing or filesystem evidence fallback. Native CLI publisher's upstream hash-only deduplication remains a separately identified producer issue, not claimed fixed by this client reopening path. No public publication or automatic editor install."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8S8M77AH1A6X86ZSH77DR9C-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S8M77AH1A6X86ZSH77DR9C-ac-1"
      ],
      "taskStatus": "done",
      "text": "Implement bounded native-vault review lookup, parse only explicit structured subject references, validate retained project/view/snapshot consistency, compute pin staleness and wire explicit duplicate selection/preference into the draft review command.",
      "touchesFile": [
        "src/atomic/reviewReuse.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8S8M77AH1A6X86ZSH77DR9C-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S8M77AH1A6X86ZSH77DR9C-ac-2"
      ],
      "taskStatus": "done",
      "text": "Reuse panel state, label pinned retained evidence versus current analysis and stale source reasons, preserve exact stored export bytes, cover safety/idempotency regressions and validate the reported repository without mutating it. Rebuild a distinguishable local VSIX.",
      "touchesFile": [
        "src/atomic/reviewPanel.ts",
        "src/atomic/reviewDashboard.ts",
        "scripts/atomicReviewReuse.test.mjs",
        "scripts/atomicReviewHostSmoke.mjs",
        "scripts/atomicReviewReuseNativeSmoke.mjs",
        "src/atomic/reviewSnapshot.ts",
        "README.md",
        "package.json",
        "package-lock.json",
        "CHANGELOG.md"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::14",
  "kind": "bug",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5s4vCsHJAWNiMuQVm2y9HjjqsPMu5hKhQveUx6yxFAoDFGHuqTFVSujV92vanWKtEJkNnDMkZoJPdfDRTE6NQtGi",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Reopen existing draft review evidence without creating duplicate review intents",
  "view": "brave-field-51dd",
  "why": "The user found five open review intents (DEMO::continuouslee::6–10) for the exact same draft state/membership in /Users/leefaus/Runnables/workshop/demo-1. Prior publisher deduplication used a changing report/subject hash; its reports recursively included earlier review checklists, doubling new checklist sizes from 6 to 96. Current read-only inspection avoids publication but does not reconnect the user to existing review work. Review must reopen the existing record and preserve its retained evidence/checklist, flagging stale pins rather than silently refreshing or creating another intent."
}
