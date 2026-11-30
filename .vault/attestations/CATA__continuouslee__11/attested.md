---
intentId: CATA::continuouslee::11
sourceContentHash: blake3:9e2b1879bed0efc788a7975c3c311a2a64ace080e6d5bb1f35ade2fc52170600
entry_type: attestation
content_hash: SO74H4EAESGBVUAOP567553LR5GJM2LHHYBHV4OUUGSFRZRCUYOA
created_at: 2026-11-30T20:13:53.057212+00:00
updated_at: 2026-11-30T20:13:53.057212+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8Q0W9H6P5YHDQ884HT6PP6B",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:592c62d43df9d2283b6f528f58024f0ae2fa759fe6aad33d169fbc9f90ca7514",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "npm run test:atomic: 142 pass; npm run typecheck: passed; bun run build:extension:main: passed; atomicReviewBrowserSmoke.mjs passed with real CLI-exported HTML; publishViewReview created a review intent and exported 236839-byte HTML in a disposable repository using the explicitly selected development CLI/library directory. Actual VS Code/Electron remains untested. Full npm test: 232 pass, one unrelated packaging failure from existing invalid/extraneous installed dependencies.",
      "text": "Right-clicking a valid Atomic view offers Review, creates its review intent through the supported publisher, and displays the generated offline HTML in an isolated webview. Tests cover exact selection, errors, workspace trust and isolation; extension types and build pass.",
      "verifiedBy": "Atomic review service/host tests, Chrome sandbox smoke and TypeScript compiler"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8q0w9h6p5yhdq884ht6pp6b-constraint-1",
      "@type": "Constraint",
      "text": "Preserve existing work and select the explicit view without switching it. nodeatomic generateReview is read-only and cannot create intents or render HTML; use the matching installed CLI publisher explicitly, never as a native-operation fallback. Require workspace trust and isolate report scripts from host capabilities."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8q0w9h6p5yhdq884ht6pp6b-scope-in-1",
      "@type": "ScopeItem",
      "text": "View-tree Review command, host-side review publishing and HTML rendering, focused tests and documentation."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8q0w9h6p5yhdq884ht6pp6b-scope-out-1",
      "@type": "ScopeItem",
      "text": "No automatic approval, signing, reviewer grants, pushing, inserting, source recording or sibling nodeatomic/native contract changes."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8Q0W9H6P5YHDQ884HT6PP6B-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1"
      ],
      "taskStatus": "done",
      "text": "Inspect nodeatomic and CLI review contracts, implement trusted host-side publishing and isolated HTML display, contribute the view context menu, and add tests and documentation.",
      "touchesFile": [
        "src/atomic/sourceControl.ts",
        "src/atomic/review.ts",
        "src/atomic/reviewPanel.ts",
        "package.json",
        "scripts/atomicReview.test.mjs",
        "scripts/atomicReviewHostSmoke.mjs",
        "scripts/atomicReviewHost.test.mjs",
        "scripts/atomicReviewBrowserSmoke.mjs",
        "README.md"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::11",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2N4CiZEFLzkKREXsDKXv2MtBCPF4FNQSfgsdgCNsBqxYZio3C4EVvWPmGmVAHjMgEKMzDvXrTHhBv1vLaK4QocRn",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Integrate view review intent creation and HTML review webview",
  "view": "royal-paper-6499",
  "why": "Start Atomic's recorded-view review workflow directly from the view tree, creating a review intent and reading the CLI-generated HTML without leaving VS Code."
}
