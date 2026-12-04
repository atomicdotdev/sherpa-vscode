---
intentId: CATA::continuouslee::15
sourceContentHash: blake3:d0f68cbb823bb13dd7eb5bce29c44ca13685521d8fe9c0787ea5fd51cb2d6f4c
entry_type: attestation
content_hash: 7WF2EDTCV7Q53NQ7FONRUOMOMXK2G2TE6WRGTKFIE7XCO4OKTV5Q
created_at: 2026-12-01T20:09:45.412170+00:00
updated_at: 2026-12-01T20:09:45.412170+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8SJD7CYV9EXDCR5K527H6TM",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:46988aac4ad121eff57e772959cb138baa5d1ab83db88e158b67fd82bcf837dd",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Review alone uses the React entry, VSCode Elements controls, local Codicons/font and compiled Tailwind/token CSS via Bun. Static host shell delivers validated display DTOs; exact JSON remains host-side. Fixed actions require the current host revision plus trust/owner/disposal guards. Repeated panel/UID reuse, explicit duplicate choice, stale retained report, safe checklist navigation and exact native/stored export tests pass. Intent and Change source implementations are unchanged.",
      "text": "Only Review is migrated to a bundled React application with reusable themed controls, Codicons and compiled Tailwind/token styles through the existing Bun pipeline. A small static host shell and typed validated message bridge deliver bounded display DTOs without raw evidence JSON. Existing draft scope, review UID/pinned report reuse, stale flags, filters, exact host-owned export and safe checklist navigation remain intact; no implicit creation, repinning or approval is introduced.",
      "verifiedBy": "TypeScript, host/DTO tests, built Chromium workflow, exact archived asset/native smoke verification"
    },
    {
      "@id": "urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "262 tests pass; TypeScript passes. Built-browser tests destroy/reload the actual document and restore tab, filters/search, disclosures, scope and document/list scroll; corrupt/cross-scope/revision state resets. Dense 27-path/90-metric/187-criterion evidence, 3/2/1-column reflow, four theme classes, keyboard, hostile text, empty/error/bounded lists, original native fixture, retained stale actions and restrictive CSP pass. Read-only demo-1 reopening preserves DB bytes/IDs/documents. Local universal 0.0.5 VSIX built and exact archived React/CSS/font/licenses/host/consumer assets verified, with native loading smoke. Human Catalyst acceptance is pending; Intent/Change migration remains blocked on that review.",
      "text": "Review UI state survives actual frontend teardown/remount through acquireVsCodeApi getState/setState, scoped/versioned to the repository/project/draft/review/evidence revision. Tabs, filters/search, disclosures and scroll positions restore where valid, while incompatible/corrupt state resets safely and never acts as review authority. Dense responsive/theme/keyboard/CSP/browser and host/native reuse regressions, typechecks, build and a locally installable VSIX pass; stop for human Review-view acceptance before touching Change or Intent.",
      "verifiedBy": "262 unit tests, TypeScript, real production-bundle Chromium reload, native fixtures/demo hashing and VSIX verification"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8sjd7cyv9exdcr5k527h6tm-constraint-1",
      "@type": "Constraint",
      "text": "Use one existing build pipeline, packaged local assets and restrictive CSP; no CDN/dev server in the VSIX, unsafe-inline/eval, raw HTML injection or generic native/path bridge. Keep raw native/stored JSON host-side and authoritative; persisted UI state contains only bounded presentation values and cannot confer approval/freshness. Preserve current dense reviewer hierarchy, exact evidence/UID reuse and trust/owner/revision guards. Do not migrate the next view until the user reviews this one."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8sjd7cyv9exdcr5k527h6tm-scope-in-1",
      "@type": "ScopeItem",
      "text": "Shared React UI/token/bridge/state groundwork used by Review, the Review frontend and host shell, required declared dependencies and existing Bun build integration, tests/docs/local package metadata. Necessary dependency installation may reconcile the known stale installed tree, with lifecycle scripts disabled and lockfile changes attributable to declared packages."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8sjd7cyv9exdcr5k527h6tm-scope-out-1",
      "@type": "ScopeItem",
      "text": "Intent/CodeMirror or Change/ledger/graph migration, producer/nodeatomic/native contracts or installation, reviewer grants, record/publish/approve/sign operations, automatic evidence refresh, deleting/merging review records, public publication or automatic Catalyst installation. React Flow will be integrated with the graph-view migration, not added as unused Review rendering machinery."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8SJD7CYV9EXDCR5K527H6TM-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-1"
      ],
      "taskStatus": "done",
      "text": "Introduce shared presentation DTO/message/state primitives and themed UI controls, add a dedicated Review React entry/build, and port the existing reviewer panels without changing the other two views or native contracts.",
      "touchesFile": [
        "src/shared/review.ts",
        "src/atomic/reviewPanel.ts",
        "webview/src/review/ReviewApp.tsx",
        "webview/src/ui",
        "scripts/build-review.mjs"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8SJD7CYV9EXDCR5K527H6TM-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8SJD7CYV9EXDCR5K527H6TM-ac-2"
      ],
      "taskStatus": "done",
      "text": "Replace template-specific tests with React/bridge/state tests and real built-browser remount coverage; retain dense native report, safe actions and exact evidence/export checks. Build a distinguishable local VSIX and pause for human evaluation.",
      "touchesFile": [
        "scripts/atomicReviewBrowserSmoke.mjs",
        "scripts/atomicReviewHostSmoke.mjs",
        "scripts/atomicReviewDashboard.test.mjs",
        "package.json"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::15",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2yRFwTu1uFv1nJkVTamn7jqxMDQSmTXa4xWEtAuvzihzUqeFq7fk4dTivo2mLXcoEiNwNVuvKyBSLUhqeGwusLQJ",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Migrate Review to React and shared themed controls with persisted UI state",
  "view": "brave-field-51dd",
  "why": "The user approved a shared React/TypeScript, themed VSCode Elements/Codicons and Tailwind foundation for Intent, Review and Change, with one view migrated at a time and a human review gate between them. Migrate Review first, replacing the growing HTML-string/manual-listener application with reusable components and explicit persisted UI state, while preserving the dense reviewer workflow and native review/evidence authority."
}
