---
createdAt: 2026-12-11T03:21:41Z
derivedFrom: ["urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-1","urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"]
memoryKind: context
status: active
uid: 01m9hhxvyn8tkfw9yjw9179mwp
entry_type: memory
content_hash: OJ5KFFDG4AFPIB46HG2Q3ZAD73YKBOAJPT5KRYKDCCJR5OGMOCZA
created_at: 2026-12-11T03:21:41.629515+00:00
updated_at: 2026-12-11T03:21:41.629515+00:00
---
An Atomic server profile can have both identity and agent_identity; native remote authentication prefers the agent binding even though atomic server show displays only the human identity. A revoked or expired bound agent can pass the key-availability push precheck but fail JWT minting, after which attach_identity preserves an unauthenticated config. Public metadata reads and push dry runs can therefore succeed while the first write fails. An explicit identity override bypasses the stale agent binding; do not interpret this as credentials lost on editor restart.
