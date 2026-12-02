---
memoryId: 01m8s5k21qnfj8gfnh166vzdzf
sourceContentHash: blake3:57dd31fe4b2500cef814aee5160edce5da9961d20cbdea9cca961b652a7ab72b
entry_type: attestation
content_hash: RUXGRYVEGF4TRBT43DBHF2L7ZJAZOZXI2UK3SS2V4FQUXW5742FQ
created_at: 2026-12-01T16:04:27.705824+00:00
updated_at: 2026-12-01T16:04:27.705824+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8s5k21qnfj8gfnh166vzdzf",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f24c7dffbbe5c5e0509415d4c2eb537675a806cd7b2e504f7db0ab000729ecf9",
  "createdAt": "2026-12-01T16:04:18Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-2",
    "urn:atomic:intent:01M8S3Z8WRX0TFJA1JN367G16V"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5Zk7DnbTQRHTMUiJhu93WaDivtAAuoPUDnYHYh1LRAP5H8S1XrmWtG7zdXfxkdNPVgphjuD4kYRmkgLdZvxVSE9Q",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "A locally linked nodeatomic can hide a stale vendored API and JavaScript codec-runtime incompatibility. During the draft review dashboard work, the linked consumer exposed GenerateReview while vendor/nodeatomic did not; after refreshing the built artifact, a real vendored-native call failed with reader.tag is not a function because protobufjs 8 generated codecs resolved the stale root protobufjs 7. Installing the vendored package's declared protobufjs 8 dependency with scripts disabled fixed the scoped test without repairing root dependencies. Validate codec round-trips and real native operations against both vendored and bundled consumers, not just imports, API presence or the locally linked package."
}
