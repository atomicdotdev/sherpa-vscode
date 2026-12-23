---
intentId: CATA::continuouslee::50
sourceContentHash: blake3:f7880f7628b38b62dab25eca293a505e0f39be9941af9052fb83c732a0b3a1be
entry_type: attestation
content_hash: 3B3CW4ZUKQE5AREJQZFGOACYNJNOE4UZWNQV5QTKA7MZMOZ4WIFQ
created_at: 2026-12-22T12:57:14.643834+00:00
updated_at: 2026-12-22T12:57:14.643834+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f6013dc7032d755895dea3fd05af1044f4a1ea32c3be9ac2b34718592230968c",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Extended IntentGraphData with viewName, viewChangeIds, and selectedChangeId; implemented buildViewChangeGraph in src/atomic/intentGraph.ts using client.log({ view, allViews: false, budget: { maxItems: 10 } }) sliced to 10 changes and merged with readIntentGraph, wired into EvidenceExplorer and SourceControl with zero extra RPCs on synthetic test doubles.",
      "text": "`src/shared/atomicEvidence.ts` and `src/atomic/intentGraph.ts` scope the change backbone to at most the last 10 changes in the active view (`client.log({ view, limit: 10 })` sliced to 10, preserving the currently inspected change if outside the top 10), merge any `readIntentGraph` semantic lineage nodes/edges, and record `viewName` and `viewChangeIds` on `IntentGraphData` without enumerating full shared-view history or making extra RPCs on synthetic test doubles.",
      "verifiedBy": "npm run typecheck & npm run test:atomic & live train-tracks Chromium test"
    },
    {
      "@id": "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Implemented cycle-safe computeTransitiveReduction in webview/src/atomicIntentGraph.ts, defaulted to Transitive reduction mode laying out only the <=10 change records in a clean topological DAG with directional arrows and hash pills, dynamically blooming all connected semantic relationships on node click (and collapsing on Clear/Escape), plus a TRANSITIVE REDUCTION | FULL GRAPH mode toggle.",
      "text": "`webview/src/atomicIntentGraph.ts` computes an exact cycle-safe `computeTransitiveReduction` over visible `atomic:Change` dependency edges, defaults to `Transitive reduction` mode showing only the ≤ 10 scoped change records and their reduced dependency edges (with readable hash labels), expands to show all connected relationships (intents, tasks, criteria, files, provenance, findings, and non-reduced dependencies) whenever a node is clicked, collapses back on `Clear`/`Escape`, and provides a `Transitive reduction | Full graph` mode toggle.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshots on train-tracks"
    },
    {
      "@id": "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "scripts/atomicChangeDashboard.test.mjs verifies exact transitive reduction shortcut elimination, default change-only visibility, click-to-reveal relationships, and Full graph toggle (11/11 pass); live Chromium screenshots on train-tracks confirmed both the clean 9-change reduced DAG and 16-relationship fan-out around IYOGPUMGY5TC; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "`scripts/atomicChangeDashboard.test.mjs` verifies exact transitive reduction edge elimination, default change-only visibility, click-to-reveal relationships, and mode switching; live Chromium screenshots on `/Users/leefaus/Projects/train-tracks` confirm both default Transitive Reduction and clicked-node relationship expansion; and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01maewmnj1y2tyk8p1qj6nf7zp-constraint-1",
      "@type": "Constraint",
      "text": "Strictly slice `client.log` results to at most 10 entries (O(10) change lookups regardless of total view size); never call `log`/`change` on synthetic test doubles without `generateReview`; render all labels and relationship details strictly with `textContent` and canvas `fillText`."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01maewmnj1y2tyk8p1qj6nf7zp-scope-in-1",
      "@type": "ScopeItem",
      "text": "Last-10-changes view-scoped backbone in `src/atomic/intentGraph.ts`, cycle-safe transitive reduction + click-to-reveal relationships + mode toggle in `webview/src/atomicIntentGraph.ts` and `webview/src/atomicGraph.css`, unit tests, live screenshot check, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01maewmnj1y2tyk8p1qj6nf7zp-scope-out-1",
      "@type": "ScopeItem",
      "text": "No unbounded history enumeration on shared views, no mutations to `.vault/`, no changes to Review or Intent Ticket layout beyond what `openIntentGraph` displays."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1"
      ],
      "taskStatus": "done",
      "text": "Extend `IntentGraphData` in `src/shared/atomicEvidence.ts`, implement `buildViewChangeGraph` (last 10 changes in view merged with intent lineage) in `src/atomic/intentGraph.ts`, and wire it into `src/atomic/evidenceExplorer.ts` and `src/atomic/sourceControl.ts`.",
      "touchesFile": [
        "src/shared/atomicEvidence.ts",
        "src/atomic/intentGraph.ts",
        "src/atomic/evidenceExplorer.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2"
      ],
      "taskStatus": "done",
      "text": "Implement `computeTransitiveReduction`, default `Transitive reduction` change-only mode, click-to-reveal all relationships, and `Transitive reduction | Full graph` toggle in `webview/src/atomicIntentGraph.ts` and `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/atomicIntentGraph.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add unit tests in `scripts/atomicChangeDashboard.test.mjs`, inspect live Chromium screenshots on `/Users/leefaus/Projects/train-tracks`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::50",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z24LkxLUoUuSyTpZqBWyYmtTRfmzdcyB1wdHFACcyvUkN4CRTTDCTkZmgVLDxRy3uiLqeAhiktKcGaBFRitdaeGna",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Default Intent Graph to Transitive Reduction of last 10 view changes with click-to-reveal relationships",
  "view": "feral-truth-0d57",
  "why": "Rendering all 50+ semantic nodes and redundant change-dependency shortcuts at once turns the Intent Graph into a dense cloud, and on shared views with 1,000+ changes, unbounded history forces developers to hunt for recent work. Starting the graph in a `Transitive reduction` mode scoped to the last 10 changes in the view—showing only the minimal change-record DAG backbone initially, and dynamically expanding all semantic relationships when a node is clicked—makes lineage immediately readable at any repository scale."
}
