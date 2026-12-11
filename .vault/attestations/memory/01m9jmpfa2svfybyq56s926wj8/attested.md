---
memoryId: 01m9jmpfa2svfybyq56s926wj8
sourceContentHash: blake3:f0887e4e569509ddb563e3f86d0fad69c744cb8aafa5397d6802b4f5f3b5d23b
entry_type: attestation
content_hash: F5PDBOY6BNT65PJCQWRW4STIFLGLKJEY5JPQXNLBW7ECDC64CUFA
created_at: 2026-12-11T13:31:54.522226+00:00
updated_at: 2026-12-11T13:31:54.522226+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9jmpfa2svfybyq56s926wj8",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:30658b0fa1de6730f640f107285ce5ab28dfa6a61bbfa797697542dbb21a3c4f",
  "createdAt": "2026-12-11T13:29:19Z",
  "derivedFrom": [
    "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-6",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "preference",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z35aJxgdNGjMMTK1YuhLardY5HBXo7mJ6yxqGixUKNYdPH9DKNrKmmEMfehdeKZC9M3hWkjfzk6nfv4zoemmpCnYC",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "For interactive SCM push/pull, show one editable identity input prefilled with the server's user identity (global user default only as fallback), not a reviewer/automation identity. The user explicitly rejected the multi-screen Change identity → type override → Push as confirmation flow after testing screenshots. Enter validates and proceeds directly; errors remain inline and Escape cancels. Per-operation overrides should not replace the current server default on subsequent dialogs."
}
