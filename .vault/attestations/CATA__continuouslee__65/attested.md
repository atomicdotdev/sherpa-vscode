---
intentId: CATA::continuouslee::65
sourceContentHash: blake3:5726196e64313a02f107314f3a9f9719b08eaa010d2c14fff596b743040d7eac
entry_type: attestation
content_hash: DPWHKR5D5VEBLZ2U2YI4MWFY5PTXYD6NUB3MSWUDYMVHLQOHTDOA
created_at: 2026-12-26T15:28:53.269478+00:00
updated_at: 2026-12-26T15:28:53.269478+00:00
---
{
  "@context": "https://atomic.dev/ns/ctx.jsonld",
  "@id": "urn:atomic:intent:01MASFCDSWXGB1VP21Y3EZMDH1",
  "@type": "Intent",
  "attributedTo": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q",
  "contentHash": "blake3:a725933b80d135defb47c6defd15b690acd9468c62987a5154e01ccffc63d7ee",
  "createdAt": "",
  "hasAcceptanceCriterion": [
    {
      "@id": "urn:atomic:ac:01MASFCDSWXGB1VP21Y3EZMDH1-ac-1",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Updated examples/main.tsx so #agent-prompt input and Stream report button share an items-stretch grid row inside .au-field between <label htmlFor='agent-prompt'> and <span id='agent-prompt-hint' class='au-hint'>.",
      "text": "In `examples/main.tsx`, the prompt `<input>` and `Stream report` `<Button>` occupy the same `items-stretch` grid row inside `.au-field`, with `<label htmlFor>` above and `aria-describedby` `.au-hint` below, so the input and button have identical top (`y`) and height (`height`) at desktop widths and stack cleanly at mobile (`360px`).",
      "verifiedBy": "Chromium geometry check & au-button-aligned.png"
    },
    {
      "@id": "urn:atomic:ac:01MASFCDSWXGB1VP21Y3EZMDH1-ac-2",
      "@type": "AcceptanceCriterion",
      "acStatus": "met",
      "evidence": "Verified input and button bounding rects in Chromium: top=247.58px, height=40.5px, deltaTop=0, deltaHeight=0; visually confirmed au-button-aligned.png; npm run build (0 warnings), npm test (40/40 pass), and npm run test:browser all passed.",
      "text": "Live Chromium inspection confirms exact vertical alignment (`|input.top - button.top| <= 1` and `|input.height - button.height| <= 1`), and `npm run build`, `npm test`, and `npm run test:browser` all pass.",
      "verifiedBy": "npm run build && npm test && npm run test:browser & Chromium geometry check"
    }
  ],
  "hasConstraint": [
    {
      "@id": "urn:atomic:constraint:01masfcdswxgb1vp21y3ezmdh1-constraint-1",
      "@type": "Constraint",
      "text": "Preserve full accessible label association (`htmlFor`/`id`) and hint association (`aria-describedby`), plus zero horizontal overflow at 360px–1920px."
    }
  ],
  "hasScopeIn": [
    {
      "@id": "urn:atomic:scope:01masfcdswxgb1vp21y3ezmdh1-scope-in-1",
      "@type": "ScopeItem",
      "text": "Prompt form button alignment in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx`."
    }
  ],
  "hasScopeOut": [
    {
      "@id": "urn:atomic:scope:01masfcdswxgb1vp21y3ezmdh1-scope-out-1",
      "@type": "ScopeItem",
      "text": "No changes to `src/primitives.tsx`, `primitives.css`, or `sherpa-vscode`."
    }
  ],
  "hasTask": [
    {
      "@id": "urn:atomic:task:01MASFCDSWXGB1VP21Y3EZMDH1-1",
      "@type": "Task",
      "satisfies": [
        "urn:atomic:ac:01MASFCDSWXGB1VP21Y3EZMDH1-ac-1",
        "urn:atomic:ac:01MASFCDSWXGB1VP21Y3EZMDH1-ac-2"
      ],
      "taskStatus": "done",
      "text": "Update the prompt form layout in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx` so the `<input>` and `Stream report` button share an `items-stretch` row between the label and hint, then verify in Chromium and run `npm run build && npm test && npm run test:browser`.",
      "touchesFile": [
        "examples/main.tsx"
      ]
    }
  ],
  "humanKey": "CATA::continuouslee::65",
  "priority": "medium",
  "proof": {
    "@type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "proofPurpose": "assertionMethod",
    "proofValue": "z4hNmeMW5YRZG4orU1FJLLfTx4KwfXfLr4m8rjHQcvSwm2XVAT4aQS4CV3nwp3yrbLkRegxdkMS43ggqkJ1gtz11E",
    "verificationMethod": "did:atomic:U4NNGFTE7KZZKRML6TQDBJJMOMKDCEHZO64IKHGACVRYGZOQSH5Q#key-1"
  },
  "status": "needs-review",
  "title": "Align Stream report button flush with prompt input box in atomic-ui-kit studio",
  "view": "feral-truth-0d57",
  "why": "In `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx`, placing `<Input hint=\"...\" />` beside `<Button>Stream report</Button>` with `sm:items-end` aligns the button with the bottom of the helper caption instead of the text box itself, leaving the button visibly offset below the input field. Putting the `<input>` and `<Button>` in the same `items-stretch` grid row between the `<label>` and `.au-hint` aligns their top and bottom borders pixel-for-pixel across all viewports."
}
