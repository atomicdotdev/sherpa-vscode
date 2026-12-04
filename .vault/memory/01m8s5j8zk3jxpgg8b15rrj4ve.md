---
createdAt: 2026-12-01T16:03:52Z
derivedFrom: ["urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-1","urn:atomic:intent:01M8S3Z8WRX0TFJA1JN367G16V","urn:atomic:memory:01m8q1e4dtf9ztg0y3z05dcbtq"]
memoryKind: preference
status: active
uid: 01m8s5j8zk3jxpgg8b15rrj4ve
entry_type: memory
content_hash: HQ2VK2552I4MFXFLK3MZ2BOCSKAS2ZLFHFO27YVL4565YM7BMBYA
created_at: 2026-12-01T16:03:52.475625+00:00
updated_at: 2026-12-01T16:03:52.475625+00:00
---
For Sherpa's revised Review dashboard, continuouslee explicitly wants the draft view and its recorded snapshot to be the review subject, not an intent. Intent definitions belong only to supporting conformance context. The tree action now inspects a known draft through native GenerateReview without publishing, so inspection does not require linked needs-review work. Keep human assignment, publication and approval separate; do not infer clean/unmet/approved results from missing or skipped evidence or copy the mockup's intent-based subject/signing affordance. This replaces the earlier publish-first tree interaction, not the authority boundary of explicit CLI publication.
