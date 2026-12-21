---
intentId: CATA::continuouslee::25
sourceContentHash: blake3:10eaea95711d4c323a1b6cb40749dffed70547ba2c9b55557802a618a1dc8d58
entry_type: attestation
content_hash: Z5UOV7HHPMJFZTGSQUM4HDSPMEVNWWRIJWSXUADW4IYKBZATOI5A
created_at: 2026-12-18T04:25:47.008876+00:00
updated_at: 2026-12-18T04:25:47.008876+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3P69MFWYH7RJPBEGQWNQVK",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:ea60cbb38c8af5b28d5bfcc6d37dbf85a35afcffc8d47a213eaaa2a31293de62",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified [data-signal-detail=\\\"source-impact-details\\\"].open === false by default while CallFlowGraph SVG and contract-break issues lead cleanly on the Blast radius tab.",
      "text": "`ImpactResults` in `webview/src/review/SourceReviewAnalysis.tsx` shows only the heading, any contract-break issues, and `<CallFlowGraph />` expanded by default, with secondary coverage/function/caller/module/risk-driver details collapsed inside `<SignalDetails>` disclosures at the bottom.",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "isReviewRequest/isReviewData validate refreshAnalysis; browser smoke verified #refresh-analysis emits review/action refreshAnalysis; sourceControl merges fresh prepareSourceReview calculations while preserving stored review identity, judgments, signature, and retained JSON export.",
      "text": "Stored reviews expose an explicit, opt-in `refreshAnalysis` action (`src/shared/review.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/sourceControl.ts`, `webview/src/review/SourceReviewSurface.tsx`) that recomputes visual analysis read-only via `prepareSourceReview` with the current installed Atomic runtime while preserving all stored review identity, human judgments, signature status, and retained export bytes untouched.",
      "verifiedBy": "npm run test:atomic & npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Typecheck, 208/208 Atomic tests, Chromium browser smoke, and universal VSIX packaging/verification all passed (releases/atomic-sherpa-0.2.0.vsix, 5.99 MB, 125 files).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass with zero errors and output an updated `releases/atomic-sherpa-0.2.0.vsix`.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3p69mfwyh7rjpbegqwnqvk-constraint-1",
      "@type": "Constraint",
      "text": "Existing `done` and `in_progress` review opening must never invoke `prepareSourceReview` automatically; refresh happens strictly on explicit human click of the Refresh analysis button and never overwrites stored review judgments or JSON export bytes."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3p69mfwyh7rjpbegqwnqvk-scope-in-1",
      "@type": "ScopeItem",
      "text": "Decluttering `ImpactResults`, adding opt-in read-only `refreshAnalysis` action for stored reviews, tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3p69mfwyh7rjpbegqwnqvk-scope-out-1",
      "@type": "ScopeItem",
      "text": "No automatic regeneration when opening stored reviews; no mutation of stored review intents, judgments, or retained JSON export bytes."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3P69MFWYH7RJPBEGQWNQVK-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-1"
      ],
      "taskStatus": "done",
      "text": "Declutter `ImpactResults` in `webview/src/review/SourceReviewAnalysis.tsx` so `<CallFlowGraph />` (and any contract-break issues) lead cleanly without noisy expanded prose cards underneath.",
      "touchesFile": [
        "webview/src/review/SourceReviewAnalysis.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3P69MFWYH7RJPBEGQWNQVK-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add the strictly validated `refreshAnalysis` action to `src/shared/review.ts`, `src/atomic/reviewPanel.ts`, `src/atomic/sourceControl.ts`, and `webview/src/review/SourceReviewSurface.tsx`, updating only the displayed analysis on explicit user click while preserving stored judgments and retained JSON export.",
      "touchesFile": [
        "src/shared/review.ts",
        "src/atomic/reviewPanel.ts",
        "src/atomic/sourceControl.ts",
        "webview/src/review/SourceReviewSurface.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3P69MFWYH7RJPBEGQWNQVK-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3P69MFWYH7RJPBEGQWNQVK-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update unit/browser tests (`scripts/atomicReviewDashboard.test.mjs`, `scripts/atomicReviewBrowserSmoke.mjs`) to verify the decluttered Blast radius tab and `refreshAnalysis` action, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewDashboard.test.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::25",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "znwP9zByVAmqXab1qCwifiTPXDxqCCRt6GS367SJ8J3htzXVYFc6dtYXdhdgXVAiDNYW8NEsnsG6RM1toNKPTM6X",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Clean up Blast radius tab noise and add Refresh analysis action",
  "view": "feral-truth-0d57",
  "why": "The Blast radius tab currently renders noisy duplicate prose cards (Changed functions, Observed callers, Imports, Risk drivers) directly below the Direct-Call Blast Radius SVG, cluttering the visual graph. Additionally, stored in-progress reviews opened under an older Atomic runtime remain stuck showing pre-fix call-graph snapshots (e.g. missing JSX/arrow-function calls) with no read-only way for a reviewer to refresh visual analysis using the installed Atomic runtime without losing stored human judgments."
}
