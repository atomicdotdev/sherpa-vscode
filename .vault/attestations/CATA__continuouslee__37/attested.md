---
intentId: CATA::continuouslee::37
sourceContentHash: blake3:8558f8fccd556808f44f0c2088038ec64f31b57171c9db761155ddcdfceb82b3
entry_type: attestation
content_hash: V4PEZA6TKMBYVJBHJKEABEXNKSLHQ6K3JJ5NM5GSPKIA3BJ72QTQ
created_at: 2026-12-21T17:39:32.780037+00:00
updated_at: 2026-12-21T17:39:32.780037+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACTTX66MZMRCZSYPDWCHCAN",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0b6c75d46a0c76ca31f47ea61d4b206c785ab2d1720378ab266d57f0e0fb05db",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified .provenance-tab count is 3 (Provenance, What changed, Trust), Ledger tab removed, and header Raw ledger button toggles .raw-ledger directly.",
      "text": "`webview/src/atomicGraphView.ts` renders only 3 tabs (`Provenance`, `What changed <N>`, `Trust`), removing the `Ledger` tab while keeping the header `Raw ledger` button toggling `.raw-ledger` directly.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs & npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "When renderWhatChangedWorkspace renders (fileAnalysis/fileDiffs present), legacy renderFiles is omitted beneath it, keeping only the 2-column workspace + Blast Radius while preserving legacy fallback for synthetic fixtures.",
      "text": "When `renderWhatChangedWorkspace` renders the rich 2-column workspace (`fileAnalysis` / `fileDiffs` present), `webview/src/atomicGraphView.ts` omits the redundant legacy `WHAT CHANGED` file list section at the bottom (falling back to it only when neither `fileAnalysis` nor `fileDiffs` is returned).",
      "verifiedBy": "webview/src/atomicGraphView.ts & npm run test:atomic"
    },
    {
      "@id": "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macttx66mzmrczsypdwchcan-constraint-1",
      "@type": "Constraint",
      "text": "Keep `.raw-ledger` accessible via the header `Raw ledger` button (hidden until opened so it doesn't clutter the bottom of any tab), and preserve legacy fallback when `fileAnalysis`/`fileDiffs` are absent."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macttx66mzmrczsypdwchcan-scope-in-1",
      "@type": "ScopeItem",
      "text": "Removing the `Ledger` tab and suppressing the redundant legacy `WHAT CHANGED` file list when the new 2-column workspace renders in `webview/src/atomicGraphView.ts`, updating tests, and repackaging the VSIX."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macttx66mzmrczsypdwchcan-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `whatChangedWorkspace.ts`, `Provenance` tab, `Trust` tab, host RPCs, or Review/Intent webviews."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACTTX66MZMRCZSYPDWCHCAN-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-1"
      ],
      "taskStatus": "done",
      "text": "Remove the `Ledger` tab from `.provenance-tabs` in `webview/src/atomicGraphView.ts` and keep `.raw-ledger` toggled by the header `Raw ledger` button.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACTTX66MZMRCZSYPDWCHCAN-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-2"
      ],
      "taskStatus": "done",
      "text": "Omit `renderFiles` beneath the new 2-column `What changed` workspace in `webview/src/atomicGraphView.ts` when `renderWhatChangedWorkspace` renders, keeping Blast Radius accessible.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACTTX66MZMRCZSYPDWCHCAN-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACTTX66MZMRCZSYPDWCHCAN-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update tab-count assertions in `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs`, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs",
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::37",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zZUHehz9EdmaiF7V6bbWxRmwtJ39NwHV71ecCNy2DTBM12pLdyrJL9SD6xQqntaEYvZ3Fn46Jpyi1WzdWZuwmEuk",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Remove redundant legacy What changed file list and remove Ledger tab",
  "view": "feral-truth-0d57",
  "why": "With the new 2-column What changed workspace (FILES sidebar + Slop Triage + Measurements + Unified File Diff) active on real changes, the legacy `WHAT CHANGED` file list (`All / Code & other / Vault`, `.vault/attestations/...`) at the bottom is redundant noise. Likewise, the separate `Ledger` tab duplicates the header's `Raw ledger` toggle. Removing both leaves a cleaner 3-tab Change screen (`Provenance`, `What changed`, `Trust`)."
}
