---
memoryId: 01m9jjyt758dd2vh22f0frygr1
sourceContentHash: blake3:6b97abef005bf19a4fa7632696cc049d75daaec61f12a6dfab573a61d088fd58
entry_type: attestation
content_hash: OHKX73WSBXYZESNJRG3JBPJGNA2T66HROMJTP4DE255ZNTA7267Q
created_at: 2026-12-11T13:00:11.772745+00:00
updated_at: 2026-12-11T13:00:11.772745+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9jjyt758dd2vh22f0frygr1",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0c9fc8525856a55f727087eb626b165bccc25d4935a522a39db7bb182f0d1cf7",
  "createdAt": "2026-12-11T12:58:55Z",
  "derivedFrom": [
    "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-5",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zUwvFg5CbDD2FwgqAaaCncQABqgnEr97dZguYJzJ2kneaeHxyUZ3x4davZpxVV4Bi7HnipGZktF75R4sjj2RtYK7",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "The sync-identity local test release is an isolated matched set: release-mode Atomic runtime, private versioned scoped SDK tarball and universal pre-release Sherpa VSIX. Retain the local SDK's exact-descriptor policy rather than silently emulating the published SDK's multi-version compatibility; disclose that the matched runtime is required. Change versions/dependencies and local-package notices only in staging, label source-overlay/base-revision provenance honestly, verify the archived consumer and checksums, and leave stable source manifests, active runtime registration and credentials unchanged. Public publication and editor installation remain separately authorized actions."
}
