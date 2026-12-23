---
memoryId: 01mad9ta6r9nxscha5kza9e46w
sourceContentHash: blake3:5c72aaa1790047271291d240bdf3dbdcf39978bc452d7bcb0595ae98c7914a9a
entry_type: attestation
content_hash: 4MTHH3TCKJ7PF4E3OBOKXAIG4XKOYFJFHDLVEJ43GFDFUMJRKNHQ
created_at: 2026-12-21T21:58:42.156900+00:00
updated_at: 2026-12-21T21:58:42.156900+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01mad9ta6r9nxscha5kza9e46w",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:32ab0ac15ccaca4e34df3669f14a3f4728fef51b142d9f977d51b0c20a3230a5",
  "createdAt": "2026-12-21T21:58:40Z",
  "derivedFrom": [
    "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-1",
    "urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-2"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4vHiYAfEtnFH9Q93tGFvdp91PxniyMNU9zT6oz8w9wGVT8yMbH64KAUiscBeLD54oTU3Kzr27Dm5NwEpBtcrR4rQ",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Embedded the atomic intent graph lineage viewer by reading structured JSON via execFile('atomic', ['intent', 'graph', id, '--json']) into a bounded IntentGraphData DTO and rendering it with bundled d3-force/d3-zoom/d3-drag canvas + textContent inspector in webview/src/atomicIntentGraph.ts, rather than injecting CLI --html output. This preserves strict VS Code webview CSP (no CDN scripts, zero innerHTML) and allows both the Change webview Graph tab and the standalone Intent Graph panel to share one bundle."
}
