---
intentId: CATA::continuouslee::27
sourceContentHash: blake3:4b76c3e583d05f47919aa3cbad904f789b5b50efaee6d7ba19ae35df8f83f9ed
entry_type: attestation
content_hash: BA6ATNLSJ3TB6EQKUU2SOHQ3R5ZGLUR2D3FMHJVIMMEWTGIHHK2A
created_at: 2026-12-18T04:42:07.954151+00:00
updated_at: 2026-12-18T04:42:07.954151+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3Q6QMBAVX3R74AHCZBCHB4",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:4dc801dbfe5665206658164619b74706f30bdd743606badb031d7e9bff206ee6",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified same-scope postMessage revision update preserves vscode-tabs.selectedIndex === 3 (Blast radius) while reload with foreign/old state still resets cleanly.",
      "text": "When `main.tsx` receives a new `ReviewData` with the same `scope` (such as after `refreshAnalysis`), the currently selected review tab is preserved in place (while reload with stale/corrupt persisted state in `restoreUi` continues to reset cleanly).",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Chromium verified [data-call-refresh=\\\"true\\\"] inside CallFlowGraph header emits review/action refreshAnalysis.",
      "text": "`CallFlowGraph` displays an inline `Refresh analysis` control whenever `onRefreshAnalysis` is provided so reviewers viewing a stored review's Blast radius graph can recompute live analysis with the installed Atomic runtime directly from the Blast radius tab.",
      "verifiedBy": "npm run test:atomic:review:browser"
    },
    {
      "@id": "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Typecheck, 208/208 Atomic tests, Chromium browser smoke, and universal VSIX packaging/verification all passed (releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser` (including asserting tab preservation across same-scope revision update and inline refresh button click), `npm run package:vsix`, and `npm run verify:vsix` pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3q6qmbavx3r74ahczbchb4-constraint-1",
      "@type": "Constraint",
      "text": "Cross-scope and reload-with-stale-revision resets in `restoreUi` must remain strict and unchanged."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3q6qmbavx3r74ahczbchb4-scope-in-1",
      "@type": "ScopeItem",
      "text": "Same-scope tab preservation in `main.tsx` / `ReviewApp.tsx`, inline Refresh analysis button in `CallFlowGraph.tsx`, browser smoke tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3q6qmbavx3r74ahczbchb4-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `restoreUi` reload validation rules, DTO boundaries, or stored review reuse invariants."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3Q6QMBAVX3R74AHCZBCHB4-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-1"
      ],
      "taskStatus": "done",
      "text": "Preserve the active tab across same-scope live `review/data` updates in `webview/src/review/main.tsx` and `webview/src/review/ReviewApp.tsx` while keeping `restoreUi` strict on reload.",
      "touchesFile": [
        "webview/src/review/main.tsx",
        "webview/src/review/ReviewApp.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3Q6QMBAVX3R74AHCZBCHB4-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-2"
      ],
      "taskStatus": "done",
      "text": "Pass `onRefreshAnalysis` from `SourceReviewSurface.tsx` through `SourceReviewAnalysis.tsx` into `CallFlowGraph.tsx` and render an inline Refresh analysis button in the Call-Flow header.",
      "touchesFile": [
        "webview/src/review/SourceReviewSurface.tsx",
        "webview/src/review/SourceReviewAnalysis.tsx",
        "webview/src/review/visuals/CallFlowGraph.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3Q6QMBAVX3R74AHCZBCHB4-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3Q6QMBAVX3R74AHCZBCHB4-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add browser smoke coverage in `scripts/atomicReviewBrowserSmoke.mjs` verifying in-place tab preservation on same-scope data refresh and inline refresh click, then run full verification and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::27",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4F8P9DjLTG71DJALaGAfG7uQmMPKA9W1mqQAWGRnjqPgMtncFpLn7i8WzmkDeipoASmKdQd4YSuYeVd74yE2cHad",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Preserve active tab and expose inline Refresh analysis in Blast radius",
  "view": "feral-truth-0d57",
  "why": "When clicking Refresh analysis while inspecting a stored review on the Blast radius tab, `main.tsx` remounts `ReviewApp` on the new `data.revision` and resets the active tab back to Overview, making it feel like the blast radius graph did not update. Preserving the active tab on same-scope in-page data updates and placing an inline Refresh analysis button directly in the Call-Flow header lets reviewers refresh stale stored-review graphs in place without losing context."
}
