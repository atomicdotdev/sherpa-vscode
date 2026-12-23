---
intentId: CATA::continuouslee::26
sourceContentHash: blake3:518c0a721812a766026cb8b4e3fe163b1f32aa0de78939b2bcb93ff649cbd713
entry_type: attestation
content_hash: ZRDVYUIF7FD4P5BHKY6QSX2IR37W72BU232FKEAPFOVYQDINBJ2Q
created_at: 2026-12-18T04:34:07.118584+00:00
updated_at: 2026-12-18T04:34:07.118584+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3PPTTWDR7AER96MJ1GRYCH",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:cc5fcc5fbfc5f902f4916cbdb2da64191c313f2309615d5f70d60ad55ddc571b",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3PPTTWDR7AER96MJ1GRYCH-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified clicking a node in CallFlowGraph focuses 1 hop, switches cleanly across All hops / Show all / Clear, persists focus when switching to Overview and returning to Blast radius, and keeps node coordinates invariant.",
      "text": "`focusedNodeId` and `hopMode` state are lifted into `SourceReviewSurface` and passed to `ImpactResults` / `CallFlowGraph` so node focus and `[1 hop] [All hops] [Show all]` selection survive tab switches inside the review panel, support `Escape` to clear focus, and dim nodes/edges outside the selected hop neighborhood with zero coordinate movement.",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3PPTTWDR7AER96MJ1GRYCH-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified all 5 columns (CALLERS, CHANGED · ENTRY, CHANGED · CALLED (1), CHANGED · CALLED (2), CALLEES) and progressive hop dimming; live prepareSourceReview via 0.23.2-local-ff217175 libatomic.dylib confirmed 43 contract checks, 26 connections, App->Game->TrackPieces->TrackArt, Game->createInitialBoard, and assertValidRoute->directionBetween with 3/3/10/5/1 column distribution.",
      "text": "`scripts/atomicReviewBrowserSmoke.mjs` verifies a 5-column graph (`CALLERS` -> `CHANGED · ENTRY` -> `CHANGED · CALLED (1)` -> `CHANGED · CALLED (2)` -> `CALLEES`), confirms `1 hop` fades distant nodes while `All hops` and `Show all` progressively reveal them with stable coordinates, and confirms live `prepareSourceReview` via the synced `0.23.2` `libatomic.dylib` runtime reports 43 contract checks and all expected JSX/arrow-function/hook call edges on `train-tracks`.",
      "verifiedBy": "npm run test:atomic:review:browser & live prepareSourceReview verification on train-tracks"
    },
    {
      "@id": "urn:atomic:ac:01MA3PPTTWDR7AER96MJ1GRYCH-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 6 gates passed (208/208 Atomic tests, native runtime dispatch smoke, Chromium browser smoke, and universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:runtime`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && npm run test:atomic:runtime && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3ppttwdr7aer96mj1grych-constraint-1",
      "@type": "Constraint",
      "text": "Node coordinates in `CallFlowGraph` must remain strictly invariant across `After & diff` / `Before` / `Broken` and `1 hop` / `All hops` / `Show all` toggles."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3ppttwdr7aer96mj1grych-scope-in-1",
      "@type": "ScopeItem",
      "text": "Controlled focus/hop state in `CallFlowGraph.tsx`, `SourceReviewAnalysis.tsx`, `SourceReviewSurface.tsx`, browser smoke coverage for 5-column promotion & hop dimming, and VSIX rebuild/verification."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3ppttwdr7aer96mj1grych-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `atomic-semantic` Rust sources (already compiled and staged in `~/.local/share/atomic/runtimes/0.23.2-local-ff217175-20261218T034040Z`); no mutation of stored review intents on disk."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3PPTTWDR7AER96MJ1GRYCH-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3PPTTWDR7AER96MJ1GRYCH-ac-1"
      ],
      "taskStatus": "done",
      "text": "Lift `focusedCallNode` and `callHopMode` state into `webview/src/review/SourceReviewSurface.tsx`, thread through `webview/src/review/SourceReviewAnalysis.tsx` into `webview/src/review/visuals/CallFlowGraph.tsx`, and add `Escape` key clear support.",
      "touchesFile": [
        "webview/src/review/SourceReviewSurface.tsx",
        "webview/src/review/SourceReviewAnalysis.tsx",
        "webview/src/review/visuals/CallFlowGraph.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3PPTTWDR7AER96MJ1GRYCH-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3PPTTWDR7AER96MJ1GRYCH-ac-2"
      ],
      "taskStatus": "done",
      "text": "Extend `scripts/atomicReviewBrowserSmoke.mjs` to assert 5-column sub-layer promotion (`CHANGED · ENTRY`, `CHANGED · CALLED (1)`, `CHANGED · CALLED (2)`, `CALLEES`) and `1 hop` / `All hops` / `Show all` dimming stability, and verify live 0.23.2 runtime output + VSIX rebuild.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::26",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3EY7YDZNcDtb1pnk9kKSqEvi4w8nd6ZMZPojVpmE5LZZ8wQ3ddBXECxtcxqDQTECwr6Mx4i8rmUoxqwwGqDBwuH1",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Preserve CallFlowGraph node focus and verify 5-column promotion with hop dimming",
  "view": "feral-truth-0d57",
  "why": "When exploring a multi-layer direct-call blast radius graph, node focus and hop mode (`1 hop` / `All hops` / `Show all`) should persist cleanly across review tab switches, respond to `Escape` to clear focus, and reliably dim unrelated nodes/edges without shifting coordinates while promoting 2-hop changed-function chains across `CALLERS`, `CHANGED · ENTRY`, `CHANGED · CALLED (1)`, `CHANGED · CALLED (2)`, and `CALLEES`. We also need live end-to-end verification that the synced `0.23.2` `libatomic.dylib` runtime yields the full 43-contract-check / 26-connection graph on `train-tracks`."
}
