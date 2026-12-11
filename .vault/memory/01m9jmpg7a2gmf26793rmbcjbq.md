---
createdAt: 2026-12-11T13:29:20Z
derivedFrom: ["urn:atomic:task:01M9HHKJ9P6MDHNNVSVH213ZM9-6","urn:atomic:intent:01M9HHKJ9P6MDHNNVSVH213ZM9"]
memoryKind: decision
status: active
uid: 01m9jmpg7a2gmf26793rmbcjbq
entry_type: memory
content_hash: G7LAIAWMDKOTPRKKUO4KZPWPLEVGARWKXYTC76MO6C2KUPKOMTNA
created_at: 2026-12-11T13:29:20.406456+00:00
updated_at: 2026-12-11T13:29:20.406456+00:00
---
Interactive user selection is an explicit additive native PreviewSyncIdentity policy with an applied-policy receipt, not a change to CLI/agent transport precedence or a silent fallback after authentication failure. It ignores implicit agent bindings/environment/subdomain inference, uses server.identity then the global user default, and refuses to substitute an implicit agent for a missing user. Sherpa requests that policy, validates the edited identity and pins the confirmed name; older SDKs that drop unknown fields must not have their agent result displayed as the user default. Global config and automation behavior remain untouched.
