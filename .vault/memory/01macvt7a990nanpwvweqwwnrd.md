---
createdAt: 2026-12-21T17:53:57Z
derivedFrom: ["urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-1","urn:atomic:ac:01MACVFNKR3T6R0JF5THQ2TMEN-ac-2"]
memoryKind: decision
status: active
uid: 01macvt7a990nanpwvweqwwnrd
entry_type: memory
content_hash: RLXPIRW7CNLY2WDB5RGX5KQEHXWVTZ6WHATQUY7EOBV3CVDH2OBQ
created_at: 2026-12-21T17:53:57.642959+00:00
updated_at: 2026-12-21T17:53:57.642959+00:00
---
Change screen Trust tab separates verified author intent attestation (vault.getSignedIntent signatureValid/sourceFresh + signerDid) from independent review completion (vault.listIntents + getReview + inspectReviews), surfacing green INTENT ATTESTED alongside an explicit Run/Continue review CTA rather than collapsing both into a single unverified warning. Gating enrichTrustSummary inside enrichFileAnalysis when client.generateReview exists avoids extra vault/review RPCs on synthetic test doubles.
