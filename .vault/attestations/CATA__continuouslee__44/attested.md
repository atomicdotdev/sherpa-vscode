---
intentId: CATA::continuouslee::44
sourceContentHash: blake3:b28e7453d8db476428b48b3a663887bb96127ddf248c533fad2566291ffbe8ee
entry_type: attestation
content_hash: IJF43JIQGHKK2B2ADPUS45PXNDAGJPWXAQHV6ASWQMTFAYMHZU7Q
created_at: 2026-12-21T19:01:32.134949+00:00
updated_at: 2026-12-21T19:01:32.134949+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACZ7YGQW3PYQZ16C0S9Y1HS",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:b290a4ced3971cdf7afe14620ef891f61fe4ff1d04bd69c68ccc4a8fb4808163",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "ImpactResults in SourceReviewAnalysis.tsx renders the BLAST RADIUS · DIRECT CALLS kicker, dynamic blastRadiusHeadline summary, truthful retention subtitle, right-aligned MEDIUM INSPECTION PRIORITY boxed pill, CallFlowGraph, and collapsed Impact details disclosure.",
      "text": "`webview/src/review/SourceReviewAnalysis.tsx` renders the `BLAST RADIUS · DIRECT CALLS` kicker, dynamic narrative headline summarizing direct-call impact and possible moves, truthful retention subtitle, and uppercase boxed inspection priority badge (`MEDIUM INSPECTION PRIORITY` / `HIGH` / `LOW`), followed by `CallFlowGraph` and the collapsed `Impact details, callers & risk model` disclosure.",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Blast radius tab"
    },
    {
      "@id": "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "CallFlowGraph.tsx and review.css render sharp boxed stat pills (contract checks, broken, possible moves, unresolved expressions excluded), AFTER & DIFF / BEFORE / AFTER / BROKEN mode toggle, hop focus controls, crisp 2px sharp nodes with green/pink/dashed-red/indigo borders, SIG Δ hot-pink pills, white focus outline, stable coordinates across mode toggles, updated bottom legend, and the 3-column selected-function inspector (Function + SIG Δ callout + Jump to definition + Open in What changed, CALLED BY, CALLS).",
      "text": "`webview/src/review/visuals/CallFlowGraph.tsx` and `webview/src/review/review.css` render the sharp framed Direct-Call graph card (boxed stat pills, `AFTER & DIFF / BEFORE / AFTER / BROKEN` toggle, hop focus controls, crisp 2–3px sharp nodes with green/pink/dashed-red/indigo borders, solid pink `SIG Δ` badge, white focus outline, stable coordinates across mode toggles, and updated bottom legend) plus the 3-column selected-function inspector (`Function + SIG Δ callout + Jump to definition + Open in What changed`, `CALLED BY`, `CALLS`).",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium screenshot of train-tracks TRAI::continuouslee::2 Blast radius tab"
    },
    {
      "@id": "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live Chromium screenshot of train-tracks TRAI::continuouslee::2 Blast radius tab visually matched reference design across header, stat pills, layered graph, legend, and 3-column TrackPieces SIG Δ inspector; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "Live Chromium screenshot of the Review `Blast radius` tab on `/Users/leefaus/Projects/train-tracks` (`TRAI::continuouslee::2`) visually matches the reference design, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macz7ygqw3pyqz16c0s9y1hs-constraint-1",
      "@type": "Constraint",
      "text": "Preserve all existing CallFlowGraph test invariants (`data-viz=\"call-flow\"`, `svg.viz-svg`, `CALLERS`, `CHANGED · ENTRY`, `CHANGED · CALLED (1)`, `CHANGED · CALLED (2)`, `CALLEES`, `top-level`, `module init`, `moved?`, `NO RESOLVED DIRECT CALLS SHOWN (N)`, `data-call-mode=\"diff|before|broken\"`, `data-hop-mode=\"1hop|allhops|all\"`, `data-node-id`, stable `rect.node-card` x/y coordinates across mode toggles, collapsed `data-signal-detail=\"source-impact-details\"`, WCAG AA contrast, and zero horizontal overflow from 360px to 1920px)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macz7ygqw3pyqz16c0s9y1hs-scope-in-1",
      "@type": "ScopeItem",
      "text": "Redesigned Blast Radius header, CallFlowGraph visual framing + `after` mode + 3-column selected-function inspector, `review.css` styling, live screenshot check, tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macz7ygqw3pyqz16c0s9y1hs-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Overview, Audits, Metrics, or Criteria tabs, Change/Intent webviews, or host RPC/DTO contracts."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACZ7YGQW3PYQZ16C0S9Y1HS-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-2"
      ],
      "taskStatus": "done",
      "text": "Upgrade `webview/src/review/visuals/CallFlowGraph.tsx` with the sharp Direct-Call graph framing, `AFTER & DIFF / BEFORE / AFTER / BROKEN` mode toggle, updated node/edge styling (`SIG Δ` pills, dashed removed nodes, crisp white focus outline), bottom legend, and 3-column selected-function inspector (`Function`, `CALLED BY`, `CALLS`).",
      "touchesFile": [
        "webview/src/review/visuals/CallFlowGraph.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACZ7YGQW3PYQZ16C0S9Y1HS-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-1"
      ],
      "taskStatus": "done",
      "text": "Update `ImpactResults` in `webview/src/review/SourceReviewAnalysis.tsx`, wire `onOpenInAudits` in `webview/src/review/SourceReviewSurface.tsx`, and add crisp dark Atomic Blast Radius & inspector styles in `webview/src/review/review.css`.",
      "touchesFile": [
        "webview/src/review/SourceReviewAnalysis.tsx",
        "webview/src/review/SourceReviewSurface.tsx",
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACZ7YGQW3PYQZ16C0S9Y1HS-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACZ7YGQW3PYQZ16C0S9Y1HS-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshot of the Review `Blast radius` tab on `train-tracks` (`TRAI::continuouslee::2`), confirm all test suites (including `scripts/atomicReviewBrowserSmoke.mjs`) pass with zero regressions, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::44",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zPNAR1NGpiFssH5PpQMkw1KBBgzHGQi58DdC84hVzUghB3Pa44bjH4JGAQpM4JYo6qG1u9mS4rRvrumgUCyWEJaM",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Redesign Review Blast radius tab with sharp layered Direct-Call graph and 3-column selected-function inspector",
  "view": "feral-truth-0d57",
  "why": "The Review webview's `Blast radius` tab currently renders rounded cards and lacks an inline selected-function detail inspector showing why a signature changed, who calls the function, what it calls, and quick actions to jump to its definition or inspect it in `What changed`. Upgrading `ImpactResults` and `CallFlowGraph` to the sharp Atomic design—dynamic narrative headline + priority badge, boxed stat pills (`contract checks`, `broken`, `possible moves`, `unresolved expressions excluded`), sharp `AFTER & DIFF / BEFORE / AFTER / BROKEN` toggle, clean crisp node/edge styling (`SIG Δ` hot-pink pills, green/pink/dashed-red/indigo borders, white focus highlight), concise bottom legend, and a 3-column selected-function inspector (`Function + SIG Δ callout + Jump to definition / Open in What changed`, `CALLED BY`, `CALLS`)—brings full parity with the rest of the Review suite."
}
