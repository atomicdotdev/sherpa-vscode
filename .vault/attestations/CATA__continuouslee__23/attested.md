---
intentId: CATA::continuouslee::23
sourceContentHash: blake3:ae2b6fdc50be31cc34bdbe7ab4958f86717ccd0ff6032dc318e516f7fead79c0
entry_type: attestation
content_hash: KD5LV4YTZ7Q6MFM3IERERJEQSHIXI2NAIBDL6LNZSZUSSVUVSFCA
created_at: 2026-12-18T04:10:56.916397+00:00
updated_at: 2026-12-18T04:10:56.916397+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3NA91EGMT6JRRW0RDMJBVE",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0693cd04333eab609cacd89d100ea96aa31c5df995a6c6683abd6512a9238599",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Unit tests verified isReviewRequest accepts valid endLine >= line and rejects endLine < line / floats; Chromium smoke confirmed CallFlowGraph node click emits review/openLocation with line: 1 and endLine: 14.",
      "text": "`review/openLocation` supports optional `endLine` (strictly validated as `>= line` in `isReviewRequest`), and all review jump handlers (`CallFlowGraph`, `SlopTriage`, `ImpactResults`) pass the exact `startLine..endLine` range when available.",
      "verifiedBy": "bun test scripts/atomicReviewDashboard.test.mjs & npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "AtomicDiffEditor.highlight applies a reusable whole-line TextEditorDecorationType (rgba(255,10,140,0.24) background, 4px #ff0a8c left border, #ff0a8c overview ruler), reveals InCenter, handles async visible-editor attachment, clears prior decorations, and disposes cleanly.",
      "text": "`AtomicDiffEditor` and `openReviewLocation` apply a high-contrast Atomic pink whole-line `TextEditorDecorationType` (`rgba(255, 10, 140, 0.22)` background, `3px` left `#ff0a8c` border, `#ff0a8c` overview ruler marker) over the exact `line..endLine` range, reveal it centered in the target editor, clear prior focus decorations on subsequent jumps, and dispose cleanly.",
      "verifiedBy": "npm run typecheck & src/atomic/diffEditor.ts inspection"
    },
    {
      "@id": "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Typecheck, 33/33 review tests, Chromium browser smoke, and universal VSIX packaging/verification all passed, outputting releases/atomic-sherpa-0.2.0.vsix (5.99 MB, 125 files).",
      "text": "`npm run typecheck`, review unit tests, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass and produce an updated `releases/atomic-sherpa-0.2.0.vsix`.",
      "verifiedBy": "npm run typecheck && bun test && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3na91egmt6jrrw0rdmjbve-constraint-1",
      "@type": "Constraint",
      "text": "Decorations must use a single reusable `TextEditorDecorationType` that is cleared on subsequent jumps and disposed with `AtomicDiffEditor` so no editor decorations leak. Strict `isReviewRequest` validation must reject `endLine < line`, non-integers, or unknown fields."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3na91egmt6jrrw0rdmjbve-scope-in-1",
      "@type": "ScopeItem",
      "text": "Range-aware `review/openLocation` (`line`, optional `endLine`), Atomic focus decoration & centered reveal in `AtomicDiffEditor` and `openReviewLocation`, unit/browser tests, and VSIX repackaging."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3na91egmt6jrrw0rdmjbve-scope-out-1",
      "@type": "ScopeItem",
      "text": "No modification to VS Code user theme settings or `diffEditor.insertedTextBackground` workspace configuration; no alteration of previously attested intent `CATA::continuouslee::22`."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3NA91EGMT6JRRW0RDMJBVE-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-1"
      ],
      "taskStatus": "done",
      "text": "Extend `review/openLocation` in `src/shared/review.ts` and webview click handlers to carry optional `endLine` with strict validation (`endLine >= line`).",
      "touchesFile": [
        "src/shared/review.ts",
        "webview/src/review/ReviewApp.tsx",
        "webview/src/review/SourceReviewSurface.tsx",
        "webview/src/review/SourceReviewAnalysis.tsx",
        "webview/src/review/visuals/CallFlowGraph.tsx",
        "webview/src/review/visuals/SlopTriage.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3NA91EGMT6JRRW0RDMJBVE-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add Atomic pink range decoration and centered reveal in `src/atomic/diffEditor.ts`, `src/atomic/reviewPanel.ts`, and `src/atomic/sourceControl.ts` for both recorded diff editors and fallback workspace text editors.",
      "touchesFile": [
        "src/atomic/diffEditor.ts",
        "src/atomic/reviewPanel.ts",
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3NA91EGMT6JRRW0RDMJBVE-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add unit and browser smoke assertions for `endLine` validation and emission, then verify and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewDashboard.test.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::23",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4ZuJYNdZ7f9tWxb1y4Jyyx1RxefhEssCj1i1fbWLd1HAhWm8Z8pkv9FSCd98GaGWiKj7riwkVECxMNueuvjWoyjY",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Highlight jumped review line range clearly in VS Code diff and editor",
  "view": "feral-truth-0d57",
  "why": "When clicking a Call-Flow node, anomaly, or finding on a newly added (or heavily modified) file, VS Code paints the entire added pane green (`diffEditor.insertedTextBackground`), making a bare zero-width cursor selection virtually invisible against the green background. Applying a high-contrast Atomic accent `TextEditorDecorationType` across the exact `startLine..endLine` range and centering it in view makes the jumped target unmistakably visible over full-file green/red diffs."
}
