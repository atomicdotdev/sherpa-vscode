---
memoryId: 01macyrd6hzmhe2wkcqv95c0k9
sourceContentHash: blake3:dcadf1c667a016cec418f00e9eda6ec3edf2b8f91e659220c1de480efbe6384b
entry_type: attestation
content_hash: VMIJQOCE4XA2GWRHOWLL4ONBYK2TKOFE76AKG7QG26T6IZGEFYIA
created_at: 2026-12-21T18:45:25.262709+00:00
updated_at: 2026-12-21T18:45:25.262709+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01macyrd6hzmhe2wkcqv95c0k9",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0677021ee0357f54e791d3392ec454b6beb96e3ee41b6ad45af8c495cb660f26",
  "createdAt": "2026-12-21T18:45:23Z",
  "derivedFrom": [
    "urn:atomic:ac:01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-1"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3LKqMYjEkr3rrG1dYHkusqQHs63fwyJJNXAbBXy4CgYsayH1qiTMtRHdzX9SjUpdiSfKYPJ4WYrY6u2WVkMLd4ek",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "squarifyTreemap in webview/src/review/visuals/visualModels.ts clamps item weights with Math.max(1, it.weight); any caller normalizing ratios around 0.1–1.5 must scale weights (e.g., x100) before passing them to squarifyTreemap or all sub-1.0 tiles silently equalize to weight 1."
}
