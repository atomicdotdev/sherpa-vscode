---
createdAt: 2026-12-11T12:58:54Z
derivedFrom: ["urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-5","urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"]
memoryKind: lesson
status: active
uid: 01m9jjys83nmv29j0m5z4zm10h
entry_type: memory
content_hash: N2XELSUAXEDBFR26CAK4WUY6LOZ5Q64UIX7OXV5VYPSDLL5LTBCQ
created_at: 2026-12-11T12:58:54.660875+00:00
updated_at: 2026-12-11T12:58:54.660875+00:00
---
Do not build atomic-cli and Node-enabled libatomic together with libatomic/node: Cargo feature unification can pull N-API symbols into the standalone CLI and fail linking. Build the Node dylib and CLI separately, with node disabled for the CLI, and stage the pair in a new immutable runtime directory. Prefer separate Cargo target directories because a developer's active CLI may point at target/release/atomic; preserve active executables instead of silently replacing them while preparing test artifacts.
