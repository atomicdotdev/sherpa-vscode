---
createdAt: 2026-12-21T21:58:40Z
derivedFrom: ["urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-1","urn:atomic:ac:01MAD98HMTX0DXZKH7Q22HHP4T-ac-2"]
memoryKind: decision
status: active
uid: 01mad9ta6r9nxscha5kza9e46w
entry_type: memory
content_hash: SHLW6VZM65GVSESMGIWMID7XTG45ZHEN5KCRJDSMH5RCXJUQB7IA
created_at: 2026-12-21T21:58:40.645249+00:00
updated_at: 2026-12-21T21:58:40.645249+00:00
---
Embedded the atomic intent graph lineage viewer by reading structured JSON via execFile('atomic', ['intent', 'graph', id, '--json']) into a bounded IntentGraphData DTO and rendering it with bundled d3-force/d3-zoom/d3-drag canvas + textContent inspector in webview/src/atomicIntentGraph.ts, rather than injecting CLI --html output. This preserves strict VS Code webview CSP (no CDN scripts, zero innerHTML) and allows both the Change webview Graph tab and the standalone Intent Graph panel to share one bundle.
