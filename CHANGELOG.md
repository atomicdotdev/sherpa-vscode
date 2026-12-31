# Atomic Sherpa

## 0.4.3 - 2026-12-30
- Report `APPROVAL UNVERIFIED` with the underlying native verification error when a stored review intent is `done` and `inspectReviews()` fails or does not return a matching verified approval (for example, `review workflow: foreign review approval project` after a repository identity fork), instead of silently falling back to `REVIEW IN PROGRESS`. Surface the same native inspection error detail in the Review panel warnings, prefer `done` reviews over open reviews, verify subject/project pins when present, and match completed view-snapshot reviews covering the selected change.

## 0.4.2 - 2026-12-30
- Include the host editor version (`vscode.version`, validated to a short version format) as optional `editorVersion` in telemetry envelopes forwarded to Datadog as `@context.editorVersion`, alongside the existing `editor` family (`vscode`, `vscodium`, `cursor`, `windsurf`, `other`). The relay accepts both six-field and seven-field envelopes so existing clients remain compatible. Malformed editor versions are omitted rather than sent or disabling collection.

## 0.4.1 - 2026-12-30
- Update bundled `@atomicdotdev/nodeatomic` to **0.3.0** (generated from the verified Atomic v0.25.0 producer), adding support for Atomic **0.25.0** SCM and reviews (`PrepareSourceReview` contract plus per-method `findSourceReviews`) while keeping core reviews and SCM recording working on **Atomic 0.24.0** through the SDK's audited alternate. Update documented supported published runtime baseline to Atomic 0.24.0 and 0.25.0 to match verified native contracts.

## 0.4.0 - 2026-12-30
- Show server insights when opening a repository or a Shared view in **Atomic History & Views**: cost, tokens, changes (and how many carry recorded AI usage), intents in progress/done for a project or last activity for a view, a 14-day change-activity chart, and the top intents, models, and tools by cost. Reads from the project's Atomic server as the user's own identity with short-lived tokens signed by the Atomic CLI over HTTPS (never for draft views or untrusted workspaces), cached briefly in memory with refresh on demand and automatic re-read after pushing from the extension, clear explanations when insights cannot be read, and protection against cross-identity cache sharing and stale-response races. Adds content-free `sherpa.project_opened`, `sherpa.project_insights_opened`, `sherpa.view_insights_opened`, and `sherpa.insights_refreshed` events.
- Add an Open VSX update checker for installations that never receive Marketplace auto-updates. Newer releases trigger a one-time notification per version with **Download Update** (VSIX from `open-vsx.org`) and **Release Notes** actions, controlled by `sherpa.updateCheck.enabled` (default `true`) and a manual **Atomic Sherpa: Check for Updates** command. Record update funnel outcomes via the content-free `sherpa.update_download_clicked` and `sherpa.update_dismissed` events.
- Support read-only review replay on shared and completed views (including changes without a governing intent, without claiming review authorship), and add **Delete View** directly on inactive draft views while guarding current and shared views from deletion.

## 0.3.1 - 2026-12-28
- Run Sherpa adoption analytics under Sherpa's own `sherpa.telemetry.enabled` setting (enabled by default with the first-run Disable Analytics / Keep Enabled notice) independently of VS Code's telemetry settings. Sending validated content-free events directly to the Sherpa relay without the editor's native telemetry logger ensures analytics arrive even when `telemetry.telemetryLevel` is `off` or `error`.

## 0.3.0
- Update the bundled `@atomicdotdev/nodeatomic` SDK to 0.2.0, generated against Atomic 0.24.0. The native runtime remains a separate install, with compatibility checked per operation.
- Lead recorded changes with their governing intent and outcome. Add interactive intent and change graphs that connect work to source files and recorded evidence.
- Expand draft-view snapshot reviews with native audit coverage, metrics, and Blast Radius without switching views or creating review work.
- Explain the native risk rating on the review overview and adapt the review webview to light, dark, and high-contrast editor themes.
- Redirect browser visits to the telemetry site's root to the Atomic Sherpa Quickstart without changing the POST-only ingestion route.
- Keep exact after-change call sites and call-contract limits inspectable in the compact Blast Radius view. Restore graph keyboard focus on dismissal, wrap long function names, and preserve readable call-site labels and Metrics borders in VS Code high-contrast themes.

