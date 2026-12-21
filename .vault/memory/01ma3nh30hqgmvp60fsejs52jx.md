---
createdAt: 2026-12-18T04:10:57Z
derivedFrom: ["urn:atomic:ac:01MA3NA91EGMT6JRRW0RDMJBVE-ac-2","urn:atomic:intent:01MA3NA91EGMT6JRRW0RDMJBVE"]
memoryKind: lesson
status: active
uid: 01ma3nh30hqgmvp60fsejs52jx
entry_type: memory
content_hash: 4VWQQ4NPE2KKKBAOBX22CV5FDC2EKKTKM4RDSR7UBWNPMD3O6E7Q
created_at: 2026-12-18T04:10:57.610275+00:00
updated_at: 2026-12-18T04:10:57.610275+00:00
---
Passing only TextDocumentShowOptions.selection to vscode.diff is nearly invisible on newly added or deleted files because VS Code paints the entire added/removed diff pane green or red. Always apply an explicit whole-line TextEditorDecorationType (Atomic pink background tint + 4px #ff0a8c left border + overview ruler marker) across startLine..endLine and call editor.revealRange(range, InCenter) via visibleTextEditors/onDidChangeVisibleTextEditors.
