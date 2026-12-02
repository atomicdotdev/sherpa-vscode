---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::15
priority: medium
project: CATA
seq: 15
status: needs-review
title: Migrate Review to React and shared themed controls with persisted UI state
uid: 01M8SJD7CYV9EXDCR5K527H6TM
view: brave-field-51dd
entry_type: intent
content_hash: 2OZTXS4AGATRSFJ7DZI246LJM2YGLVOAP26PQNIO6FK2SS3JQPTA
created_at: 2026-12-01T20:09:40.123678+00:00
updated_at: 2026-12-01T20:09:40.123678+00:00
---
:::why
The user approved a shared React/TypeScript, themed VSCode Elements/Codicons and Tailwind foundation for Intent, Review and Change, with one view migrated at a time and a human review gate between them. Migrate Review first, replacing the growing HTML-string/manual-listener application with reusable components and explicit persisted UI state, while preserving the dense reviewer workflow and native review/evidence authority.
:::

:::acceptance-criterion{#01M8SJD7CYV9EXDCR5K527H6TM-ac-1 status=met verifiedBy="TypeScript, host/DTO tests, built Chromium workflow, exact archived asset/native smoke verification" evidence="Review alone uses the React entry, VSCode Elements controls, local Codicons/font and compiled Tailwind/token CSS via Bun. Static host shell delivers validated display DTOs; exact JSON remains host-side. Fixed actions require the current host revision plus trust/owner/disposal guards. Repeated panel/UID reuse, explicit duplicate choice, stale retained report, safe checklist navigation and exact native/stored export tests pass. Intent and Change source implementations are unchanged."}
Only Review is migrated to a bundled React application with reusable themed controls, Codicons and compiled Tailwind/token styles through the existing Bun pipeline. A small static host shell and typed validated message bridge deliver bounded display DTOs without raw evidence JSON. Existing draft scope, review UID/pinned report reuse, stale flags, filters, exact host-owned export and safe checklist navigation remain intact; no implicit creation, repinning or approval is introduced.
:::

:::acceptance-criterion{#01M8SJD7CYV9EXDCR5K527H6TM-ac-2 status=met verifiedBy="262 unit tests, TypeScript, real production-bundle Chromium reload, native fixtures/demo hashing and VSIX verification" evidence="262 tests pass; TypeScript passes. Built-browser tests destroy/reload the actual document and restore tab, filters/search, disclosures, scope and document/list scroll; corrupt/cross-scope/revision state resets. Dense 27-path/90-metric/187-criterion evidence, 3/2/1-column reflow, four theme classes, keyboard, hostile text, empty/error/bounded lists, original native fixture, retained stale actions and restrictive CSP pass. Read-only demo-1 reopening preserves DB bytes/IDs/documents. Local universal 0.0.5 VSIX built and exact archived React/CSS/font/licenses/host/consumer assets verified, with native loading smoke. Human Catalyst acceptance is pending; Intent/Change migration remains blocked on that review."}
Review UI state survives actual frontend teardown/remount through acquireVsCodeApi getState/setState, scoped/versioned to the repository/project/draft/review/evidence revision. Tabs, filters/search, disclosures and scroll positions restore where valid, while incompatible/corrupt state resets safely and never acts as review authority. Dense responsive/theme/keyboard/CSP/browser and host/native reuse regressions, typechecks, build and a locally installable VSIX pass; stop for human Review-view acceptance before touching Change or Intent.
:::

:::task{#01M8SJD7CYV9EXDCR5K527H6TM-1 status=done criteria=01M8SJD7CYV9EXDCR5K527H6TM-ac-1}
Introduce shared presentation DTO/message/state primitives and themed UI controls, add a dedicated Review React entry/build, and port the existing reviewer panels without changing the other two views or native contracts.
::file-ref{path=src/shared/review.ts}
::file-ref{path=src/atomic/reviewPanel.ts}
::file-ref{path=webview/src/review/ReviewApp.tsx}
::file-ref{path=webview/src/ui}
::file-ref{path=scripts/build-review.mjs}
:::

:::task{#01M8SJD7CYV9EXDCR5K527H6TM-2 status=done criteria=01M8SJD7CYV9EXDCR5K527H6TM-ac-2}
Replace template-specific tests with React/bridge/state tests and real built-browser remount coverage; retain dense native report, safe actions and exact evidence/export checks. Build a distinguishable local VSIX and pause for human evaluation.
::file-ref{path=scripts/atomicReviewBrowserSmoke.mjs}
::file-ref{path=scripts/atomicReviewHostSmoke.mjs}
::file-ref{path=scripts/atomicReviewDashboard.test.mjs}
::file-ref{path=package.json}
:::

:::scope-in
Shared React UI/token/bridge/state groundwork used by Review, the Review frontend and host shell, required declared dependencies and existing Bun build integration, tests/docs/local package metadata. Necessary dependency installation may reconcile the known stale installed tree, with lifecycle scripts disabled and lockfile changes attributable to declared packages.
:::

:::scope-out
Intent/CodeMirror or Change/ledger/graph migration, producer/nodeatomic/native contracts or installation, reviewer grants, record/publish/approve/sign operations, automatic evidence refresh, deleting/merging review records, public publication or automatic Catalyst installation. React Flow will be integrated with the graph-view migration, not added as unused Review rendering machinery.
:::

:::constraint
Use one existing build pipeline, packaged local assets and restrictive CSP; no CDN/dev server in the VSIX, unsafe-inline/eval, raw HTML injection or generic native/path bridge. Keep raw native/stored JSON host-side and authoritative; persisted UI state contains only bounded presentation values and cannot confer approval/freshness. Preserve current dense reviewer hierarchy, exact evidence/UID reuse and trust/owner/revision guards. Do not migrate the next view until the user reviews this one.
:::

## Implementation and validation handoff

Review now mounts component-based audits, metrics/gaps, path browsers, conformance, risk, context, retained-work and scope surfaces. Existing visual CSS moved from the Review-only TypeScript string into compiled Review CSS; shared controls and tokens live under webview/src/ui. Browser-safe DTOs and strict complete-shape validators live in src/shared/review.ts; host admission remains in reviewSnapshot.ts and exact raw native/stored JSON never crosses the message bridge. reviewDisplay.ts derives stable hashed repository/project/draft/review scope and evidence revision, ignoring clock-only inspection changes. The host reuses the static document and sends updated projections; every recreated webview requests its latest DTO through ready. Current revision, trust, owner and disposal gate fixed export/checklist/choice capabilities. No generic path/ID/method action is exposed.

Presentation state is versioned, bounded and exact-scope/revision checked. It contains only active tab, searches, filters, expanded stable-within-revision presentation IDs, scope visibility and scroll positions. The private VS Code API is acquired once per document. List scroll restoration waits for measurable VSCode Elements tab slots via ResizeObserver; applying scroll in React layout effects before custom-element slot activation loses it. Actual browser document reload—not just CSS hiding or host panel reuse—proves restoration. No retainContextWhenHidden, restart serializer, evidence cache authority, approval or automatic refresh is introduced.

Validation: npm test passes 262/262 across 34 files (the former stale dependency-tree failure is resolved by the authorized dependency reconciliation). npm run typecheck passes. npm run test:atomic:review:browser passes on the built production bundle, also with ATOMIC_REVIEW_JSON pointing at the prior actual-native findings fixture. Native active/inactive recorded-draft smoke passes. Explicit read-only demo-1 reuse smoke repeatedly reopens DEMO::continuouslee::6 with its retained one-work-criterion report, compared with the current 187-criterion context, and confirms unchanged database bytes, all intent IDs and on-disk intent document hashes. No operations publish, repin, delete, merge or reset review work.

Runtime dependencies installed with lifecycle scripts disabled: React/React DOM 19.3.1, VSCode Elements 2.5.1, Codicons 0.0.45. Build uses React 19 types and Tailwind/CLI 4.3.5. npm audit --omit=dev reports zero vulnerabilities. Full npm audit still reports five dev-tooling vulnerabilities (3 moderate/2 high, in VSCE/transitive Azure/minimatch/qs); no broad audit fix or breaking tooling downgrade was attempted. Review bundles/licenses are packaged locally; Codicons font is attributed to Microsoft under CC-BY-4.0 with its complete license and separate MIT code license, alongside React/Lit/Elements/Tailwind notices.

Built local universal releases/atomic-sherpa-0.0.5.vsix (115 archive entries, approximately 5.84 MB). SHA-256: 23b15d5d003849c9239eaf19f2147b396d0c6ede1a56f0d77e63509007fb50a2. Verified manifest version, exact archived host/graph/consumer/Review JS/CSS/font/license bytes and extracted installed-native runtime loading, with no platform/native payload. The VSIX was not installed or published. Actual Catalyst visual/interaction acceptance is a human handoff, not claimed completed. Stop here before Change or Intent migration.
