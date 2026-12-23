---
intentId: CATA::continuouslee::34
sourceContentHash: blake3:1ee6edd20b52cf62a7c4ea5702780dd29b85102ce586b3ca318ae1864c967a4d
entry_type: attestation
content_hash: DOB2Y54Z7XZF7WZSUW5YC6MZ4SWTYFILHR4WK5GWTI7IGFMDS2CA
created_at: 2026-12-18T05:50:56.971419+00:00
updated_at: 2026-12-18T05:50:56.971419+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MA3V4DN9GE47CHHX0GVRY70A",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:f2680920a209c849f7b6363eed4916957e402926bb2517734cfe8c9194123ef8",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MA3V4DN9GE47CHHX0GVRY70A-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "actionDetail unescapes and renders output_summary, reasoning_text, output/summary/message/text/content, target/tool, command, path, files, and generic JSON objects as clean plain text inserted strictly via textContent.",
      "text": "`actionDetail` in `webview/src/atomicGraphView.ts` formats JSON objects containing `output_summary`, `reasoning_text`, `output`, `summary`, `message`, `text`, `content`, `target`/`tool`, `command`, `path`, `files`, or generic key-value fields into clean unescaped human-readable plain text (rendering actual newlines and unescaped quotes via safe `textContent`, never `innerHTML`).",
      "verifiedBy": "bun test scripts/atomicChangeDashboard.test.mjs"
    },
    {
      "@id": "urn:atomic:ac:01MA3V4DN9GE47CHHX0GVRY70A-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "All 7 verification gates passed (8/8 ChangeDashboard tests including JSON detail rendering, 208/208 Atomic tests, Graph & Review browser smokes, universal VSIX releases/atomic-sherpa-0.2.0.vsix).",
      "text": "Unit tests in `scripts/atomicChangeDashboard.test.mjs` verify JSON detail formatting (including `output_summary` with escaped newlines/quotes, `reasoning_text`, `target`/`tool`, generic objects, and XSS inertness), and `npm run typecheck`, `npm run test:atomic`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.",
      "verifiedBy": "npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01ma3v4dn9ge47chhx0gvry70a-constraint-1",
      "@type": "Constraint",
      "text": "All formatted output must be inserted strictly via `textContent` (never `innerHTML`) so `<skill_content>`, `<script>`, or other angle-bracket strings remain completely inert."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01ma3v4dn9ge47chhx0gvry70a-scope-in-1",
      "@type": "ScopeItem",
      "text": "`actionDetail` JSON-to-text formatting in `webview/src/atomicGraphView.ts`, unit tests in `scripts/atomicChangeDashboard.test.mjs`, and VSIX repackage."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01ma3v4dn9ge47chhx0gvry70a-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to exact raw JSON preserved inside the Raw ledger (`Exact recorded ledger JSON`) disclosure; no HTML rendering of untrusted text (strict `textContent` only)."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MA3V4DN9GE47CHHX0GVRY70A-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3V4DN9GE47CHHX0GVRY70A-ac-1"
      ],
      "taskStatus": "done",
      "text": "Enhance and export `actionDetail` in `webview/src/atomicGraphView.ts` to format structured JSON provenance details as clean unescaped text while preserving plain-text fallback and raw ledger JSON.",
      "touchesFile": [
        "webview/src/atomicGraphView.ts"
      ]
    },
    {
      "@id": "urn:atomic:task:01MA3V4DN9GE47CHHX0GVRY70A-2",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MA3V4DN9GE47CHHX0GVRY70A-ac-2"
      ],
      "taskStatus": "done",
      "text": "Add unit tests for JSON detail text rendering in `scripts/atomicChangeDashboard.test.mjs`, run full verification, and repackage `releases/atomic-sherpa-0.2.0.vsix`.",
      "touchesFile": [
        "scripts/atomicChangeDashboard.test.mjs"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::34",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3wiu9dr2Y4SQnXfn6S6F8osUpMsfxN8nSHypDnPgVKYt3fNvND3mnsYRpwot3sRk4o8pthwZ4FfazqHVAwPjwqoF",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Format structured JSON provenance details as readable text in Change dashboard",
  "view": "feral-truth-0d57",
  "why": "Provenance ledger details frequently arrive as JSON-encoded objects such as `{\"output_summary\":\"...\"}`, `{\"reasoning_text\":\"...\",\"reasoning_duration_ms\":8948}`, or `{\"target\":\"src\",\"tool\":\"read\"}`. Displaying the raw JSON string with literal `\\n` and `\\\"` escapes makes journey step details and recorded decisions hard to read. Formatting recognized JSON text fields and structured key-value objects into clean unescaped plain text makes every detail immediately legible while keeping exact raw JSON available in the Raw ledger disclosure."
}
