---
memoryId: 01ma3m1pc9mzsa8gq3mm240hgf
sourceContentHash: blake3:b880207d68301713d90caf8df430ded53a0ae7ec95ba3565b65be9fe0e2edcf1
entry_type: attestation
content_hash: 3DDVKNPEPS3NCZZ5DU237M47SFTNMWD4FIANLGVQ7E5Y7GJTV2XA
created_at: 2026-12-18T03:45:04.653284+00:00
updated_at: 2026-12-18T03:45:04.653284+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01ma3m1pc9mzsa8gq3mm240hgf",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:641a5657a05998a32c64b6a044d56739fb26a75fc4ca94ba2e4c40d2a6036cd9",
  "createdAt": "2026-12-18T03:45:03Z",
  "derivedFrom": [
    "urn:atomic:ac:01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-2",
    "urn:atomic:intent:01MA3HZ4RCV3ZR9N7PSSV3JDBB"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2qgjQdpwbBsqv4YxeKP5JDUpNSgTmDr4LyhXUkxwnAzg1K5Ce7WKcApASi5epHUFzjTL4QEE6ipU3nnHeotB2Wdc",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "In sherpa-vscode review navigation, review/openLocation tries the recorded change diff via AtomicDiffEditor.change(diff, hash, line) first and falls back to opening the realpath-verified workspace file at line via showTextDocument. This lets clicks on changed files open recorded before/after diffs while clicks on external caller/callee nodes outside the change still navigate directly to their source lines without relaxing repository-root containment."
}
