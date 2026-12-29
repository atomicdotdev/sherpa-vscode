---
intentId: CATA::continuouslee::68
sourceContentHash: blake3:b5aa0138ef97305819328cb82c8579a44710a182ac2c87b0867720a5f55a426d
entry_type: attestation
content_hash: V2S7PBARHYLVZ35NHYCGGB6NGQ62GLFJHPX75JMAD3ON2CPLBLSA
created_at: 2026-12-26T16:22:34.633271+00:00
updated_at: 2026-12-26T16:22:34.633271+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASJ20N8BC4SJ5X8R5ZC34GS",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:e2c82ed32300b30b10c17ebc338deb43dd9d2bb4ff09d57dd6a6e227d0d120b4",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Upgraded CallFlowGraph and LineageGraph in src/graph.tsx and graph.css with semantic status borders/tints (added emerald, modified magenta, removed dashed danger, caller/callee blue/info, shared amber), topology-inferred defaults when status is omitted, SVG column headers, colored Bezier curves, and bottom color legend while passing all existing graph tests.",
      "text": "`src/graph.tsx` and `graph.css` upgrade `CallFlowGraph` and `LineageGraph` with Sherpa-style semantic node and edge coloring (`added` emerald green, `modified` vibrant magenta, `removed` dashed danger, `caller`/`callee` indigo/info, `shared` amber), optional `status`/`subtitle`/`group`/`badge` props (with smart topology defaults when omitted so plain `{ id, label }` graphs are colorful too), layer column headers, file cluster framing, and a color legend — preserving 100% backward compatibility with existing `GraphProps` and tests.",
      "verifiedBy": "npm test (tests/graph.test.tsx) & Chromium au-callflow-dark2.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Created src/traceability.tsx and traceability.css exporting TraceabilityGraph (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css, registered in src/catalog.ts and src/json-render.tsx as the 23rd validated component) matching Sherpa's 4-column INTENT -> CRITERIA -> TASKS -> FILES layout with violet/blue coverage curves, magenta single-task files, amber shared-file borders + solid '3 TASKS' badge, and interactive chain highlighting.",
      "text": "`src/traceability.tsx` and `traceability.css` export `TraceabilityGraph` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`, registered in `src/catalog.ts` and `src/json-render.tsx` as the 23rd validated component) matching Sherpa's 4-column Intent Traceability flow: `INTENT` → `CRITERIA` → `TASKS` → `FILES`, violet coverage curves, magenta single-task file edges/cards, amber shared-file edges/cards with solid amber `N TASKS` pill badge, legend + stat pills, and interactive click/hover chain highlighting.",
      "verifiedBy": "npm test (tests/traceability.test.tsx) & Chromium au-trace-dark2.png / au-trace-light.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated examples/analysis.json, examples/dashboards.tsx (Review Overview + Blast radius + Intent ticket), examples/main.tsx, src/compositions.tsx, tests/traceability.test.tsx, tests/server.test.tsx, and tests/browser.mjs; inspected au-trace-dark2.png, au-trace-light.png, and au-callflow-dark2.png; all 52 tests, zero-warning build, and Chromium browser checks passed.",
      "text": "`examples/analysis.json`, `examples/dashboards.tsx` (Review Overview + Blast radius + Intent ticket), `examples/main.tsx`, `server/scenarios.ts`, `tests/traceability.test.tsx`, `tests/server.test.tsx`, and `tests/browser.mjs` showcase and verify both colorful graphs; Chromium screenshots of dark and light themes confirm Sherpa visual parity; `npm run build`, `npm test`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm run build && npm test (52 pass) && npm run test:browser & live dark/light screenshots"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masj20n8bc4sj5x8r5zc34gs-constraint-1",
      "@type": "Constraint",
      "text": "Use `--au-*` tokens + `color-mix` tinting so both dark and light themes maintain WCAG AA >= 4.5 contrast with zero raw hex literals in component CSS and zero horizontal document overflow at 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masj20n8bc4sj5x8r5zc34gs-scope-in-1",
      "@type": "ScopeItem",
      "text": "Semantic color upgrade of `CallFlowGraph` & `LineageGraph`, new 4-column `TraceabilityGraph`, catalog/server/playground/dashboard integration, and automated + visual verification inside `/Users/leefaus/Runnables/design/atomic-ui-kit`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masj20n8bc4sj5x8r5zc34gs-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `sherpa-vscode` source and no breaking changes to existing `CallFlowGraph`, `LineageGraph`, `ProvenanceJourney`, or `ChangeGraph` APIs."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASJ20N8BC4SJ5X8R5ZC34GS-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-1"
      ],
      "taskStatus": "done",
      "text": "Upgrade `CallFlowGraph` and `LineageGraph` in `src/graph.tsx` and `graph.css` with semantic status colors, file cluster headers, two-line cards, colored Bezier edges, and bottom legend while keeping full `GraphProps` backward compatibility.",
      "touchesFile": [
        "src/graph.tsx",
        "graph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASJ20N8BC4SJ5X8R5ZC34GS-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-2"
      ],
      "taskStatus": "done",
      "text": "Create `src/traceability.tsx` and `traceability.css` implementing `TraceabilityGraph` (Sherpa's 4-column `INTENT → CRITERIA → TASKS → FILES` flow), wire exports into `src/graph.tsx`, `styles.css`, `src/catalog.ts`, and `src/json-render.tsx`.",
      "touchesFile": [
        "src/traceability.tsx",
        "traceability.css",
        "src/catalog.ts",
        "src/json-render.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASJ20N8BC4SJ5X8R5ZC34GS-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJ20N8BC4SJ5X8R5ZC34GS-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update `examples/analysis.json`, `examples/dashboards.tsx`, `examples/main.tsx`, `server/scenarios.ts`, `src/compositions.tsx`, docs/skill, and tests (`tests/traceability.test.tsx`, `tests/server.test.tsx`, `tests/browser.mjs`); visually inspect dark & light screenshots and verify all tests pass.",
      "touchesFile": [
        "examples/analysis.json",
        "examples/dashboards.tsx",
        "tests/traceability.test.tsx",
        "tests/browser.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::68",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2zQQwdHKHEp8XNe41x94ds1D6Dr5ET9E3BEEwzfGdEHepY4oBFP7svKuxhcY7QtzyfvL4P7YmqwnP1cp2LyFcVsq",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Bring Sherpa semantic graph colors to CallFlowGraph/LineageGraph and add 4-column TraceabilityGraph to atomic-ui-kit",
  "view": "feral-truth-0d57",
  "why": "In `/Users/leefaus/Runnables/design/atomic-ui-kit`, `CallFlowGraph` and `LineageGraph` currently render monotone dark boxes with gray arrows, and the kit lacks Sherpa's signature 4-column color-coded **Intent Traceability** flow (`INTENT → CRITERIA → TASKS → FILES` with violet coverage edges, magenta file-write edges, and amber shared-file badges). Bringing Sherpa's semantic node/edge color encoding (emerald added, magenta modified, dashed crimson removed, indigo callers/callees, amber shared files) to `CallFlowGraph`/`LineageGraph` and adding `TraceabilityGraph` brings full visual parity with Sherpa's Review and Intent flow views."
}
