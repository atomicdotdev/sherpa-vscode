---
createdAt: 2026-12-11T03:40:51Z
derivedFrom: ["urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-2","urn:atomic:ac:01M9HHKJ9P6MDHNNVSVH213ZM9-ac-4","urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"]
memoryKind: decision
status: active
uid: 01m9hk0z3rrr8k0z46p2w53szc
entry_type: memory
content_hash: BUWIIIRVRCGAPRLJ75O3UDWWBAZJLS7HRSMQB4XPRUF36TU7BSZA
created_at: 2026-12-11T03:40:51.748826+00:00
updated_at: 2026-12-11T03:40:51.748826+00:00
---
Sync identity confirmation is backed by a trusted-local native PreviewSyncIdentity method sharing transport precedence and default fallback. The preview reads only existing public identity/configuration/delegation metadata, never signing keys, JWTs or server authorization, so available explicitly does not mean push-authorized. Network RPC handlers refuse ambient identity inspection. Sherpa confirms and passes the displayed identity name explicitly to avoid a changed default selecting another principal, while persisting only user-chosen overrides, not inferred defaults; native push still rechecks credentials.
