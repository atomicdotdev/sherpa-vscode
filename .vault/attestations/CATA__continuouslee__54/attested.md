---
intentId: CATA::continuouslee::54
sourceContentHash: blake3:a87c6e380a6856dc03f95138a73ae6a30c3197cb60ea291d85d4f921782e48c8
entry_type: attestation
content_hash: 4TJUVVC6AQTN3YZHHUUFSQFOXCELGGGDPWRX3SATINJU4XS6AJRQ
created_at: 2026-12-22T19:25:07.294844+00:00
updated_at: 2026-12-22T19:25:07.294844+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAFK5070D5Q06QP2J17KZE8S",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0be97783940c1b340a306b8f73b43e8c2f655a866c709cd54ca9f4d75689f3cc",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Raised MAX_CH_SUB to 8 in webview/src/review/visuals/CallFlowGraph.tsx so 6-hop chains render distinct columns through CHANGED · CALLED (5), and expanded SVG viewBox width W past rightmost self-loop/same-column Bezier arcs (verified vbWidth >= maxBBoxRight across all paths and rects in Chromium).",
      "text": "In `webview/src/review/visuals/CallFlowGraph.tsx`, topological sub-layering supports deeper multi-hop call chains (`MAX_CH_SUB = 8`) so forward chains lay out left-to-right into distinct columns (`CHANGED · CALLED (3)`, etc.) instead of collapsing into same-column loops, AND the computed SVG `viewBox` width `W` explicitly expands past any rightmost same-column, self-loop, or possible-move Bezier arc so zero curves or nodes clip at the right edge.",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Set .viz-svg.cf-svg to width:100%; max-width:none; minWidth:${W}px inside .cf-svg-frame (overflow-x:auto, styled dark scrollbar, left/right overflow glow) and added .cf-scroll-bar with 'Scroll horizontally to view all N columns' and ← Left / Right → pan buttons; verified frameScrollW > frameClientW with documentElement.scrollWidth <= innerWidth at 1100px and 360px.",
      "text": "The `.cf-svg-frame` container and `.cf-svg` element in `webview/src/review/visuals/CallFlowGraph.tsx` and `webview/src/review/review.css` preserve readable 1:1 node width (`minWidth: ${W}px`, `max-width: none`) and provide a smooth, clearly visible dark-themed horizontal scrollbar plus interactive horizontal pan controls (`‹` / `›` buttons + scroll indicator) whenever `scrollWidth > clientWidth`, while keeping `document.documentElement.scrollWidth <= window.innerWidth` across all viewports (360px–1920px).",
      "verifiedBy": "npm run test:atomic:review:browser & Chromium wide-callflow.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added wide multi-hop Blast Radius test in scripts/atomicReviewBrowserSmoke.mjs, visually inspected wide-callflow.png, and passed npm run typecheck, npm run test:atomic (210 pass), npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix.",
      "text": "Browser tests in `scripts/atomicReviewBrowserSmoke.mjs` verify multi-hop column expansion, horizontal scrolling inside `.cf-svg-frame` without document overflow, and zero right-edge edge clipping, visually confirmed via Chromium screenshot; `npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "Full test suite, Chromium screenshot inspection & VSIX verify"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mafk5070d5q06qp2j17kze8s-constraint-1",
      "@type": "Constraint",
      "text": "Preserve stable node coordinates across `diff`/`before`/`after`/`broken` mode toggles and hop toggles; never introduce page-level horizontal overflow at 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mafk5070d5q06qp2j17kze8s-scope-in-1",
      "@type": "ScopeItem",
      "text": "Blast Radius Direct-Call graph layout width, horizontal scrolling frame + pan controls, right-edge curve clearance, browser smoke verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mafk5070d5q06qp2j17kze8s-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to the Change webview, Metrics treemap, Audits tab, Intent Ticket view, or module-level empty Blast Radius card."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAFK5070D5Q06QP2J17KZE8S-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-1",
        "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `webview/src/review/visuals/CallFlowGraph.tsx` to raise `MAX_CH_SUB` to `8`, expand `W` for rightmost same-column/self-loop arcs, set `.cf-svg` `minWidth: ${W}px`, and add `.cf-svg-frame` overflow detection with horizontal pan controls (`‹` / `›`) when the graph exceeds the frame width.",
      "touchesFile": [
        "webview/src/review/visuals/CallFlowGraph.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFK5070D5Q06QP2J17KZE8S-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-2"
      ],
      "taskStatus": "done",
      "text": "Style `.cf-svg-frame`, `.cf-svg`, visible dark horizontal scrollbar, and `.cf-scroll-bar` pan controls in `webview/src/review/review.css` so scrolling stays strictly inside `.cf-svg-frame` with zero document overflow.",
      "touchesFile": [
        "webview/src/review/review.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFK5070D5Q06QP2J17KZE8S-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add multi-hop wide call-flow horizontal scrolling & non-clipping assertions to `scripts/atomicReviewBrowserSmoke.mjs`, visually inspect Chromium screenshot, run all verification suites, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::54",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zTsR4Ya96KN5c19J21i2QQBFuuCGjQ5kCZVGEXZhFEatz4p9j2xKrNyeAMWXvKSNzdxkWXZfUyRWhVuw7THKVoeh",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Fix Blast Radius call-flow SVG clipping and horizontal scrolling when graph has wide columns or right-hand loop edges",
  "view": "feral-truth-0d57",
  "why": "In the Review webview's Blast Radius call-flow graph (`webview/src/review/visuals/CallFlowGraph.tsx`), two issues break readability on multi-hop call chains: (1) `MAX_CH_SUB = 2` collapses all call depths >= 3 into the rightmost `CHANGED · CALLED (2)` column, turning forward call chains into same-column arcs whose Bezier curves extend past the `viewBox` right edge and get clipped; and (2) `.viz-svg` forces `width: 100%; max-width: 100%`, shrinking wide multi-column graphs instead of letting `.cf-svg-frame` scroll horizontally with readable 1:1 node sizing and visible scroll affordances."
}
