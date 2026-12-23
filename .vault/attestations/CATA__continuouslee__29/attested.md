---
intentId: CATA::continuouslee::29
sourceContentHash: blake3:dde3035e124d3407bc320c7f824f06f633ff517ca548db0212a5178b556615f6
entry_type: attestation
content_hash: LQAS27L57VSQI6REXYNX72JGA2ABOK7R7XWXGPY6QJSQRBNKFGQQ
created_at: 2026-12-18T04:59:31.507260+00:00
updated_at: 2026-12-18T04:59:31.507260+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3R4GQP2S3RH9QEHEJCWKKH",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:0b5e44f83e5b0b733b479ef3ab469a7a971be2110eb26a902d06eb36da1493c0",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "openReviewLocation verifies lstat/realpath containment and exact UTF-8 equality with diff.after, passing vscode.Uri.file(canonical) to AtomicDiffEditor.change so modified files open native vscode.diff(before, file://) and added files open file:// directly, falling back to atomic-diff:// when disk differs.",
      "text": "When `openReviewLocation` in `src/atomic/sourceControl.ts` opens a recorded file diff whose realpath-verified workspace file matches `diff.after` byte-for-byte, `AtomicDiffEditor.change` binds the real `file://` workspace URI on the right pane of `vscode.diff` (or opens it directly via `showTextDocument` for newly added files where `diff.before === ''`), restoring native Cmd-click Go to Definition and language-server support. When disk bytes differ or the file is absent, it safely falls back to the immutable `atomic-diff://` snapshot.",
      "verifiedBy": "npm run typecheck & bun scripts/atomicDiffHostSmoke.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All TextEditorDecorationType instances removed from AtomicDiffEditor; reveal() sets native vscode.Selection and calls revealRange(range, InCenter).",
      "text": "All custom pink `TextEditorDecorationType` overlays/rails/tags are removed from `src/atomic/diffEditor.ts`; jumped locations rely solely on VS Code's native selection and centered `revealRange` so diffs look and behave like native VS Code diffs.",
      "verifiedBy": "src/atomic/diffEditor.ts inspection & npm run typecheck"
    },
    {
      "@id": "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All gates passed (208/208 Atomic tests, native diff host smoke, Chromium browser smoke, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `bun scripts/atomicDiffHostSmoke.mjs`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass cleanly.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun scripts/atomicDiffHostSmoke.mjs && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3r4gqp2s3rh9qehejcwkkh-constraint-1",
      "@type": "Constraint",
      "text": "Only pass a workspace `file://` URI as the recorded `after` pane when the file passes `lstat` (regular, non-symlink), `realpath` containment inside `owner.session.root`, and exact UTF-8 equality with `diff.after`."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3r4gqp2s3rh9qehejcwkkh-scope-in-1",
      "@type": "ScopeItem",
      "text": "Native `file://` right-pane binding when recorded bytes match workspace in `src/atomic/sourceControl.ts` and `src/atomic/diffEditor.ts`, removal of custom pink decorations, verification, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3r4gqp2s3rh9qehejcwkkh-scope-out-1",
      "@type": "ScopeItem",
      "text": "No mutation of user `settings.json` / `workbench.colorCustomizations`; no substitution of unverified or diverged working-copy bytes for historical recorded snapshots."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3R4GQP2S3RH9QEHEJCWKKH-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-1"
      ],
      "taskStatus": "done",
      "text": "Update `openReviewLocation` in `src/atomic/sourceControl.ts` to resolve and byte-verify the workspace file against `diff.after` and pass its `vscode.Uri` to `AtomicDiffEditor.change`.",
      "touchesFile": [
        "src/atomic/sourceControl.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3R4GQP2S3RH9QEHEJCWKKH-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3R4GQP2S3RH9QEHEJCWKKH-ac-2"
      ],
      "taskStatus": "done",
      "text": "Remove custom pink decorations from `src/atomic/diffEditor.ts`, support passing the verified `workingFile` URI on `change()`, open newly added files directly with `showTextDocument`, and reveal the native selection centered in view.",
      "touchesFile": [
        "src/atomic/diffEditor.ts"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::29",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z2piJ3Yb3oqTok4RxrasPNm8diGez5L7ccsc88g9gQELpR5a2mEappM1efMHCiic1ABSEZ9pRzRPLfMihuacJAaHh",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Use native file URI for review diff/editor jumps when recorded bytes match workspace",
  "view": "feral-truth-0d57",
  "why": "Opening both sides of a review diff as virtual `atomic-diff://` URIs prevents TypeScript, Rust, and other language servers from attaching to the right pane, breaking native VS Code IDE features like Cmd-click Go to Definition, hover types, and Find References. Additionally, custom pink editor decorations fight VS Code's native diff styling. Using the real `file://` workspace URI on the right pane whenever on-disk bytes match the recorded `after` bytes (and opening newly added files directly as real `file://` documents) restores 100% native VS Code diff and IDE behavior without sacrificing recorded-evidence integrity."
}
