---
createdAt: 2026-12-21T18:45:23Z
derivedFrom: ["urn:atomic:ac:01MACYCE7ZNGDYWAYFSBAB5N7Q-ac-1"]
memoryKind: lesson
status: active
uid: 01macyrd6hzmhe2wkcqv95c0k9
entry_type: memory
content_hash: JSV4P3BZJOLQKXQIP3WECFYLYEQJOL5FT22F4YEXV32ZCBVY5ISQ
created_at: 2026-12-21T18:45:23.847037+00:00
updated_at: 2026-12-21T18:45:23.847037+00:00
---
squarifyTreemap in webview/src/review/visuals/visualModels.ts clamps item weights with Math.max(1, it.weight); any caller normalizing ratios around 0.1–1.5 must scale weights (e.g., x100) before passing them to squarifyTreemap or all sub-1.0 tiles silently equalize to weight 1.
