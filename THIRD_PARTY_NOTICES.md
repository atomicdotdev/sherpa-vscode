# Webview third-party notices

## React Review frontend

Review bundles React, React DOM and Scheduler (Meta Platforms, Inc. and affiliates,
MIT), VSCode Elements (Adam Bender, MIT), and Lit (Google LLC, BSD-3-Clause).
Tailwind CSS (Tailwind Labs, Inc., MIT) compiles the local token-based stylesheet.
Exact installed versions and complete license/copyright notices ship with the
extension in `dist/review/THIRD_PARTY_LICENSES.txt`.

The unmodified Codicons font and stylesheet are from
[Microsoft's vscode-codicons](https://github.com/microsoft/vscode-codicons),
Copyright Microsoft Corporation. Icon artwork is licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and code under MIT;
both complete licenses are included in that same file. No endorsement is implied.

## Atomic query graph adaptation

The retained legacy canvas viewer source and visual styling were adapted from `emit_html` in Atomic's
`atomic-cli/src/commands/query/mod.rs`.

Copyright 2025-2026 Atomic Software, Co.

Atomic is licensed under Apache-2.0; see `THIRD_PARTY_APACHE_LICENSE.txt`.
This adaptation uses local TypeScript/D3 modules, a webview-scoped canvas,
bounded initial fit, safe text tooltips, directed dependency arrows, keyboard
selection, lifecycle cleanup, and click-to-inspector actions. It does not embed
the CLI's generated HTML or load its CDN script.

## D3 modules

The legacy graph source uses d3-force, d3-selection, d3-drag, d3-zoom, and their D3
dependencies (d3-quadtree, d3-dispatch, d3-timer, d3-transition, d3-interpolate,
d3-color, and d3-ease) under the following ISC license. The active draft overview
does not load this canvas renderer.

Copyright 2010-2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.


## nodeatomic

The bundled `dist/nodeatomic/index.mjs` consumer is generated from
[`atomicdotdev/nodeatomic`](https://github.com/atomicdotdev/nodeatomic), with local
complete-review work recorded as `NODE::continuouslee::6` on checkout
`30c3bda6685465d9f1dbab8cc6ad675ed243fedb`, and generated codecs from the matching
libatomic descriptor. The vendored build under
`vendor/nodeatomic` is used only at build time and is excluded from the VSIX.
Its NOTICE records the exact packed artifact checksum and producer descriptor.
Sherpa additionally maintains a local method-compatibility and review-capability
patch, including generated compatibility data and regeneration tooling; that
patch is not claimed to be part of the upstream checkout or original npm pack.

nodeatomic is licensed under MIT OR Apache-2.0. The repository MIT license is in
`LICENSE`; the Apache-2.0 text is in `THIRD_PARTY_APACHE_LICENSE.txt`.
