---
memoryId: 01m9hhxvyn8tkfw9yjw9179mwp
sourceContentHash: blake3:58c1358923a95aaf77f611c3215de768e9aaa5de7ad0da1dccac91af9b865983
entry_type: attestation
content_hash: 4Q7NCQU4WWMUPGX3SMPH76P5KPDT5O3UR2AK26QT265OJWNTDARQ
created_at: 2026-12-11T03:21:52.060330+00:00
updated_at: 2026-12-11T03:21:52.060330+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01m9hhxvyn8tkfw9yjw9179mwp",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:4054650d0a015debf1a0ace40c0d5212c42873ceae7dcab8d88298962717d0bd",
  "createdAt": "2026-12-11T03:21:41Z",
  "derivedFrom": [
    "urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1",
    "urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"
  ],
  "memoryKind": "context",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4RDcscVcZFrrLPXCwn4jbSduVhQqHN6fhg3bb6WpWNXGWxRPNpbMCs6kVkbYGsfTbsSCmZWx1hCUGjxCkzmwQHX",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "An Atomic server profile can have both identity and agent_identity; native remote authentication prefers the agent binding even though atomic server show displays only the human identity. A revoked or expired bound agent can pass the key-availability push precheck but fail JWT minting, after which attach_identity preserves an unauthenticated config. Public metadata reads and push dry runs can therefore succeed while the first write fails. An explicit identity override bypasses the stale agent binding; do not interpret this as credentials lost on editor restart."
}
