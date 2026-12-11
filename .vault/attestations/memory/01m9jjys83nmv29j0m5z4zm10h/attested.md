---
memoryId: 01m9jjys83nmv29j0m5z4zm10h
sourceContentHash: blake3:a9d79bcecd9b6ff9447cdcdaba1188d5014b53362a7235502c4ea2c57c026059
entry_type: attestation
content_hash: EE2SST33RLMSJHUAQOAGJT7GGEA2JDVCQ3P3DPNXV2QQ63E3KKHQ
created_at: 2026-12-11T13:00:11.022403+00:00
updated_at: 2026-12-11T13:00:11.022403+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9jjys83nmv29j0m5z4zm10h",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a8bb8096fc05001072dfa4ff65162a2ab593a7fe834dd0d51da58cb5c698380c",
  "createdAt": "2026-12-11T12:58:54Z",
  "derivedFrom": [
    "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-5",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3aA4EzuZfW4396PDxsNEVS8J9ca68WNH5aEuYJzPvW5sqQmMqZ7K9a45vZVUcHxyktCqsxuhcLvcxYS5HoziKtnd",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Do not build atomic-cli and Node-enabled libatomic together with libatomic/node: Cargo feature unification can pull N-API symbols into the standalone CLI and fail linking. Build the Node dylib and CLI separately, with node disabled for the CLI, and stage the pair in a new immutable runtime directory. Prefer separate Cargo target directories because a developer's active CLI may point at target/release/atomic; preserve active executables instead of silently replacing them while preparing test artifacts."
}
