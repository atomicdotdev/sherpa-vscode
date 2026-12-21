---
intentId: CATA::continuouslee::42
sourceContentHash: blake3:fbe2d373bdfd2be0d2ce4c86513e0e7b978c74209a942b500afe937e14cf7b24
entry_type: attestation
content_hash: RFMVRSMYWPDF56X7KGL35FYYABYF7NDGM5H4BQWFSRZE5TDEB7UQ
created_at: 2026-12-21T18:33:38.956061+00:00
updated_at: 2026-12-21T18:33:38.956061+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACXS0F0JCKVS7EFT3D1H6TX",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:29b9f4e4f45496ea75ccddba75c923eb1fcfbfe2b926dee221a901e6f03a16e3",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "SlopTriage.tsx and review.css render the exact 2-column What changed workspace: FILES [4] sidebar with purple active item and anomaly/diff stats, RECORDED DIFF header + Open in editor, framed WHAT STANDS OUT IN THIS FILE card with outlined KPI pills and solid severity badges (WCAG AA compliant), framed MEASUREMENTS card with 3-column dark KPI boxes and CHANGED METHODS chips, and framed UNIFIED FILE DIFF card with auto-scroll-to-highlight and clean hunk headers.",
      "text": "`webview/src/review/visuals/SlopTriage.tsx` and `webview/src/review/review.css` match the Change webview's `What changed` 2-column workspace: left `FILES` sidebar (`[N]` boxed count, purple active item, anomaly/finding/diff stats), right `RECORDED DIFF` header + `Open in editor`, framed `WHAT STANDS OUT IN THIS FILE` card (boxed green/amber/danger pills, solid severity badges, `Jump L...` scrolling/highlighting inline diff + opening location, `Why?` disclosure), framed `MEASUREMENTS` card (scope dropdown, method counts, 3-column dark KPI boxes, `CHANGED METHODS` interactive chips), and framed `UNIFIED FILE DIFF` card with scroll-to-highlight.",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Audits tab"
    },
    {
      "@id": "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "AuditResults leads immediately with SlopTriage 2-column workspace and places the collapsed Audit rule coverage disclosure (including truthful check counts, audit notice, and coverage gaps) cleanly framed below it.",
      "text": "`webview/src/review/SourceReviewAnalysis.tsx` opens the `Audits` tab directly into the 2-column workspace and places the collapsed `Audit rule coverage` and coverage-gap notes cleanly below it in matching dark card framing, retaining truthful audit-check counts and notice text.",
      "verifiedBy": "npm run test:atomic:review:browser & webview/src/review/SourceReviewAnalysis.tsx"
    },
    {
      "@id": "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live Chromium screenshot of train-tracks Review Audits tab visually matched the Change webview What changed workspace (and caught/fixed duplicate @@ hunk marker), and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "Live Chromium screenshot of the Review `Audits` tab on `/Users/leefaus/Projects/train-tracks` (`TRAI::continuouslee::2`) visually matches the Change webview's `What changed` workspace, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macxs0f0jckvs7eft3d1h6tx-constraint-1",
      "@type": "Constraint",
      "text": "Preserve all existing test hooks (`data-viz=\"slop-triage\"`, `data-file-path`, `data-anomaly`, `data-open-location`, `#file-metric-scope`, `.metric-stat-card`, `.focus-bar`, canonical `.diff-line` colors, WCAG AA >= 4.5 contrast, zero horizontal overflow from 360px to 1920px)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macxs0f0jckvs7eft3d1h6tx-scope-in-1",
      "@type": "ScopeItem",
      "text": "Review webview `Audits` tab workspace (`SlopTriage.tsx`, `AuditResults` in `SourceReviewAnalysis.tsx`, `review.css`), live Chromium visual verification, tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macxs0f0jckvs7eft3d1h6tx-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Review Overview/Metrics/Blast radius/Criteria tabs, Change webview, or host DTO/RPC contracts."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACXS0F0JCKVS7EFT3D1H6TX-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-1"
      ],
      "taskStatus": "done",
      "text": "Upgrade `webview/src/review/visuals/SlopTriage.tsx` and `webview/src/review/review.css` to match the Change webview's `What changed` 2-column workspace, including automatic scroll-to-highlight in the inline diff and WCAG AA compliant solid severity badges.",
      "touchesFile": [
        "webview/src/review/visuals/SlopTriage.tsx",
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACXS0F0JCKVS7EFT3D1H6TX-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `AuditResults` in `webview/src/review/SourceReviewAnalysis.tsx` so the 2-column workspace leads the `Audits` tab with collapsed `Audit rule coverage` and coverage notes cleanly framed below.",
      "touchesFile": [
        "webview/src/review/SourceReviewAnalysis.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACXS0F0JCKVS7EFT3D1H6TX-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACXS0F0JCKVS7EFT3D1H6TX-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshot of the Review `Audits` tab on `train-tracks` (`TRAI::continuouslee::2`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::42",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z8GBAM6P4PAoUd93jEUbaK2szmZZXuzRCCoqyPLoNkFA5Eqt7XR7bsRUid47nmTSRLZVCCXKnXb1MieQd4dijzac",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Bring Change webview What changed workspace design into Review webview Audits tab",
  "view": "feral-truth-0d57",
  "why": "The Change webview's `What changed` tab now uses the sharp Atomic dark 2-column workspace (`FILES` sidebar with boxed count + anomaly/diff stats, `RECORDED DIFF` header + `Open in editor`, framed `WHAT STANDS OUT IN THIS FILE` card with outlined KPI pills & solid severity badges, `MEASUREMENTS` 3-column KPI boxes + `CHANGED METHODS` chips, and inline `UNIFIED FILE DIFF`). Bringing that exact layout and visual language into the Review webview's `Audits` tab unifies both webviews seamlessly while keeping audit rule coverage diagnostics accessible below."
}
