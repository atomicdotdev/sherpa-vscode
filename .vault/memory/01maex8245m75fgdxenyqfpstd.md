---
createdAt: 2026-12-22T12:57:28Z
derivedFrom: ["urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-1","urn:atomic:ac:01MAEWMNJ1Y2TYK8P1QJ6NF7ZP-ac-2"]
memoryKind: decision
status: active
uid: 01maex8245m75fgdxenyqfpstd
entry_type: memory
content_hash: TWCW2P7TEPZMXHDOVKJS36OPYONGYBQRU26GEUQ3EMRMBG23H5EA
created_at: 2026-12-22T12:57:28.494737+00:00
updated_at: 2026-12-22T12:57:28.494737+00:00
---
Scoped the interactive Atomic Graph to the last 10 changes in the active view via client.log({ view, allViews: false, budget: { maxItems: 10 } }) merged with readIntentGraph, defaulting to Transitive Reduction mode (computeTransitiveReduction over visible change dependency edges in a clean topological DAG) and revealing all connected semantic relationships only when a node is clicked. This keeps rendering O(10) and readable even on shared views with thousands of changes while preserving one-click Full graph access.
