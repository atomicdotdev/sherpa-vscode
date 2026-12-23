---
memoryId: 01mafp3pqd7tbe5f9x117vz1z0
sourceContentHash: blake3:f95dd5f4b54bbe259b9012536094dd8a9c0820b27896c6cba3e773d8a756a8a1
entry_type: attestation
content_hash: 5IP6JFQNJ3DT6TGPSWQPQ3H76BBFZIOTEQEWADQ3WXV6BUCMAJ5A
created_at: 2026-12-22T20:12:01.418032+00:00
updated_at: 2026-12-22T20:12:01.418032+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01mafp3pqd7tbe5f9x117vz1z0",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:3ef10d0e4184451c230f98180462b7b9e16be07e69dae94c9151920c3d4e1a81",
  "createdAt": "2026-12-22T20:12:00Z",
  "derivedFrom": [
    "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-1",
    "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-2"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5k6xqqah18pYftVFME9PVAvXRfLW3cnZfvzgC2FhJrTWU1EK4QU1N9jG5i8voXeCqrkRL6G6jFaFgtv6hUz6MGEo",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Atomic follows a 1 prompt = 1 turn = 1 intent = 1 change model, so per-change source reviews (sherpaAtomic.reviewChange on atomicChange) remain the canonical unit for starting review work. For inspecting an entire draft view as a single larger snapshot, sherpaAtomic.reviewView ('Review View Snapshot') is exposed via right-click on atomicDraftView nodes in Atomic History & Views and opens readDraftViewReview strictly read-only without creating view-wide review intents or mutating the vault."
}
