---
memoryId: 01maf8csq3zkhdx2gkme9b4chv
sourceContentHash: blake3:1e17fe1248d3272fda02f5c9cc42594da1261beea213b0fc712a76ad60b2a44a
entry_type: attestation
content_hash: FYAXJZXS33AMP6SG5QZH26MGVNP5CLX5AKEHZJG754XE7L3LVHKQ
created_at: 2026-12-22T16:12:19.244791+00:00
updated_at: 2026-12-22T16:12:19.244791+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01maf8csq3zkhdx2gkme9b4chv",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a3480c4e5eedcd7e3d91b9761c594322d97e7f141fea8795276d2a581e6703b5",
  "createdAt": "2026-12-22T16:12:18Z",
  "derivedFrom": [
    "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-1",
    "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-3"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zEKB1u2CSg5UW5bps3dBC9zNyoBNgEoiMfT8LTZayeSJ5GfeVSoZUycDuAaHaCZy8DRp67VrLevXcsKCzCWPx2Vy",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "When a change has no recorded governing plan_id (e.g. a Cursor agent turn like demo-5 BYBAXEQHTV6C), native prepareSourceReview(id, { change }) refuses to claim change authorship, whereas prepareSourceReview(id) (omitting change) returns a valid schema_version 3 view_snapshot subject with intent metadata under report.view_snapshot.conformance.intents. Supporting schema_version 2 & 3 and offering an explicit human-confirmed view-snapshot review fallback via associatedReviewSources unblocks reviewers without fabricating governance."
}
