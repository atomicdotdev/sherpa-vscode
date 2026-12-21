---
memoryId: 01macvt7a990nanpwvweqwwnrd
sourceContentHash: blake3:032f07e68c7e999c6d88ad19ae2f11b5fc67bf5410f40e4ccd71e91fe4540770
entry_type: attestation
content_hash: HUHW65ZF6RDPI3WILGT7MO5QOUXOGHK744HXQLOVGGVVD4VG5MEQ
created_at: 2026-12-21T17:53:59.003901+00:00
updated_at: 2026-12-21T17:53:59.003901+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01macvt7a990nanpwvweqwwnrd",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:6c5c4babefb7bb8667a36b8fcb696b51d195592f85b4c3c3a867d96e063e3fb9",
  "createdAt": "2026-12-21T17:53:57Z",
  "derivedFrom": [
    "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-1",
    "urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-2"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4oPdUguscnUf2NnSwdJgykGWFraF1yvcUhLqt43mocReQqmxxq74FM6YTmnrYJqN9rSyanYzyEGDbbmxW9GLWmwA",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Change screen Trust tab separates verified author intent attestation (vault.getSignedIntent signatureValid/sourceFresh + signerDid) from independent review completion (vault.listIntents + getReview + inspectReviews), surfacing green INTENT ATTESTED alongside an explicit Run/Continue review CTA rather than collapsing both into a single unverified warning. Gating enrichTrustSummary inside enrichFileAnalysis when client.generateReview exists avoids extra vault/review RPCs on synthetic test doubles."
}