## 0.2.0 - 2026-12-11
- Add content-free adoption analytics for activation, repository connection, intent opening, recorded-change inspection, and successful recording. Enable analytics by default through the production relay, with a one-time pre-collection notice offering Disable Analytics and Keep Enabled. Preserve explicit opt-outs, respect editor and native usage-telemetry permissions, and discard queued work/delete the random installation ID on revocation. No browser tracking, error forwarding, or embedded credentials.
- Add a separately deployed Netlify Function with strict shared payload validation, streamed size bounds, fixed Datadog US1 application forwarding, per-IP rate-limit configuration, timeouts, and no retries or body logging. Document deployment, privacy, request-identity limitations, retention/billing caveats, and adoption dashboards.
- Correct the relay's transcribed Datadog application ID using the application management API. Document SDK-free Product Analytics activation with replay disabled and indexed-event verification rather than relying on intake acceptance alone.
- Expand adoption analytics to 40 fixed events covering intent discovery and explicit ticket edits, ordinary Markdown, view/sync operations, diffs/reviews, change graphs and blast-radius interaction, exports, and editor customization. Count successful meaningful actions rather than cancellations, unchanged choices, automatic refreshes or typing; preserve the six-field content-free envelope and all existing telemetry controls. Deploy the expanded relay allowlist before distributing the extension.

## 0.1.2 - 2026-12-08
- Clarify Atomic Sherpa's existing MIT license prominently in the README and distinguish it from required third-party license notices. Preserve the original MIT license and copyright text, along with the licenses covering bundled dependencies and adapted third-party code.
- Make Open VSX the primary extension download source in the installation guide, with GitHub release assets as an alternative. Attach the verified universal VSIX to published GitHub releases in a separate least-privilege job without rebuilding it or broadening the Open VSX publishing job's permissions.

## 0.1.1 - 2026-12-07
- Publish verified universal VSIX artifacts to Open VSX automatically when a GitHub release is published or the Release workflow is manually dispatched. Reuse all three platform CI gates, pin the selected release tag and manifest/lockfile identity, preserve stable/pre-release channels, and authenticate through GitHub OIDC without a stored publishing token. Document one-time trusted-publisher setup and print the GitHub release command during release finalization.

