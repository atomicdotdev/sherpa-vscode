---
intentId: CATA::continuouslee::69
sourceContentHash: blake3:55cc586529c9c61168c4341c9c2c47dd44518e2c1ff37a44d2fa0bdaa025dbf3
entry_type: attestation
content_hash: 277P6Z4H7FLA46WNMJTAST3LRMO34Q3KRWHZNWIEO2WQWM35KBNA
created_at: 2026-12-26T16:33:57.088526+00:00
updated_at: 2026-12-26T16:33:57.088526+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASJRNP3MB6Y25DZ1G57DQKJ",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:582542aa22f0228d4d95c671e9cecb8213cd0253691affa5c23293b75f6b0307",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Installed @pierre/diffs@1.7.3 and @pierre/trees@1.5.0 as devDependencies and declared them as optional peerDependencies in package.json; exported ./pierre (./dist/pierre.js) and imported pierre.css from styles.css.",
      "text": "`package.json` declares `@pierre/diffs` and `@pierre/trees` as optional `peerDependencies` (and `devDependencies` for local dev/build/testing) and exports `./pierre` (`./dist/pierre.js`) alongside `./styles.css` importing `pierre.css`.",
      "verifiedBy": "npm run build & package.json inspection"
    },
    {
      "@id": "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Created src/pierre.tsx and pierre.css exporting PierreFileTree, PierreDiffViewer, PierreFileViewer, PierreCodeWorkbench, and diffFileToFiles with live AtomicRoot data-theme synchronization (pierre-dark / pierre-light), dark-styled Shadow DOM tree search, Split/Unified/Wrap toggles, inline annotations, and SSR-safe fallback verified by renderToStaticMarkup.",
      "text": "`src/pierre.tsx` and `pierre.css` export `PierreFileTree`, `PierreDiffViewer`, `PierreFileViewer`, `PierreCodeWorkbench`, and `diffFileToFiles` with dark/light theme synchronization (`pierre-dark` / `pierre-light`), Split vs Unified diff mode toggle, inline diff annotations, virtualized folder tree with file search and change-status indicators, and SSR-safe rendering (`renderToStaticMarkup` never throws).",
      "verifiedBy": "npm test (tests/pierre.test.tsx) & Chromium dark/light screenshots"
    },
    {
      "@id": "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-3",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Added examples/pierreFiles.ts, Pierre code playground tab in examples/main.tsx, docs/pierre.md, README.md entry, tests/pierre.test.tsx, and Chromium checks in tests/browser.mjs; inspected au-pierre-dark2.png and au-pierre-light.png; all 54 tests, build, and browser suite passed.",
      "text": "The playground (`examples/main.tsx`) includes a dedicated `Pierre code` tab showcasing `PierreCodeWorkbench` (multi-folder file tree + split/unified Shiki diffs + annotations + file viewer), `docs/pierre.md` and `README.md` document usage, `tests/pierre.test.tsx` and `tests/browser.mjs` verify SSR, theme switching, file selection, and Split/Unified diff rendering in Chromium (visually confirmed via dark/light screenshots); `npm run build`, `npm test`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm run build && npm test (54 pass) && npm run test:browser & live screenshots"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masjrnp3mb6y25dz1g57dqkj-constraint-1",
      "@type": "Constraint",
      "text": "Keep `@pierre/diffs` and `@pierre/trees` optional peers so core `@atomicdotdev/ui-kit` still works in React-only consumers without installing Pierre; ensure SSR (`renderToStaticMarkup`) never crashes when `window`/`customElements` are absent; maintain zero document-level horizontal overflow across 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masjrnp3mb6y25dz1g57dqkj-scope-in-1",
      "@type": "ScopeItem",
      "text": "`@pierre/diffs` and `@pierre/trees` optional-peer integration (`@atomicdotdev/ui-kit/pierre`), playground `Pierre code` workbench, documentation, SSR/unit/Chromium verification in `/Users/leefaus/Runnables/design/atomic-ui-kit`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masjrnp3mb6y25dz1g57dqkj-scope-out-1",
      "@type": "ScopeItem",
      "text": "No removal of zero-dependency `src/code.tsx` (`DiffViewer` / `CodeReview` / `SyntaxHighlight` stay intact for zero-peer consumers and `json-render`), no changes to `sherpa-vscode`, and no live filesystem editing or git mutations."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASJRNP3MB6Y25DZ1G57DQKJ-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-1"
      ],
      "taskStatus": "done",
      "text": "Install `@pierre/diffs` and `@pierre/trees` in `/Users/leefaus/Runnables/design/atomic-ui-kit`, add optional `peerDependencies` and `./pierre` export in `package.json`, and inspect their exact React TypeScript exports.",
      "touchesFile": [
        "package.json"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASJRNP3MB6Y25DZ1G57DQKJ-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-2"
      ],
      "taskStatus": "done",
      "text": "Create `src/pierre.tsx` and `pierre.css` (imported from `styles.css`) implementing `PierreFileTree`, `PierreDiffViewer`, `PierreFileViewer`, `PierreCodeWorkbench`, and `diffFileToFiles` with Atomic `--au-*` chrome and automatic dark/light theme syncing.",
      "touchesFile": [
        "src/pierre.tsx",
        "pierre.css",
        "styles.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MASJRNP3MB6Y25DZ1G57DQKJ-3",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASJRNP3MB6Y25DZ1G57DQKJ-ac-3"
      ],
      "taskStatus": "done",
      "text": "Add the `Pierre code` showcase tab in `examples/main.tsx`, write `docs/pierre.md`, update `README.md`, add `tests/pierre.test.tsx` and Chromium checks in `tests/browser.mjs`, visually inspect dark & light screenshots, and verify `npm run build`, `npm test`, and `npm run test:browser`.",
      "touchesFile": [
        "examples/main.tsx",
        "docs/pierre.md",
        "tests/pierre.test.tsx",
        "tests/browser.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::69",
  "priority": "high",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z55viazNMSr2ddaKn6h6Tmu4YeAAe6BK9TpSFSHT88KhjrXv5iDxRaNp3yH1r6QufBRoGTqXwPJUkH1H4tAtnp9Pa",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Integrate Pierre OSS coding view libraries into atomic-ui-kit code components",
  "view": "feral-truth-0d57",
  "why": "The kit's hand-rolled `CodeReview` / `DiffViewer` covers basic annotated lines, but production coding views need Shiki multi-language syntax highlighting, split and unified diff layouts, intra-line word diffs, line annotations, and virtualized path-first file trees with search and git-status badges. Integrating Pierre's open-source `@pierre/diffs` and `@pierre/trees` behind a clean, theme-synced `@atomicdotdev/ui-kit/pierre` entry point delivers IDE-grade coding views while keeping core `@atomicdotdev/ui-kit` optional-peer clean."
}
