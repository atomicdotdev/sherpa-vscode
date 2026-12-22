---
intentId: CATA::continuouslee::52
sourceContentHash: blake3:143a16729e1c3e714e2b88de006a75ece52fc6592c56d2eebf0fe0252375028a
entry_type: attestation
content_hash: WV4PCZLMPJ6MLR6QIWHXX2NTO2HRQUGPKRFGYBXACASRJFCPPTCQ
created_at: 2026-12-22T16:58:45.368584+00:00
updated_at: 2026-12-22T16:58:45.368584+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAFAMKNKHXBAYYRKKKYE9H3D",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:b1191e81ad602d37cc16c5e259ee7109b1c3c5e6cd996c297732310d76003b59",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "MetricsTreemap renders data-viz='metrics-baseline' with 3 baseline KPI cards (PUBLIC EXPORTS, DECLARED DEPENDENCIES, REPEATED CODE TOKENS showing new -> 0), '0 threshold exceedances' badge, and Open in What changed / Open in editor actions on demo-5 (7IQETWCTIENP) and in atomicReviewBrowserSmoke.mjs.",
      "text": "When `MetricsTreemap` in `webview/src/review/visuals/MetricsTreemap.tsx` has zero non-zero delta/new/removed treemap blocks (`blocks.length === 0`) but has measured observations (e.g. `src/index.ts` with `dependency_fan_out: 0`, `public_surface: 0`, `duplicated_tokens: 0`), it renders a crisp framed baseline card (`data-viz=\"metrics-baseline\"`) showing the measured baseline KPI cards (`new → 0` / `0 → 0`), file path, and `Open in What changed` / `Open in editor` actions instead of leaving the tab blank.",
      "verifiedBy": "npm run test:atomic:review:browser & live Chromium demo-5 screenshot"
    },
    {
      "@id": "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "CallFlowGraph renders data-viz='call-flow-empty' with blastRadiusHeadline ('Module-level change in src/index.ts — no function declarations or direct calls to trace.'), stat pills (0 contract checks, 0 broken, 0 changed functions, 1 module file), clickable MODULE BOUNDARY card for src/index.ts, and collapsed Impact details disclosure on demo-5 (7IQETWCTIENP) and in atomicReviewBrowserSmoke.mjs.",
      "text": "When `CallFlowGraph` in `webview/src/review/visuals/CallFlowGraph.tsx` has `impact` with `0` changed functions (`buildCallFlowModel` returns `null`, such as a top-level script `src/index.ts` in `impact.modulePaths`), `CallFlowGraph` and `blastRadiusHeadline` render a crisp framed module-level Blast Radius card (`data-viz=\"call-flow-empty\"`) with the narrative headline (`Module-level change in src/index.ts — no function declarations or direct calls to trace.`), stat pills (`0 contract checks`, `0 broken`, `0 changed functions`, `N module file(s)`), clickable module cards (`Open in What changed` + `Open in editor`), and truthful explanation while keeping `Impact details` cleanly collapsed below.",
      "verifiedBy": "npm run test:atomic:review:browser & live Chromium demo-5 screenshot"
    },
    {
      "@id": "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Inspected live Chromium screenshots demo5-metrics.png and demo5-blast-radius.png against demo-5 (7IQETWCTIENP); npm run typecheck, npm run test:atomic (209 pass), bun test scripts/atomicChangeDashboard.test.mjs (11 pass), npm run test:atomic:graph, npm run test:atomic:review:browser (including 360px/1500px overflow checks), npm run package:vsix, and npm run verify:vsix all passed.",
      "text": "Live Chromium screenshots of both `Metrics` and `Blast radius` on `/Users/leefaus/Runnables/workshop/demo-5` (`7IQETWCTIENP`) visually confirm crisp, balanced UI with zero empty holes, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "Full test suite, Chromium screenshot inspection & VSIX verify"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mafamknkhxbayyrkkkye9h3d-constraint-1",
      "@type": "Constraint",
      "text": "Never misrepresent unavailable measurements as zero; distinguish measured `0` baseline values truthfully from unavailable/not-applicable observations, and preserve 100% of `atomicReviewBrowserSmoke.mjs` assertions."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mafamknkhxbayyrkkkye9h3d-scope-in-1",
      "@type": "ScopeItem",
      "text": "Empty/zero-delta baseline Metrics card (`MetricsTreemap.tsx`), zero-function module-level Blast Radius card (`CallFlowGraph.tsx`), `review.css` styling, live screenshot verification on `demo-5`, tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mafamknkhxbayyrkkkye9h3d-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to non-empty treemap or non-empty Direct-Call graph layouts, Change webview, or Intent Ticket webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAFAMKNKHXBAYYRKKKYE9H3D-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add clean zero/unchanged baseline Metrics summary card (`data-viz=\"metrics-baseline\"`) in `webview/src/review/visuals/MetricsTreemap.tsx` and styles in `webview/src/review/review.css`.",
      "touchesFile": [
        "webview/src/review/visuals/MetricsTreemap.tsx",
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFAMKNKHXBAYYRKKKYE9H3D-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add framed module-level Blast Radius card (`data-viz=\"call-flow-empty\"`) and module-level headline in `webview/src/review/visuals/CallFlowGraph.tsx` and styles in `webview/src/review/review.css`.",
      "touchesFile": [
        "webview/src/review/visuals/CallFlowGraph.tsx",
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFAMKNKHXBAYYRKKKYE9H3D-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFAMKNKHXBAYYRKKKYE9H3D-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshots of `Metrics` and `Blast radius` on `~/Runnables/workshop/demo-5` (`7IQETWCTIENP`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::52",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z64jXTn3PTLDErX6Pju1wAuJz9kRF3ZzjJ72rG56V6MXSafMBmGRPpqYBGmZ5BnMbtaXnkXTU5aN5kwugdGAZxWE6",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Render clean baseline Metrics cards and module-level Blast radius card for small or single-file changes",
  "view": "feral-truth-0d57",
  "why": "On small changes with a single top-level file like `src/index.ts` (zero function/class declarations, all file-level measurements at `0`, zero changed functions in `impact.functions`), the Review webview's `Metrics` tab omits both the treemap and inspector leaving an empty hole above the unavailable-measurements disclosure, and the `Blast radius` tab omits the main Direct-Call card completely leaving only the collapsed/expanded secondary details disclosure. Rendering a clean baseline Metrics summary card when measured observations are all zero/unchanged and a crisp module-level Blast Radius card when `impact.functions` is empty ensures consistent, informative UI for small changes too."
}
