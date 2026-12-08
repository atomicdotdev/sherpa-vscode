# Third-party notices

Atomic Sherpa's own extension code is licensed under the [MIT License](LICENSE).
The notices below apply to bundled dependencies and adapted third-party code,
which retain their respective licenses; they do not replace Sherpa's MIT license.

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


## @atomicdotdev/nodeatomic

The bundled `dist/nodeatomic/index.mjs` consumer is built from the published
[`@atomicdotdev/nodeatomic@0.1.1`](https://www.npmjs.com/package/@atomicdotdev/nodeatomic/v/0.1.1)
package from [Atomic Software, Co.](https://github.com/atomicdotdev/nodeatomic).
Copyright 2025-2026 Atomic Software, Co.

The exact registry tarball integrity is pinned in `package-lock.json`. Upstream
SDK revision and verified native producer provenance ship in
`dist/nodeatomic/release-provenance.json`. Generated codecs and method contracts
come from the same verified libatomic descriptor; Sherpa maintains no separate
SDK or runtime compatibility patch. The native runtime is installed separately.

The SDK is licensed under Apache-2.0. Its full license text is included in
`THIRD_PARTY_APACHE_LICENSE.txt`; Sherpa's own MIT license remains unchanged.

## Mermaid and DOMPurify

The standalone Mermaid browser runtime is bundled from the installed dependency
graph, including DOMPurify 3.5.1, rather than copied from Mermaid's upstream
prebundle. DOMPurify is copyright Cure53 and other contributors and is used under
the Apache-2.0 option of its dual license; the complete Apache-2.0 text is in
`THIRD_PARTY_APACHE_LICENSE.txt`.

Mermaid is distributed under the following license:

The MIT License (MIT)

Copyright (c) 2014 - 2022 Knut Sveidqvist

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

