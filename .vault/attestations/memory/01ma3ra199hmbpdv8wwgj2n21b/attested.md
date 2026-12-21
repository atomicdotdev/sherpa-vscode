---
memoryId: 01ma3ra199hmbpdv8wwgj2n21b
sourceContentHash: blake3:c5e0352de446f8e1282c662063c13bd4ef8c7b84dfa3625597565bc9e10fe942
entry_type: attestation
content_hash: RD5J6FUZ76L3W55IO4NFKHHDIUZRUFSD4ESE74ETN46KL6T76Q5A
created_at: 2026-12-18T04:59:33.162277+00:00
updated_at: 2026-12-18T04:59:33.162277+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01ma3ra199hmbpdv8wwgj2n21b",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:3738f7ba092ff1956edf7742261d28d018276bb257f21c429db6c67468dbeec0",
  "createdAt": "2026-12-18T04:59:32Z",
  "derivedFrom": [
    "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1",
    "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2",
    "urn:atomic:intent:01MA3R4GQP2S3RH9QEHEJCWKKH"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z24DSw6a4YdbRJph6AGy2gB5GgNfBmetL7WS6zQb4U1c1m6pgsTDjZ9DfZSZxHSo86GErRLiZsnwXy8NXP8xFcvr2",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "When opening a recorded review diff or file location from sherpa-vscode, verify whether the realpath-contained workspace file matches diff.after byte-for-byte; if so, bind the real file:// URI on the right pane of vscode.diff (or open it directly via showTextDocument for newly added files) and rely solely on native VS Code selection/revealRange with zero custom pink decorations. This restores full native IDE language features (Cmd-click Go to Definition, hover types, references) while falling back safely to immutable atomic-diff:// snapshots whenever disk bytes differ."
}
