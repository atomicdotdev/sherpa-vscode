---
intentId: CATA::continuouslee::13
sourceContentHash: blake3:655d4fbcacd269253e86f179879906f23caad74358213461b46b99b89ff0920b
entry_type: attestation
content_hash: XQJWWD2S22QC3LDYQDWYUQK7HSTRJWRDTOCVNGDHIKBFRE7OMITA
created_at: 2026-12-01T16:39:54.053925+00:00
updated_at: 2026-12-01T16:39:54.053925+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8S3Z8WRX0TFJA1JN367G16V",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:5516310a3c641b0a8a3b41766324bc8e48355efcf6ff62afa3c1fd7829794054",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "User-rejected linear presentation replaced: full-width responsive 3/2/1-column card layout, distinct semantic summary states, issue-prioritized compact audit cards, measured-first grouped metrics, reason-grouped gaps, searchable Code/Vault filename-folder rows and filtered criteria. Dense fixture reproduces 27 paths, 12 completed/78 skipped checks, 10 measured/80 unavailable observations and 187 criteria; screenshots under the user's dark-theme colors, normal/narrow/light layouts inspected. Native inspection/export/approval boundaries unchanged.",
      "text": "Review Draft View generates the selected known draft's recorded snapshot in-process via nodeatomic, without CLI fallback, view switching or automatic publication. A reference-led dashboard presents Overview, Anti-slop, Conformance and Blast radius tabs, observed audit/metric coverage, findings, files and immutable source/state/membership pins; intents are context only. Missing/skipped/partial evidence and absent reviewer/approval data are explicit, not fabricated readiness.",
      "verifiedBy": "reviewer-first dense-data renderer and Chromium checks"
    },
    {
      "@id": "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Typecheck and 155 Atomic tests pass. Chromium asserts semantic color differences, actual grid-column changes at 1920/1270/1065/760/600/360 widths, bounded dense content, audit/path/criterion filtering, measured-first disclosure hierarchy, keyboard/CSP/export-only messaging and actual native finding priority. Vendored and packaged active/inactive native tests pass. Real version 0.0.3 VSIX rebuilt and verified, archived assets match dist, extracted native smoke passes. Full suite 253 passed with 1 unchanged root npm-list dependency-tree failure.",
      "text": "Native report admission rejects malformed, oversized, mismatched-schema/view/scope payloads. Nonce-CSP rendering escapes all untrusted data, tabs and disclosures are keyboard responsive, and JSON export is limited to exact admitted snapshot bytes through a user-chosen host save dialog. Host trust/owner/selection checks survive async generation; targeted unit/host, browser and type checks pass and the extension builds.",
      "verifiedBy": "TypeScript, 155 Atomic tests, dense Chromium workflow, native smoke and VSIX byte verification"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8s3z8wrx0tfja1jn367g16v-constraint-1",
      "@type": "Constraint",
      "text": "Scope is the exact selected draft view and pinned recorded snapshot, never inferred intent ownership or working-copy files. Readiness/clean status must reflect actual completed checks and limitations; zero findings is not proof of clean unexecuted rules or acceptance. Preserve report pins and exact JSON bytes. Do not use the mockup's invented reviewers/intent-based subject or active signing affordance. Keep restrictive CSP, bounded projection, text escaping and a minimal export-only host message surface; respect unrelated changes."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8s3z8wrx0tfja1jn367g16v-scope-in-1",
      "@type": "ScopeItem",
      "text": "Sherpa draft-view review dashboard, read-only report adapter, context menu/host routing, exact JSON export, tests, docs, extension build and local VSIX validation. Refresh the built vendored nodeatomic artifact to the already-implemented GenerateReview contract, record its provenance, align Atomic/Git ignore exceptions so the vendored build is recorded, and install only its declared protobufjs 8 runtime dependency locally with scripts disabled; do not repair the unrelated root dependency tree."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8s3z8wrx0tfja1jn367g16v-scope-out-1",
      "@type": "ScopeItem",
      "text": "Producer/nodeatomic source or contract changes, native runtime installation, automatic review-intent creation, review approval/signing/reviewer assignment, intent mutation, application recording/switching/pushing, external analyzer execution, general/root dependency repair, unrelated change dashboard and public publication. Native recording/view switches are allowed only to provision disposable test repositories, never the reviewed user repository."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8S3Z8WRX0TFJA1JN367G16V-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-1"
      ],
      "taskStatus": "done",
      "text": "Project the native versioned view report into a bounded display model, implement the dashboard and wire the selected draft view action to read-only generation. Retain explicit legacy publication helpers but do not invoke them from inspection.",
      "touchesFile": [
        "src/atomic/reviewSnapshot.ts",
        "src/atomic/reviewDashboard.ts",
        "src/atomic/reviewPanel.ts",
        "src/atomic/sourceControl.ts",
        "src/atomic/reviewDashboardStyle.ts",
        "src/atomic/model.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8S3Z8WRX0TFJA1JN367G16V-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add parser/coverage/security and draft-boundary tests, verify UI interactions with Chromium and a real native temporary snapshot, document changed workflow and build the extension.",
      "touchesFile": [
        "scripts/atomicReviewDashboard.test.mjs",
        "scripts/atomicReviewHostSmoke.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs",
        "README.md",
        "scripts/atomicReviewNativeSmoke.mjs",
        "vendor/nodeatomic/NOTICE",
        "package.json",
        ".atomicignore"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8S3Z8WRX0TFJA1JN367G16V-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-1"
      ],
      "taskStatus": "done",
      "text": "Correct the user-rejected text-heavy layout: semantic status colors, adaptive full-width card layout, compact audit cards, measured-first grouped metrics with unavailable observations collapsed by reason, filtered/searchable filename/folder rows, and secondary conformance context rather than an overflowing permanent sidebar. Preserve every report fact and existing safety boundary.",
      "touchesFile": [
        "src/atomic/reviewDashboard.ts",
        "src/atomic/reviewDashboardStyle.ts",
        "src/atomic/reviewPresentation.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8S3Z8WRX0TFJA1JN367G16V-4",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-2"
      ],
      "taskStatus": "done",
      "text": "Exercise realistic dense data (27 paths, 90 metrics including 80 unavailable observations, 187 criteria and multiple context intents) at wide, normal and narrow editor sizes. Verify local filtering/search/disclosures, visible density, semantic colors, keyboard/CSP/export guards, then rebuild and verify a fresh VSIX.",
      "touchesFile": [
        "scripts/reviewDashboardFixture.mjs",
        "scripts/atomicReviewDashboard.test.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs",
        "package.json",
        "package-lock.json",
        "CHANGELOG.md"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::13",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zFqU4U6fcS8ceAzbpbPfDKC9rejRjHy1aVuN1EkrondzsHLbqoTWaUJYWXcBVJRrs8mUTPUgQLCcKASZgZ9CZMEF",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Build a draft-view scoped review dashboard from native reports",
  "view": "brave-field-51dd",
  "why": "The user supplied a revised review-dashboard reference and corrected its subject: reviews inspect a draft view, not an intent. Replace the publish-first HTML-wrapper flow with a read-only, explicitly draft-scoped native report dashboard. Intents are supporting conformance evidence, never invented review owners; inspection must not fail merely because no linked work is ready for publication."
}
