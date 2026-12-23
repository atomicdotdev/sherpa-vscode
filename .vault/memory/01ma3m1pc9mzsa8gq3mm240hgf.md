---
createdAt: 2026-12-18T03:45:03Z
derivedFrom: ["urn:atomic:ac:01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-2","urn:atomic:intent:01MA3HZ4RCV3ZR9N7PSSV3JDBB"]
memoryKind: decision
status: active
uid: 01ma3m1pc9mzsa8gq3mm240hgf
entry_type: memory
content_hash: CIXFEBJLNEZDTL3DREPI6FEJ27FMCNMNUE54ZPDXWNWXYUP7WLMA
created_at: 2026-12-18T03:45:03.922419+00:00
updated_at: 2026-12-18T03:45:03.922419+00:00
---
In sherpa-vscode review navigation, review/openLocation tries the recorded change diff via AtomicDiffEditor.change(diff, hash, line) first and falls back to opening the realpath-verified workspace file at line via showTextDocument. This lets clicks on changed files open recorded before/after diffs while clicks on external caller/callee nodes outside the change still navigate directly to their source lines without relaxing repository-root containment.
