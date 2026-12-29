---
intentId: CATA::continuouslee::67
sourceContentHash: blake3:2c045256bd9217d6c41147f0182ed4b3e8596659fec9aef496cfc97e161091c8
entry_type: attestation
content_hash: HH3JGK5TI7UJEIFYKE2Y3SIKYDEPKRZZXASFNHDBTTZ2POVAM3HA
created_at: 2026-12-26T16:01:40.059591+00:00
updated_at: 2026-12-26T16:01:40.059591+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASGRZTJ2QCYR4JCENQC1WE3",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:c3231fb26e2f6997e2bc63789bcfd2f0948743e70bb0ef6b09ac2d1b2c476b1c",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Created src/journey.tsx and journey.css exporting ProvenanceJourney (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css) matching Sherpa Image 2: HOW THE AGENT GOT THERE header, kind legend including hollow Decision bars, vertical duration bar chart with active pink underline, GROUP X OF Y banner with Prev/Next group buttons, HISTORY step list, and STEP M OF N detail inspector.",
      "text": "`src/journey.tsx` and `journey.css` export `ProvenanceJourney` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`), rendering Sherpa's exact Provenance execution view: `HOW THE AGENT GOT THERE` header + kind legend (`Request`, `Explore`, `Run tools`, `Implement`, `Verify`, `Decision` hollow outline), interactive vertical duration bar chart with active pink underline, `GROUP X OF Y` banner with `Prev group` / `Next group` buttons, `HISTORY` step list, and `STEP M OF N` detail inspector with tool badge and duration.",
      "verifiedBy": "npm test (tests/journey.test.tsx) & Chromium au-journey.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Created src/changeGraph.tsx and changeGraph.css exporting ChangeGraph (re-exported from src/graph.tsx and src/index.tsx, imported in styles.css) matching Sherpa Image 3: ATOMIC GRAPH header, TRANSITIVE REDUCTION / FULL GRAPH / Reset view controls, collapsible Scope & evidence notes, symmetric left/right radial starburst bloom with predicate+label pills fitting cleanly with zero clipping, and Node details sidebar with RECORDED AI USAGE, facts, and clickable OUTGOING/INCOMING relationships.",
      "text": "`src/changeGraph.tsx` and `changeGraph.css` export `ChangeGraph` (re-exported from `src/graph.tsx` and `src/index.tsx`, imported in `styles.css`), rendering Sherpa's exact standalone `ATOMIC GRAPH` view: `TRANSITIVE REDUCTION` (default, using `computeTransitiveReduction` on change records) / `FULL GRAPH` / `Reset view`, collapsible `Scope & evidence notes`, circular typed nodes that bloom into a symmetric left/right radial starburst with predicate+label pills when selected, and a `Node details` sidebar with node dropdown, `Clear`, `RECORDED AI USAGE`, facts, and clickable `OUTGOING RELATIONSHIPS` / `INCOMING RELATIONSHIPS`.",
      "verifiedBy": "npm test (tests/changeGraph.test.tsx) & Chromium au-change-graph-dark2.png / au-change-graph-light.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Registered ProvenanceJourney and ChangeGraph in src/catalog.ts and src/json-render.tsx (22 validated components), wired ProvenanceJourney into ChangeDashboard Provenance tab, added examples/provenance-journey.json and examples/change-graph.json + live /api/chat server scenarios + dedicated playground tabs, and verified 50/50 tests, zero-warning build, and Chromium browser suite.",
      "text": "Both `ProvenanceJourney` and `ChangeGraph` are registered in `src/catalog.ts` and `src/json-render.tsx` (22 validated agent-selectable components), wired into `ChangeDashboard` (Provenance tab uses `ProvenanceJourney`), showcased in dedicated `Provenance` and `Change graph` playground tabs + live `/api/chat` server scenarios (`examples/provenance-journey.json`, `examples/change-graph.json`), and verified via `tests/journey.test.tsx`, `tests/changeGraph.test.tsx`, `tests/server.test.tsx`, `tests/browser.mjs`, and live Chromium dark/light screenshots; `npm run build`, `npm test`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm run build && npm test (50 pass) && npm run test:browser & live screenshots"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masgrztj2qcyr4jcenqc1we3-constraint-1",
      "@type": "Constraint",
      "text": "Use `--au-*` tokens for full dark/light theme parity, keep SSR (`renderToStaticMarkup`) safe, preserve strict `parseReport()` catalog validation, and maintain zero document-level horizontal overflow at 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masgrztj2qcyr4jcenqc1we3-scope-in-1",
      "@type": "ScopeItem",
      "text": "`ProvenanceJourney` (Sherpa Image 2), `ChangeGraph` (Sherpa Image 3), catalog + server + playground + ChangeDashboard integration, docs/skill updates, and automated + visual verification inside `/Users/leefaus/Runnables/design/atomic-ui-kit`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masgrztj2qcyr4jcenqc1we3-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `sherpa-vscode` source, no D3 runtime dependency, and no breaking removals of existing exports (`ProvenanceGraph`, `LineageGraph`, `CallFlowGraph`)."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASGRZTJ2QCYR4JCENQC1WE3-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-1"
      ],
      "taskStatus": "done",
      "text": "Create `src/journey.tsx` and `journey.css` implementing `ProvenanceJourney` with Sherpa's duration bar chart, group navigation, history list, and step inspector.",
      "touchesFile": [
        "src/journey.tsx",
        "journey.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASGRZTJ2QCYR4JCENQC1WE3-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-2"
      ],
      "taskStatus": "done",
      "text": "Create `src/changeGraph.tsx` and `changeGraph.css` implementing `ChangeGraph` with Sherpa's `ATOMIC GRAPH` header, `TRANSITIVE REDUCTION` / `FULL GRAPH` toggle, symmetric left/right radial starburst bloom with predicate+label pills, and `Node details` sidebar.",
      "touchesFile": [
        "src/changeGraph.tsx",
        "changeGraph.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASGRZTJ2QCYR4JCENQC1WE3-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASGRZTJ2QCYR4JCENQC1WE3-ac-3"
      ],
      "taskStatus": "done",
      "text": "Wire `ProvenanceJourney` and `ChangeGraph` into `src/graph.tsx`, `styles.css`, `src/compositions.tsx`, `src/catalog.ts`, `src/json-render.tsx`, `examples/provenance-journey.json`, `examples/change-graph.json`, `examples/dashboards.tsx`, `examples/main.tsx`, `server/scenarios.ts`, `docs/graph.md`, and `skills/atomic-ui/SKILL.md`; add tests and verify via Chromium screenshots and full test suite.",
      "touchesFile": [
        "src/catalog.ts",
        "src/json-render.tsx",
        "examples/main.tsx",
        "server/scenarios.ts"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::67",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3JbmWDK91af7g5cT38KvJZmLuv3cVTyW6qmBieNTR1grkmcFoWvkq35KjX632tTqzhKjLA8NHw92YeJuYUENwzJ4",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Port Sherpa Provenance execution bar-chart view and Change Graph radial starburst view into atomic-ui-kit",
  "view": "feral-truth-0d57",
  "why": "In Sherpa, the **Provenance** tab and the **Change Graph** view are two distinct, iconic visualizations: (1) **Provenance** (`webview/src/atomicGraphView.ts`) shows \"HOW THE AGENT GOT THERE\" — a vertical duration bar chart across chronological step groups (`Request`, `Explore`, `Run tools`, `Implement`, `Decision`) paired with `Prev group` / `Next group`, a `HISTORY` step list, and a step detail inspector; and (2) **Change Graph** (`webview/src/atomicIntentGraph.ts`) is the standalone **ATOMIC GRAPH** view with `TRANSITIVE REDUCTION` / `FULL GRAPH` / `Reset view`, glowing circular nodes that bloom into a symmetric left/right radial starburst with predicate+label pills on click, and a `Node details` sidebar with `RECORDED AI USAGE`, `OUTGOING RELATIONSHIPS`, and `INCOMING RELATIONSHIPS`. Porting both faithfully into `/Users/leefaus/Runnables/design/atomic-ui-kit` aligns the design system 1:1 with Sherpa."
}
