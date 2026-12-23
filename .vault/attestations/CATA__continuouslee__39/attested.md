---
intentId: CATA::continuouslee::39
sourceContentHash: blake3:9744b8b1a07651761894194e7a72ae10d3d9d057b9904949cb5c7b3578659d27
entry_type: attestation
content_hash: UMB4LBKEVYBBUPVNIJ3E5NWRQGGRD52ZOHES4AXKQCPB5KLQT62A
created_at: 2026-12-21T17:53:49.922279+00:00
updated_at: 2026-12-21T17:53:49.922279+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACVFNKR3T6R0JF5THQ2TMEN",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:1be193fdbfb1c667c51eddc359f3fe400d9aeb78d09902001365e1307c0bedaa",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added ChangeTrustSummary to src/shared/atomicEvidence.ts and implemented EvidenceExplorer.enrichTrustSummary in src/atomic/evidenceExplorer.ts using vault.getSignedIntent, vault.listIntents, getReview, and inspectReviews gated on client.generateReview, keeping all 208 Atomic unit tests passing with zero extra RPCs on synthetic doubles.",
      "text": "`src/shared/atomicEvidence.ts` and `src/atomic/evidenceExplorer.ts` project optional read-only `trustSummary` (`intentId`, `intentTitle`, `intentStatus`, `signatureValid`, `sourceFresh`, `signerDid`, `reviewStatus`, `reviewId`) by verifying the governing intent's stored cryptographic attestation via `vault.getSignedIntent` and review approval status via `inspectReviews` / `vault.listIntents` when `generateReview` is available, without altering behavior on synthetic test doubles.",
      "verifiedBy": "npm run test:atomic & live Chromium render on train-tracks IYOGPUMGY5TC"
    },
    {
      "@id": "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated renderHeroAndTelemetry and renderTrust in webview/src/atomicGraphView.ts and webview/src/atomicGraph.css with green INTENT ATTESTED + amber REVIEW IN PROGRESS / NEEDS REVIEW pills, a prominent review-completion CTA banner (Run review to complete intent / Continue review / Open review + Open linked intent + Inspect stored attestation), a 2x2 verification grid (Governing Intent, Intent Attestation + signer DID, Independent Review, Change Signature & SHACL), and collapsed disclosures for Recorded decision and technical notes.",
      "text": "The `Trust` tab and Hero badge in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` clearly separate verified intent provenance (`ATTESTED · FRESH` green badge + signer DID) from independent review completion (`Run review to complete this intent` / `Continue review` hero CTA banner + 2x2 verification grid), tucking technical notes and recorded decisions cleanly inside collapsed disclosures.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks Trust tab"
    },
    {
      "@id": "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live Chromium screenshot on /Users/leefaus/Projects/train-tracks (IYOGPUMGY5TC) confirmed verified TRAI::continuouslee::1 attestation + TRAI::continuouslee::2 in-progress review CTA, and all 7 verification gates passed (208/208 Atomic tests, 9/9 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "Live Chromium screenshot of the `Trust` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC`) confirms clean visual hierarchy and truthful attested-intent / needs-review status, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macvfnkr3t6r0jf5thq2tmen-constraint-1",
      "@type": "Constraint",
      "text": "Author attestation must always be presented truthfully as author provenance, never independent reviewer acceptance; synthetic test doubles without `generateReview` must make zero extra vault/review RPCs."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macvfnkr3t6r0jf5thq2tmen-scope-in-1",
      "@type": "ScopeItem",
      "text": "Read-only `trustSummary` projection (`src/shared/atomicEvidence.ts`, `src/atomic/evidenceExplorer.ts`), redesigned `Trust` tab and Hero attestation/review badges (`webview/src/atomicGraphView.ts`, `webview/src/atomicGraph.css`), visual verification, and VSIX repackaging."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macvfnkr3t6r0jf5thq2tmen-scope-out-1",
      "@type": "ScopeItem",
      "text": "No fabrication of approval or signature trust; no changes to Review webview, Intent Ticket webview, or Provenance/What changed tabs."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACVFNKR3T6R0JF5THQ2TMEN-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add optional `trustSummary` to `ChangeEvidence` in `src/shared/atomicEvidence.ts` and compute real read-only intent attestation + review status inside `EvidenceExplorer.enrichFileAnalysis` in `src/atomic/evidenceExplorer.ts`.",
      "touchesFile": [
        "src/shared/atomicEvidence.ts",
        "src/atomic/evidenceExplorer.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACVFNKR3T6R0JF5THQ2TMEN-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-2"
      ],
      "taskStatus": "done",
      "text": "Redesign `renderTrust` and Hero status pills in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` with the prominent Review Completion CTA card, 2x2 Trust Verification Grid, and collapsed technical disclosures.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACVFNKR3T6R0JF5THQ2TMEN-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshot of the Trust tab on `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::39",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3Jgbt9PfmBBD9MvcF1bzacwqFoCgbQBFGKvHykkY985CzWT4JcmhMgNrqRrfgvzSZLjdgqGqEWYU6TqUSnZ1zU7s",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Upgrade Trust tab with real intent attestation verification and Run review to complete CTA",
  "view": "feral-truth-0d57",
  "why": "The Trust tab currently shows a vague \"Recorded evidence · verification incomplete\" message alongside raw unverified placeholders and a raw markdown decision dump—failing to surface that the governing intent is cryptographically attested and fresh while clearly guiding the reviewer to run a review to complete the intent. Surfacing live native attestation verification (`getSignedIntent` + `inspectReviews`) and elevating a clear \"Run review to complete this intent\" call-to-action makes the Atomic trust story immediately clear and actionable."
}
