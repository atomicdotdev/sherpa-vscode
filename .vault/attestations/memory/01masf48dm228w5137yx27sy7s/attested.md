---
memoryId: 01masf48dm228w5137yx27sy7s
sourceContentHash: blake3:f4081e2b669af2d3240094c81ade7494c2681aa3c5f29e7127b6fdd67d473dcd
entry_type: attestation
content_hash: UGFBR654GA5GQT5QH44GH4G2AZLBSAR2Q4IOC2X3ZX24M4MJO2BA
created_at: 2026-12-26T15:22:24.047885+00:00
updated_at: 2026-12-26T15:22:24.047885+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01masf48dm228w5137yx27sy7s",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f455bd3cd66e6dc12033f678cd0d6d493c05256219e668ab51a87034dcb3009b",
  "createdAt": "2026-12-26T15:22:22Z",
  "derivedFrom": [
    "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-1",
    "urn:atomic:ac:01MASEX7G7Y0T9PK8YQNP8GCBE-ac-2"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4vzPCN4eBH5aFQAY3cr8yZ2S3684dj2KzrJ5VgXjDSvHdK7jhar59dhBetyJN1jocyEAnfZXPEnD6DaUbRTfkkWP",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Live LLMs generating JSON for json-render catalogs routinely emit explicit null for absent optional fields (such as oldLine: null on added diff lines, newLine: null on deleted lines, detail: null, annotation: null, or children: null). Use Zod .nullish() (without .transform() so z.toJSONSchema() stays representable) and strip/normalize nulls to undefined inside parseReport(), plus run a single fail-closed schema-repair retry on live model responses."
}
