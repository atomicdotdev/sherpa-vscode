---
memoryId: 01m8q1e3yb9245rb346jze83s0
sourceContentHash: blake3:7c80cb886ca6136571180f64b075e8124aca063d79606a8ad50ff84bb0f73cdd
entry_type: attestation
content_hash: ZKMJEBSJNT7BHDCP2Z32Q4QFH7F5K7UX6ACDDDGAIWVHRLX3CMQA
created_at: 2026-11-30T20:13:30.867898+00:00
updated_at: 2026-11-30T20:13:30.867898+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8q1e3yb9245rb346jze83s0",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:accf6afc9535c33bd1e0fb052fd9565a8f3b8da385b929792d0a9e59e1f9bdf5",
  "createdAt": "2026-11-30T20:13:13Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8Q0W9H6P5YHDQ884HT6PP6B-ac-1",
    "urn:atomic:intent:01M8Q0W9H6P5YHDQ884HT6PP6B"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5EcPn6A83cNQ32KaA75JijB3XvKR5VGXHTMaPmSqf1BZRgudkd3u1Va8e5hqf2hnwhAv7sqg47not8WuewRBLk7F",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "The directive-review publisher advertises --html in help but rejects it for intent creation. Verified against the installed CLI in a disposable repository: first run atomic review publish --view=<name> --json, which returns review.intent/path/subject/report_hash, then run atomic review --view=<name> --html --no-open --output <file>. The second report is a new audit and must not be described as the retained publication evidence."
}
