---
intentId: CATA::continuouslee::63
sourceContentHash: blake3:93635bbb6124d22f0df75f15a1bdb9190d6aaf3372bc5bc7a21c1d621a4ad762
entry_type: attestation
content_hash: 343EGO5P37FNWMLIORKDSEWDK5TF5O3ALAOG4YZKUNVLDND5DU4A
created_at: 2026-12-26T15:22:20.909920+00:00
updated_at: 2026-12-26T15:22:20.909920+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASEX7G7Y0T9PK8YQNP8GCBE",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:3d4a37e963571c0b0626f881819f98c5809ff0c0f90fa5a76258084d9d61f2ea",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated src/catalog.ts and src/json-render.tsx so optional fields (oldLine, newLine, annotation, detail, props, children) accept null via .nullish() (remaining z.toJSONSchema()-compatible in agentPrompt()) and normalize null to undefined / {} / [] in parseReport() and registry wrappers while still rejecting invalid types and forbidden components.",
      "text": "In `src/catalog.ts`, optional fields (`oldLine`, `newLine`, `annotation`, `detail`, and element `children`/`props` containers) accept `null` as well as `undefined`, normalize `null` to `undefined` (or `[]`/`{}`) in `parseReport()` without breaking `z.toJSONSchema()` / `agentPrompt()` or React component prop types, while still rejecting invalid types (negative/float line numbers, empty strings, unknown fields, forbidden components).",
      "verifiedBy": "npm test (tests/integration.test.tsx) & npm run build"
    },
    {
      "@id": "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added single fail-closed self-repair retry in server/index.ts (feeding exact parseReport errors back to the live model once) and added explicit mode ('local' | 'live') handling + UI toggle chip in examples/main.tsx when a live API key is configured.",
      "text": "`server/index.ts` and `examples/main.tsx` support one automatic fail-closed self-repair retry when live LLM output fails `parseReport()` (feeding back the exact validation error to the model, still rejecting unvalidated output if the retry fails) AND expose a clean `Local scenarios` / `Live model` selector when a live API key is configured so developers can test either deterministic scenarios or live model generation on demand.",
      "verifiedBy": "npm test (tests/server.test.tsx), npm run build & npm run test:browser"
    },
    {
      "@id": "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added nullish-field regression test in tests/integration.test.tsx and mode=local override test in tests/server.test.tsx; all 40 tests, TypeScript + Vite build, and Chromium browser suite passed.",
      "text": "Unit and integration tests in `tests/integration.test.tsx` and `tests/server.test.tsx` verify `oldLine: null`, `newLine: null`, `annotation: null`, `detail: null`, `children: null`, `agentPrompt()` JSON schema generation, and `mode: \"local\"` override on `POST /api/chat`; `npm test`, `npm run build`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm test (40 pass), npm run build & npm run test:browser"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masex7g7y0t9pk8yqnp8gcbe-constraint-1",
      "@type": "Constraint",
      "text": "Keep `z.toJSONSchema(component.props)` working cleanly in `agentPrompt()`, keep `parseReport()` 100% fail-closed, and keep `DiffViewer`, `CallFlowGraph`, `LineageGraph`, and `ProvenanceTimeline` strictly typed with `undefined` (not `null`) for absent optional fields."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masex7g7y0t9pk8yqnp8gcbe-scope-in-1",
      "@type": "ScopeItem",
      "text": "Nullish optional field handling in `src/catalog.ts` / `src/json-render.tsx`, single fail-closed live-model repair retry and `local`/`live` toggle in `server/index.ts` / `examples/main.tsx`, and regression tests in `/Users/leefaus/Runnables/design/atomic-ui-kit`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masex7g7y0t9pk8yqnp8gcbe-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `sherpa-vscode` source, no weakening of catalog component allowlist or strict object validation, and no rendering of unvalidated model output."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASEX7G7Y0T9PK8YQNP8GCBE-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-1"
      ],
      "taskStatus": "done",
      "text": "Update `src/catalog.ts` and `src/json-render.tsx` so optional fields (`oldLine`, `newLine`, `annotation`, `detail`, `children`, `props`) accept `null` cleanly, remain JSON-Schema representable in `agentPrompt()`, and normalize `null` to `undefined` for React components.",
      "touchesFile": [
        "src/catalog.ts",
        "src/json-render.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASEX7G7Y0T9PK8YQNP8GCBE-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add single fail-closed validation repair retry and `mode` selection (`local` vs `live`) to `server/index.ts` and `examples/main.tsx`.",
      "touchesFile": [
        "server/index.ts",
        "examples/main.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASEX7G7Y0T9PK8YQNP8GCBE-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add regression tests in `tests/integration.test.tsx` and `tests/server.test.tsx`, then run `npm test`, `npm run build`, and `npm run test:browser`.",
      "touchesFile": [
        "tests/integration.test.tsx",
        "tests/server.test.tsx"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::63",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zrJ3TuDW2do58kXPC328uN3ZVs4b5CyQzqK12sDdrfiDrsj8BfKBdfVKvi8DgmyW9iWSjH3umBsW8Eqvr873toBq",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Normalize nullish optional fields in atomic-ui-kit catalog and add live-model validation repair retry",
  "view": "feral-truth-0d57",
  "why": "When testing a live LLM against `@atomicdotdev/ui-kit`'s `/api/chat` server, models naturally emit `null` for absent optional fields such as `oldLine: null` on added diff lines, `newLine: null` on deleted diff lines, or `detail: null` / `annotation: null`. Because `src/catalog.ts` marked these fields `.optional()` instead of `.nullish()`, valid LLM-generated diff and graph reports failed validation. Accepting `null` on optional fields (normalizing to `undefined` inside `parseReport` without breaking `z.toJSONSchema()`), adding a single fail-closed self-repair retry in `server/index.ts`, and allowing mode toggling between local deterministic scenarios and live LLM calls in the test server makes live model testing reliable while preserving strict catalog safety."
}
