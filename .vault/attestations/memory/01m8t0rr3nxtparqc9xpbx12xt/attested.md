---
memoryId: 01m8t0rr3nxtparqc9xpbx12xt
sourceContentHash: blake3:9e0b4ac82e3601295f3fd6107b94f5da6c23627c6add0bc449114caecfefc706
entry_type: attestation
content_hash: RXNVVSV3RA3VMNST6NIU3ERMKP4T2FTHSEGJT6NN33DCHNNK2ZAQ
created_at: 2026-12-01T23:59:37.536770+00:00
updated_at: 2026-12-01T23:59:37.536770+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8t0rr3nxtparqc9xpbx12xt",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:d39a4f6bcb940538d5c92b076c4a5e9361e234602b225a99ab53a9c360759538",
  "createdAt": "2026-12-01T23:59:16Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8SZ1CH87H599VM575DKM9K6-ac-1",
    "urn:atomic:intent:01M8SZ1CH87H599VM575DKM9K6"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z52EzUJW3d8xY1F2ii55fJ9m2umEfckPB5cjJLVg4jwPdLN5oSAS3Xqhp2sAJ4TzpzxwdhzfSU8hfxLpEmoMZm8d6",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "The change/source review migration preserved record lifecycle and opaque evidence bytes but accidentally hardcoded audits/metrics/findings to empty arrays and risk to not projected. Minimal worklist-only fixtures and lifecycle tests passed while the user lost the actual review calculations. Preserve behavior as well as identity when changing UI subjects: test native-shaped audit, metric/baseline and risk/caller fields, render them in the production browser, and verify an actual read-only demo record. Tests must distinguish real zero from unknown, local completed checks from full coverage, and empty observed callers from established isolation; correct reuse alone is not review UX acceptance."
}
