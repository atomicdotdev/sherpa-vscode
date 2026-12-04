---
createdAt: 2026-12-01T23:59:16Z
derivedFrom: ["urn:atomic:ac:01M8SZ1CH87H599VM575DKM9K6-ac-1","urn:atomic:intent:01M8SZ1CH87H599VM575DKM9K6"]
memoryKind: decision
status: active
uid: 01m8t0rrqpftneq60xprhd9tka
entry_type: memory
content_hash: RJFRG4YZXORBL33KTOOUZKS6QSAXF67Q3GNXOMALRHS66B63UVPA
created_at: 2026-12-01T23:59:16.767058+00:00
updated_at: 2026-12-01T23:59:16.767058+00:00
---
Source Review derives audit/metric/blast-radius interpretation from the exact retained subject report, including selected-change analysis and graph.risk impact/model facts. Reusing GetChange's convenient blastRadius projection would mix recorded sources with syntax visible in the current Atomic view; its native context explicitly says it is not a historical dependency snapshot. That live projection must not be silently substituted under an existing review ID. Keep unsupported retained sections visibly unavailable rather than regenerating completed evidence. UI inspection guidance is a display interpretation of native facts, never a new risk score, verdict or approval.
