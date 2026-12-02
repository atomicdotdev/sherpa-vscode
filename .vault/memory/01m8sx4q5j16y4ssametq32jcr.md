---
createdAt: 2026-12-01T22:55:54Z
derivedFrom: ["urn:atomic:ac:01M8SVJ3D9W61VJMH30C6246FS-ac-2","urn:atomic:intent:01M8SVJ3D9W61VJMH30C6246FS"]
memoryKind: lesson
status: active
uid: 01m8sx4q5j16y4ssametq32jcr
entry_type: memory
content_hash: 23IMQDIXBYFVSK7VJYHKTIAKJCSQ7TRHH7NWZW6E4226O37BKI7Q
created_at: 2026-12-01T22:55:54.076014+00:00
updated_at: 2026-12-01T22:55:54.076014+00:00
---
Native GetChange does not return governing intent context on its minimal default projection: change-based review must explicitly request includes.metadata=true before interpreting intentContext. The first real governed fixture failed while mocks passed because the mock always supplied context. Requesting the native metadata projection fixed it; the mock now asserts the option. Test change/source review end-to-end with an actually recorded governance declaration and a completed signed fixture, then prohibit generation/preparation/opening while reopening it and compare database/document bytes. Missing projection is not evidence of missing governance and must not trigger a view-wide fallback.
