---
intentId: CATA::continuouslee::38
sourceContentHash: blake3:c5df1d1158e7030602466c9c58fed6d7a1d0d304365127d09ca6a33fdb341df5
entry_type: attestation
content_hash: FLJMLBUXSLTJLJLJ67UMK7UHJBNDAUHN7XQYNBG5UDXJKCAJFKZQ
created_at: 2026-12-21T17:44:24.873145+00:00
updated_at: 2026-12-21T17:44:24.873145+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACV4WRGCE6JK26Y7P0C8H2N",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:8437043ef814e12b10837d610ade90889a542882015a4a9428ad54f2b73350d1",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACV4WRGCE6JK26Y7P0C8H2N-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "When hasWorkspace is true, changed.hidden is set to true so the legacy BLAST RADIUS card is absent beneath the What changed workspace; clicking header Open change graph unhides it on demand.",
      "text": "When `renderWhatChangedWorkspace` renders in `webview/src/atomicGraphView.ts`, the bottom `.changed-card` (containing the legacy `BLAST RADIUS` matrix) is hidden by default (`changed.hidden = true`) and is only revealed if the user explicitly clicks `Open change graph` in the header.",
      "verifiedBy": "webview/src/atomicGraphView.ts & npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MACV4WRGCE6JK26Y7P0C8H2N-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macv4wrgce6jk26y7p0c8h2n-constraint-1",
      "@type": "Constraint",
      "text": "Keep the header `Open change graph` action functional on demand and preserve 100% compatibility with existing smoke/unit tests."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macv4wrgce6jk26y7p0c8h2n-scope-in-1",
      "@type": "ScopeItem",
      "text": "Hiding the legacy `BLAST RADIUS` card beneath the `What changed` workspace in `webview/src/atomicGraphView.ts`, verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macv4wrgce6jk26y7p0c8h2n-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to the Review webview Blast Radius tab, Provenance tab, Trust tab, or synthetic test fixtures without `fileAnalysis`/`fileDiffs`."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACV4WRGCE6JK26Y7P0C8H2N-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACV4WRGCE6JK26Y7P0C8H2N-ac-1"
      ],
      "taskStatus": "done",
      "text": "Hide `.changed-card` when `hasWorkspace` is true in `webview/src/atomicGraphView.ts` and unhide it if `Open change graph` is clicked in the top bar.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::38",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2P2yPDsg6mKTje5aRcVNrit3o2urSSMZL3XJMHwky1QbsRsZmRzYCCByXLKirTTjMrtSKUnRNQTyyyZEszhuo2An",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Hide legacy Blast Radius card beneath What changed workspace by default",
  "view": "feral-truth-0d57",
  "why": "When viewing a real change's `What changed` tab, the legacy `BLAST RADIUS` card below the Unified File Diff adds unnecessary clutter (blast radius now lives cleanly inside the dedicated Atomic Review screen). Hiding `.changed-card` by default when the 2-column `What changed` workspace is active keeps the `What changed` tab clean and focused while still letting the header `Open change graph` button reveal the graph on demand."
}
