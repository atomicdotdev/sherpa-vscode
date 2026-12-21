---
intentId: CATA::continuouslee::47
sourceContentHash: blake3:0ef4134ef7ddf5c4e9f6716e5ba673ce3315bc0af9846690ccc2a2c308d44ccb
entry_type: attestation
content_hash: YN5QIR6R5XHA23D4CTSRCFURHE3IAWD4D5FMFYDBO5YVUCJ2BEHQ
created_at: 2026-12-21T19:47:23.564714+00:00
updated_at: 2026-12-21T19:47:23.564714+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAD231MDYQ4SWKHKJJNC81B7",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:520b4863eb9cf65dde64de9f1e3e7a388eb7e92d18f33dbcf8ec86c381d4e16e",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "buildFileModels in webview/src/whatChangedWorkspace.ts falls back to non-directory .vault/ file paths when codePaths is empty, rendering FILES [1] ('vault file · +71 -0'), RECORDED DIFF + Open in editor, and inline UNIFIED FILE DIFF while omitting code anti-slop triage and hiding legacy .changed-card.",
      "text": "When a change has `fileAnalysis` or `fileDiffs` and zero non-vault code paths, `webview/src/whatChangedWorkspace.ts` falls back to non-directory `.vault/` file paths (`fileDiffs` / `diffPaths` / `affectedPaths`), renders them in the 2-column `FILES` sidebar + `RECORDED DIFF` + `UNIFIED FILE DIFF` workspace with a truthful vault-file note (instead of claiming code anti-slop checks ran), and keeps the legacy `.changed-card` hidden.",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs & Chromium screenshot of train-tracks WMBKGFGIBCUE"
    },
    {
      "@id": "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Changes touching non-vault code paths continue showing only code paths, and synthetic test fixtures without fileAnalysis/fileDiffs keep legacy fallback intact.",
      "text": "Changes that DO touch non-vault code files continue showing only non-vault code files in the `What changed` workspace, and synthetic test fixtures lacking both `fileAnalysis` and `fileDiffs` continue preserving legacy fallback behavior.",
      "verifiedBy": "npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph"
    },
    {
      "@id": "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added vault-only workspace unit test in scripts/atomicChangeDashboard.test.mjs (10/10 passing), verified live Chromium screenshot of WMBKGFGIBCUE on /Users/leefaus/Projects/train-tracks, and all 7 verification gates + universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "`scripts/atomicChangeDashboard.test.mjs` covers vault-only changes in the 2-column workspace, live Chromium screenshot of `WMBKGFGIBCUE` on `/Users/leefaus/Projects/train-tracks` confirms the new workspace renders cleanly, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mad231mdyq4swkhkjjnc81b7-constraint-1",
      "@type": "Constraint",
      "text": "Never claim automated anti-slop code checks ran on `.vault/` metadata files; render vault file paths and diff lines strictly via `textContent`."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mad231mdyq4swkhkjjnc81b7-scope-in-1",
      "@type": "ScopeItem",
      "text": "Vault-only fallback inside `webview/src/whatChangedWorkspace.ts`, unit test in `scripts/atomicChangeDashboard.test.mjs`, live screenshot verification on `WMBKGFGIBCUE`, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mad231mdyq4swkhkjjnc81b7-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to Review webview, Intent Ticket webview, or host RPC/diff loading."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAD231MDYQ4SWKHKJJNC81B7-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-1",
        "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update `buildFileModels` and triage rendering in `webview/src/whatChangedWorkspace.ts` to support vault-only changes cleanly without mixing `.vault/` files into code changes.",
      "touchesFile": [
        "webview/src/whatChangedWorkspace.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAD231MDYQ4SWKHKJJNC81B7-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD231MDYQ4SWKHKJJNC81B7-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add vault-only workspace coverage in `scripts/atomicChangeDashboard.test.mjs`, verify live Chromium screenshot of `WMBKGFGIBCUE`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::47",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3uPXKGePdLPAEB5jrmURY887woBSMbAHK2vmQHXBbwToKJvEvpGHAEKk6cZWP4vcYCbEmVEADHXkekeDqD3gUmkt",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Render vault-only changes in the new 2-column What changed workspace instead of falling back to legacy view",
  "view": "feral-truth-0d57",
  "why": "When a recorded change only touches `.vault/` files (such as `WMBKGFGIBCUE` recording a review intent in `.vault/intents/01M9XXZED22Z122VBV5YDPQJJH/intent.md`), `buildFileModels` in `webview/src/whatChangedWorkspace.ts` filters out all `.vault/` paths, producing 0 models and causing `renderWhatChangedWorkspace` to return `false`—which drops the user back into the deprecated legacy file list + Blast Radius view. Falling back to `.vault/` file paths inside `buildFileModels` when a change has no code paths keeps every real change in the modern 2-column `What changed` workspace with inline unified diff."
}
