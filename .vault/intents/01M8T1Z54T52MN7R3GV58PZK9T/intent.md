---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::19
priority: medium
project: CATA
seq: 19
status: needs-review
title: Link review task criteria to stable source intent anchors
uid: 01M8T1Z54T52MN7R3GV58PZK9T
view: brave-field-51dd
entry_type: intent
content_hash: KENVLS4J4CGB2DRVQZHEGFWSZMGAK7PB4LMSJTKRRBPC4AUGJX5Q
created_at: 2026-12-02T01:25:50.230346+00:00
updated_at: 2026-12-02T01:25:50.230346+00:00
---
:::why
The user found a disabled Criterion urn:atomic:ac link on a review task. Ticket navigation compares the canonical URN literally with local directive IDs and only searches the review document, while the original criterion belongs to the source intent. Make the criterion a real navigable link to a stable rendered anchor derived from its existing directive identity, preserving Markdown bytes, signatures and editor state.
:::

:::acceptance-criterion{#01M8T1Z54T52MN7R3GV58PZK9T-ac-1 status=met verifiedBy="criterion identity/ticket tests, guarded host resolver and exact user's review/source reference read-only proof" evidence="Criteria render unique atomic-criterion-encoded-ID anchors from existing directive IDs; canonical AC URNs and local references normalize identically. Task chips are actual anchors, with separate comma-list satisfies/criteria links and explicit/canonical source-UID resolution. Host requires a declared structured task/card reference and canonical originating vault, validates target UID/unique criterion and refuses malformed/fenced/traversal/symlink/duplicate/missing/foreign bindings without external fallback. Real DEMO::12 resolves screenshot criterion 01M8T17H8WWBA4Z0Y03MF9WZ6P-ac-1 to DEMO::11; repeated lookup preserves source/review bytes and the database. No source anchor markup, IDs or judgments were written."}
Acceptance criteria expose stable unique DOM anchors derived from existing directive IDs. Local bare IDs/canonical AC URNs normalize to the same criterion without title/position matching, and review tasks link to the exact original criterion in the source intent. Cross-document navigation is bound to a declared task/card reference, canonical source UID and the same safe existing vault root; malformed/foreign/traversal/symlink/ambiguous/missing references fail visibly without external fallback, file creation or source edits. Multiple declared criteria remain individually navigable.
:::

:::acceptance-criterion{#01M8T1Z54T52MN7R3GV58PZK9T-ac-2 status=met verifiedBy="291 tests, TypeScript, built Intent/Review browser workflows and exact VSIX/native verification" evidence="291/291 tests and both TypeScript checks pass. Host tests cover dirty/alias/current-buffer resolution, existing-editor reuse, fragment-free document identity, latest queued target, serialized init, failed-post retry, repeated clicks and disposal with zero source mutations. Built Intent browser passes actual keyboard cross-review link, existing unsaved target draft, exact source-header reveal without mode flip, early reveal before async init, real anchors/focus/highlight, status/title/body editing and undo, read-only and no page errors. Built React Review regressions also pass. Universal 0.0.8 VSIX built and all 105 archived dist/webview assets byte-match current tested builds; archived consumer loads registered native runtime. No native/runtime install or broad frontend migration occurred; actual Catalyst acceptance remains a human handoff."}
Opening a criterion reuses an existing source-intent editor or queues exact-ID reveal until a new target webview is ready. Live ticket mode scrolls/focuses/highlights its original criterion; source mode selects its exact source region without forcing mode changes. Navigation preserves source bytes, dirty drafts, undo/redo, status/evidence/approval and signed documents. Repeated clicks, read-only targets, current unsaved target content, ready/init races, missing/duplicate IDs and keyboard links have unit/host/built-browser coverage; broad typechecks/regressions and a distinguishable local VSIX pass. No runtime or broader React migration is introduced.
:::

:::task{#01M8T1Z54T52MN7R3GV58PZK9T-1 status=done criteria=01M8T1Z54T52MN7R3GV58PZK9T-ac-1}
Add shared criterion identity/anchor normalization, real ticket hyperlinks and exact-ID reveal in live/source editor modes; resolve declared cross-intent references safely and route source editor reuse/ready delivery through the existing provider/session lifecycle.
::file-ref{path=src/shared/criterionReference.ts}
::file-ref{path=src/extension/criterionNavigation.ts}
::file-ref{path=webview/src/helpers/atomicTicket.ts}
::file-ref{path=webview/src/editor.ts}
::file-ref{path=src/extension.ts}
::file-ref{path=src/extension/panelSession.ts}
:::

:::task{#01M8T1Z54T52MN7R3GV58PZK9T-2 status=done criteria=01M8T1Z54T52MN7R3GV58PZK9T-ac-2}
Cover local/cross-document canonical identity, existing/missing/dirty source targets, safe filesystem resolution, queued reveals and actual browser focus/highlight/source-mode behavior without text mutations. Preserve existing editor lifecycle regressions and package a new local VSIX.
::file-ref{path=scripts/atomicIntentView.test.mjs}
::file-ref{path=scripts/atomicCriterionNavigation.test.mjs}
::file-ref{path=scripts/atomicCriterionHostSmoke.mjs}
::file-ref{path=scripts/browserSmoke.mjs}
::file-ref{path=package.json}
:::

:::scope-in
Targeted Intent ticket/source criterion anchors and review-task cross-reference navigation, shared pure identity helpers, narrow host safe resolver/provider/session messages and ready queues, tests/docs/local package version. Read-only validation of the user's demo source/review files if needed. A small navigation hook may be reused by Review surfaces, without broad view migration.
:::

:::scope-out
No rewriting source Markdown to insert HTML anchors or new criterion IDs, native/vault/proto/runtime changes, review creation/refresh/approval/signing, changing demo-1, replacing dirty editors, implicit save/revert, status/judgment mutation, generic webview file/command bridge, native install, automatic VSIX install or Intent/Change React migration.
:::

:::constraint
Canonical reference and DOM presentation anchors are navigation identity, not authority or acceptance. Use structured directive parsing outside fences, exact identity and unique matches; do not infer ownership from prose, titles, list numbers or arbitrary webview paths. Preserve the legacy same-document navigation/highlight/reduced-motion behavior while adding cross-document and canonical-URN support. Keep scope to the actual originating vault and existing canonical-UID target; preserve dirty content/history and lifetime guards. Never repair or rewrite signed source documents just to make a link work.
:::

## Root cause and identity mapping

The old criterionLink looked for directive.attributes.id equal to directive.attributes.criteria inside the review document, then disabled the control if absent. A canonical urn:atomic:ac:SOURCE_UID-ac-1 therefore failed both because it was compared literally to a bare ID and because its target lives in the source intent. Existing original criteria already carry explicit stable #IDs; no signed source rewrite is needed.

criterionReference.ts is browser/host-safe and normalizes AC URNs/local IDs, produces deterministic atomic-criterion-encoded-ID DOM anchors and private encoded criterion-link requests, supports the native comma-list satisfies/criteria alias precedence, and bounds/rejects invalid UTF-16/control/path/wrong-kind/oversized references. Ticket criterion cards only receive anchors when their normalized explicit ID is unique. Real anchor elements provide keyboard link semantics; local references retain focus/highlight/reduced-motion behavior, and cross-intent chips say Open original criterion instead of displaying an opaque dead URN. Raw canonical references remain available in titles for tracing.

The parser now indexes review-card leaves for explicit reviewed-intent/criterion bindings without changing source serialization. Host resolution parses structured directives outside fences/unknown containers and rejects incomplete containers. A requested criterion must actually be declared by a task in the originating current intent. Explicit reviewed-intent UID and canonical criterion namespace must not conflict. Cross-document targets are fixed existing .vault/intents/UID/intent.md documents in the originating canonical physical vault; target UID and unique criterion must match. Symlink/file/layout/size/identity failures do not trigger source creation or external fallback. Current custom/native buffers, including aliases, take precedence over disk when validating a target.

## Editor lifecycle and fidelity

The provider reuses an existing matching source session (including realpath aliases) or uses the ordinary opener with a fragment-free target URI. The anchor identity is separate from document identity, preventing a second fragment-keyed dirty custom-document model. New target reveal is queued before opening and delivered through the session ready/init lifecycle. Init delivery is serialized, newest pending criterion wins, rejected posts can be retried on readiness/visibility, disposal suppresses late delivery, and repeated user clicks reveal again. Native remembered cursor/scroll/focus messages cannot override an explicit criterion reveal.

The browser buffers revealCriterion while the editor module initializes. Ticket mode validates the current unique criterion and focuses/centers/highlights its live card for three seconds; Source mode parses current editor state and selects that criterion's exact source header without switching modes. Missing/duplicate IDs fail rather than falling back to a nearby row. Existing dirty drafts are neither committed nor discarded; obsolete ticket cards over a conflicting external change are not presented as current targets. Navigation-result feedback reports failures without accepting browser-selected paths or commands. Status, source text, signature/evidence, dirty state and edit history are unchanged by navigation.

This is a focused navigation addition around the existing CodeMirror ticket editor. It is not the pending Intent React migration and does not change Review/Change lifecycle/native authority or runtime registration.

## Verification and package

npm test passes 291/291 across 37 files; npm run typecheck passes host and webview. Tests cover canonical/local round trips, stable/unique anchors, valid Unicode and invalid UTF-16/encoding/path references, local canonical and cross-review links, multiple criteria, dirty undo/redo, conflicting stale drafts, scoped structured resolution, actual current buffer/alias precedence, missing/duplicate/fenced/UID-conflicting/symlink targets, source/review immutability, ready/init/failed-post/latest-target/repeat/disposal behavior, existing-session reuse and no fragment-bearing open URI.

Built Intent browser smoke passes original title/status/body editing, targeted LF source preservation, undo, mode switching, read-only and file-reference checks plus the new actual anchor/keyboard review-link request, an already-open target with an unsaved nested draft, exact source-header reveal while remaining in Source mode, missing-target feedback and a fresh target receiving reveal before async initialization. Cross-page tests bring the target page to front before viewport/keyboard operations, use explicit native input selection for headless macOS and wait for nested CodeMirror DOM input to settle before immediate save. No production editing behavior was changed to accommodate test automation. Owned preview servers on ports 4187/4188/4189 were stopped after testing; Catalyst was not interrupted.

Real screenshot-case validation read only: review /Users/leefaus/Runnables/workshop/demo-1/.vault/intents/01M8T1CVSVSN3CD1AWD3ATVENK/intent.md (DEMO::continuouslee::12), reference urn:atomic:ac:01M8T17H8WWBA4Z0Y03MF9WZ6P-ac-1, target /Users/leefaus/Runnables/workshop/demo-1/.vault/intents/01M8T17H8WWBA4Z0Y03MF9WZ6P/intent.md (DEMO::continuouslee::11). It repeatedly resolves the exact original criterion and confirms unchanged database/source/review bytes. No attempted approval, judgment correction, signature rewrite or source mutation was performed.

Built React Review browser regressions pass unchanged, preserving actionable audits/metrics/blast radius and completed-first review reuse. npm audit --omit=dev reports zero vulnerabilities; existing dev-tooling advisories remain outside this navigation fix.

Artifact releases/atomic-sherpa-0.0.8.vsix: 6,180,760 bytes, 115 entries, SHA-256 74ae8147dc99e035e4ae1b15fdba90e3aa1eec3ac686264839c1a90357a2471b. Verified universal/no-native payload, all 105 archived dist/webview files exactly equal the current tested builds, archived consumer native dispatch succeeds against default registered release runtime, and registration bytes are unchanged. No new dependency/native contract/runtime rebuild/install or automatic VSIX install/publication occurred. User should install this VSIX and reload Catalyst; actual installed GUI navigation acceptance is not claimed by browser/host tests.
