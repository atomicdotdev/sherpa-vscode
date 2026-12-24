---
intentId: CATA::continuouslee::57
sourceContentHash: blake3:ce2c447468b75985381aa8d2334340e42d3518dc08039c913e843aba55f14ed5
entry_type: attestation
content_hash: E4VOVQ3JWDSX5SBHRYBWN2EIGAXDF5EKQBRR7HGHAG26RMOHCWBQ
created_at: 2026-12-23T14:43:00.475309+00:00
updated_at: 2026-12-23T14:43:00.475309+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAHNCSRGC6MGD4W4S0872WPG",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:b27ad5c0c59968be9f29774db6ab207ca877f8e248d16ad54d90c5e53192c747",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Upgraded AuditResults source-audit-rules in webview/src/review/SourceReviewAnalysis.tsx and review.css to crisp v2 .v2-rule-card grid and .v2-gap-row cards (3px corners, #08041a surface, status-colored left bars, .cf-stat-box chips, pink #ff6bb5 file paths) with zero legacy .source-audit-rule or Badge v1 chrome.",
      "text": "In `webview/src/review/SourceReviewAnalysis.tsx` and `webview/src/review/review.css`, the Audits tab `source-audit-rules` disclosure uses crisp v2 dark `.v2-rule-card` items and `.v2-gap-row` coverage gap cards (sharp 3px corners, `#08041a` fill, `#23194e` border, status-colored left bar, `.cf-stat-box` chips, pink `#ff6bb5` monospace paths) with zero legacy `.source-audit-rule` or `<Badge>` v1 chrome.",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium v2-audits-footer.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Upgraded MetricRow, source-all-observations, source-metric-gaps, and overview-analysis-limits in SourceReviewAnalysis.tsx and review.css to v2 .v2-obs-row, .v2-gap-row, and .blast-caveat-list cards while preserving data-metric-name, search filtering, and exact before/after/convention details.",
      "text": "In `webview/src/review/SourceReviewAnalysis.tsx` and `webview/src/review/review.css`, the Metrics tab `source-all-observations` and `source-metric-gaps` disclosures (and Overview tab `overview-analysis-limits`) replace legacy v1 `.review-card.metric-detail`, `.analysis-gaps`, and `#93c5fd` value styling with crisp v2 dark `.v2-obs-row`, `.v2-gap-row`, and `.blast-caveat-list` surfaces while preserving `data-metric-name`, search filtering, and exact before/after/convention details.",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium v2-metrics-footer.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Inspected v2-audits-footer.png and v2-metrics-footer.png in Chromium; passed npm run typecheck, npm run test:atomic (210 pass), bun scripts/atomicReviewHostSmoke.mjs, npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix.",
      "text": "Live Chromium screenshots of expanded Audits (`source-audit-rules`) and Metrics (`source-all-observations` + `source-metric-gaps`) disclosures confirm crisp v2 Atomic dark parity with zero horizontal overflow; `npm run typecheck`, `npm run test:atomic`, `bun scripts/atomicReviewHostSmoke.mjs`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "Full test suite, host/browser smoke, Chromium screenshots & VSIX verify"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mahncsrgc6mgd4w4s0872wpg-constraint-1",
      "@type": "Constraint",
      "text": "Preserve all disclosure IDs (`source-audit-rules`, `source-all-observations`, `source-metric-gaps`), `data-metric-name` attributes, search filter input, WCAG AA >= 4.5 contrast, and zero horizontal overflow across 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mahncsrgc6mgd4w4s0872wpg-scope-in-1",
      "@type": "ScopeItem",
      "text": "v2 styling & markup modernization for bottom disclosures on Audits (`source-audit-rules`), Metrics (`source-all-observations`, `source-metric-gaps`), and Overview (`overview-analysis-limits`) tabs in `SourceReviewAnalysis.tsx` and `review.css`, plus verification and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mahncsrgc6mgd4w4s0872wpg-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `SlopTriage` (Audits 2-column workspace), `MetricsTreemap`, `CallFlowGraph`, Change webview, or Intent Ticket webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAHNCSRGC6MGD4W4S0872WPG-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-1",
        "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-2"
      ],
      "taskStatus": "done",
      "text": "Upgrade `MetricRow`, `AnalysisOverview`, `AuditResults`, and `MetricResults` bottom disclosures in `webview/src/review/SourceReviewAnalysis.tsx` to crisp v2 Atomic dark markup.",
      "touchesFile": [
        "webview/src/review/SourceReviewAnalysis.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAHNCSRGC6MGD4W4S0872WPG-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-1",
        "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add responsive v2 styles (`.v2-disclosure-body`, `.v2-rule-grid`, `.v2-rule-card`, `.v2-check-row`, `.v2-obs-list`, `.v2-obs-row`, `.v2-gap-list`, `.v2-gap-row`) in `webview/src/review/review.css`.",
      "touchesFile": [
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAHNCSRGC6MGD4W4S0872WPG-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAHNCSRGC6MGD4W4S0872WPG-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify expanded Audits and Metrics disclosures via live Chromium screenshots, run full test/smoke suites, and repackage + verify `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::57",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zTFN5MJ86MvzE2vsb7Ay6W5S9Fv5KVPgxfL7PV5zsZZuGTp54j6WBtbPz9udsG192sVzkm4j3Nd2EU4voRJDzj97",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Upgrade bottom disclosures on Audits and Metrics tabs to v2 dark styling and remove v1 duplication",
  "view": "feral-truth-0d57",
  "why": "The bottom disclosures on the Review webview's Audits tab (`source-audit-rules`), Metrics tab (`source-all-observations` and `source-metric-gaps`), and Overview tab (`overview-analysis-limits`) still render legacy v1 `.review-card`, `.source-audit-rule`, `.analysis-gaps`, light-blue `#93c5fd` counters, and rounded `<Badge>` chips that clash visually with the crisp v2 dark Atomic design used everywhere else in the Review webview. Upgrading all three bottom disclosure interiors to cohesive v2 dark cards, sharp 3px borders, pink monospace file paths, and `.cf-stat-box` status chips eliminates every remaining v1 visual artifact while preserving search, accessibility, and coverage transparency."
}
