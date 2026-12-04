---
memoryId: 01m8sy2g0mk33cf02h674dm1fb
sourceContentHash: blake3:885b7e9e4e523a6a85fb2e8327ed23e094a4ff89b805c422789be7304f435ac5
entry_type: attestation
content_hash: ME44D54WGBC5US4PFQJWRA5XM7BENY7VCGQIYTEA6HCYXOS2IUTQ
created_at: 2026-12-01T23:12:18.153307+00:00
updated_at: 2026-12-01T23:12:18.153307+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m8sy2g0mk33cf02h674dm1fb",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:6f3d33f4ffaa7cb1308a72335485dedd7e4f0bba3c4e50904b12fc9602ba3d1b",
  "createdAt": "2026-12-01T23:12:09Z",
  "derivedFrom": [
    "urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-2",
    "urn:atomic:intent:01M8SVJ3D9W61VJMH30C6246FS"
  ],
  "memoryKind": "lesson",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2rUVDY9Z2R2MgSNq8qBfH9RwLEYqvQ3X1GcM7vbzfwsBe15JdcKyvqofcA7stKQkejKDPoPHS4vJVcaBAftFbCwj",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Atomic's Cargo release profile does not itself enable the optional libatomic node feature. A freshly rebuilt target/release/liblibatomic.dylib can lack napi_register_module_v1 and fail Node loading with Module did not self-register, despite a matching CLI version. Before packaging, inspect the actual release artifacts, load their call/descriptor exports, compare the full consumer descriptor, and run the native review workflow against a fresh archive extraction. Use the Node-enabled release library rather than silently choosing debug artifacts; when the descriptor is unchanged and archived-consumer tests pass, the existing VSIX can remain byte-identical."
}
