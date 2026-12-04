---
memoryId: 01m8sx4q5j16y4ssametq32jcr
sourceContentHash: blake3:15f811980718b219a0ce14126d6c98b148cd6ef90b76aaec4491a287c090c409
entry_type: attestation
content_hash: AIRVIQRL6KV3FIR536N2XET3XB3FROR4CUZJWK5OFL45MZDN2KPA
created_at: 2026-12-01T22:56:03.923366+00:00
updated_at: 2026-12-01T22:56:03.923366+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8sx4q5j16y4ssametq32jcr",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:4ae0441c765e1ec56292d02d34e9219a3eb2e7cb5b87c4763bda9ea63aac6f47",
  "createdAt": "2026-12-01T22:55:54Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-2",
    "urn:atomic:intent:01M8SVJ3D9W61VJMH30C6246FS"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z59pHKmjjBD4mqwrQ6tRcAGdRzHZXZkJcGXj5AvdPFRJBacVBJw1iXRbAYAWNoj7XMe3NqePz1k8A6cHdttrd29oz",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Native GetChange does not return governing intent context on its minimal default projection: change-based review must explicitly request includes.metadata=true before interpreting intentContext. The first real governed fixture failed while mocks passed because the mock always supplied context. Requesting the native metadata projection fixed it; the mock now asserts the option. Test change/source review end-to-end with an actually recorded governance declaration and a completed signed fixture, then prohibit generation/preparation/opening while reopening it and compare database/document bytes. Missing projection is not evidence of missing governance and must not trigger a view-wide fallback."
}
