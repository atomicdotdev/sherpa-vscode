---
intentId: CATA::continuouslee::48
sourceContentHash: blake3:2fdf27fb318df627a766267fae52543f7012ebcf3c3af2d84f018157498707b3
entry_type: attestation
content_hash: 5KXPGRXUJI6KKR266ZA2ITFRPLTA5IQBPSUZB7AL2EHLWR4XMYSA
created_at: 2026-12-21T20:00:56.348710+00:00
updated_at: 2026-12-21T20:00:56.348710+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MAD2RHHBKZZ7ZG4KWCSSC0JP",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a0840d1ee5cd9da7a3ce76ddc6ea69a5b2bc001cc14fa608c5af238b801d06be",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Scaled .atomic-ticket typography cleanly in webview/src/styles.css (15px base, clamp(24px, 2.4vw, 32px) hero h1, 26px progress count, 15px card titles, 14.5px prose & editor text, 13-13.5px buttons/links/evidence/sidebar values, 11.5px kickers/pills/selects, 330px sidebar) with zero wrapping glitches or overflow.",
      "text": "`webview/src/styles.css` scales `.atomic-ticket` typography up cleanly (`15px` base, `clamp(24px, 2.4vw, 32px)` hero title, `26px` hero progress count, `15px` card titles, `14.5px` prose & editor text, `13px–13.5px` buttons/links/evidence/sidebar values, `11.5px` kickers/pills/selects) without causing wrapping glitches or horizontal overflow.",
      "verifiedBy": "webview/src/styles.css & Chromium screenshot of train-tracks TRAI::continuouslee::2"
    },
    {
      "@id": "urn:atomic:ac:01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Live Chromium screenshot of TRAI::continuouslee::2 confirmed comfortable readability and crisp alignment across Hero, cards, disclosures, and sidebar; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed.",
      "text": "Live Chromium screenshot of `TRAI::continuouslee::2` confirms balanced readability, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01mad2rhhbkzz7zg4kwcssc0jp-constraint-1",
      "@type": "Constraint",
      "text": "Keep WCAG AA >= 4.5 contrast, zero horizontal overflow, and crisp sidebar alignment (`320px` sidebar width to comfortably accommodate slightly larger values)."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01mad2rhhbkzz7zg4kwcssc0jp-scope-in-1",
      "@type": "ScopeItem",
      "text": "Typography scaling inside `.atomic-ticket` rules in `webview/src/styles.css`, live visual verification, tests, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01mad2rhhbkzz7zg4kwcssc0jp-scope-out-1",
      "@type": "ScopeItem",
      "text": "No structural DOM changes, no changes to Change webview or Review webview."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MAD2RHHBKZZ7ZG4KWCSSC0JP-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-1"
      ],
      "taskStatus": "done",
      "text": "Scale `.atomic-ticket` font sizes cleanly in `webview/src/styles.css`.",
      "touchesFile": [
        "webview/src/styles.css"
      ]
    },
    {
      "@id": "urn:atomic:task:01MAD2RHHBKZZ7ZG4KWCSSC0JP-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-2"
      ],
      "taskStatus": "done",
      "text": "Verify live Chromium screenshot of `TRAI::continuouslee::2`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicIntentView.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::48",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5oz7KRUwuRXQBHdBsSkiBFSxDyHmSv7DkZ84ahYEYzeDQ7b5tFHj6QegokUzteiqWZp37AyaSMkxhrk38ZuFDwHF",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Increase Intent and Review ticket webview typography scale to match Change and Review webviews",
  "view": "feral-truth-0d57",
  "why": "Typography in the Intent and Review ticket webview (`webview/src/styles.css` `.atomic-ticket`) currently renders slightly smaller than the Change and Review webviews across card headers, prose, pills, buttons, pinned evidence, and sidebar metadata. Increasing the ticket typography scale harmoniously brings visual reading comfort and exact parity across all three webviews."
}
