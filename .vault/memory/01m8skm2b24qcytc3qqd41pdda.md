---
createdAt: 2026-12-01T20:09:31Z
derivedFrom: ["urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-1","urn:atomic:intent:01M8SJD7CYV9EXDCR5K527H6TM"]
memoryKind: decision
status: active
uid: 01m8skm2b24qcytc3qqd41pdda
entry_type: memory
content_hash: 2FFAK3WKDV7PCMYMPHCGXY6BEPB3PMU5SVVRHTZGFIU44PMSKM4Q
created_at: 2026-12-01T20:09:31.286434+00:00
updated_at: 2026-12-01T20:09:31.286434+00:00
---
Atomic webview migration uses one shared React/TypeScript, VSCode Elements/Codicons and compiled Tailwind/VS Code-token foundation through the existing Bun pipeline, not a second Vite pipeline. Review is migrated first; Change and Intent remain unchanged until continuouslee reviews Review in Catalyst. React Flow belongs in graph migration, not an unused Review dependency. Browser-safe validated display DTOs are separate from native admission/exact host-owned JSON, and fixed host actions require the current revision plus trust/owner/disposal guards. Presentation-only getState/setState is bounded and scoped to repository/project/draft/review UID/evidence revision; it never supplies workflow authority.
