---
memoryId: 01m9hk0z3rrr8k0z46p2w53szc
sourceContentHash: blake3:c7086eb8b7e022a040d870f0c286442bec49b51554b6ea5fe14864bb7f2bf076
entry_type: attestation
content_hash: LSEPNQOQ4ERQFP2TYO7XVUAPXHKJTJC4CQDBAYFPRWIRSV3R7DXA
created_at: 2026-12-11T03:41:01.338508+00:00
updated_at: 2026-12-11T03:41:01.338508+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9hk0z3rrr8k0z46p2w53szc",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:21dda6f5a34e1477d045a6401cad1bbbae68233756e39f79c5ac608afd001be6",
  "createdAt": "2026-12-11T03:40:51Z",
  "derivedFrom": [
    "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2",
    "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3RAg16Uwjey1Atq4GKpKEaW9nLb5hMoDXFqFVD8mCuV2P6Ptvi7iwTHZXKSmt28UUS6qqAbo1ERpzQM8tfaqBg71",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Sync identity confirmation is backed by a trusted-local native PreviewSyncIdentity method sharing transport precedence and default fallback. The preview reads only existing public identity/configuration/delegation metadata, never signing keys, JWTs or server authorization, so available explicitly does not mean push-authorized. Network RPC handlers refuse ambient identity inspection. Sherpa confirms and passes the displayed identity name explicitly to avoid a changed default selecting another principal, while persisting only user-chosen overrides, not inferred defaults; native push still rechecks credentials."
}
