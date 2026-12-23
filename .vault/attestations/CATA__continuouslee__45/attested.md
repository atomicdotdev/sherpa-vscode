---
intentId: CATA::continuouslee::45
sourceContentHash: blake3:09eaaf92674c727e841b0b2445331253b0a1faa3f197ad8d720c13ef88517a1e
entry_type: attestation
content_hash: 6UUX3YQB4EUNX7G4S6S5RK6GDB3VJMFMEVYMMQ3BIH2A2D2DEJ6A
created_at: 2026-12-21T19:10:12.073960+00:00
updated_at: 2026-12-21T19:10:12.073960+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACZV5P4MTZN6TYFW3TT16GV",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:57c8cfbd020f340f3de4f920df90f05d115cfd6a0e5cd912bbdab93a6dc8fdb7",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added openIntent to ReviewAction/ReviewData/isReviewRequest/isReviewData in src/shared/review.ts, handled it in src/atomic/reviewPanel.ts, and wired openIntent: () => this.openReviewIntent(owner, pair.sourceUid) across refreshed, existing, and preview show() paths in src/atomic/sourceControl.ts.",
      "text": "`src/shared/review.ts`, `src/atomic/reviewPanel.ts`, and `src/atomic/sourceControl.ts` add the strictly validated `openIntent` review action wired through `openReviewIntent(owner, pair.sourceUid)` so clicking `Open intent` safely opens the source intent document in the Intent Ticket webview (`sherpaIntent.open`).",
      "verifiedBy": "npm run typecheck & npm run test:atomic & npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "SourceReviewSurface.tsx renders exactly 4 tabs (Overview, Audits <N>, Metrics, Blast radius) with safe fallback for persisted conformance state, and ConformanceTrace.tsx replaces the Graph/Table toggle with the Open intent button (#open-intent-webview) invoking openIntent.",
      "text": "`webview/src/review/SourceReviewSurface.tsx` removes the `Criteria` tab (leaving 4 tabs: `Overview`, `Audits <N>`, `Metrics`, `Blast radius`, safely falling back to `overview` for any stale persisted `conformance` tab state), and `webview/src/review/visuals/ConformanceTrace.tsx` replaces the `GRAPH | TABLE` toggle with an `Open intent` button (`#open-intent-webview`) that invokes `openIntent`.",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Overview"
    },
    {
      "@id": "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "scripts/atomicReviewBrowserSmoke.mjs verified 4 tabs and openIntent action emission, live Chromium screenshot confirmed 4 tabs + OPEN INTENT button, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "`scripts/atomicReviewBrowserSmoke.mjs` verifies the 4-tab Review shell and `openIntent` action emission, live Chromium screenshot confirms the updated Overview header/tabs/Traceability card, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01maczv5p4mtzn6tyfw3tt16gv-constraint-1",
      "@type": "Constraint",
      "text": "`openIntent` must derive the target file strictly from the native stored `pair.sourceUid` (ULID-validated, `lstat`/`realpath` checked, never from a webview path)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01maczv5p4mtzn6tyfw3tt16gv-scope-in-1",
      "@type": "ScopeItem",
      "text": "Adding strictly validated `openIntent` review action, removing the `Criteria` tab in `SourceReviewSurface.tsx`, replacing Traceability `GRAPH | TABLE` with `Open intent` button, updating smoke tests, and repackaging VSIX."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01maczv5p4mtzn6tyfw3tt16gv-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to legacy draft-view Review (`ReviewApp.tsx`), Audits/Metrics/Blast radius tab contents, Change webview, or Intent Ticket webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACZV5P4MTZN6TYFW3TT16GV-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add optional `openIntent` action to `ReviewAction` / `ReviewData` in `src/shared/review.ts`, dispatch it in `src/atomic/reviewPanel.ts`, and wire `openIntent: () => this.openReviewIntent(owner, pair.sourceUid)` in `src/atomic/sourceControl.ts`.",
      "touchesFile": [
        "src/shared/review.ts",
        "src/atomic/reviewPanel.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACZV5P4MTZN6TYFW3TT16GV-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-2"
      ],
      "taskStatus": "done",
      "text": "Remove the `Criteria` tab from `webview/src/review/SourceReviewSurface.tsx`, pass `onOpenIntent` through `webview/src/review/SourceReviewAnalysis.tsx`, and replace the `GRAPH | TABLE` toggle with the `Open intent` button in `webview/src/review/visuals/ConformanceTrace.tsx` and `webview/src/review/review.css`.",
      "touchesFile": [
        "webview/src/review/SourceReviewSurface.tsx",
        "webview/src/review/SourceReviewAnalysis.tsx",
        "webview/src/review/visuals/ConformanceTrace.tsx",
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACZV5P4MTZN6TYFW3TT16GV-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZV5P4MTZN6TYFW3TT16GV-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update `scripts/atomicReviewBrowserSmoke.mjs` for 4-tab Review shell and `openIntent` action verification, inspect live Chromium screenshot, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::45",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5cayDeLjidfA4xGAQqKvJqPuZCg3GUeLGMEF3p6WCefipyXdW7axkm2wK8g8eMLrHUa7Z6fSQe7DTVHcuEfHBrxS",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Remove Criteria tab from Review webview and replace Traceability Graph/Table toggle with Open intent button",
  "view": "feral-truth-0d57",
  "why": "Acceptance criteria are now surfaced directly inside the Overview tab's Traceability graph and KPI strip, making the standalone `Criteria` tab redundant. Meanwhile, replacing the Traceability card's `GRAPH | TABLE` toggle with an `Open intent` button lets reviewers jump straight from the Traceability graph to the full Intent Ticket webview (`sherpaIntent.open`) in one click."
}
