---
memoryId: 01m8s5j8zk3jxpgg8b15rrj4ve
sourceContentHash: blake3:b3fb33715d99b5d4a14413d0a8df80aacb0015b06576c919830c6d11bbdbe453
entry_type: attestation
content_hash: VIFZCJXTUNMS42RXWI3XX77NUBLPQCNZJSJ7CQKY42CJHULQO4WQ
created_at: 2026-12-01T16:03:59.752483+00:00
updated_at: 2026-12-01T16:03:59.752483+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8s5j8zk3jxpgg8b15rrj4ve",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:69237d9d36a829203a0a9f499db574302c24d0bfe715a73c0fbae94f25907da3",
  "createdAt": "2026-12-01T16:03:52Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-1",
    "urn:atomic:intent:01M8S3Z8WRX0TFJA1JN367G16V",
    "urn:atomic:memory:01m8q1e4dtf9ztg0y3z05dcbtq"
  ],
  "memoryKind": "preference",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zr7iHwX4xjNKj3eohbQredZ6wQCLbMLTbzVCGSqQvCyTJVHqfPxYEraeUiYhUQP6gWyiXoV4Udz1DpeTeUNJM2iF",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "For Sherpa's revised Review dashboard, continuouslee explicitly wants the draft view and its recorded snapshot to be the review subject, not an intent. Intent definitions belong only to supporting conformance context. The tree action now inspects a known draft through native GenerateReview without publishing, so inspection does not require linked needs-review work. Keep human assignment, publication and approval separate; do not infer clean/unmet/approved results from missing or skipped evidence or copy the mockup's intent-based subject/signing affordance. This replaces the earlier publish-first tree interaction, not the authority boundary of explicit CLI publication."
}