## 0.1.0 - 2026-12-07
- Replace the vendored SDK with the exact published `@atomicdotdev/nodeatomic@0.1.1` dependency and registry lockfile integrity. Migrate source and native-smoke imports to public package exports, remove vendored files, and retain upstream SDK/runtime provenance in the universal VSIX. Reject packaged SDK provenance that does not match the pinned dependency. Update Apache-2.0 attribution and installation guidance for the published Atomic 0.23.0 review runtime; native installation remains separate.
- Update Mermaid's transitive DOMPurify dependency from 3.4.17 to 3.5.1 within its existing supported range, resolving the production audit's high-severity sanitizer advisories. Build the standalone browser Mermaid runtime from installed dependencies instead of copying its upstream prebundle, which embeds an older sanitizer.
- Refresh nodeatomic from committed upstream source, including complete review bindings and feature-scoped compatibility. Remove Sherpa's downstream runtime patch, regeneration scaffolding and migrated matcher tests; retain host upgrade-guidance tests and native baseline/review smokes. Record exact package and producer provenance.
- Keep ordinary Atomic SCM/history compatible with the published 0.22.0 baseline through per-method contract checks, preserving integrity/platform validation. Gate reviews separately on the complete native ReviewService lifecycle; unsupported Review Change actions report installed/minimum versions and offer Installation Guide and View Diagnostics without issuing review requests or disabling SCM. Document the published 0.23.0 public review minimum and capability-bearing development builds.
- Resolve committed merge-conflict markers in the extension manifest, review command registration, and documentation, preserving both workspace Intents and change/source review features. Repair the focused Atomic test command to reference existing suites so CI can install and verify the combined branch.
- Add a dedicated Intents Activity Bar view grouped by workspace folder, with title/ID search, declared-status filtering, priority/path tooltips, ticket opening, and automatic refresh. Browse current workspace files without an Atomic installation or repository; include hidden/Git-ignored vault entries, keep malformed metadata visible, and isolate nested folders, dependencies, VCS internals, and external symlinks.
- Share intent YAML metadata parsing between the ticket editor and workspace browser, preserving the existing source-editing and validation boundaries.
- Add workspace-persisted intent sorting by title, ID, declared status, priority, created date, and updated date in both directions. Preserve project grouping and active filters; use natural text ordering, declared timestamps, stable ties, and missing values last without rereading or modifying files.
- Select intent icons by canonical `kind` rather than status, with distinct feature, bug, chore, remediation, and review icons. Recognize Atomic's default feature kind when omitted; retain generic icons for unknown kinds and warning icons for unreadable metadata. Preserve status text/filtering/sorting and expose type in tooltips/accessibility without implying review approval or adding review-graph actions.

## 0.0.8 - 2026-12-01
- Turn review-task criterion chips into real links to the exact original source-intent criterion. Normalize canonical AC URNs/local IDs and render stable unique anchors from existing directive IDs without rewriting Markdown or invalidating signatures.
- Resolve cross-intent links only from declared task/card references and the same safe canonical vault. Missing/duplicate/malformed/fenced/foreign-path/symlink targets are refused rather than guessed or opened externally; multiple criteria remain individually navigable.
- Reuse already-open source editors, preserve dirty drafts and undo/redo, and queue exact-ID reveal through ready/init races. Ticket mode scrolls/focuses/highlights the original criterion; Source mode selects its current source header without changing mode or document text.
- Cover source/review immutability, aliases, keyboard links, repeated clicks, failed delivery/retry and early queued browser reveals. Runtime/native contracts and the broader Intent React migration remain unchanged.

## 0.0.7 - 2026-12-01
- Restore audit checks/findings, before/after metric calculations and blast-radius/risk facts that the change/source-review presentation had discarded. Read the exact retained native subject; never regenerate completed review evidence or substitute current-view relationships.
- Lead with an actionable inspection brief and native risk drivers instead of workflow counters and raw evidence. Add Overview, Audits, Metrics, Blast radius and Criteria sections; move hashes, native JSON and long provenance/coverage notes behind targeted disclosures.
- Show measured baselines/deltas, new-file measurements, changed functions, module boundaries, bound callers and unresolved/search gaps in plain language. Missing calculations are unavailable, not zero; skipped checks are not clean audits; no observed callers with incomplete coverage is not proof of isolation.
- Add a fixed, revision-guarded host action to open the selected recorded change. Preserve exact exports, review IDs/judgments, completed-first reuse, scoped frontend state and the existing native/runtime contract.
- Exercise realistic available/error/gap/unsafe/foreign-source cases plus the user's demo change read-only and real browser screenshots. No native rebuild/update or automatic extension install is required.

## 0.0.6 - 2026-12-01
- Move Review from view rows to recorded-change rows in Atomic History & Views. Resolve the source intent from native recorded governance, not filenames or view membership.
- Look up exact change/source-intent review work before preparing anything. Prefer completed reviews, resume existing judgments, and require a choice among duplicate records. Source `done` alone never implies pair approval or triggers replacement work.
- Present original acceptance criteria, pinned evidence cards, stored judgments, signature-inspection facts and exact change/source/review revision pins in React. Retain exact native JSON exports and scoped UI state.
- Integrate nodeatomic's complete ReviewService contract. Absent work opens as a read-only preview; a fixed host action plus explicit confirmation forwards the original opaque subject to native opening. Uncertain outcomes retain the exact request UUID/bytes for explicit retry; no automatic approval/signing or CLI fallback.
- Require the matching full-review runtime descriptor documented in the vendored notice. The earlier generation-only v0.22.1 installation is incompatible; the universal VSIX does not replace it automatically.

