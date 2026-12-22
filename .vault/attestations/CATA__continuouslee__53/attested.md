---
intentId: CATA::continuouslee::53
sourceContentHash: blake3:3de4568c90738ace4e9023ceed2ef2075f151f4affb994b2b86a5fb1d3b84da1
entry_type: attestation
content_hash: 23WTY5WGEEQIUFDNVBX54W2RR3H5QSTBIBEOVCNOORGPIQQ4GL6Q
created_at: 2026-12-22T17:16:33.529319+00:00
updated_at: 2026-12-22T17:16:33.529319+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAFBX37N2RWGT18KRV9WKY3Q",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a6a1fdd994ec253c66f861381c7428b2d4c8a68a418eb3312807fd0d45254e19",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAFBX37N2RWGT18KRV9WKY3Q-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated webview/src/helpers/atomicTicket.ts to pass isReviewIntent (checking metadata.kind === 'review', ::review-card directives, or review tasks without local acceptance criteria) into header() and omit Open review when isReviewIntent is true while preserving Edit intent and Intent graph.",
      "text": "In `webview/src/helpers/atomicTicket.ts`, `header(intent, rootSections, isReviewIntent)` omits the `Open review` button whenever `isReviewIntent` is true (`metadata.kind === 'review'`, any `::review-card` directive, or review tasks without local acceptance criteria), while continuing to render `Open review` on non-review intents and keeping `Edit intent` and `Intent graph` intact on all intents.",
      "verifiedBy": "bun test scripts/atomicIntentView.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MAFBX37N2RWGT18KRV9WKY3Q-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added unit test in scripts/atomicIntentView.test.mjs verifying hero actions on source intents (['Edit intent', 'Open review', 'Intent graph']) vs kind:review and ::review-card review intents (['Edit intent', 'Intent graph']); all 210 Atomic tests, typecheck, and universal VSIX packaging/verification passed.",
      "text": "Unit tests in `scripts/atomicIntentView.test.mjs` verify that `Open review` is absent on review intents (`kind: review` and review-card intents) and present on standard source intents, and `npm run typecheck`, `npm run test:atomic`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mafbx37n2rwgt18krv9wky3q-constraint-1",
      "@type": "Constraint",
      "text": "Preserve exact button order (`Edit intent` first in `.atomic-ticket-title-row`) so existing tests and keyboard navigation remain unaffected."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mafbx37n2rwgt18krv9wky3q-scope-in-1",
      "@type": "ScopeItem",
      "text": "Hero action bar button visibility for review intents in `webview/src/helpers/atomicTicket.ts`, unit tests in `scripts/atomicIntentView.test.mjs`, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mafbx37n2rwgt18krv9wky3q-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to the Change webview Trust tab, Review webview, or `Intent graph` / `Edit intent` buttons."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAFBX37N2RWGT18KRV9WKY3Q-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFBX37N2RWGT18KRV9WKY3Q-ac-1"
      ],
      "taskStatus": "done",
      "text": "Pass `isReviewIntent` into `header()` in `webview/src/helpers/atomicTicket.ts` (including `review-card` directive detection) and render `Open review` only when `!isReviewIntent`.",
      "touchesFile": [
        "webview/src/helpers/atomicTicket.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFBX37N2RWGT18KRV9WKY3Q-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFBX37N2RWGT18KRV9WKY3Q-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add unit tests in `scripts/atomicIntentView.test.mjs`, run full typecheck + Atomic test suite, and rebuild/verify `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicIntentView.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::53",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5PHDvQTkVe3Eu4zEphqm4mMc7JPA7ExAqZiERLV7zE5sAqK63H8oi5W5wNxsVBEwkvnGjMM7sCrmtaGJctcMxh7T",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Hide Open review CTA when Intent webview is already displaying a review intent",
  "view": "feral-truth-0d57",
  "why": "When the Intent webview (`webview/src/helpers/atomicTicket.ts`) renders a review intent (`kind: review`, or containing `::review-card` / cross-intent criterion tasks), the hero action bar still renders an `Open review` button even though the user is already viewing the review itself. Hiding `Open review` for review intents while preserving it on source work intents removes confusing redundant navigation."
}
