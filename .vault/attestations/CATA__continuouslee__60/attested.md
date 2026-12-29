---
intentId: CATA::continuouslee::60
sourceContentHash: blake3:5e5a4ac85151632bdd84ac5f460b6b547a65cfe9fe9465ce4d525a1e21fc9e13
entry_type: attestation
content_hash: MMK5TQ5JX56UUGRUWNNWRGK4FIEHGRTQSGJAZVXNMMH2A2CJXEJQ
created_at: 2026-12-26T14:57:24.289452+00:00
updated_at: 2026-12-26T14:57:24.289452+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASD8P8NB1VDR1TJKTX929BC",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:acafc1b4e54bbea889d28cb3bed8a8ab45df9579a080ac43f2c74b73290d8374",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASD8P8NB1VDR1TJKTX929BC-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Five tests passed, typed library and Tailwind demo built, offline AI SDK replay rendered four KPIs at 360 and 1200px without document overflow. Installed tarball rendered sample through MessageParts. AGENTS.md explains the hierarchy.",
      "text": "Standalone kit builds with scoped CSS, Tailwind tokens and typed React components. A validated json-render hierarchy works with AI SDK UI, with runnable examples, agent guidance and tests of invalid trees and rendering.",
      "verifiedBy": "npm test, npm run build, Chromium and separate npm pack consumer"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masd8p8nb1vdr1tjktx929bc-constraint-1",
      "@type": "Constraint",
      "text": "CSS usable without React, no global resets, no generated executable markup or arbitrary actions."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masd8p8nb1vdr1tjktx929bc-scope-in-1",
      "@type": "ScopeItem",
      "text": "New package, examples, tests and agent instructions in /Users/leefaus/Runnables/design/atomic-ui-kit."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masd8p8nb1vdr1tjktx929bc-scope-out-1",
      "@type": "ScopeItem",
      "text": "No extension migration, publishing, live provider or editor commands. Charts and diff engines stay in Sherpa; streamed partial trees are not rendered until complete."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASD8P8NB1VDR1TJKTX929BC-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASD8P8NB1VDR1TJKTX929BC-ac-1"
      ],
      "taskStatus": "done",
      "text": "Extract the portable review family from the following read-only references into the empty atomic-ui-kit project; add adapters, documentation and verify the package and demo.",
      "touchesFile": [
        "webview/src/review/review.css",
        "webview/src/review/visuals/SummaryHero.tsx",
        "webview/src/review/SourceReviewAnalysis.tsx"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::60",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5tGdWJTRMz8EJztpE7WUzRkNXy8dDZ5f7XQQRdmTVf4udu1DusrnMEuide5TNrtBzEKJSMQoNJcZURwFTZLHR3Pa",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Define a portable Atomic UI system and agent integration",
  "view": "feral-truth-0d57",
  "why": "Applications and agents need a portable way to reproduce Sherpa's review hierarchy without embedding editor code or inventing styles."
}
