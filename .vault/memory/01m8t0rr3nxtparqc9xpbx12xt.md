---
createdAt: 2026-12-01T23:59:16Z
derivedFrom: ["urn:atomic:ac:01M8SZ1CH87H599VM575DKM9K6-ac-1","urn:atomic:intent:01M8SZ1CH87H599VM575DKM9K6"]
memoryKind: lesson
status: active
uid: 01m8t0rr3nxtparqc9xpbx12xt
entry_type: memory
content_hash: EFWRHVUUD2KB5AJDEVXRO4GTYAYAU3EXPLHM62A3QVAIOZ7QTOUA
created_at: 2026-12-01T23:59:16.126914+00:00
updated_at: 2026-12-01T23:59:16.126914+00:00
---
The change/source review migration preserved record lifecycle and opaque evidence bytes but accidentally hardcoded audits/metrics/findings to empty arrays and risk to not projected. Minimal worklist-only fixtures and lifecycle tests passed while the user lost the actual review calculations. Preserve behavior as well as identity when changing UI subjects: test native-shaped audit, metric/baseline and risk/caller fields, render them in the production browser, and verify an actual read-only demo record. Tests must distinguish real zero from unknown, local completed checks from full coverage, and empty observed callers from established isolation; correct reuse alone is not review UX acceptance.
