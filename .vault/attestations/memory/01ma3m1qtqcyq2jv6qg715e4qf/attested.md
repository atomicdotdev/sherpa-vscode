---
memoryId: 01ma3m1qtqcyq2jv6qg715e4qf
sourceContentHash: blake3:213e562e96d3c2dcb3c51ea3a785a02ddc1442508811681af7a1d6973c22ff92
entry_type: attestation
content_hash: JBZU4W5HR32KCFHDB7PBKZHRFPS2GRIVFFZNTMMCTFBT2IKF73ZQ
created_at: 2026-12-18T03:45:06.143615+00:00
updated_at: 2026-12-18T03:45:06.143615+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:memory:01ma3m1qtqcyq2jv6qg715e4qf",
  "@type": "Memory",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:bbdf8e43395fda9eef8f792ce0672f8e538b54218b91ae355894bbf8b898de77",
  "createdAt": "2026-12-18T03:45:05Z",
  "derivedFrom": [
    "urn:atomic:ac:01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-1",
    "urn:atomic:intent:01MA3HZ4RCV3ZR9N7PSSV3JDBB"
  ],
  "memoryKind": "constraint",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2AtTzf3EiaJQUiknWL36XhKT4gjFQv7zyEQKsdm7Srs3hwe2TAK5LRPpoKCQo5EV5DF9iHRMXBQs6AvEaTTd1kF",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "active",
  "text": "In webview/src/review/review.css, icon sizing rules must be scoped to svg:not(.viz-svg) rather than bare svg, because bare svg { width: 18px; height: 18px; stroke: currentColor; } collapses all inline data-visualization SVGs (ConformanceTrace, RiskGauges, ComponentTreemap, MetricDeltas, CallFlowGraph) and overrides their fill/stroke presentation."
}
