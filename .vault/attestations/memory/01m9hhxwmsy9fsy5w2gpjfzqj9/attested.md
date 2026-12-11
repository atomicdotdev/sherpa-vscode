---
memoryId: 01m9hhxwmsy9fsy5w2gpjfzqj9
sourceContentHash: blake3:c011732ecaacfd2b54286fc4edf5c7f98bac99aadbe45b7483dd0cac10909803
entry_type: attestation
content_hash: JPC6J4CBQUUE7T674GX2KCTA2WXCD34NVSMWP4ZQTJEFDT6UWU2A
created_at: 2026-12-11T03:21:52.774231+00:00
updated_at: 2026-12-11T03:21:52.774231+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9hhxwmsy9fsy5w2gpjfzqj9",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:eec484f07d05cdcd3ffb83582af4323388d33b94c0403c7fad96f4b50fe414d8",
  "createdAt": "2026-12-11T03:21:42Z",
  "derivedFrom": [
    "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-1",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5iYRYua87aaFEgUkAoydmnKtbTcqWeemhSskdWJy6J8Sz6dqJy2srcJe19h6ct3H3t2U2AsTYASiX6Kix1YP9iSK",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Sherpa SCM push and pull expose an optional identity-name prompt and remember only the user's explicit selection per repository in workspaceState. Blank input clears that selection and retains native server/agent/default resolution; cancellation performs no sync. Explicit choice was chosen over silently retrying a failed agent operation as the human, because automatic fallback would cross an authority boundary. Rust retains all key access, token signing, delegation checks and transport authentication."
}
