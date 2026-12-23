---
createdAt: 2026-12-22T19:25:16Z
derivedFrom: ["urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-1","urn:atomic:ac:01MAFK5070D5Q06QP2J17KZE8S-ac-2"]
memoryKind: lesson
status: active
uid: 01mafke4sztkhvv0vmcxpaebkt
entry_type: memory
content_hash: 7OYACGXFLIYXCIMQSW2SZWX56QG4R5SET6GKZFB47JGCSL4VQL4Q
created_at: 2026-12-22T19:25:16.519010+00:00
updated_at: 2026-12-22T19:25:16.519010+00:00
---
In CallFlowGraph.tsx, clamping MAX_CH_SUB to 2 squashed deeper call depths (>= 3) into the rightmost column, turning forward call chains into same-column Bezier loops that clipped past the SVG viewBox right edge; and max-width:100% shrank wide graphs instead of scrolling. Raising MAX_CH_SUB to 8, computing viewBox W from actual rightmost curve extents, setting .viz-svg.cf-svg to minWidth:W / max-width:none inside .cf-svg-frame (overflow-x:auto), and rendering explicit ← Left / Right → scroll controls when scrollWidth > clientWidth fixes both clipping and macOS overlay-scrollbar discoverability without overflowing documentElement.