## 0.0.5 - 2026-12-01
- Migrate only Review to React/TypeScript components, VSCode Elements controls, Codicons and compiled Tailwind/token styles through the existing Bun pipeline. Intent and Change remain unchanged pending human review.
- Restore tabs, filters/search, disclosures, scope visibility and document/list scroll through bounded, versioned VS Code webview state scoped to the repository/project/draft/review/evidence revision.
- Replace host-rendered evidence HTML with a static local-asset shell and typed, validated display messages. Exact native/stored JSON remains host-side; fixed-record actions require the current host revision and existing trust/owner/disposal guards.
- Preserve the responsive audit/metric/path hierarchy, retained review UID/report, stale flags and exact exports. Exercise the production bundle through real document destruction/remount in Chromium. No automatic publication, evidence refresh or approval.

## 0.0.4 - 2026-12-01
- Reconnect Review Draft View to existing open review work through its explicit retained project/view subject, rather than treating each newly generated report as new work.
- Reuse the selected review ID, retained evidence and editor panel. If duplicates already exist, require an explicit choice and remember it per repository/project/draft in editor-local state; never delete or merge existing checklists.
- Flag changed state, membership, conformance and analysis pins as stale without silently refreshing evidence or resetting human work. Open the existing checklist through a fixed-UID, guarded host action.
- Export exact stored workflow evidence for a reused review, clearly distinguished from native JSON for a fresh inspection. Preserve native authority, restrictive CSP and trust/owner/disposal/export guards.
- Validate the reported demo repository read-only: repeated reopening preserves database bytes, all intent IDs and on-disk intent documents. Legacy direct CLI publication deduplication remains a separate producer issue; the extension does not invoke it for Review.

## 0.0.3 - 2026-12-01
- Rework draft-view review into an adaptive, full-width reviewer workspace with semantic status colors and compact audit cards instead of a linear report dump.
- Show measured metric summaries first; group unavailable observations by reason behind disclosures, without inventing thresholds or treating skipped checks as passed.
- Add searchable All / Code & other / Vault recorded-path lists with filename/folder rows, plus searchable and status-filtered conformance evidence. Keep linked intent context secondary to the draft review.
- Preserve read-only native generation, exact snapshot JSON/pins, workspace-trust and owner guards, and separate approval/publication. The bundled consumer requires the matching review-enabled Atomic runtime documented in its provenance notice.
- Exercise realistic 27-path, 90-metric, 187-criterion density with wide/normal/narrow layouts, keyboard controls, light/dark themes and strict CSP. This is a local VSIX build, not a claim of a published matching producer release.

## 0.0.2 - 2026-11-16
- Detect missing Atomic installations in trusted local workspaces before repository initialization, including Git-only projects, and link the warning to the installation guide. Reuse nodeatomic's metadata-only discovery without native loading or CLI execution; retain trust gating and full validation for existing Atomic repositories.

