---
intentId: CATA::continuouslee::62
sourceContentHash: blake3:c2a0f00454de50d0defbb2b6798f41c9202b256df25960b86c4ffbe987521d06
entry_type: attestation
content_hash: NS4JLAFEY36NJTTYW4YLIZF7ZCQQTMVNHFADUHYUVRIE55RQJHMQ
created_at: 2026-12-26T15:14:27.327939+00:00
updated_at: 2026-12-26T15:14:27.327939+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASE8610YCMV8X6TCF7S1H00",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:6caf7a19a9166e96a8d91eeecd8bf2fead8f6bfeff1588dea4c77ac97fe6935f",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Created server/scenarios.ts and server/index.ts using Node http + Vercel AI SDK createUIMessageStream/pipeUIMessageStreamToResponse with 64 KiB body caps, path-traversal-safe static serving of build/, deterministic multi-scenario offline mode, and optional OpenAI-compatible live LLM mode via ATOMIC_UI_API_KEY; verified GET /api/health, GET /api/catalog, POST /api/validate, and POST /api/chat SSE streaming.",
      "text": "`/Users/leefaus/Runnables/design/atomic-ui-kit/server/` provides a zero-extra-dependency Node HTTP server (`startServer`, CLI entrypoint `npm run start` / `npm run server`) exposing `GET /api/health`, `GET /api/catalog`, `POST /api/validate`, `POST /api/chat` (streaming authentic Vercel AI SDK UI SSE chunks via `createUIMessageStream` + `pipeUIMessageStreamToResponse`), and safe static serving of `build/`, working offline by default across multiple validated Atomic UI scenarios and optionally calling an OpenAI-compatible LLM when `ATOMIC_UI_API_KEY` is configured.",
      "verifiedBy": "npm test (tests/server.test.tsx) & npm run build"
    },
    {
      "@id": "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated examples/vite.config.ts (/api proxy), examples/main.tsx (AgentStudio using DefaultChatTransport({ api: '/api/chat' }), prompt input, 4 preset chips, and POST /api/validate live JSON editor), package.json (server/start scripts), tsconfig.examples.json, and README.md; verified live streaming and live JSON validation in Chromium.",
      "text": "The interactive playground (`examples/main.tsx` + `examples/vite.config.ts`) connects `useChat` to `/api/chat` via `DefaultChatTransport` (proxied automatically in `npm run dev` and served directly by `npm run start`), lets users send custom prompts or click scenario chips to stream live Atomic reports, and includes a live JSON Spec Validator (`POST /api/validate`) that renders valid specs or displays exact validation errors.",
      "verifiedBy": "npm run test:browser & Chromium au-server-studio2.png inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added tests/server.test.tsx (5 HTTP/SSE/security tests) and updated tests/browser.mjs to launch startServer({ port: 0 }) and exercise real /api/chat streaming, /api/validate rejection & rendering, and 360px/1200px/1920px dark/light checks; all 38 tests, build, and browser suite passed.",
      "text": "Automated server integration tests (`tests/server.test.tsx`) and end-to-end Chromium browser tests (`tests/browser.mjs` running against the real HTTP server) verify `/api/health`, `/api/catalog`, `/api/validate` (valid + fail-closed invalid specs), `/api/chat` real SSE streaming, static traversal protection, interactive chat/validator flows, and 360px/1200px/1920px responsive dark/light layouts; `npm test`, `npm run build`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm test (38 pass), npm run build, npm run test:browser & au-server-studio2.png"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mase8610ycmv8x6tcf7s1h00-constraint-1",
      "@type": "Constraint",
      "text": "Bind to `127.0.0.1` by default, cap request payloads at 64 KiB, validate every emitted spec through `parseReport()` before streaming, and never bypass catalog restrictions or expose executable actions."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mase8610ycmv8x6tcf7s1h00-scope-in-1",
      "@type": "ScopeItem",
      "text": "Runnable local HTTP + AI SDK SSE test server, scenario library, optional env-configured LLM hook, interactive prompt & validator UI in `examples/main.tsx`, server & browser tests, and README instructions inside `/Users/leefaus/Runnables/design/atomic-ui-kit`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mase8610ycmv8x6tcf7s1h00-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `sherpa-vscode` extension source, no third-party server framework dependencies, no hardcoded API keys, no remote deployment or npm publishing."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASE8610YCMV8X6TCF7S1H00-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-1"
      ],
      "taskStatus": "done",
      "text": "Create `server/scenarios.ts` and `server/index.ts` in `/Users/leefaus/Runnables/design/atomic-ui-kit` with deterministic multi-scenario report generation, optional live OpenAI-compatible LLM mode, strict 64 KiB body caps, path-traversal-safe static serving, and Vercel AI SDK `pipeUIMessageStreamToResponse` SSE streaming.",
      "touchesFile": [
        "server/scenarios.ts",
        "server/index.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASE8610YCMV8X6TCF7S1H00-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `examples/vite.config.ts`, `examples/main.tsx`, `package.json`, `tsconfig.examples.json`, and `README.md` to proxy `/api` in dev, add `server` / `start` scripts, connect `useChat` to `DefaultChatTransport({ api: '/api/chat' })` with prompt input + preset chips + live JSON spec validator.",
      "touchesFile": [
        "examples/vite.config.ts",
        "examples/main.tsx",
        "package.json",
        "README.md"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASE8610YCMV8X6TCF7S1H00-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASE8610YCMV8X6TCF7S1H00-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add `tests/server.test.tsx`, update `tests/browser.mjs` to exercise the real runnable server end-to-end in Chromium, visually inspect a live screenshot, and verify `npm test`, `npm run build`, and `npm run test:browser`.",
      "touchesFile": [
        "tests/server.test.tsx",
        "tests/browser.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::62",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3NAB8fbrW74fNv8LZNYETUMtqibMUsBkE3iDspoD6f1ndDpJitAvgWG4ZLJXi8WCt4FJVsAEN7SfUarprZN5qA7A",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Add runnable AI SDK + json-render test server and interactive prompt studio to atomic-ui-kit",
  "view": "feral-truth-0d57",
  "why": "Developers and agent authors testing `@atomicdotdev/ui-kit` need a real runnable HTTP + Vercel AI SDK streaming server (like json-render.dev/examples) rather than only an in-memory client mock, so they can send prompts over real SSE streams (`useChat` + `DefaultChatTransport`), inspect the live catalog/prompt API, validate arbitrary agent-generated JSON specs, and optionally point the server at an OpenAI-compatible LLM endpoint."
}
