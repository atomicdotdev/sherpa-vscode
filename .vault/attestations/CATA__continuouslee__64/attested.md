---
intentId: CATA::continuouslee::64
sourceContentHash: blake3:f60f71d4258684bccf289b98aa68c07b3e66ebce4d1ccd848040c870bf170b59
entry_type: attestation
content_hash: JH2IPFGFBWDCDNRGVDZP4E6IR3YKYBIQG3ND4SU6C544OFVW2SZA
created_at: 2026-12-26T15:25:37.176509+00:00
updated_at: 2026-12-26T15:25:37.176509+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASF5WENT9W5GGTC61E0FP59",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a9a6c4adcb74b6e4b7fcb3b21f6f34cfd4ca1e72ab7b022799eeabccf1cecde8",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASF5WENT9W5GGTC61E0FP59-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated examples/vite.config.ts with build.emptyOutDir: true and build.rollupOptions.onwarn filtering only 'use client' MODULE_LEVEL_DIRECTIVE and node_modules/zod INVALID_ANNOTATION warnings while forwarding all other warnings via warn(warning).",
      "text": "`examples/vite.config.ts` sets `build.emptyOutDir: true` and configures `build.rollupOptions.onwarn` to suppress only `\"use client\"` `MODULE_LEVEL_DIRECTIVE` warnings and `node_modules/zod` `INVALID_ANNOTATION` warnings while forwarding all other Rollup warnings unchanged.",
      "verifiedBy": "npm run build"
    },
    {
      "@id": "urn:atomic:ac:01MASF5WENT9W5GGTC61E0FP59-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "npm run build produced zero Rollup/Vite warnings (203 modules built in 632ms), npm test passed 40/40 tests, and npm run test:browser passed in Chromium.",
      "text": "`npm run build`, `npm test`, and `npm run test:browser` in `/Users/leefaus/Runnables/design/atomic-ui-kit` complete cleanly with zero Rollup warnings and exit code 0.",
      "verifiedBy": "npm run build && npm test && npm run test:browser"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masf5went9w5ggtc61e0fp59-constraint-1",
      "@type": "Constraint",
      "text": "Keep `\"use client\"` intact in published `dist/` files and preserve all genuine Rollup warnings via `warn(warning)`."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masf5went9w5ggtc61e0fp59-scope-in-1",
      "@type": "ScopeItem",
      "text": "Vite build configuration in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/vite.config.ts`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masf5went9w5ggtc61e0fp59-scope-out-1",
      "@type": "ScopeItem",
      "text": "No removal of `\"use client\"` directives from library components (Next.js/RSC consumers need them) and no suppression of real Rollup/TypeScript errors or warnings."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASF5WENT9W5GGTC61E0FP59-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASF5WENT9W5GGTC61E0FP59-ac-1",
        "urn:atomic:ac:01MASF5WENT9W5GGTC61E0FP59-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `examples/vite.config.ts` to enable `emptyOutDir: true` and filter only the benign `\"use client\"` and `node_modules/zod` Rollup warnings, then verify `npm run build`, `npm test`, and `npm run test:browser`.",
      "touchesFile": [
        "examples/vite.config.ts"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::64",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z45GFkw2e9iM3dEgnMDjKGbyFBvTjWfcBgrhcLdRY4TLzNSceb1tFhPENiB7UZdTmh4LHqnkajJum7eHSYNUTbhG",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Clean up benign Rollup/Vite build warnings during atomic-ui-kit server startup",
  "view": "feral-truth-0d57",
  "why": "Running `npm run start` in `/Users/leefaus/Runnables/design/atomic-ui-kit` triggers Vite's client bundle build before launching the server, which prints noisy Rollup warnings about `\"use client\"` directives (`MODULE_LEVEL_DIRECTIVE`), Zod v4 `@__PURE__` comments (`INVALID_ANNOTATION`), and `outDir` outside root (`emptyOutDir`), making normal startup look like a build failure. Configuring `emptyOutDir: true` and filtering only those benign known warnings in `examples/vite.config.ts` makes startup output clean while still surfacing genuine build warnings and errors."
}
