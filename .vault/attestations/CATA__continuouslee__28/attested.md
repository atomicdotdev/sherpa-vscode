---
intentId: CATA::continuouslee::28
sourceContentHash: blake3:4c3001593d4491c7d802677fffbce880a6094ec66cc636a07ee0426fef230bdb
entry_type: attestation
content_hash: M6ERINFDVAL7HNBFMG3P7MCU52ZMHLKEGQBMILFAVDJHM3PENFHA
created_at: 2026-12-18T04:44:52.082752+00:00
updated_at: 2026-12-18T04:44:52.082752+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3QBXD03MYPJKWZWFTGF3HC",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:d3f3c6833d57fa60cc538fc15dded22057e88ad9f220742673c8e995e9685d71",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "AtomicDiffEditor.highlight applies only a 3px left border rail (borderWidth '0 0 0 3px', #ff0a8c, overview ruler) with zero backgroundColor and zero top/bottom borders, plus a single start-line end-of-line tag (● L<start>–<end>).",
      "text": "`AtomicDiffEditor.highlight` uses zero background wash and zero horizontal top/bottom borders: it applies only a continuous `3px` vertical left border rail (`0 0 0 3px solid #ff0a8c`, plus `#ff0a8c` overview ruler mark) over `startLine..endLine`, plus a single clean end-of-line `after` tag on `startLine` (`● L<start>–<end>` or `● L<start>`), leaving code text and syntax highlighting completely unobstructed.",
      "verifiedBy": "npm run typecheck & bun scripts/atomicDiffHostSmoke.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "AtomicDiffEditor.open detects addedSingleView (!workingFile && line !== undefined && diff.before === '' && diff.after !== '') and opens the recorded after snapshot directly via showTextDocument while modified/deleted files and non-jump diffs remain side-by-side vscode.diff.",
      "text": "When jumping to a line in a newly added recorded file (`diff.before === '' && diff.after !== ''`), `AtomicDiffEditor.change` opens the recorded `after` document directly via `vscode.window.showTextDocument` (eliminating the empty striped left pane and full-file hazy green diff wash), while modified/deleted files still open in side-by-side `vscode.diff`.",
      "verifiedBy": "bun scripts/atomicDiffHostSmoke.mjs & npm run typecheck"
    },
    {
      "@id": "urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All gates passed (208/208 Atomic tests, native diff host smoke, Chromium browser smoke, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "`npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` pass cleanly and output an updated `releases/atomic-sherpa-0.2.0.vsix`.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun scripts/atomicDiffHostSmoke.mjs && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3qbxd03mypjkwzwftgf3hc-constraint-1",
      "@type": "Constraint",
      "text": "Never paint a background wash or top/bottom borders across multi-line ranges; dispose all `TextEditorDecorationType` instances on `AtomicDiffEditor.dispose()`."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3qbxd03mypjkwzwftgf3hc-scope-in-1",
      "@type": "ScopeItem",
      "text": "`src/atomic/diffEditor.ts` focus decoration styling and direct read-only view for newly added files on review line jump, plus VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3qbxd03mypjkwzwftgf3hc-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `workingCopy` diffs, webview CSS, or non-jump graph diff behavior (when `line` is undefined, `change()` still opens `vscode.diff` as before)."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3QBXD03MYPJKWZWFTGF3HC-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-1"
      ],
      "taskStatus": "done",
      "text": "Replace the whole-line background/top-bottom border decoration in `src/atomic/diffEditor.ts` with a clean `0 0 0 3px` vertical left rail decoration plus a single start-line end-of-line badge (`● L…`) and clean disposal.",
      "touchesFile": [
        "src/atomic/diffEditor.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3QBXD03MYPJKWZWFTGF3HC-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3QBXD03MYPJKWZWFTGF3HC-ac-2"
      ],
      "taskStatus": "done",
      "text": "Open newly added recorded files (`!diff.before && !!diff.after`) directly via `vscode.window.showTextDocument` on line jump in `src/atomic/diffEditor.ts` so reviewers see clean syntax highlighting without a full-file green diff wash.",
      "touchesFile": [
        "src/atomic/diffEditor.ts"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::28",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "zJJm6b8EQZcZE89VHU3nA3q8yYHoL1ZN9icpncAK5W4ojgwgGRRB51sanG9tLfsev7eKabKfqJPTp5yaGmQjhnNw",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Replace noisy pink line wash with clean left rail and direct view for added files",
  "view": "feral-truth-0d57",
  "why": "Applying a whole-line pink background wash and top/bottom border (`1px 0 1px 4px`) to every line of a multi-line function draws horizontal stripes across every line and blends with VS Code's green diff background into unreadable muddy haze. Similarly, opening a newly added file (empty `before`) inside `vscode.diff` paints the entire file hazy green next to an empty striped left pane. Opening added files directly as a clean read-only recorded document and marking jumped ranges with only a sleek 3px vertical left rail plus a subtle end-of-line tag on the start line keeps syntax highlighting 100% crisp and readable."
}
