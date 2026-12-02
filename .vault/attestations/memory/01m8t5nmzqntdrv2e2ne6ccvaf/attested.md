---
memoryId: 01m8t5nmzqntdrv2e2ne6ccvaf
sourceContentHash: blake3:45061a947dff7fddc44972fe7ea4e539ebbcf7476de3d04b1fdd9e948b2e478a
entry_type: attestation
content_hash: SKOSBCTPQ3PRHBOQNSI5IR4EMFZQ3DZVBUW2GNS3VX4HGU4RMYKA
created_at: 2026-12-02T01:25:32.928748+00:00
updated_at: 2026-12-02T01:25:32.928748+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8t5nmzqntdrv2e2ne6ccvaf",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:cb868f0f43e9c52e47e0f6fabd263e294172af0265c10c06c8619ce0c21bb6a0",
  "createdAt": "2026-12-02T01:24:57Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8T1Z54T52MN7R3GV58PZK9T-ac-1",
    "urn:atomic:intent:01M8T1Z54T52MN7R3GV58PZK9T"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z41Enf3bqDP75sQjNBXn4sBfqaVjwTHg1GPDjiUttnjFeXpJZ43twjWiCAYJDy3wth1vFBhRkQxTpxCcprzdMdr1A",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "A review task's criteria reference may be a canonical urn:atomic:ac:SOURCE_UID-ac-1 while the source directive stores a bare #SOURCE_UID-ac-1 in another intent. Literal same-document comparison disabled a valid link. Treat identifier normalization and owning-document resolution as separate steps: use declared task/card references and canonical source UID within the same physical vault, never title/order guesses or JSON-fenced prose. Prefer current open/dirty target content to disk, reject duplicates/conflicts, and test the actual review-to-source pair without changing document/database bytes. A data-ticket-id is not by itself a real navigable DOM anchor."
}
