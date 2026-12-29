---
intentId: CATA::continuouslee::59
sourceContentHash: blake3:994bba2258ffce28172043349230b73237a85ed062944fba1de536c8bed55176
entry_type: attestation
content_hash: GRUFRYNRNBJGPDPCY2MQTS74KX5VMMDIPAAK2CUUTKGW5UMKNSJA
created_at: 2026-12-24T21:52:29.932420+00:00
updated_at: 2026-12-24T21:52:29.932420+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAMZ5J17CHZJV5RD69R9F2GB",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:bf0279ad8834d92df1e3d63160e97d65d51823f6cdb1801fff268ec768c6003a",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "212/212 tests pass including new FindSourceReviews, signed view-snapshot fallback, drift banner, and SourceReviewOpening.preview({ fresh }) tests; full-stack E2E against rebuilt libatomic + nodeatomic passed",
      "text": "`src/atomic/sourceReview.ts` prefers `client.findSourceReviews` when available (with backward-compatible fallback matching verified signed `done` view-snapshot reviews whose `subject.members` includes `pair.change`), derives `isViewReview` from the retained subject itself while verifying membership coverage for change-level pairs, emits accurate warnings without falsely claiming missing `plan_id`, surfaces `currently_applicable === false` drift status from `FindSourceReviews` / `existingReview`, and forwards `{ fresh }` through `SourceReviewOpening.preview`.",
      "verifiedBy": "npm run typecheck && npm run test:atomic + full-stack E2E"
    },
    {
      "@id": "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "openReviewForChange displays retained signed reviews with explicit human-confirmed Start fresh review action on drift; openReviewForIntent opens view-snapshot reviews via governed-change discovery or direct stored display; webview and extension bundle cleanly",
      "text": "`src/atomic/sourceControl.ts` and the review surface display retained signed reviews (including signed view-snapshot reviews and drifted `currently_applicable === false` reviews) instead of throwing \"no retained review matches this exact change\", offer an explicit human-confirmed \"Start fresh review\" action (`preview(..., { fresh: true })` → `openReview`) when coverage drifted, and open view-snapshot reviews from `openReviewForIntent` instead of reporting no review found.",
      "verifiedBy": "npm run typecheck && bun run build:extension:review && bun run build:extension:main + full-stack E2E"
    },
    {
      "@id": "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "tsc --noEmit passed across root, webview, and netlify tsconfigs; 212/212 tests across 18 files passed",
      "text": "TypeScript typechecking (`npm run typecheck`) and Atomic source-review tests (`bun test scripts/atomicSourceReview.test.mjs ...`, including new tests for `FindSourceReviews`, signed view-snapshot fallback, drift applicability, and `fresh: true` preview/open) pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mamz5j17chzjv5rd69r9f2gb-constraint-1",
      "@type": "Constraint",
      "text": "Keep opaque `VersionedBytes` intact across preview/open; never rewrite or re-sign historical signed reviews; require explicit human modal confirmation before calling `openReview` for a fresh review; keep typecheck compatible with both older and rebuilt `@atomicdotdev/nodeatomic` runtimes."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mamz5j17chzjv5rd69r9f2gb-scope-in-1",
      "@type": "ScopeItem",
      "text": "Source review lookup, subject projection, fresh-review preview/open flow, `openReviewForChange` / `openReviewForIntent` handling, review webview drift/fresh action display, and unit/smoke tests in `sherpa-vscode`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mamz5j17chzjv5rd69r9f2gb-scope-out-1",
      "@type": "ScopeItem",
      "text": "Modifying unrelated pre-existing working-copy changes in `sherpa-vscode` (`package.json`, `README.md`, `CHANGELOG.md`, `webview/src/review/SourceReviewAnalysis.tsx`, `CallFlowGraph.tsx`, `review.css`, etc.), publishing a VSIX, or mutating signed review documents in place."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAMZ5J17CHZJV5RD69R9F2GB-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-1"
      ],
      "taskStatus": "done",
      "text": "Update `src/atomic/sourceReview.ts` and `src/shared/review.ts` to adopt `FindSourceReviews`, backward-compatible signed view-snapshot matching, subject-driven `isViewReview`, drift applicability metadata/banners, and `{ fresh }` forwarding in `SourceReviewOpening.preview`.",
      "touchesFile": [
        "src/atomic/sourceReview.ts",
        "src/shared/review.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAMZ5J17CHZJV5RD69R9F2GB-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `src/atomic/sourceControl.ts` and `webview/src/review/SourceReviewSurface.tsx` to display retained signed reviews with drift notice + explicit human-confirmed \"Start fresh review\" action, and support view-snapshot reviews in `openReviewForIntent`.",
      "touchesFile": [
        "src/atomic/sourceControl.ts",
        "webview/src/review/SourceReviewSurface.tsx"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAMZ5J17CHZJV5RD69R9F2GB-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAMZ5J17CHZJV5RD69R9F2GB-ac-3"
      ],
      "taskStatus": "done",
      "text": "Extend `scripts/sourceReviewFixture.mjs` and `scripts/atomicSourceReview.test.mjs` and verify typecheck and unit/native tests.",
      "touchesFile": [
        "scripts/sourceReviewFixture.mjs",
        "scripts/atomicSourceReview.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::59",
  "kind": "bug",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5X9NgddCjBMkECUNw9npFteKSGEz3omZR39BxAuUzBAFpGSL2815SmSTWuktccSfhfEBDXjpxVFZTYVni5jazKSR",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Adopt FindSourceReviews, signed view-snapshot matching, and fresh review flow",
  "view": "feral-truth-0d57",
  "why": "When opening a governed change whose source intent was signed `done` via a historical view-snapshot review, Sherpa currently rejects the retained view-snapshot subject during change-level lookup and throws \"The source intent is done, but no retained review matches this exact change\", and `openReviewForIntent` ignores view-snapshot reviews altogether. Sherpa also has no client path to call Atomic's shared `FindSourceReviews` RPC, display post-drift applicability status, or explicitly start a fresh review (`fresh: true`) after recorded content drift without rewriting historical signed reviews."
}
