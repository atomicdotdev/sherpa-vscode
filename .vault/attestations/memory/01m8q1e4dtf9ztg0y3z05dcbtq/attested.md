---
memoryId: 01m8q1e4dtf9ztg0y3z05dcbtq
sourceContentHash: blake3:2c3e34464af73fd350ff616fa97d304b9feaf92f3b07a4836b02d9925e3b98a5
entry_type: attestation
content_hash: QR4JSHAJ2DAIIJZHV3SZSWZPHG5H7VTFPYLOEVW3CDMFCAYCIDFQ
created_at: 2026-11-30T20:13:31.302859+00:00
updated_at: 2026-11-30T20:13:31.302859+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8q1e4dtf9ztg0y3z05dcbtq",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:89e41df0ccc2176d9c08ba47522f76ccc6751b5aabf304291b77e92fe946a36b",
  "createdAt": "2026-11-30T20:13:13Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1",
    "urn:atomic:intent:01M8Q0W9H6P5YHDQ884HT6PP6B"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zLyR5REtnKwSfCpceLbAQEqCVy7BHQLqhWLE6DJVdvqwQax9187s7ub82BpP8Uxgqa9ErdatgGnH3ikLqNd5frUK",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Sherpa view-review publishing is an explicit CLI-only integration, not a fallback for native operations: nodeatomic.generateReview returns read-only versioned JSON and has no review-intent publication or HTML renderer. Use only the executable beside nodeatomic's selected canonical library, with explicit --view scope and no approval flags. Preserve generated HTML/CSP in an opaque allow-scripts iframe with no same-origin, host message bridge or command URIs, retaining interaction while isolating report scripts."
}
