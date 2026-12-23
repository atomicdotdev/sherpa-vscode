---
intentId: CATA::continuouslee::55
sourceContentHash: blake3:720fb34944f281a0f49ef56ebdffd5a62db8b508cb3605166231a696ab16ebd2
entry_type: attestation
content_hash: T2QONO4E5RUCQ357VJPY7LMRYSDLCKB4ADTXVNBUHNYRE73T7VBQ
created_at: 2026-12-22T20:11:50.549219+00:00
updated_at: 2026-12-22T20:11:50.549219+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAFNTQERGCHMRGF5Y3JCB1VZ",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0817be56d7a0ae8336d5c92e092cf3d9e9773096c5a15fce6698ff3f9ed9fd35",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Registered sherpaAtomic.reviewView ('Atomic: Review View Snapshot', shortTitle 'Review View') in package.json contributes.commands and bound it in view/item/context strictly to 'view == sherpaAtomic.repository && viewItem == atomicDraftView', keeping sherpaAtomic.reviewChange scoped to 'viewItem == atomicChange'.",
      "text": "`package.json` registers `sherpaAtomic.reviewView` (\"Atomic: Review View Snapshot\", shortTitle \"Review View\") in `contributes.commands` and adds it to `view/item/context` exclusively when `view == sherpaAtomic.repository && viewItem == atomicDraftView`, keeping `sherpaAtomic.reviewChange` scoped to `viewItem == atomicChange`.",
      "verifiedBy": "bun scripts/atomicReviewHostSmoke.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Implemented openReviewForView and registered sherpaAtomic.reviewView in src/atomic/sourceControl.ts with workspace trust, owner validity, atomicDraftView selection guard, and requireReviewSupport() gating; opens read-only Atomic Draft Review webview via readDraftViewReview without mutating the vault or creating a review intent.",
      "text": "`src/atomic/sourceControl.ts` registers `sherpaAtomic.reviewView`, enforces workspace trust, owner validity, `atomicDraftView` node selection, and `client.requireReviewSupport()`, runs `readDraftViewReview(owner.session.client, viewName)` inside `withProgress` + `owner.session.run`, and opens the read-only `Atomic Draft Review: <view>` webview via `this.reviews.show(snapshot, valid, { ownerKey: owner.session.root })` without mutating the vault, switching views, or creating a review intent.",
      "verifiedBy": "bun scripts/atomicReviewHostSmoke.mjs & live demo-5 readDraftViewReview screenshot"
    },
    {
      "@id": "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated scripts/atomicReviewHostSmoke.mjs and passed npm run typecheck, npm run test:atomic (210 pass), bun scripts/atomicReviewHostSmoke.mjs, npm run test:atomic:review:browser, npm run package:vsix, and npm run verify:vsix.",
      "text": "`scripts/atomicReviewHostSmoke.mjs` verifies `sherpaAtomic.reviewView` registration, `viewItem == atomicDraftView` manifest binding, rejection of non-draft nodes (`atomicSharedView`/`atomicChange`), runtime capability gating, and read-only view snapshot opening + JSON export; `npm run typecheck`, `npm run test:atomic`, `bun scripts/atomicReviewHostSmoke.mjs`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "Full test suite, host & browser smoke, and VSIX verify"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mafntqergchmrgf5y3jcb1vz-constraint-1",
      "@type": "Constraint",
      "text": "Strictly read-only: must never call `openReview`, `views.switch`, `record`, or create any vault files; must enforce workspace trust, owner validity, and `requireReviewSupport()` before probing or showing progress."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mafntqergchmrgf5y3jcb1vz-scope-in-1",
      "@type": "ScopeItem",
      "text": "Right-click `Review View Snapshot` command/menu on `atomicDraftView` nodes in Atomic History & Views, read-only `readDraftViewReview` host wiring, host smoke tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mafntqergchmrgf5y3jcb1vz-scope-out-1",
      "@type": "ScopeItem",
      "text": "No creation of view-wide review intents, no approval mutations, no changes to `sherpaAtomic.reviewChange` or shared-view admission rules (`view_scope === 'draft'`)."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAFNTQERGCHMRGF5Y3JCB1VZ-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add `sherpaAtomic.reviewView` command and `view/item/context` menu binding for `viewItem == atomicDraftView` in `package.json`.",
      "touchesFile": [
        "package.json"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFNTQERGCHMRGF5Y3JCB1VZ-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-2"
      ],
      "taskStatus": "done",
      "text": "Implement `openReviewForView` and register `sherpaAtomic.reviewView` in `src/atomic/sourceControl.ts` using `readDraftViewReview` and `this.reviews.show`.",
      "touchesFile": [
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAFNTQERGCHMRGF5Y3JCB1VZ-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAFNTQERGCHMRGF5Y3JCB1VZ-ac-3"
      ],
      "taskStatus": "done",
      "text": "Update `scripts/atomicReviewHostSmoke.mjs` to test `sherpaAtomic.reviewView` end-to-end alongside `sherpaAtomic.reviewChange`, run all verification checks, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicReviewHostSmoke.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::55",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zQ3QYXTkiEygtw5N4eUp7ru942X4pkGLLzzNaJ9LugWm6jehwzJkLXzmNQizPG5FTHsggx9f7c4daSE1uqAw8Htg",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Add right-click Review View Snapshot action on draft views in Atomic History & Views",
  "view": "feral-truth-0d57",
  "why": "In Atomic VCS, each prompt/turn produces one intent and one change (reviewed individually via Review Change), but reviewers also need a single read-only review snapshot covering the entire set of changes, files, audits, metrics, and intents in a draft view. Wiring a right-click **Review View Snapshot** action (`sherpaAtomic.reviewView`) on `atomicDraftView` nodes in Atomic History & Views exposes the existing validated `readDraftViewReview` snapshot dashboard without creating view-wide review work or mutating the vault."
}
