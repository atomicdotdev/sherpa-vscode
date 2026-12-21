---
intentId: CATA::continuouslee::33
sourceContentHash: blake3:1a80170ef2585f0b71baab0962d5aea8b2b452eef981573c45eff75e5875e48f
entry_type: attestation
content_hash: PABTDGOEWHM5UZXMLK5OVLHTQ4S7WZ7GNQPHXZZHYTM6ZLQNCGKA
created_at: 2026-12-18T05:47:05.601077+00:00
updated_at: 2026-12-18T05:47:05.601077+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3TSBTDDDMNS90F8NXET38M",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:2b1abf4e41e09208f625f764a60d7f6c33a5d78626fa8b2ec623b442d2c1da83",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified 2-column accordion removed; only 1 .journey-group:not([hidden]) renders at a time inside .journey-inspector with 14.5px–15px typography and Prev/Next/Hide/Show all controls.",
      "text": "Under the Swimlane Timeline SVG in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`, only the selected timeline box is shown at a time in a full-width single-box detail inspector with large, crisp typography (`14px–15px` step summaries, `13px` monospace details/commands, clean `Prev` / `Next` / `Hide` / `Show all` controls), removing the 2-column accordion grid.",
      "verifiedBy": "Chromium visual screenshot of train-tracks IYOGPUMGY5TC + bun test scripts/atomicChangeDashboard.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified clicking active swimlane bar (.is-selected) toggles .journey-inspector data-mode between 'single' and 'hidden', clicking another bar switches selection, and phase filter pills dim non-matching bars (.is-faded).",
      "text": "Clicking any swimlane bar highlights that bar on the SVG timeline and reveals only that box's details underneath; clicking the active bar again (or clicking `Hide`) hides the detail panel cleanly; clicking a phase filter pill dims unrelated swimlane bars and selects the first matching box.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs + Chromium visual screenshot"
    },
    {
      "@id": "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed plus full-page Chromium screenshot of train-tracks IYOGPUMGY5TC visually verified; universal VSIX packaged at releases/atomic-sherpa-0.2.0.vsix.",
      "text": "Visual Chromium screenshot on live `train-tracks` (`IYOGPUMGY5TC`) confirms clean spacing and legible typography, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3tsbtdddmns90f8nxet38m-constraint-1",
      "@type": "Constraint",
      "text": "Preserve all existing test contracts (`.journey-group[data-kind=\"verification\"].open === true` when a verification group exists, keyboard Enter toggle on visible `.journey-group > summary`, strict CSP, zero `innerHTML`, zero horizontal overflow down to 360px)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3tsbtdddmns90f8nxet38m-scope-in-1",
      "@type": "ScopeItem",
      "text": "Master-detail show/hide inspector under the Swimlane Timeline SVG in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`, unit test coverage, visual screenshot verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3tsbtdddmns90f8nxet38m-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to host RPCs, What Changed, Can I Trust It?, Review webview, or Intent Ticket webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3TSBTDDDMNS90F8NXET38M-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-1"
      ],
      "taskStatus": "done",
      "text": "Replace the 2-column `.journey-groups-grid` in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` with a single-box master-detail inspector (`.journey-inspector`) supporting `Prev`/`Next`, `Hide`, and optional `Show all` single-column mode with larger typography.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3TSBTDDDMNS90F8NXET38M-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-2"
      ],
      "taskStatus": "done",
      "text": "Wire swimlane bar click-to-toggle selection, active SVG bar highlighting, and phase filter pill swimlane dimming in `webview/src/atomicGraphView.ts`.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3TSBTDDDMNS90F8NXET38M-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3TSBTDDDMNS90F8NXET38M-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify show/hide master-detail behavior in unit tests, visually inspect the real `train-tracks` Chromium render, run all test suites, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::33",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3C1Ex899XH9i5ZCQEh8gT6VJxGSF86NphwqpLNQdQix7qe6LKX3UP9uprwZVyHSh6FS7sdXs2YRZz7fv5fEQfF9y",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Replace 2-column journey accordion with single-box show/hide detail inspector under swimlane",
  "view": "feral-truth-0d57",
  "why": "Rendering all 23 journey step groups in a 2-column accordion wall below the Swimlane Timeline creates visual clutter and causes awkward dual-column expansion when opening one row. Replacing the 2-column list with a clean master-detail show/hide inspector directly underneath the swimlane shows only the clicked timeline box in larger, comfortable typography (14px–15px), lets reviewers step Prev/Next or hide it on click, and brings What Changed and Can I Trust It? cleanly into view."
}
