---
memoryId: 01maex8245m75fgdxenyqfpstd
sourceContentHash: blake3:dba3fe4cb68dd4fb4cc788cd79c58b3afcc0c70f22ffa0bc5cef9dcfc7d4bb61
entry_type: attestation
content_hash: RNHXHTPTUFUHKV76IBAFJE2LFORBGHKORMBZA5IDPMBNCMDSNYTQ
created_at: 2026-12-22T12:57:29.651787+00:00
updated_at: 2026-12-22T12:57:29.651787+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01maex8245m75fgdxenyqfpstd",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:1d03747ee474d71bc28f9a38c891010c91fdd60e9a52333910f5301a715adaae",
  "createdAt": "2026-12-22T12:57:28Z",
  "derivedFrom": [
    "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1",
    "urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2EPnxpwctPQANuwzm4kCsHyZsHjh4eCeQ2KzTXEm75Afuy7dFR448JHwYVdDXdRuk5hn3EMM1V7Y5qa1XQVBUhrt",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Scoped the interactive Atomic Graph to the last 10 changes in the active view via client.log({ view, allViews: false, budget: { maxItems: 10 } }) merged with readIntentGraph, defaulting to Transitive Reduction mode (computeTransitiveReduction over visible change dependency edges in a clean topological DAG) and revealing all connected semantic relationships only when a node is clicked. This keeps rendering O(10) and readable even on shared views with thousands of changes while preserving one-click Full graph access."
}
