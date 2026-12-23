---
createdAt: 2026-12-18T04:59:32Z
derivedFrom: ["urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1","urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2","urn:atomic:intent:01MA3R4GQP2S3RH9QEHEJCWKKH"]
memoryKind: decision
status: active
uid: 01ma3ra199hmbpdv8wwgj2n21b
entry_type: memory
content_hash: ON7HXTDESJDHANK34PXCOPQLZJVGGZW3KCWEW5GYK6ELCGJC6UFA
created_at: 2026-12-18T04:59:32.290845+00:00
updated_at: 2026-12-18T04:59:32.290845+00:00
---
When opening a recorded review diff or file location from sherpa-vscode, verify whether the realpath-contained workspace file matches diff.after byte-for-byte; if so, bind the real file:// URI on the right pane of vscode.diff (or open it directly via showTextDocument for newly added files) and rely solely on native VS Code selection/revealRange with zero custom pink decorations. This restores full native IDE language features (Cmd-click Go to Definition, hover types, references) while falling back safely to immutable atomic-diff:// snapshots whenever disk bytes differ.