## 0.0.1 - 2026-11-16
- First GitHub release of Atomic Sherpa under `atomicdotdev/sherpa-vscode`.
- Rename the extension to Atomic Sherpa (`atomic-sherpa`) and use the backpack artwork as its icon.
- Rename command, setting, and custom-editor IDs from `catalyst*` to `sherpa*` for the public release.
- Fix blast-radius hop counting, webview message validation, evidence refresh/state, SCM path isolation, oversized-blame handling, and export/editor regressions from review intents 1–14.
- Remove inherited Git editor integration; Atomic remains the SCM provider.
- Route Atomic push, pull, insert-view, and remote registration through nodeatomic and the in-process native service; remove the CLI subprocess bridge. Share Rust authentication with the CLI, surface structured failure reports, and protect unsaved current-view buffers.
- Resolve filesystem aliases in unsaved-document guards so tickets opened through symlinked repository paths cannot bypass record, view-switch, pull, or insertion safety checks.
- Keep inactive-view insertion results separate from unrelated current-working-copy conflict paths; retain genuine target conflict failures.
- Refresh the native descriptor fingerprint after integrating Atomic dev's vault-evidence replay contract, retaining strict runtime compatibility checks.
- Regenerate the vendored nodeatomic codecs, declarations, and descriptor fingerprint from published Atomic v0.22.0; document the exact compatible runtime and retain strict rejection of mismatched contracts.
- Upgrade vulnerable production dependencies (markdown-it, mermaid, sanitize-html, katex, Puppeteer, highlight.js, Shiki) and remove unused gRPC packages; `npm audit --omit=dev` is clean.
- Load Puppeteer 25 as an ESM runtime and make webview/graph build steps cross-platform.
- Add CI for typecheck, tests, build, universal VSIX packaging, and production audit; set the public `atomicdotdev` publisher metadata.
- Fix release preparation on the `release` branch, synchronize and commit lockfile versions, and accept dated changelog headings without requiring a horizontal-rule separator.
- Use an empty regular Git configuration file for release regression fixtures instead of an OS null-device path, which Git for Windows rejects.
- Remove the built-in spellchecker, bundled cspell dependencies, spelling toolbar/setting, and background checks; retain external diagnostics and replacement quick fixes from optional extensions such as Code Spell Checker.
- Raise the minimum VS Code version to 1.101.0 (Node 22.15.1) for Puppeteer 25's Node 22.12+ requirement; retain the ESM export runtime and verify packaged HTML/PDF commands in that minimum editor on macOS ARM64.
- Add a script-free Atomic installation guide, available from the Command Palette, history/view toolbar, and missing/incompatible-runtime warnings. Link to Atomic’s official instructions, identify the extension host, and provide refresh/diagnostics without installing or downloading Atomic.

## 0.2.12
- Package one universal, JavaScript-only VSIX; Atomic's platform library is supplied by the separate Atomic installation on the extension host.
- Stop copying nodeatomic's development addon and exclude stale native binaries from packaging.
- Verify every generated VSIX has no platform target or native payload, and smoke-test its extracted consumer outside the source checkout.
- Check lazy import and missing-runtime behavior without Atomic; when a runtime is explicitly configured, also verify actual installed native dispatch.
- Surface runtime installation, checksum, contract and platform failures with recovery guidance instead of recommending an extension rebuild.
- Platform-specific Node/Electron host testing remains required before claiming tested support; no Marketplace publication is performed.

## 0.2.11
- Set the extension publisher ID to `atomicdotdev`.
- Use the flask artwork as the extension icon.
- Refresh the description, categories, keywords, and README to cover intents, source code, Draft and Shared views, change history, and blast-radius analysis.
- Replace inherited MEO branding in settings descriptions while preserving upstream attribution and existing command, setting, and editor IDs.

## 0.2.10
- Expose change-local governing plan IDs and their recorded graph/session-turn sources through Atomic, libatomic and generated nodeatomic types.
- Display Plan ID near the change header and in the ledger; keep edited intent-document associations separate from governing declarations.
- Resolve current UID/human-key aliases and source paths natively, including older changes with intent edits but no recorded plan_id.
- Remove the misleading “Intent-link requirement failed” message: missing or partial metadata is not SHACL failure, and ambiguous governors are not arbitrarily selected.
- Preserve recorded IDs when current intent metadata cannot be resolved; reject mismatched native context and never borrow another turn's plan or backfill old provenance.

