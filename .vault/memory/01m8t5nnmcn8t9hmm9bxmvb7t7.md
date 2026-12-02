---
createdAt: 2026-12-02T01:24:58Z
derivedFrom: ["urn:atomic:ac:01M8T1Z54T52MN7R3GV58PZK9T-ac-2","urn:atomic:intent:01M8T1Z54T52MN7R3GV58PZK9T"]
memoryKind: lesson
status: active
uid: 01m8t5nnmcn8t9hmm9bxmvb7t7
entry_type: memory
content_hash: Z53WFPHJXTWAIBZDRZNGY5AUOU22MU42GSQFW2CJG7NLTJ267A2A
created_at: 2026-12-02T01:24:58.165142+00:00
updated_at: 2026-12-02T01:24:58.165142+00:00
---
Multi-page Puppeteer editor tests must bring the target page to front before viewport-intersection clicks or keyboard input: background-tab animation-frame throttling made a source-mode click stall and obscured navigation results. Headless macOS text-selection shortcuts/triple-clicks were not reliable, so fixture input replacement selects the input explicitly; nested CodeMirror input settles before immediate capture-phase save. Isolate editing from prior smooth-scroll/mode focus and await concrete UI/protocol state rather than assuming delivery timing. These are harness corrections, not justification to change production document-editing behavior.
