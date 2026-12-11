---
memoryId: 01m9jmpg7a2gmf26793rmbcjbq
sourceContentHash: blake3:094e6fc4f2e4e0abdda142099cd19c425ce400ff2846db0594121f4eae7e0361
entry_type: attestation
content_hash: KSTN7O5M35Q54NOBC4QNHWIXI7TTXOH4JAD3F4GAHFFKGAJSJWYQ
created_at: 2026-12-11T13:31:55.314869+00:00
updated_at: 2026-12-11T13:31:55.314869+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9jmpg7a2gmf26793rmbcjbq",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:810cb15087498982267160b88ed432cc753c0cdbfdfca7fa3cd1aad8ba4ff945",
  "createdAt": "2026-12-11T13:29:20Z",
  "derivedFrom": [
    "urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-6",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "decision",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5aECfRBxtRqqPMQxjLP6CMZPdn8bW7BhTjNqTNZEyPGZDvUKaA1eHGygzibzEotTjjfRVhwQcBHhnL1jz2buQ16K",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "Interactive user selection is an explicit additive native PreviewSyncIdentity policy with an applied-policy receipt, not a change to CLI/agent transport precedence or a silent fallback after authentication failure. It ignores implicit agent bindings/environment/subdomain inference, uses server.identity then the global user default, and refuses to substitute an implicit agent for a missing user. Sherpa requests that policy, validates the edited identity and pins the confirmed name; older SDKs that drop unknown fields must not have their agent result displayed as the user default. Global config and automation behavior remain untouched."
}
