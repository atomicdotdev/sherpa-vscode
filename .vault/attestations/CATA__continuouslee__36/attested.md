---
intentId: CATA::continuouslee::36
sourceContentHash: blake3:cf903fdb4073aa18251ea02b76483d8ad21f7bc58f529848440b3be9a9a7dbfb
entry_type: attestation
content_hash: IKHIJN7EADNPP62ZYBOG7RFG3QVA77ZA755YQ2FWVZW6KBNJQ46Q
created_at: 2026-12-21T17:16:39.941929+00:00
updated_at: 2026-12-21T17:16:39.941929+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACS5VAZHN8X71T9SA5AG2RG",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:e3545e4408edcdc6b539639f72f1791bae8225b6a5912cbabdd21730bed18c21",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "EvidenceExplorer.enrichFileAnalysis optionally calls read-only generateReview({ change }), projects fileAnalysis via sourceReviewAnalysis, populates bounded fileDiffs (with Myers fallback via diffLines.ts), and preserves atomicFileDiff.test.mjs zero-content-leak invariant when generateReview is absent.",
      "text": "`src/shared/atomicEvidence.ts`, `src/atomic/diffLines.ts`, and `src/atomic/evidenceExplorer.ts` compute bounded per-file unified diffs (`fileDiffs`) from `detail.fileContents` and optionally enrich selected changes with read-only `fileAnalysis` (findings, before/after metric comparisons, metric definitions) via `client.generateReview({ change })` projected through `sourceReviewAnalysis`, degrading cleanly when unavailable.",
      "verifiedBy": "npm run test:atomic & live Chromium render on train-tracks IYOGPUMGY5TC"
    },
    {
      "@id": "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified 2-column workspace: FILES [4] sidebar (src/App.tsx 3 anomalies +367 -72, src/puzzle.ts 2 anomalies +171 -0, tests/puzzle.test.ts, src/index.css), RECORDED DIFF + Open in editor, WHAT STANDS OUT IN THIS FILE (0 ANTI-SLOP FINDINGS, 3 ANOMALIES, COMPLEXITY / LONG FUNCTION badges, Jump L... & Why?), MEASUREMENTS (File overview dropdown, 3 KPI boxes, CHANGED METHODS chips), and inline UNIFIED FILE DIFF.",
      "text": "The `What changed` tab in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css` renders the 2-column workspace matching the reference screenshot: left `FILES` sidebar (`[N]`, anomaly count / `no slop signals`, `+add -del` stats), right `RECORDED DIFF` header + `Open in editor` button (with optional line jump + verified native `file://` right pane in `src/atomic/graphPanel.ts`), `WHAT STANDS OUT IN THIS FILE` (anti-slop findings + anomaly pills, solid severity badges, `Jump L...` highlighting/scrolling the inline diff, `Why?` disclosure), `MEASUREMENTS` (File overview / method dropdown, metric KPI boxes, `CHANGED METHODS` chips), and inline `UNIFIED FILE DIFF`, plus preserved Blast Radius & Change Dependency Graph below.",
      "verifiedBy": "Chromium visual screenshot of train-tracks What changed tab"
    },
    {
      "@id": "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix) and Chromium screenshot visually matched reference.",
      "text": "Live Chromium screenshot of the `What changed` tab on `/Users/leefaus/Projects/train-tracks` (`IYOGPUMGY5TC`) visually matches the reference design, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macs5vazhn8x71t9sa5ag2rg-constraint-1",
      "@type": "Constraint",
      "text": "All diff lines, anomaly cards, and measurement text must be rendered strictly with `textContent` (zero `innerHTML`, strict CSP compliance). `generateReview` enrichment in `EvidenceExplorer` must be optional, read-only, fenced by generation token, and fail gracefully without breaking changes when unavailable."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macs5vazhn8x71t9sa5ag2rg-scope-in-1",
      "@type": "ScopeItem",
      "text": "Per-file unified diff computation, optional read-only review analysis enrichment in `EvidenceExplorer`, 2-column `What changed` tab UI in `atomicGraphView.ts` / `atomicGraph.css`, `openDiff` line support in `graphPanel.ts`, live screenshot verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macs5vazhn8x71t9sa5ag2rg-scope-out-1",
      "@type": "ScopeItem",
      "text": "No mutations to `.vault/` or stored review intents; no changes to the Provenance tab, Review webview, or Intent Ticket webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACS5VAZHN8X71T9SA5AG2RG-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add bounded Myers unified diff computation (`src/atomic/diffLines.ts`), extend `ChangeEvidence` in `src/shared/atomicEvidence.ts` with optional `fileDiffs` and `fileAnalysis`, enrich `inspectHistoryHash` in `src/atomic/evidenceExplorer.ts`, and support optional `line`/`endLine` + matching workspace `file://` URI in `src/atomic/graphPanel.ts`.",
      "touchesFile": [
        "src/atomic/diffLines.ts",
        "src/shared/atomicEvidence.ts",
        "src/atomic/evidenceExplorer.ts",
        "src/atomic/graphPanel.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACS5VAZHN8X71T9SA5AG2RG-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-2"
      ],
      "taskStatus": "done",
      "text": "Build the 2-column `What changed` workspace (`FILES` sidebar, `WHAT STANDS OUT IN THIS FILE`, `MEASUREMENTS`, `UNIFIED FILE DIFF`, and Blast Radius) in `webview/src/whatChangedWorkspace.ts`, `webview/src/atomicGraphView.ts`, and `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/whatChangedWorkspace.ts",
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACS5VAZHN8X71T9SA5AG2RG-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACS5VAZHN8X71T9SA5AG2RG-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshot of `What changed` on `train-tracks` (`IYOGPUMGY5TC`), update tests if needed, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs",
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::36",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3t47ZA5H1gtDkDdhywCSPyZy7MuQBZGFyPbTeQbYApU24138vk2PGhsrPWFZLpEpkj8895bsmWNqM3gFtFnRPbUG",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Redesign What changed tab with FILES sidebar, Slop Triage, Measurements, and Unified File Diff",
  "view": "feral-truth-0d57",
  "why": "The \"What changed\" tab on the Change screen currently shows a flat path list without inline diffs, anomaly triage, or before/after metric measurements. Upgrading it to a 2-column file-first workspace (FILES sidebar with anomaly & +add/-del stats on the left; Recorded Diff header + Open in editor, What Stands Out in This File triage with Jump/Why, Measurements dropdown + KPI cards + Changed Methods chips, and inline Unified File Diff on the right) brings full visual and functional parity with the target design."
}
