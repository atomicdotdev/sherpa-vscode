---
intentId: CATA::continuouslee::12
sourceContentHash: blake3:30c4c9eb17515dfbb108653806975a2c231a6cd5a53bb5f64551ee9f35512a9a
entry_type: attestation
content_hash: 3EZLNQZXB5GBG3SAFKFANOIY66BNPK32Y4IKB67MKJNUTKGYNTKQ
created_at: 2026-12-01T15:02:58.912570+00:00
updated_at: 2026-12-01T15:02:58.912570+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01M8S0NGNGX3Q0FK0RXZ1185W7",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:b66a1e345e09a00cec8510e5d1b3efa296b3db9a39d9ab903188c26616c69d53",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01M8S0NGNGX3Q0FK0RXZ1185W7-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Reference-led five-panel layout implemented; 7 new dashboard regressions cover hierarchy, recorded-kind grouping, raw chronology, safe file filtering/diffs, missing/multiple goals, unknown paths, untrusted text and stale controls. Desktop, 360px narrow and light-theme screenshots inspected; full ledger JSON and existing graph are retained; no native contract changes",
      "text": "The selected change matches the supplied hierarchy: compact breadcrumb/action header, recorded prompt or honestly labelled message fallback with causal chain, cost/attribution panel, expandable activity groups with raw ledger access, changed-file filtering and existing blast-radius graph, and a truthful trust panel. It remains responsive, keyboard accessible, theme-aware and CSP-safe without fabricated provenance, verification or line counts.",
      "verifiedBy": "focused renderer tests and Chromium visual inspection"
    },
    {
      "@id": "urn:atomic:ac:01M8S0NGNGX3Q0FK0RXZ1185W7-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Typecheck, 74 focused tests and host/browser smokes passed; full suite 240 passed with 1 unrelated npm-list dependency failure. User-requested full package build succeeded with stale inherited runtime overrides removed. Universal 0.0.2 VSIX includes byte-identical current graph JS/CSS, extension and nodeatomic bundle; explicit extracted native smoke passed using the registered runtime. SHA-256 b294218cac723f5827720a781db1a26e409ff508205b770e7e546c13563e4fcc; no full-suite-green or editor-install claim",
      "text": "Typechecking, relevant unit/host and browser checks pass. Existing diff/intent/attestation/graph actions retain owner/view/hash fences, ledger chronology and unknown/partial states. Browser coverage verifies the new hierarchy at desktop and narrow widths; the extension graph assets build successfully.",
      "verifiedBy": "TypeScript, Bun, host doubles, Chromium and extracted VSIX verification"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01m8s0ngngx3q0fk0rxz1185w7-constraint-1",
      "@type": "Constraint",
      "text": "Never infer governing intent from shared paths or claim signatures/conformance were verified from a recorded command. Do not invent prompt, summary, phases, decision text, elapsed time, costs or line counts. Label UI groupings as presentation-only, retain raw ledger chronology, unknown/partial coverage and precision-safe usage. Render untrusted data as text; no inline-script CSP relaxation, external fonts/assets or stale-action bypasses. Respect existing user changes."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01m8s0ngngx3q0fk0rxz1185w7-scope-in-1",
      "@type": "ScopeItem",
      "text": "Sherpa Atomic change-detail webview layout/styles, small presentation helpers where needed, renderer and browser regressions, built graph/extension validation and user-requested local universal VSIX packaging. Preserve the existing native contract and service boundary."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01m8s0ngngx3q0fk0rxz1185w7-scope-out-1",
      "@type": "ScopeItem",
      "text": "Atomic producer or nodeatomic contracts, native installation, review publication semantics, source-control mutations, independent verification/signing/SHACL implementations, unrelated editor surfaces, public release or Marketplace publication."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01M8S0NGNGX3Q0FK0RXZ1185W7-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S0NGNGX3Q0FK0RXZ1185W7-ac-1"
      ],
      "taskStatus": "done",
      "text": "Implement the reference-led dashboard using existing bounded evidence DTOs; derive display groupings only from recorded node kinds, preserve raw evidence, exact usage accounting and explicit missing-data labels.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts",
        "webview/src/atomicGraph.css",
        "webview/src/changeNarrative.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01M8S0NGNGX3Q0FK0RXZ1185W7-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01M8S0NGNGX3Q0FK0RXZ1185W7-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update focused renderer/browser regressions for the new presentation and validate real interactions, escaping, trust semantics and narrow layouts; build the graph and extension assets.",
      "touchesFile": [
        "scripts/atomicEvidence.test.mjs",
        "scripts/atomicGraphSmoke.mjs",
        "scripts/atomicChangeDashboard.test.mjs",
        "scripts/atomicDraftView.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::12",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z5276EzVeoWXzMExety1dYUqNKv9RGwFtDRgNTkkoah9nwGG7MYmFuUeWL2jQycp1eNAiiAbJdib5dftpgQ3DdWvN",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Reshape change evidence webview around the provenance dashboard reference",
  "view": "brave-field-51dd",
  "why": "The user supplied a compact dark provenance dashboard reference for the Atomic change webview. Reshape the existing continuous report into a prompt-to-change narrative with usage, activity, files/impact and trust panels while keeping the recorded evidence and safe navigation intact. This new design direction supersedes the previous presentation preference for a strictly linear no-card report, not its evidence or safety constraints."
}
