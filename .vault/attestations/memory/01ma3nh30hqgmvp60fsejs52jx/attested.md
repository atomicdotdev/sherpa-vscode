---
memoryId: 01ma3nh30hqgmvp60fsejs52jx
sourceContentHash: blake3:f0799086c5683cd910b2d104d3b4ec965a5ee21def0fef5e2007edf0aa96425d
entry_type: attestation
content_hash: KIYNNHEV74O2FCPUFGF2ND7EXJ35SBTEE6FIBB66C4AHLKECOU5Q
created_at: 2026-12-18T04:10:58.377586+00:00
updated_at: 2026-12-18T04:10:58.377586+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01ma3nh30hqgmvp60fsejs52jx",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:d2b22cadac7a6c4bc7e4f0f5e64733fb5451b0d0f535158ef575cbab41fc1604",
  "createdAt": "2026-12-18T04:10:57Z",
  "derivedFrom": [
    "urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-2",
    "urn:atomic:intent:01MA3NA91EGMT6JRRW0RDMJBVE"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z29UPn6bLqybhB8mG1WWeJ86N3MasoV5YFEGqNVQ2kVSp3KQWVMe3617AZsikjMnq1t8sUFP346rK6XSAumckHG99",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Passing only TextDocumentShowOptions.selection to vscode.diff is nearly invisible on newly added or deleted files because VS Code paints the entire added/removed diff pane green or red. Always apply an explicit whole-line TextEditorDecorationType (Atomic pink background tint + 4px #ff0a8c left border + overview ruler marker) across startLine..endLine and call editor.revealRange(range, InCenter) via visibleTextEditors/onDidChangeVisibleTextEditors."
}
