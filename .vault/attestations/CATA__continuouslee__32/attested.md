---
intentId: CATA::continuouslee::32
sourceContentHash: blake3:2456c7bcd4b9edfc3d7b7385713bc8f398546693185d23339a0bfad08ae1722c
entry_type: attestation
content_hash: 24Q7SSCWWEQTUTOF7OPHG3TG7RKD6K5JZLBDJEKWSMBFQYE43EIQ
created_at: 2026-12-18T05:38:09.596067+00:00
updated_at: 2026-12-18T05:38:09.596067+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3T6XP7FKG3Z44FQDJ6DXE9",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f98d3f81e1eb0c974494a6280292e26425bca2f9ec791a00db20f5bcf27f6fe1",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified .journey-card spans 100% width above a spacious 62%/38% split for .changed-card and .trust-card, and all .file-summary directory rows render cleanly on full-width sub-lines with zero vertical 1-word wrapping.",
      "text": "`.change-evidence-grid` places `.journey-card` full-width (`grid-column: 1 / -1`) above a spacious 2-column lower split (`minmax(0, 1.55fr) minmax(360px, 1fr)`) for `.changed-card` and `.trust-card`, and fixes `.file-summary[data-kind=\"directory\"]` so directory metadata renders cleanly on a full-width sub-line with zero 1-word vertical wrapping.",
      "verifiedBy": "Chromium visual screenshot of train-tracks IYOGPUMGY5TC + npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified 6-lane interactive Swimlane Timeline SVG (Request, Explore, Run tools, Implement, Verify, Decision) with wide clickable bars, phase filter pills, 2-column step grid, and Trust card full-width primary Run Review button above a 2-column secondary action row.",
      "text": "The full-width Agent Journey visual (`[data-viz=\"journey-history\"]`) renders an interactive horizontal Swimlane Timeline SVG (one row per active kind: Request, Explore, Run tools, Implement, Verify, Decision) with wide, comfortably clickable chronological phase bars, step axis markers, and interactive phase filter pills above a 2-column step-group grid; the Trust card renders a clean full-width primary \"Run Review\" button above an aligned 2-column secondary action row.",
      "verifiedBy": "Chromium visual screenshot of train-tracks IYOGPUMGY5TC + bun test scripts/atomicChangeDashboard.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed plus full-page Chromium screenshot verified on real train-tracks IYOGPUMGY5TC data; universal VSIX packaged at releases/atomic-sherpa-0.2.0.vsix.",
      "text": "`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph` (plus visual screenshot inspection), `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3t6xp7fkg3z44fqdj6dxe9-constraint-1",
      "@type": "Constraint",
      "text": "Preserve all existing test hooks (`.change-top-grid > .dashboard-card` = 2, `.change-evidence-grid > .dashboard-card` = 3, `.provenance-chain li` = 5, `show('all')` default filter, strict CSP, zero `innerHTML`, zero horizontal overflow at 1450/1065/600/360px)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3t6xp7fkg3z44fqdj6dxe9-scope-in-1",
      "@type": "ScopeItem",
      "text": "Layout redesign of `.change-evidence-grid`, full-width swimlane journey SVG + phase filters + 2-column step grid, fixed directory file rows, clean Trust CTA hierarchy, visual verification, and VSIX repackaging."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3t6xp7fkg3z44fqdj6dxe9-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to host RPC contracts, Review webview, Intent Ticket webview, or native data projection."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3T6XP7FKG3Z44FQDJ6DXE9-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-1"
      ],
      "taskStatus": "done",
      "text": "Redesign `.change-evidence-grid`, `.file-summary[data-kind=\"directory\"]`, `.trust-actions`, and `.provenance-flow-frame` layout rules in `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3T6XP7FKG3Z44FQDJ6DXE9-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-2"
      ],
      "taskStatus": "done",
      "text": "Upgrade `renderJourney` and `renderStory` in `webview/src/atomicGraphView.ts` to render a full-width interactive Swimlane Timeline SVG, phase filter pills, 2-column step grid, and clean untruncated Provenance Flow cards.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3T6XP7FKG3Z44FQDJ6DXE9-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3T6XP7FKG3Z44FQDJ6DXE9-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify layout visually via Chromium screenshot, run all unit/browser/VSIX checks, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::32",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4kzokUZDS27LxWhhPPM9KwCTGKjYG3SoPL9SmqbHVPvmAfCFevrAaBT6fK4va4Bsi2d9nDcTVj1iBD6xHk7X9bjW",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Redesign Change dashboard layout with full-width swimlane journey SVG and spacious 2-column lower split",
  "view": "feral-truth-0d57",
  "why": "Squeezing \"How the agent got there\", \"What changed\", and \"Can I trust it?\" into three narrow equal-height columns crushed the journey chart into unclickable 18px toothpicks, wrapped directory hunk text into unreadable vertical 1-word shards, and produced an awkward ragged 2+1 button stack in the Trust card. Giving the Change dashboard an intentional full-width editorial layout—full-width swimlane Agent Journey SVG + filterable step grid above a spacious 62%/38% split for What Changed and Can I Trust It?—uses the available viewport cleanly and makes every chart, path, and button genuinely usable."
}
