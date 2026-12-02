---
createdAt: 2026-12-01T16:04:18Z
derivedFrom: ["urn:atomic:ac:01M8S3Z8WRX0TFJA1JN367G16V-ac-2","urn:atomic:intent:01M8S3Z8WRX0TFJA1JN367G16V"]
memoryKind: lesson
status: active
uid: 01m8s5k21qnfj8gfnh166vzdzf
entry_type: memory
content_hash: XGIJXS5SJ2ZDSPH53G4MXBLMGIFQI6SZT5HAYRQBP2IN4TEU3X7A
created_at: 2026-12-01T16:04:18.143822+00:00
updated_at: 2026-12-01T16:04:18.143822+00:00
---
A locally linked nodeatomic can hide a stale vendored API and JavaScript codec-runtime incompatibility. During the draft review dashboard work, the linked consumer exposed GenerateReview while vendor/nodeatomic did not; after refreshing the built artifact, a real vendored-native call failed with reader.tag is not a function because protobufjs 8 generated codecs resolved the stale root protobufjs 7. Installing the vendored package's declared protobufjs 8 dependency with scripts disabled fixed the scoped test without repairing root dependencies. Validate codec round-trips and real native operations against both vendored and bundled consumers, not just imports, API presence or the locally linked package.