## 0.2.9
- Replace the dashboard with a native-style Atomic change report and lazy, per-view change selection.
- Show native graph counts, content bytes, file symbols and hunk summaries through the updated libatomic/nodeatomic API.
- Add a selected-change blast-radius heatmap with module/hop counts, file drill-down and a working change-graph view, based on the Noname reference.
- Compute structural impact from recorded sources and incoming current-KG callers/importers; disclose partial coverage without fabricated impact percentages or historical snapshot claims.
- Open tracked SCM files in VS Code's native diff editor against their recorded baseline; open historical change files as immutable before/after diffs.
- Handle known added/deleted sides separately from unavailable revisions, and retain path, trust, view and stale-action guards.
- Bundle the rebuilt native addon and generated consumer, with bounded read-only snapshot caches and atomic addon publication.

## 0.2.8
- Request complete change metadata and consume the safe decoded projection returned by the existing GetChange API, using Atomic's Rust-loaded change rather than a frontend V3 parser.
- Show recorded vendor/model/tool, input/output/cache/reasoning/reported-total tokens, and exact USD cost in the draft overview, with request/session details under each change.
- Deduplicate repeated vendor/model/request identities across changes; flag conflicts and unidentified multi-change usage instead of guessing totals or counting one request multiple times.
- Preserve uint64 precision and distinguish recorded zero from missing, unsupported or malformed metadata; show partial coverage and missing costs explicitly.
- Rebuild the native addon and regenerate the nodeatomic codecs, retaining draft-only routing, inline provenance details and strict CSP.

## 0.2.7
- Label left-pane views as Draft, Shared, or Unknown scope using backend metadata, and make view clicks open the exact view without switching the working copy.
- Show a “Not implemented yet” page for shared views without fetching their draft history or evidence.
- Replace the graph and right-hand Evidence Inspector with a central draft overview: linked intent title/why, tool/agent, recorded affected-file blast radius, and a type-pill/action provenance log.
- Keep inherited history out of the draft projection; bound history hydration and activity rendering, deduplicate shared ledgers, and support type/search/file filters and inline details.
- Mark missing token/cost totals and downstream impact as unavailable; preserve stale-action guards and immutable signed snapshots.

## 0.2.6
- Adapt the D3 canvas visual from Atomic's `query graph` viewer: dark background, compact color-coded nodes, subtle links, hover tooltips, and a node-type legend.
- Bundle D3 force, selection, drag, and zoom locally instead of using a CDN or the separate Cytoscape visual.
- Redesign the Evidence Inspector with a clear title, kind badge, metadata cards, relationship details, and separate signature/source/trust/editor states.
- Make recorded provenance nodes and cross-links inspectable, with local relationship navigation and a return to the enclosing change's evidence.
- Keep stale-action guards, unloaded references, keyboard access, strict CSP, and 1–500-node browser regression checks.

## 0.2.5
- Replace the custom force simulation and SVG graph with locally bundled Cytoscape.js and its fCoSE layout extension.
- Keep sparse graphs at a readable scale with non-overlapping node cards, directed arrows, dragging, and fit/zoom controls.
- Preserve unloaded references and full summaries through hover details and a keyboard-accessible change list.
- Add rendered-geometry, canvas-selection, resize, lifecycle, and strict-CSP regression checks while retaining the semantic provenance tree.

## 0.2.4
- Present recorded provenance as an expandable semantic relationship tree with full summaries and node IDs.
- Add relationship links that reveal and focus connected children, preserving shared nodes and cycles as cross-links.
- Add expand/collapse controls, keyboard navigation, and narrow-screen browser checks.

## 0.2.3
- Add an Atomic change-dependency graph with a read-only Evidence inspector, perspective selection, paged history, and explicit unloaded references.
- Display supported recorded provenance DAGs, agents, sessions, and explicit plan IDs without inferring authorship or cryptographic verification.
- Inspect repository-wide stored intent attestations with separate historical signature, stored-source freshness, signer, trust, and editor-buffer facts.
- Open exact stored signed documents as immutable, script-free snapshots; fence stale reads and allowlist webview actions.
- Add evidence-model, request-race, DOM-safety, and built graph browser smoke tests.

