---
intentId: CATA::continuouslee::41
sourceContentHash: blake3:9da62e02c8a6de4f6223c2431fc7ae343fc8bd11a3177ef6ac73e8837b0fbf86
entry_type: attestation
content_hash: SGITXK2BTTEFUEB7GG666U6FVGRQEWTVO6BBQJSQMSZME7MKOKBA
created_at: 2026-12-21T18:25:06.662571+00:00
updated_at: 2026-12-21T18:25:06.662571+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACXFQ6SC4TQ1Q9BDECYJP7E",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:3c610f20732329d1dd01ac3a00a2d802ef5bde3318f87955679da64c206e6ca0",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Removed max-width: 1480px on .view-overview (now width: 100%; max-width: none; margin: 0;) and aligned body/.overview-toolbar horizontal padding with .review-layout (clamp(14px, 1.5vw, 28px)).",
      "text": "`webview/src/atomicGraph.css` removes the `1480px` `max-width` cap on `.view-overview` (`width: 100%; max-width: none; margin: 0;`) and aligns outer horizontal padding with `.review-layout` (`clamp(14px, 1.5vw, 28px)`), keeping `.overview-toolbar` flush edge-to-edge and zero horizontal overflow across narrow and ultrawide viewports.",
      "verifiedBy": "webview/src/atomicGraph.css & npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "scripts/atomicGraphSmoke.mjs asserts .view-overview width > 1800px at 1920px viewport with zero horizontal overflow; all 7 verification gates and universal VSIX build passed.",
      "text": "`scripts/atomicGraphSmoke.mjs` verifies `.view-overview` expands beyond `1480px` at a `1920px` viewport without horizontal overflow, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macxfq6sc4tq1q9bdecyjp7e-constraint-1",
      "@type": "Constraint",
      "text": "Preserve zero horizontal overflow at 360px, 600px, 1065px, 1450px, and 1920px viewports."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macxfq6sc4tq1q9bdecyjp7e-scope-in-1",
      "@type": "ScopeItem",
      "text": "Full-width layout CSS in `webview/src/atomicGraph.css`, ultrawide check in `scripts/atomicGraphSmoke.mjs`, verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macxfq6sc4tq1q9bdecyjp7e-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Review webview, Intent Ticket webview, or host TypeScript code."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACXFQ6SC4TQ1Q9BDECYJP7E-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-1"
      ],
      "taskStatus": "done",
      "text": "Remove `max-width: 1480px` from `.view-overview` and align fluid horizontal padding in `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACXFQ6SC4TQ1Q9BDECYJP7E-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACXFQ6SC4TQ1Q9BDECYJP7E-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add a `1920px` full-width layout check in `scripts/atomicGraphSmoke.mjs`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::41",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5w4JTPn2M2kAbPCcxWY8d48hAnBhLeNWcqW11NZpcUixGUvXT3PdchvwaSVRn9ADgdVCdXf6QwEdz2VHotgt5HNU",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Make Change webview full-width edge-to-edge to match Review webview",
  "view": "feral-truth-0d57",
  "why": "The Review webview spans 100% of the editor width edge-to-edge (`.review-layout { width: 100%; padding: clamp(14px, 1.5vw, 28px); }`), whereas the Change webview caps `.view-overview` at `max-width: 1480px`, leaving wasted margins on wide screens when inspecting Provenance step details, Unified File Diffs, or Trust cards. Removing the width cap brings full-width edge-to-edge parity between both webviews."
}
