---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::65
priority: medium
project: CATA
seq: 65
status: needs-review
title: Align Stream report button flush with prompt input box in atomic-ui-kit studio
uid: 01MASFCDSWXGB1VP21Y3EZMDH1
view: feral-truth-0d57
entry_type: intent
content_hash: KXZSY3M2AH7E4RZ2HPVKT5HWOKKZQ3FC5L5RQVIKS526VYKN34LA
created_at: 2026-12-26T15:28:51.759008+00:00
updated_at: 2026-12-26T15:28:51.759008+00:00
---
:::why
In `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx`, placing `<Input hint="..." />` beside `<Button>Stream report</Button>` with `sm:items-end` aligns the button with the bottom of the helper caption instead of the text box itself, leaving the button visibly offset below the input field. Putting the `<input>` and `<Button>` in the same `items-stretch` grid row between the `<label>` and `.au-hint` aligns their top and bottom borders pixel-for-pixel across all viewports.
:::

:::acceptance-criterion{#01MASFCDSWXGB1VP21Y3EZMDH1-ac-1 status=met verifiedBy="Chromium geometry check & au-button-aligned.png" evidence="Updated examples/main.tsx so #agent-prompt input and Stream report button share an items-stretch grid row inside .au-field between <label htmlFor='agent-prompt'> and <span id='agent-prompt-hint' class='au-hint'>." }
In `examples/main.tsx`, the prompt `<input>` and `Stream report` `<Button>` occupy the same `items-stretch` grid row inside `.au-field`, with `<label htmlFor>` above and `aria-describedby` `.au-hint` below, so the input and button have identical top (`y`) and height (`height`) at desktop widths and stack cleanly at mobile (`360px`).
:::

:::acceptance-criterion{#01MASFCDSWXGB1VP21Y3EZMDH1-ac-2 status=met verifiedBy="npm run build && npm test && npm run test:browser & Chromium geometry check" evidence="Verified input and button bounding rects in Chromium: top=247.58px, height=40.5px, deltaTop=0, deltaHeight=0; visually confirmed au-button-aligned.png; npm run build (0 warnings), npm test (40/40 pass), and npm run test:browser all passed." }
Live Chromium inspection confirms exact vertical alignment (`|input.top - button.top| <= 1` and `|input.height - button.height| <= 1`), and `npm run build`, `npm test`, and `npm run test:browser` all pass.
:::

:::task{#01MASFCDSWXGB1VP21Y3EZMDH1-1 status=done criteria=01MASFCDSWXGB1VP21Y3EZMDH1-ac-1,01MASFCDSWXGB1VP21Y3EZMDH1-ac-2}
Update the prompt form layout in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx` so the `<input>` and `Stream report` button share an `items-stretch` row between the label and hint, then verify in Chromium and run `npm run build && npm test && npm run test:browser`.
::file-ref{path=examples/main.tsx}
:::

:::scope-in
Prompt form button alignment in `/Users/leefaus/Runnables/design/atomic-ui-kit/examples/main.tsx`.
:::

:::scope-out
No changes to `src/primitives.tsx`, `primitives.css`, or `sherpa-vscode`.
:::

:::constraint
Preserve full accessible label association (`htmlFor`/`id`) and hint association (`aria-describedby`), plus zero horizontal overflow at 360px–1920px.
:::
