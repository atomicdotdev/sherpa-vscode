---
intentId: CATA::continuouslee::35
sourceContentHash: blake3:490ef2e078cc60ad1dc609680aab47b078d49fdc077ed6fa1f53cca81938e8d0
entry_type: attestation
content_hash: WHXBBRRO2OV7L6PC3EEH3PJHCJXNKVML42BGNNZ6GHYWNIIEFK2Q
created_at: 2026-12-21T16:05:27.260796+00:00
updated_at: 2026-12-21T16:05:27.260796+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MACMWNX8SRY4E3DC98ZVRNXX",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:bf9ff3882fc63958bd31648ab475d27f57cc5c8fee1942331b09669d7d2344c2",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified single-line header, magenta-bordered Hero Banner with 2x2 KPIs ($0.93, 4m 59s, 54 steps, 18 changed), 5-column Telemetry Strip, and 4 horizontal tabs (Provenance, What changed 18, Trust, Ledger).",
      "text": "The Change header, full-width Hero Banner (`REQUEST · RECORDED GOAL`, `VERIFICATION INCOMPLETE` pill, large title, intent/session line, and 2x2 `COST` / `RUN TIME` / `STEPS` / `FILES` KPIs), 5-column Telemetry Bar (`MODEL`, `VENDOR · TOOL`, `TOKENS IN / OUT`, `CACHE READ / WRITE`, `EXACT COST`), and 4 horizontal tabs (`Provenance`, `What changed <N>`, `Trust`, `Ledger`) render cleanly in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`.",
      "verifiedBy": "Chromium visual screenshot of train-tracks IYOGPUMGY5TC + npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified vertical duration bar chart SVG (23 groups, 298.9s), semantic legend, Group Banner with Prev/Next group buttons, and HISTORY + Step Detail Inspector rendering structured SKILL/CONTENT/COMMAND/OUTPUT/REASONING boxes with tool badge and duration.",
      "text": "The `Provenance` tab renders the vertical duration bar chart SVG (`N groups, Xs. Bar height is time spent.`) with semantic legend (`Request`, `Explore`, `Run tools`, `Implement`, `Verify`, `Decision`), active group highlight + `Prev group` / `Next group` header banner, and a two-pane `HISTORY` + Step Detail Inspector displaying structured unescaped fields (`SKILL`, `COMMAND`, `TARGET`, `CONTENT`, `REASONING`, etc.) with tool badge and duration.",
      "verifiedBy": "Chromium visual screenshot + bun test scripts/atomicChangeDashboard.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified What changed, Trust, and Ledger tabs preserve openDiff, Open change graph, Run review, openIntent, Inspect stored attestation, Raw ledger, strict CSP, and XSS inertness while matching the target screenshot on live train-tracks IYOGPUMGY5TC data.",
      "text": "The `What changed`, `Trust`, and `Ledger` tabs preserve all existing native actions (`openDiff`, `Open change graph`, `Run review`, `openIntent`, `Inspect stored attestation`, `Raw ledger`), pass strict CSP and XSS inertness, and visually match the reference screenshot on live `train-tracks` (`IYOGPUMGY5TC`) data.",
      "verifiedBy": "npm run test:atomic:graph + Chromium screenshot visual match"
    },
    {
      "@id": "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-4",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (208/208 Atomic tests, 8/8 ChangeDashboard tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01macmwnx8sry4e3dc98zvrnxx-constraint-1",
      "@type": "Constraint",
      "text": "All SVG and DOM rendering must use `createElement` / `createElementNS` and `textContent` (zero `innerHTML`, strict CSP compliance). Preserve zero horizontal overflow across 1450px, 1065px, 600px, and 360px viewports."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01macmwnx8sry4e3dc98zvrnxx-scope-in-1",
      "@type": "ScopeItem",
      "text": "Complete visual and interactive redesign of the Change / Provenance webview (`webview/src/atomicGraphView.ts`, `webview/src/atomicGraph.css`), updated dashboard/smoke tests, live screenshot check, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01macmwnx8sry4e3dc98zvrnxx-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Review webview, Intent Ticket webview, host RPC protocols, or `QUERY_NODE_COLORS`."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MACMWNX8SRY4E3DC98ZVRNXX-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-1"
      ],
      "taskStatus": "done",
      "text": "Rebuild the Change dashboard structure in `webview/src/atomicGraphView.ts` with the Hero Banner + 2x2 KPIs, 5-column Telemetry Strip, and 4 tabs (`Provenance`, `What changed`, `Trust`, `Ledger`).",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACMWNX8SRY4E3DC98ZVRNXX-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-2"
      ],
      "taskStatus": "done",
      "text": "Implement the vertical duration bar chart SVG (`Bar height is time spent`), Group Banner with `Prev group` / `Next group`, and `HISTORY` + structured Step Detail master-detail split pane in `webview/src/atomicGraphView.ts` and `webview/src/atomicGraph.css`.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MACMWNX8SRY4E3DC98ZVRNXX-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MACMWNX8SRY4E3DC98ZVRNXX-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update `scripts/atomicChangeDashboard.test.mjs` and `scripts/atomicGraphSmoke.mjs`, visually verify against a live Chromium screenshot of `train-tracks` (`IYOGPUMGY5TC`), run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs",
        "scripts/atomicGraphSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::35",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4Wc7Qvm2X9G3i7gNttfWbFX3u13S1CU6XmQUzakvVw2rQyHK8gHAwCbJjpBRmhYcAuWR3qPUotUczL5M149sGJLY",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Redesign Change Provenance screen with hero KPI strip, 4 tabs, duration bar chart, and step master-detail",
  "view": "feral-truth-0d57",
  "why": "The Change provenance dashboard needs a clean, focused, zero-clutter layout matching the target design: a unified hero banner (request goal + 2x2 Cost / Run Time / Steps / Files KPIs), a 5-column model/token/cost telemetry bar, four top-level tabs (`Provenance`, `What changed`, `Trust`, `Ledger`), a vertical duration bar chart (\"Bar height is time spent\") for the agent's chronological groups, and a History + structured Step Detail master-detail split pane beneath it."
}