## 0.2.2
- Show an explicit repository-upgrade requirement and manual repair guidance for legacy PATH_CLAIMS schemas, rather than a generic Atomic unavailable warning.
- Keep backend errors scoped to each repository and continue refreshing other repositories after a failure.
- Disable the record input while repository queries are unavailable; restore it after a successful refresh.
- Do not migrate or repair repositories automatically.

# Upstream Markdown Editor Optimized (MEO)
---
## 0.1.30
- Added ChatGPT citations rendering
- Added LaTeX display math delimiters and escaped variants
- Fixed custom editor edits when backing text documents close

## 0.1.29
- Fixed Cursor file editor associations on AI pending edits

## 0.1.28
- Added sticky table header
- Added HTML comment decorations and gutter support
- Fixed $ sign rendering issue
- Updated Read Only feature description for clarity

## 0.1.27
- Added a shared read only toggle
- Added the theme color to customize the active-line highlight
- Added visual multiline editing to live table cells
- Added link-reference definitions as visible linked lists in HTML and PDF exports
- Added configurable CodeMirror keymap in settings
- Fixed live table cell clicks caret placing
- Fixed the selection formatting toolbox flickering while highlighting text
- Fixed disappearing floating toolbar and missing spelling suggestions
- Fixed multiple selection shortcuts in Source mode
- Hardened external document sync

## 0.1.26
- Improved dark Mermaid diagram line contrast
- Fixed live find matches and preserve active highlight
- Fixed inline toolbox and ignore intraword underscores
- Fixed find results in rendered tables

## 0.1.25
- Added spellcheck suggestions and toolbar toggle
- Fixed mermaid diagram rendering and controls
- Fixed content width toggle state

## 0.1.24
- Added light theme and background customisation
- Added sync with VSCodeVim custom keybindings
- Added VS Code theme highlighting for code blocks
- Added spell diagnostics in MEO editor
- Added content width toolbar toggle
- Added contextual table cell editing controls
- Added sortable live table columns
- Improved wide table rendering
- Improved find result highlighting and controls
- Fixed Git baseline refreshes during editor startup
- Fixed pending markdown edits during save sync

## 0.1.23
- Added inline footnote support with decorations and styling
- Enhanced full list line decorations and currency vs latex rendering

## 0.1.22
- Added support for additional task statuses in-progress [~] and dropped [-]
- Added drag threshold handling for git blame gutter
- Enhanced single tilde strike handling with whitespace and boundary checks

## 0.1.21
- Added scroll position restoration for long markdown files
- Fixed shortcut handling for local search shortcut to exclude shift key

## 0.1.20
- Added export image mode configuration for HTML export
- Added font weight configuration for headings in theming
- Added ready handshake mechanism for webview
- Removed auto-save feature and related configurations
- Enhanced VSCode API compatibility with fallback state management
- Enhanced copilot handoff
- Updated anchor coordinates for improved selection handling
- Updated global configuration
- Fixed base01 theming issue
- Fixed padding for mode-toolbar when line numbers are hidden

## 0.1.19
- Added support for customizable font weights in theme settings
- Fixed URL boundary decorations
- Fixed agent review handling
- Fixed min-width for hidden line numbers
- Updated configuration for browser path handling
- Updated demo image URL for proper rendering outside of GitHub
- Removed git decorations from no git paths and files in .gitignore

## 0.1.18
- Implemented Theming v2
  - Built-in themes
  - Granular style customisation for individual markdown tags
  - Import/Export themes as JSON
