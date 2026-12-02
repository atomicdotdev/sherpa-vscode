---
createdAt: 2026-12-01T20:09:32Z
derivedFrom: ["urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-2","urn:atomic:intent:01M8SJD7CYV9EXDCR5K527H6TM"]
memoryKind: lesson
status: active
uid: 01m8skm36m02ft3rfw7sk1qdkc
entry_type: memory
content_hash: FMMLFN2YU7ZCVHZ56572N5UG37VNVWVXPRHXLGKMGLHULFQAL3LQ
created_at: 2026-12-01T20:09:32.174972+00:00
updated_at: 2026-12-01T20:09:32.174972+00:00
---
With React 19 plus VSCode Elements tabs, React layout effects can run before the custom element assigns and activates its tab slots. Restoring list scrollTop while its panel is still hidden silently loses the saved position. Review now waits for a measurable element with ResizeObserver/requestAnimationFrame and suppresses hidden or pre-restoration scroll writes. Validate persistence by actually destroying/reloading the production-bundle document and acquiring a fresh private VS Code API instance, not merely hiding DOM or reusing the host panel. Chromium regression verifies tab/search/filter/disclosure/scope and document/list-scroll restoration plus corrupt/cross-scope reset.
