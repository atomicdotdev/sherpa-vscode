---
intentId: CATA::continuouslee::61
sourceContentHash: blake3:f7c3db6f59dcd2b40bdab38c1e24adff04be92b33bf8064c98f03fcb0e5eaf52
entry_type: attestation
content_hash: QPJ65UPPRSWY3E5PBNALLJAQGSCGYXHFWULGLNVH3CXFT5C76UKA
created_at: 2026-12-26T15:04:48.449101+00:00
updated_at: 2026-12-26T15:04:48.449101+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASDS9JYP4ZFQKHA489A3MY9",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:59ed160646171ed42037dc43063316b8db0cc4bd327a9cd46e0ee63a46b864cc",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASDS9JYP4ZFQKHA489A3MY9-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "33 tests passed. Chromium exercised keyboard tabs, graph selection and panning, diff navigation, controls and AI replay at 360/1200/1920. Package exports 39 React components, 19 catalog entries, recipes and skill. React-only and extended consumer rendered separately.",
      "text": "The standalone kit exports the requested families and three compositions, ships validated agent examples and a skill, and passes tests, typed build and browser interaction checks.",
      "verifiedBy": "npm test, build, test:browser and clean tarball installs"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masds9jyp4zfqkha489a3my9-constraint-1",
      "@type": "Constraint",
      "text": "Preserve prior APIs, scoped CSS, theme contrast, keyboard navigation, safe text rendering and incomplete data states."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masds9jyp4zfqkha489a3my9-scope-in-1",
      "@type": "ScopeItem",
      "text": "Standalone /Users/leefaus/Runnables/design/atomic-ui-kit only."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masds9jyp4zfqkha489a3my9-scope-out-1",
      "@type": "ScopeItem",
      "text": "No publishing, repository mutations from controls, verification engine, editor integration or live providers. Syntax coloring is lexical, not parsing. Agent reports exclude arbitrary actions and authority-bearing controls."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASDS9JYP4ZFQKHA489A3MY9-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASDS9JYP4ZFQKHA489A3MY9-ac-1"
      ],
      "taskStatus": "done",
      "text": "Parallelize foundations, primitives, data, visualization, graph, code and governance modules. Integrate dashboard compositions, catalog, recipes, demo and package tests. File references are relative to the external kit.",
      "touchesFile": [
        "src/index.tsx",
        "src/catalog.ts",
        "src/json-render.tsx",
        "examples/main.tsx"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::61",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z54s371K6mxLmLrrCSa3LTSAMsoM76y5iGwCuKbFixThqf5ypNFTztvf6EsH2NWzaMW9BzKzJfNteBRbGjCXPSm5c",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Expand standalone Atomic UI Kit across nine component families",
  "view": "feral-truth-0d57",
  "why": "Developers and agents need reusable review, change and intent interfaces without depending on Sherpa or reimplementing the same patterns."
}
