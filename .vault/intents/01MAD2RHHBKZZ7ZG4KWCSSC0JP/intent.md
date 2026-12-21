---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::48
priority: medium
project: CATA
seq: 48
status: needs-review
title: Increase Intent and Review ticket webview typography scale to match Change and Review webviews
uid: 01MAD2RHHBKZZ7ZG4KWCSSC0JP
view: feral-truth-0d57
entry_type: intent
content_hash: XIC5SNSWK5Y3CFM6VDRSFW7JASJRE3NXMSEUQP5IBM3DBBJFFDFA
created_at: 2026-12-21T20:00:54.690842+00:00
updated_at: 2026-12-21T20:00:54.690842+00:00
---
:::why
Typography in the Intent and Review ticket webview (`webview/src/styles.css` `.atomic-ticket`) currently renders slightly smaller than the Change and Review webviews across card headers, prose, pills, buttons, pinned evidence, and sidebar metadata. Increasing the ticket typography scale harmoniously brings visual reading comfort and exact parity across all three webviews.
:::

:::acceptance-criterion{#01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-1 status=met verifiedBy="webview/src/styles.css & Chromium screenshot of train-tracks TRAI::continuouslee::2" evidence="Scaled .atomic-ticket typography cleanly in webview/src/styles.css (15px base, clamp(24px, 2.4vw, 32px) hero h1, 26px progress count, 15px card titles, 14.5px prose & editor text, 13-13.5px buttons/links/evidence/sidebar values, 11.5px kickers/pills/selects, 330px sidebar) with zero wrapping glitches or overflow."}
`webview/src/styles.css` scales `.atomic-ticket` typography up cleanly (`15px` base, `clamp(24px, 2.4vw, 32px)` hero title, `26px` hero progress count, `15px` card titles, `14.5px` prose & editor text, `13px–13.5px` buttons/links/evidence/sidebar values, `11.5px` kickers/pills/selects) without causing wrapping glitches or horizontal overflow.
:::

:::acceptance-criterion{#01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-2 status=met verifiedBy="npm run typecheck && npm run test:atomic && bun test scripts/atomicChangeDashboard.test.mjs && npm run test:atomic:graph && npm run test:atomic:review:browser && npm run package:vsix && npm run verify:vsix" evidence="Live Chromium screenshot of TRAI::continuouslee::2 confirmed comfortable readability and crisp alignment across Hero, cards, disclosures, and sidebar; all 7 verification gates and universal VSIX releases/atomic-sherpa-0.2.0.vsix passed."}
Live Chromium screenshot of `TRAI::continuouslee::2` confirms balanced readability, and `npm run typecheck`, `npm run test:atomic`, `bun test scripts/atomicChangeDashboard.test.mjs`, `npm run test:atomic:graph`, `npm run test:atomic:review:browser`, `npm run package:vsix`, and `npm run verify:vsix` all pass.
:::

:::task{#01MAD2RHHBKZZ7ZG4KWCSSC0JP-1 status=done criteria=01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-1}
Scale `.atomic-ticket` font sizes cleanly in `webview/src/styles.css`.
::file-ref{path=webview/src/styles.css}
:::

:::task{#01MAD2RHHBKZZ7ZG4KWCSSC0JP-2 status=done criteria=01MAD2RHHBKZZ7ZG4KWCSSC0JP-ac-2}
Verify live Chromium screenshot of `TRAI::continuouslee::2`, run all verification gates, and repackage `releases/atomic-sherpa-0.2.0.vsix`.
::file-ref{path=scripts/atomicIntentView.test.mjs}
:::

:::scope-in
Typography scaling inside `.atomic-ticket` rules in `webview/src/styles.css`, live visual verification, tests, and VSIX repackage.
:::

:::scope-out
No structural DOM changes, no changes to Change webview or Review webview.
:::

:::constraint
Keep WCAG AA >= 4.5 contrast, zero horizontal overflow, and crisp sidebar alignment (`320px` sidebar width to comfortably accommodate slightly larger values).
:::
