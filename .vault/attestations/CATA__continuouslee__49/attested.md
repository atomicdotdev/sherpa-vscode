---
intentId: CATA::continuouslee::49
sourceContentHash: blake3:93341ae32cf0a02589ab87a6fc30d2456d8cefc8b1a19db4c9bd7773b689e847
entry_type: attestation
content_hash: G5CL57LLTLRKAFF2DCI7E3SKUUG37QUFVCG6LHWQRWFAG5PEVN4A
created_at: 2026-12-21T21:58:27.843624+00:00
updated_at: 2026-12-21T21:58:27.843624+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAD98HMTX0DXZKH7Q22HHP4T",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:7410ff6da3580c8a5b392c951e7553cc264ce6d74fb1d3fa8cd83169cc864a4d",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added IntentGraphData, IntentGraphNode, and IntentGraphEdge DTOs in src/shared/atomicEvidence.ts and readIntentGraph in src/atomic/intentGraph.ts using execFile with strict SAFE_INTENT_ID validation, bounded 250-node/600-edge normalization, and graceful fallback.",
      "text": "`src/shared/atomicEvidence.ts` defines strict presentation DTOs (`IntentGraphData`, `IntentGraphNode`, `IntentGraphEdge`) and `src/atomic/intentGraph.ts` safely invokes read-only `atomic intent graph <id> --json` via `execFile` (strict ID validation, no shell interpolation, bounded output, graceful fallback when unavailable) to project the semantic lineage graph.",
      "verifiedBy": "npm run typecheck & live Chromium test on train-tracks IYOGPUMGY5TC"
    },
    {
      "@id": "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "webview/src/atomicIntentGraph.ts renders the bundled D3 force-directed <canvas> with zoom/pan/drag, hover tooltips, Scope and evidence notes disclosure, NODE TYPES legend, click-to-pin 1-hop neighborhood highlight, Escape/Clear reset, and right-hand Node details inspector (Select a node dropdown, type badges, RECORDED AI USAGE card, metadata facts, and clickable Outgoing/Incoming relationship links).",
      "text": "`webview/src/atomicIntentGraph.ts` renders the interactive CSP-safe D3 force-directed `<canvas>` lineage graph (zoom/pan/drag, hover tooltips, `Scope and evidence notes` disclosure, `NODE TYPES` legend, click-to-pin neighborhood highlight, `Escape`/Clear reset) paired with the right-hand `Node details` inspector (`Select a node` dropdown, type badges, metadata, AI usage card, clickable Outgoing/Incoming relationship links).",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks Graph tab"
    },
    {
      "@id": "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "EvidenceExplorer.enrichIntentGraph loads change.intentGraph in parallel with enrichTrustSummary, atomicGraphView.ts adds the 4th Graph tab (and wires Open change graph to it), atomicTicket.ts adds the Intent graph hero button, and documentLinks.ts + sourceControl.ts + intentGraphPanel.ts open a dedicated full-screen interactive graph webview panel.",
      "text": "`src/atomic/evidenceExplorer.ts` and `webview/src/atomicGraphView.ts` enrich real changes with optional `change.intentGraph`, surface a `Graph` tab in the Change webview (and wire `Open change graph` to it when available), while `webview/src/helpers/atomicTicket.ts`, `src/shared/documentLinks.ts`, `src/atomic/intentGraphPanel.ts`, and `src/atomic/sourceControl.ts` add an `Intent graph` hero button on Intent/Review tickets opening a dedicated full-screen interactive graph panel.",
      "verifiedBy": "npm run typecheck & npm run test:atomic & bun test scripts/atomicChangeDashboard.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-4",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live Chromium screenshot on /Users/leefaus/Projects/train-tracks (IYOGPUMGY5TC / TRAI::continuouslee::1) verified the 54-node/85-edge Graph tab, 1-hop neighborhood highlight, NODE TYPES legend, and Node details + AI usage inspector; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed (208/208 Atomic tests, 11/11 ChangeDashboard tests).",
      "text": "Live Chromium screenshot of the Change webview's `Graph` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC` / `TRAI::continuouslee::1`) visually matches the `atomic intent graph --html` layout and Node details inspector, unit tests cover `IntentGraph` rendering & selection, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mad98hmtx0dxzkh7q22hhp4t-constraint-1",
      "@type": "Constraint",
      "text": "All graph labels, summaries, metadata, and relationships must be rendered strictly with `textContent` and canvas `fillText` (zero `innerHTML`, strict CSP compliance). `readIntentGraph` must validate intent IDs strictly, invoke `execFile` without a shell, and degrade cleanly when `atomic` CLI or graph data is unavailable."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mad98hmtx0dxzkh7q22hhp4t-scope-in-1",
      "@type": "ScopeItem",
      "text": "Read-only `atomic intent graph --json` loader, bundled D3 canvas + Node details inspector (`atomicIntentGraph.ts`), Change webview `Graph` tab, Intent/Review ticket `Intent graph` hero button + standalone webview panel, tests, screenshot verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mad98hmtx0dxzkh7q22hhp4t-scope-out-1",
      "@type": "ScopeItem",
      "text": "No CDN scripts, no raw HTML injection from CLI `--html`, no mutations to `.vault/`, and no changes to the Review webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAD98HMTX0DXZKH7Q22HHP4T-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-1"
      ],
      "taskStatus": "done",
      "text": "Define `IntentGraphData` DTOs in `src/shared/atomicEvidence.ts` and implement read-only `readIntentGraph` loader in `src/atomic/intentGraph.ts`.",
      "touchesFile": [
        "src/shared/atomicEvidence.ts",
        "src/atomic/intentGraph.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAD98HMTX0DXZKH7Q22HHP4T-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-2"
      ],
      "taskStatus": "done",
      "text": "Build the interactive D3 force-directed semantic lineage graph + `Node details` inspector in `webview/src/atomicIntentGraph.ts` and style it in `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/atomicIntentGraph.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAD98HMTX0DXZKH7Q22HHP4T-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-3"
      ],
      "taskStatus": "done",
      "text": "Wire `change.intentGraph` into `src/atomic/evidenceExplorer.ts` and `Graph` tab into `webview/src/atomicGraphView.ts` + `webview/src/atomicGraph.ts`, and add `Intent graph` hero button + standalone `AtomicIntentGraphPanel` (`src/atomic/intentGraphPanel.ts`, `webview/src/helpers/atomicTicket.ts`, `src/shared/documentLinks.ts`, `src/atomic/sourceControl.ts`).",
      "touchesFile": [
        "src/atomic/evidenceExplorer.ts",
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.ts",
        "src/atomic/intentGraphPanel.ts",
        "webview/src/helpers/atomicTicket.ts",
        "src/shared/documentLinks.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAD98HMTX0DXZKH7Q22HHP4T-4",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-4"
      ],
      "taskStatus": "done",
      "text": "Add unit test coverage in `scripts/atomicChangeDashboard.test.mjs`, verify live Chromium screenshot on `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::49",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3qq1vs1bfGC651zErw7rDsxFYDmkJXmq78K2rB5sUNt2zVajUPfgo5PikkvE7ReGFnDp8dtQ6UUyevFdEUJvNqyT",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Embed interactive atomic intent graph lineage viewer in Change webview Graph tab and Intent/Review ticket panel",
  "view": "feral-truth-0d57",
  "why": "`atomic intent graph <id> --html` surfaces an intent's full semantic change lineage (intents, criteria, tasks, files, implementing/recording/dependency changes, provenance graphs, sessions, findings, and AI usage) in an interactive force-directed graph with a Node details inspector. Embedding this exact interactive semantic lineage graph directly inside the Change webview (`Graph` tab) and making it one-click accessible from the Intent/Review ticket hero (`Intent graph` button opening a dedicated full-screen graph panel) brings complete lineage visibility inside Catalyst without leaving the editor."
}
