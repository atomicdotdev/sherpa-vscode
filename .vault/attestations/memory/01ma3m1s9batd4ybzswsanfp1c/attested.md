---
memoryId: 01ma3m1s9batd4ybzswsanfp1c
sourceContentHash: blake3:4153ec763e8a0a484a6968de163db0273e7093bc28f3acbacbd9b80352583520
entry_type: attestation
content_hash: KNE6SRVHHD6SB56YZNBJCI7JPMCOZZAY2OQKEF2HNP26QTJXEPTA
created_at: 2026-12-18T03:45:07.662267+00:00
updated_at: 2026-12-18T03:45:07.662267+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01ma3m1s9batd4ybzswsanfp1c",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:e2ab03de83842ba071e12cc9ce0917ee1c10e24c3882abb0e871a0f2305dc077",
  "createdAt": "2026-12-18T03:45:06Z",
  "derivedFrom": [
    "urn:atomic:ac:01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-4",
    "urn:atomic:intent:01MA3HZ4RCV3ZR9N7PSSV3JDBB"
  ],
  "memoryKind": "context",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3wjx7Cxo9uK8LcMC3eeiNnSVc9W7zGYCFWSAZTjha6f5XY7BqzV171Mfb42XUFfzuat2TWbgvCN6jq8stPowVYKT",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Refreshing sherpa-vscode's native Atomic runtime from /Users/leefaus/Projects/atomic requires building both atomic-cli and libatomic --features node in release mode, staging libatomic.dylib + libatomic-runtime.json via libatomic/scripts/package-runtime.mjs into a new versioned directory under ~/.local/share/atomic/runtimes/, and updating ~/.local/state/atomic/install.json so an already-mapped dylib is never overwritten in place."
}
