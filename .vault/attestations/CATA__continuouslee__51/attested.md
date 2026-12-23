---
intentId: CATA::continuouslee::51
sourceContentHash: blake3:fb8f6b7af8dfdb99b2b97e7d417bdfe627ca36bca941570e8dfdb7c9cd4bb2e9
entry_type: attestation
content_hash: WJJN3M7DCSK4RL2XQESTQR746VRTONJAQUQLAI7PKFEX5ASRMRKA
created_at: 2026-12-22T16:12:02.294137+00:00
updated_at: 2026-12-22T16:12:02.294137+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAF7YMM3QMFTAPB8XJ4SS1NN",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:bcdf33fa7459aceeab68e64d05db2ba472de8b1ccbf5952617ea05726fca9eed",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "src/atomic/sourceReview.ts keeps reviewSources strict (plans only), adds associatedReviewSources reading non-review associatedIntents, extends SourcePair with selectionKind?: 'change' | 'view', accepts both schema_version 2 and 3 native reports, projects report.view_snapshot through sourceReviewAnalysis (with conformance.intents intentCard fallback in src/atomic/sourceReviewAnalysis.ts), and prepends a truthful warning disclaiming change authorship.",
      "text": "`src/atomic/sourceReview.ts` keeps `reviewSources` strict (governing `plans` only), adds `associatedReviewSources(client, bytes)` reading non-review `associatedIntents`, extends `SourcePair` with optional `selectionKind?: 'change' | 'view'`, and updates `subjectPair`, `projectSubject`, `readStored`, and `SourceReviewOpening.preview` to validate and project native `selection.kind === 'view'` subjects (`prepareSourceReview(pair.sourceId)` without `{ change }`, projecting `report.view_snapshot` via `sourceReviewAnalysis` and adding a truthful warning that no change-level authorship is claimed).",
      "verifiedBy": "npm run test:atomic & live verification on ~/Runnables/workshop/demo-5"
    },
    {
      "@id": "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "openReviewForChange catches missing recorded governing plan_id, checks associatedReviewSources, prompts with an explicit modal/quick-pick confirming a view-snapshot review without claiming change authorship, and preserves selectionKind through preview and beginReview.",
      "text": "`src/atomic/sourceControl.ts` handles missing recorded governing `plan_id` in `openReviewForChange` by checking `associatedReviewSources`, asking the user with an explicit confirmation prompt to open a recorded view-snapshot review for the associated intent (without claiming change authorship), and launching the full Atomic Review webview when confirmed.",
      "verifiedBy": "npm run typecheck & src/atomic/sourceControl.ts"
    },
    {
      "@id": "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live test on ~/Runnables/workshop/demo-5 (BYBAXEQHTV6C / DEMO::continuouslee::1) verified strict reviewSources rejection, associatedReviewSources resolution, SourceReviewOpening.preview (schema_version 3 view_snapshot), and strict reviewDisplay projection ('Build a hello world TypeScript CLI', 2 criteria, 60 checks); scripts/atomicSourceReview.test.mjs added full coverage (209/209 Atomic tests pass) and universal VSIX releases/atomic-sherpa-0.2.0.vsix verified.",
      "text": "Live verification against `/Users/leefaus/Runnables/workshop/demo-5` (`BYBAXEQHTV6C` / `DEMO::continuouslee::1`) confirms `associatedReviewSources` + `SourceReviewOpening.preview` + `reviewDisplay` project cleanly without error; `scripts/atomicSourceReview.test.mjs` covers both strict `reviewSources` and explicit view-snapshot fallback; and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01maf7ymm3qmftapb8xj4ss1nn-constraint-1",
      "@type": "Constraint",
      "text": "Never silently fall back from a change review to a view-snapshot review without explicit user confirmation; never alter `reviewSources` return behavior when `context.plans` is empty; keep `prepareSourceReview(sourceId)` strictly pinned to the exact view snapshot returned by native Atomic."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01maf7ymm3qmftapb8xj4ss1nn-scope-in-1",
      "@type": "ScopeItem",
      "text": "Explicit view-snapshot source review projection in `src/atomic/sourceReview.ts`, human-confirmed fallback prompt in `src/atomic/sourceControl.ts`, unit tests in `scripts/atomicSourceReview.test.mjs`, live verification on `demo-5`, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01maf7ymm3qmftapb8xj4ss1nn-scope-out-1",
      "@type": "ScopeItem",
      "text": "No relaxation of `reviewSources` governance checks, no fabrication of change authorship, and no modifications to `~/Runnables/workshop/demo-5` or Cursor hooks."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAF7YMM3QMFTAPB8XJ4SS1NN-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-1"
      ],
      "taskStatus": "done",
      "text": "Add `associatedReviewSources` and optional `selectionKind?: 'change' | 'view'` support across `sourcePair`, `subjectPair`, `projectSubject`, `readStored`, and `SourceReviewOpening` in `src/atomic/sourceReview.ts`, plus `schema_version` 3 and `view_snapshot.conformance.intents` support in `src/atomic/sourceReviewAnalysis.ts`.",
      "touchesFile": [
        "src/atomic/sourceReview.ts",
        "src/atomic/sourceReviewAnalysis.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAF7YMM3QMFTAPB8XJ4SS1NN-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-2"
      ],
      "taskStatus": "done",
      "text": "Wire the explicit human-confirmed view-snapshot review fallback when `reviewSources` finds no recorded governing intent in `src/atomic/sourceControl.ts`.",
      "touchesFile": [
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAF7YMM3QMFTAPB8XJ4SS1NN-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAF7YMM3QMFTAPB8XJ4SS1NN-ac-3"
      ],
      "taskStatus": "done",
      "text": "Verify live against `/Users/leefaus/Runnables/workshop/demo-5`, add unit tests to `scripts/atomicSourceReview.test.mjs`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicSourceReview.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::51",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2Jgw1PMrA96YNk6oJcMyRkvk5qYpaQooU2nD9Nth6YoMAWjCfAMkxTDdEATGEjeS3uvK2A6nmUUnw48CpKJ7JwX3",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Support explicit view-snapshot source review fallback when a change has no recorded governing plan_id",
  "view": "feral-truth-0d57",
  "why": "When a change is recorded outside an intent-bound turn (for example, a Cursor agent turn like `BYBAXEQHTV6C` in `~/Runnables/workshop/demo-5` where `plan_id` is `null` even though `.vault/intents/<uid>/intent.md` was created in that change), clicking `Run review` fails with a dead-end error (`Source review: this change has no resolved recorded governing source intent; shared paths do not establish a review subject`). Native Atomic explicitly supports reviewing the associated intent against its recorded view snapshot (`prepareSourceReview(sourceId)` without `{ change }`) without claiming false change authorship. Surfacing an explicit human confirmation fallback to open that recorded view-snapshot review unblocks reviewers while strictly preserving governance truthfulness."
}
