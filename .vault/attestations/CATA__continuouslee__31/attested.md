---
intentId: CATA::continuouslee::31
sourceContentHash: blake3:e9797a23744e820432975487c8a0df9fc2e5b6223150c57307f91d1f8de0da99
entry_type: attestation
content_hash: IMBURNVIIWD7K4TOEKIULT2QGWCUK3G2BGBMJFVVYK6BZYQPMZZA
created_at: 2026-12-18T05:27:59.611191+00:00
updated_at: 2026-12-18T05:27:59.611191+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3SEFA0YKKBGT0YV2MV9DTG",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:8282bc6a0617275c881d48ade337a3d04ded4ea94aa2590360d04b0b009515d6",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified body fontSize is 14px, all microscopic sub-11.5px text removed, and scrollWidth <= innerWidth across 1450px, 1065px, 600px, and 360px viewports.",
      "text": "`webview/src/atomicGraph.css` upgrades the Change dashboard typography to a clean, legible scale (`14px` body, `12px–13px` labels/metadata/file rows/journey steps, zero sub-11px microscopic copy) while maintaining zero horizontal overflow across `1450px`, `1065px`, `600px`, and `360px` viewports.",
      "verifiedBy": "npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified [data-viz=\\\"provenance-flow\\\"] renders 5 connected SVG stage cards (plus 5 sr-only .provenance-chain li items) and [data-viz=\\\"journey-history\\\"] renders the proportional chronological SVG activity arc and clickable milestone nodes using pure createElementNS under strict CSP.",
      "text": "`webview/src/atomicGraphView.ts` renders two interactive inline SVG visuals (pure `createElementNS`, zero `innerHTML`): (1) a 5-stage SVG Provenance Flow (`REQUEST -> INTENT -> AGENT RUN -> CHANGE -> SIGNATURE`) replacing the tiny dots at the top (with clickable Intent/Signature nodes while preserving the 5-item `.provenance-chain` list), and (2) an SVG Agent Journey History Chart at the top of \"How the agent got there\" showing proportional activity-phase segments and clickable milestones that open/focus the corresponding `.journey-group`.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified header and Trust card Run Review buttons emit { action: 'runReview', id }, strictly validated as 64-char hex in AtomicGraphPanel and wired to openReviewForChange in AtomicSourceControl.",
      "text": "A prominent \"Run Review\" button in the Change dashboard header and Trust card posts `{ action: 'runReview', id }` (strictly validated as a 64-char lowercase hex hash in `src/atomic/graphPanel.ts`) and triggers Sherpa's native source review workflow in `src/atomic/sourceControl.ts` for that exact recorded change.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run typecheck"
    },
    {
      "@id": "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-4",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (208/208 Atomic tests, 7/7 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly and produce an updated `releases/atomic-sherpa-0.2.0.vsix`.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3sefa0ykkbgt0yv2mv9dtg-constraint-1",
      "@type": "Constraint",
      "text": "All SVG elements must be built strictly with `document.createElementNS` (no `innerHTML`); preserve `.provenance-chain li` (5 items), `.change-header-actions > button:first-child` (`Raw ledger`), and `.primary-action` (`Open change graph`) for existing test compatibility; validate `runReview` hash strictly as 64-char hex."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3sefa0ykkbgt0yv2mv9dtg-scope-in-1",
      "@type": "ScopeItem",
      "text": "Change dashboard typography (`webview/src/atomicGraph.css`), inline SVG Provenance Flow & Agent Journey History Chart (`webview/src/atomicGraphView.ts`), `runReview` host wiring (`src/atomic/graphPanel.ts`, `src/atomic/sourceControl.ts`), tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3sefa0ykkbgt0yv2mv9dtg-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Review webview DTOs or Intent Ticket layout; no weakening of CSP, XSS escaping, or hash validation."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3SEFA0YKKBGT0YV2MV9DTG-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-1"
      ],
      "taskStatus": "done",
      "text": "Upgrade typography sizing and SVG chart frame styles in `webview/src/atomicGraph.css` for crisp readability and responsive overflow safety.",
      "touchesFile": [
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3SEFA0YKKBGT0YV2MV9DTG-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add pure inline SVG Provenance Flow and Agent Journey History Chart components to `webview/src/atomicGraphView.ts` with interactive click-to-expand and click-to-open handlers.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3SEFA0YKKBGT0YV2MV9DTG-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-3"
      ],
      "taskStatus": "done",
      "text": "Wire the \"Run Review\" action from `webview/src/atomicGraphView.ts` through `src/atomic/graphPanel.ts` into `src/atomic/sourceControl.ts` so clicking Run Review opens the Atomic Visual Review for the selected change.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts",
        "src/atomic/graphPanel.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3SEFA0YKKBGT0YV2MV9DTG-4",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3SEFA0YKKBGT0YV2MV9DTG-ac-4"
      ],
      "taskStatus": "done",
      "text": "Add unit and Chromium smoke assertions in `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs` for the SVG Provenance Flow, SVG Journey History Chart, and Run Review action, then verify and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs",
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::31",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2TVWSG6x1aHnepDo8wdRovf5CXXHRF4LXXXbBdJu3HFUh1RJ1jej6r2tGafX8X6zbm4JXNjSWSc9ZnUSNmrmqFjm",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Upgrade Change dashboard UX with readable typography, SVG history charts, and Run Review CTA",
  "view": "feral-truth-0d57",
  "why": "The Change provenance dashboard currently uses microscopic 9.5px–11px fonts, plain CSS circle dots for the provenance chain, no visual history chart for how the agent reached the change, and no direct button to launch the Atomic Visual Review for the inspected change. Upgrading the typography scale, adding interactive inline SVG Provenance Flow and Agent Journey Timeline charts cohesive with the Review webview, and wiring a direct \"Run Review\" button makes inspecting a change and jumping into its review effortless and demo-ready."
}
