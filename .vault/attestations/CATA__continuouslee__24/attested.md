---
intentId: CATA::continuouslee::24
sourceContentHash: blake3:9dbeae9401343bc82324be3d0222cb63a608f412cf8a260aefb2b85a8f6714ec
entry_type: attestation
content_hash: WXPEOOPJZWCMRMZWXHH6XAWVWVPKELZRYQ2IUPSD5NHYQH5X3DWQ
created_at: 2026-12-18T04:12:43.692293+00:00
updated_at: 2026-12-18T04:12:43.692293+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3NJ2H7XQ1S4FA2RP3J442J",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:094f7d18af0a4fb0921ed5b9220081601e0b436b58bb9d738fa443abadf97212",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3NJ2H7XQ1S4FA2RP3J442J-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated .gauge-grid in webview/src/review/review.css to repeat(3, minmax(0, 1fr)) on desktop, repeat(2, minmax(0, 1fr)) at <=980px, and minmax(0, 1fr) at <=700px.",
      "text": "`.gauge-grid` in `webview/src/review/review.css` uses `repeat(3, minmax(0, 1fr))` on desktop/wide viewports (producing 2 rows for the 6 risk gauges), `repeat(2, minmax(0, 1fr))` at `max-width: 980px`, and `minmax(0, 1fr)` at `max-width: 700px`.",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3NJ2H7XQ1S4FA2RP3J442J-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified getComputedStyle(.gauge-grid).gridTemplateColumns has 3 columns at 1920px wide (2 rows for 6 gauges); universal VSIX repackaged and verified at releases/atomic-sherpa-0.2.0.vsix.",
      "text": "`scripts/atomicReviewBrowserSmoke.mjs` asserts `.gauge-grid` renders with exactly 3 columns at 1700px wide (2 rows for 6 gauges), and `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass.",
      "verifiedBy": "npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3nj2h7xq1s4fa2rp3j442j-constraint-1",
      "@type": "Constraint",
      "text": "Maintain zero horizontal overflow across 1700px, 1100px, 700px, and 360px viewports."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3nj2h7xq1s4fa2rp3j442j-scope-in-1",
      "@type": "ScopeItem",
      "text": "`.gauge-grid` responsive grid rules in `webview/src/review/review.css`, browser smoke assertion, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3nj2h7xq1s4fa2rp3j442j-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to risk gauge math, DTOs, or other grid layouts."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3NJ2H7XQ1S4FA2RP3J442J-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3NJ2H7XQ1S4FA2RP3J442J-ac-1"
      ],
      "taskStatus": "done",
      "text": "Update `.gauge-grid` column rules in `webview/src/review/review.css` to max 3 columns (3 → 2 → 1 responsive breakpoints).",
      "touchesFile": [
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3NJ2H7XQ1S4FA2RP3J442J-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3NJ2H7XQ1S4FA2RP3J442J-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add wide-viewport 3-column / 2-row assertion for `.gauge-grid` in `scripts/atomicReviewBrowserSmoke.mjs`, run browser smoke, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::24",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4d7p7Nj3dgnL96vcgU1GJyGrgJxW8AjC9fPbntwTmDNwB27JXR2BjLxeScYAFLwFVXB5yPyJ9A9EPmbcfnzvzc5c",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Cap Risk Policy Threshold Gauges grid at 3 columns (2 rows)",
  "view": "feral-truth-0d57",
  "why": "On wide VS Code editor layouts, `repeat(auto-fit, minmax(260px, 1fr))` collapses all 6 Risk Policy Threshold Gauges into a single narrow 6-column row where labels wrap awkwardly. Capping `.gauge-grid` at 3 columns renders the 6 gauges cleanly as a 3-column × 2-row grid on desktop, 2 columns on medium widths, and 1 column on narrow screens."
}