- PR: Extra code block langs (#26)
- Fixed local link handling and navigation
- Various minor improvements

## 0.1.17
- Added latex math rendering
- Added kbd tag parsing and rendering
- Improved auto save stability
- Improved table inline parsing
- Updated demo gif and enhance feature descriptions

## 0.1.16
- Added mermaid colon fences in markdown rendering
- Fixed document offset mapping in applyDocumentChanges function (patch for issue 23)

## 0.1.15
- Added find functionality for whole word and case sensitivity options
- Added GitHub Copilot native change review support
- Fixed link decoration handling in live mode on text selection
- Refactor extension entry point
- Implemented load performance improvements

## 0.1.14
- Added .mdc/.mdx support
- Added collapsible details blocks with summary widget and styling
- Added GitHub alerts render
- Added footnotes
- Added emoji support
- Added floating toolbar display for table cells
- Added draft state synchronization and messaging
- Added git blame support for tables and mermaid diagrams in live mode
- Improved frontmatter HTML export
- Enhanced git diff functionality with live mode renderer
- Fixed z-index for row controls to get hover working

## 0.1.13
- Refactored webview from JS to TS
- Added image paste function with 'assets' as default folder
- Added font size setting
- Fixed top toolbar position
- Fixed numeric lists issue & double enter press behaviour
- Performance improvements

## 0.1.12
- Added Git change visualisations to the left gutter and scroller with toggle functionality
- Added Git blame feature
- Added basic support for merge conflict markers
- Added Vim mode and associated keyboard shortcuts, can be enabled in settings for Source mode
- Added a customisable shortcut to toggle between Live/Source modes, Option+Shift+M is default
- Enhanced list marker handling and indentation logic
- Improved arrow key navigation for list content in live mode
- Improved error handling for live mode transient render issues

## 0.1.11
- Added inline markdown rendering in table cells
- Added support for markdown code block rendering
- Added frontmatter styling for simple arrays
- Improved mode switching behaviour
- Enhanced table image rendering
- Enhanced inline code styling
- Fixed editor focus during mode toggling
- Fixed initial cursor position in editor and focus on mount

## 0.1.10
- Added HTML and PDF export functionality
- Improved handling of pending changes and flush logic in editor
- Enhanced frontmatter lists handling and styling for YAML fields
- Enhanced table cell editing with inline previews and improved selection styles
- Removed unnecessary multipleOf constraints for line height settings

## 0.1.9
- Added outline controller with drag-and-drop functionality for headings
- Added heading collapse functionality
- Added customizable line height settings for live and source modes
- Added keyboard handling to close find panel with Escape key
- Enhanced task list handling

## 0.1.8
- Added language label for code blocks
- Added outline position customization for the document sidebar
- Added powerquery syntax highlighting

## 0.1.7
- Fixed `Reset Theme to Defaults` so theme/font overrides are cleared correctly at global, workspace, and workspace-folder scopes.
- Improved live-mode thematic break decorations so active-line state and frontmatter boundary rendering stay consistent.

## 0.1.6
- Added settings for theme overrides and per-mode fonts.
- Added a `Markdown Editor Optimized: Reset Theme to Defaults` command to reset all theme colors/fonts to defaults.
- Added line number visibility toggle
- Added rendering for mermaid math blocks

## 0.1.5
- Added wiki link support, including link parsing, local file presense detection, and navigation for `[[...]]` references.
- Added local image source resolution so workspace-relative image paths render correctly in the editor.

## 0.1.4
- Added image insertion and rendering functionality in the editor.

## 0.1.3
- Added support for different list indentations.
- Added frontmatter support with enhanced styling for the editor.
- Added git associations resolver for native source control file loading.
- Improved editor loading time and performance.

## 0.1.2
- Added full find/replace support in the editor, including next/previous navigation, replace current, and replace all.

## 0.1.1
- Improved list handling, including consistent two-space indentation for nested lists.
- Applied packaging and documentation fixes (`package.json`, ignore files, and README updates).

## 0.1.0
- Initial build of the Markdown Editor Optimized (MEO) VSCode extension.
