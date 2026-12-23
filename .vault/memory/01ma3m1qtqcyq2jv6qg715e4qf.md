---
createdAt: 2026-12-18T03:45:05Z
derivedFrom: ["urn:atomic:ac:01MA3HZ4RCV3ZR9N7PSSV3JDBB-ac-1","urn:atomic:intent:01MA3HZ4RCV3ZR9N7PSSV3JDBB"]
memoryKind: constraint
status: active
uid: 01ma3m1qtqcyq2jv6qg715e4qf
entry_type: memory
content_hash: 5UH2HFFZPVXCTYKWZO7QWMOCJYFFLDTGN7ANESNYG7HRDU72I2RA
created_at: 2026-12-18T03:45:05.406613+00:00
updated_at: 2026-12-18T03:45:05.406613+00:00
---
In webview/src/review/review.css, icon sizing rules must be scoped to svg:not(.viz-svg) rather than bare svg, because bare svg { width: 18px; height: 18px; stroke: currentColor; } collapses all inline data-visualization SVGs (ConformanceTrace, RiskGauges, ComponentTreemap, MetricDeltas, CallFlowGraph) and overrides their fill/stroke presentation.
