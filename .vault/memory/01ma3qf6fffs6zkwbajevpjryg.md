---
createdAt: 2026-12-18T04:44:52Z
derivedFrom: ["urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-1","urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-2","urn:atomic:intent:01MA3QBXD03MYPJKWZWFTGF3HC"]
memoryKind: lesson
status: active
uid: 01ma3qf6fffs6zkwbajevpjryg
entry_type: memory
content_hash: BL35MK73SAQGX37KDKK6S4ZVL7UT66AHUSKCQJ4IVIWFDVAJQMNQ
created_at: 2026-12-18T04:44:52.849624+00:00
updated_at: 2026-12-18T04:44:52.849624+00:00
---
Never apply whole-line backgroundColor or top/bottom borderWidth (e.g. '1px 0 1px 4px') to multi-line VS Code TextEditorDecorationType ranges—VS Code renders top/bottom borders on every single line (creating ruled stripes) and alpha-blends the wash over diff green/red into unreadable mud. Instead, use only a left rail ('0 0 0 3px solid #ff0a8c') with no backgroundColor plus a single start-line end-of-line tag, and open newly added files (empty before) directly with showTextDocument instead of vscode.diff to eliminate the full-file green wash.
