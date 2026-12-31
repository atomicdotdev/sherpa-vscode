# Atomic Sherpa

Atomic Sherpa (`sherpa-vscode`) is licensed under the **[MIT License](https://github.com/atomicdotdev/sherpa-vscode/blob/release/LICENSE)**. Bundled dependencies and adapted third-party code retain their own licenses; see [Third-party notices](https://github.com/atomicdotdev/sherpa-vscode/blob/release/THIRD_PARTY_NOTICES.md).

Connect **intent to source code** in VS Code-compatible editors: browse workspace intents, edit Atomic intent tickets, review source changes and history, manage **Draft and Shared views**, and explore the **blast radius** of code changes through file, caller, and importer relationships.

The intent editor is built on the MIT-licensed [Markdown Editor Optimized (MEO)](https://github.com/vadimmelnicuk/meo) foundation.

This is an **extension**, not a Markdown Preview plugin. It edits existing intent Markdown files and provides an Atomic version control panel through the in-process `nodeatomic` consumer. Intent validation and attestation are not performed by the editor.

## Install in your existing editor

Download the universal `.vsix` from [Atomic Sherpa on the Open VSX Marketplace](https://open-vsx.org/extension/atomicdotdev/atomic-sherpa). Editors configured to use Open VSX can also install `atomicdotdev.atomic-sherpa` directly from their Extensions view. Microsoft VS Code uses a different marketplace by default; download the VSIX from Open VSX and follow the installation steps below.

[GitHub Releases](https://github.com/atomicdotdev/sherpa-vscode/releases) also provide the same verified, versioned VSIX under **Assets** as an alternative download source. Choose the `.vsix`, not GitHub's source-code ZIP or tarball.

Local packages are written to `releases/`. Use the version confirmed by the build and verification output; a source version bump alone does not update the installed extension.

**Atomic prerequisite:** With bundled `@atomicdotdev/nodeatomic@0.3.0`, supported published runtimes are **Atomic 0.24.0** and **Atomic 0.25.0** (both verified for SCM recording; older 0.22.0/0.23.x `Record` contracts differ). Follow [Atomic’s official installation instructions](https://docs.atomic.dev/getting-started/installation) for your platform and install the complete [v0.24.0](https://github.com/atomicdotdev/atomic/releases/tag/v0.24.0) or [v0.25.0](https://github.com/atomicdotdev/atomic/releases/tag/v0.25.0) release or a runtime with compatible native contracts on the **extension host**, including its CLI, platform library, and `libatomic-runtime.json`. The official installer registers the installation for discovery; manual archives can use PATH or an absolute `ATOMIC_RUNTIME_DIR`. CLI-only installations, integrity failures, unsupported platforms, and incompatible method contracts are rejected. For Remote SSH/WSL/containers, install Atomic remotely. Fully restart the editor after installation or updates. Sherpa does not bundle, download, install, update, or repair Atomic. Intent/Markdown editing does not require Atomic.

**Reviews have a separate requirement:** The verified public review baseline for this build is the published [**Atomic 0.24.0 release**](https://github.com/atomicdotdev/atomic/releases/tag/v0.24.0), and **Atomic 0.25.0** is also supported for full review workflows. Native capabilities—not semver alone—authorize reviews: a verified development build may support them, but a version label never overrides incompatible contracts (including `OpenReview` method options that changed after 0.23.0). On a runtime without compatible reviews, ordinary SCM/history remains available. Review Change reports the installed version when known (or honestly says it is unknown), offers **Installation Guide** and **View Diagnostics**, and issues no review or governance reads, mutations, or automatic retries.

**Setup help:** Run **Atomic: Installation Guide**, use the book button in **Atomic History & Views**, or click a missing/incompatible Atomic warning. The read-only guide identifies the extension host, links to the official instructions, and offers **Refresh Atomic** and **View diagnostics**. It does not run an installer or terminal commands. Repository-upgrade and other backend errors still open diagnostics rather than installation guidance.

Trusted local workspaces show **Install Atomic to enable version control** when Atomic is missing, even before `atomic init` or in a Git-only project. This startup check reads installation metadata without loading native code or running the CLI. Opening an Atomic repository still performs full native integrity and contract validation. Untrusted, virtual-only, and empty workspaces do not probe the local installation.

1. In VS Code, VSCodium, or another compatible editor, open the Command Palette.
2. Run **Extensions: Install from VSIX…** and select that file.
3. Reload the editor window if prompted.
4. Open a vault `intent.md` or `*.intent.md` file. These filenames now default to **Atomic Intent Ticket**.
5. If a file is already open in a text editor or Markdown Preview, close that preview and use **Reopen Editor With… → Atomic Intent Ticket** (or **Atomic Sherpa Intent Editor**). You can also run **Atomic: Open Intent as Ticket**.

**Do not choose Markdown Preview.** It is the editor's generic read-only Markdown renderer and cannot display Atomic ticket fields.

**Updates:** Sherpa is not published to the Microsoft VS Code Marketplace, so a VSIX installed in Microsoft VS Code is not auto-updated by the editor (and editors pointed at a non-Open VSX gallery also miss Open VSX updates). Sherpa checks `https://open-vsx.org/api/atomicdotdev/atomic-sherpa/latest` in the background at most once every six hours and notifies you at most once per newer version, with **Download Update** (opens the official `open-vsx.org` VSIX URL in your browser) and **Release Notes** actions. It never downloads or installs extensions by itself. Disable automatic checks with `"sherpa.updateCheck.enabled": false`, or run **Atomic Sherpa: Check for Updates** from the Command Palette anytime. Installing a newer VSIX over an older one preserves your settings and tickets.

The extension package is `atomic-sherpa` (extension ID `atomicdotdev.atomic-sherpa`) and requires VS Code 1.101.0+. Editor commands, settings, and custom-editor IDs use the `sherpaIntent.*` namespace; version-control commands use `sherpaAtomic.*`. These do not collide with the original MEO extension. Ordinary Markdown keeps its current editor unless you explicitly choose Atomic Sherpa Intent Editor.

## Workspace Intents

Open **Intents** in the Activity Bar to browse the current working-copy files across all workspace folders. Browsing and ticket editing do **not** require Atomic to be installed or the workspace to have an Atomic repository.

- **Workspace projects:** each workspace folder gets a group. Nested workspace folders own their own files; the YAML `project` field is shown in the tooltip, not used to move files between groups.
- **Discovery:** `intent.md` and `*.intent.md` files are included, including hidden or Git-ignored `.vault` entries and files hidden by `files.exclude`. Dependency and VCS paths inside `node_modules`, `.git`, and `.atomic`, and local symlinks resolving outside their workspace folder, are excluded.
- **Type icons:** icons follow YAML `kind`, not workflow status: `feature` uses a lightbulb, `bug` a bug, `chore` tools, `remediation` a wrench, and `review` a code-review icon. An omitted `kind` defaults to `feature`, matching Atomic. Unrecognized kinds use a generic note; unreadable or malformed intent metadata retains a warning. Type is also available in the tooltip and accessibility label. Status stays in the row text: `needs-review` does not classify an intent as a review.
- **Search and filters:** use the search button for literal, case-insensitive title/ID matching, and the filter button for the document's declared status. Custom statuses remain selectable; missing statuses appear as **Unspecified**. Both filters combine. **Atomic Intents: Clear Filters** restores all rows; an empty search or **All statuses** clears the corresponding filter.
- **Sorting:** use the sort button or **Atomic Intents: Sort Intents** to choose Title, ID, declared Status, Priority, Created, or Updated in either direction. The choice is remembered per workspace and survives filtering, refresh, and reload; **Clear Filters** does not reset it. Text/IDs use case-insensitive natural ordering (`2` before `10`); status sorts alphabetically rather than imposing a workflow. Priority sorts Low/Medium/High, followed by custom priorities, then missing values. Dates use declared `created_at`/`updated_at` timestamps, not file times. Missing/invalid values stay last in both directions; ties use title and source path ascending. The menu marks the current sort.
- **Open tickets:** click an intent to open the existing Atomic Intent Ticket editor. Rows show title, ID, and declared status; hover for priority and source path. Missing, malformed, or unreadable metadata leaves a warning row with its path rather than silently hiding the file.
- **Refresh:** saved file creations, changes, moves, deletions, and workspace-folder additions/removals refresh automatically. Use **Atomic Intents: Refresh** to rescan manually.

This is a read-only browser of workspace files, not a historical view index, intent validator, or attestation result. It does not create, delete, migrate, or record intents; the ticket editor remains responsible for explicit edits. A review icon identifies `kind: review` only; it does not load review knowledge-graph evidence, verify findings/signatures, or approve linked work.

## Ticket layout

- **Header:** project/intent breadcrumb, title, status badge, title editing, and Source access.
- **Main column:** rendered Description/Why, acceptance-criterion cards, task cards, file references, scope, and constraints.
- **Criterion links:** open the original source intent when needed, scroll/focus its exact criterion anchor and highlight it for three seconds without changing source text.
- **Sidebar:** status and priority controls, project, author, view, dates, and a collapsed technical-metadata section.
- **Evidence:** expandable verification information with fields for verifier and evidence.
- **Prose editing:** Edit opens a CodeMirror Markdown field; Save changes only that section. Cancel leaves the source untouched.
- **Ticket / Source switch:** YAML and directive delimiters are hidden in Ticket mode and available in Source mode.

Recognized intents require YAML `entry_type: intent`. Metadata that is managed by the CLI, including hashes, IDs, authorship and timestamps, is displayed but not automatically rewritten. Unrecognized source is preserved and accessible in Source mode.

Status suggestions are editing conveniences, not a schema. Setting a criterion to `met` does not manufacture evidence or establish conformance. The validation/attestation panel explicitly says **not checked**: no signature or SHACL result is inferred from author fields or hashes.

## Optional spellchecking

Sherpa does not bundle a spellchecker. For spelling diagnostics and replacement suggestions, optionally install [Code Spell Checker](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker) in VS Code. No separate cspell CLI installation is needed. Sherpa displays diagnostics and supported replacement quick fixes supplied by installed extensions in its ticket/source editor.

Configure spelling through the external extension; Sherpa has no spelling setting or toolbar toggle. Editing, saving, and Atomic features do not require a spelling extension.

## Atomic version control

Open a **trusted, local filesystem** workspace in an Atomic repository, then open **Source Control**:

- **Atomic: <repository>** shows tracked changes and untracked files separately, alongside other SCM providers. Workspace folders inside a repository are supported; multiple repositories get separate providers.
- Click a **Tracked Changes** file to open VS Code's native diff editor: the recorded view baseline on the left and the live working file (including its editor buffer) on the right. Adds use an empty recorded side; deletions use an empty working side. Untracked files still open normally. Opening a diff never restores or writes files.
- Use **+ / Atomic: Add File** on an untracked file to track it. This is not a staging layer; there is no invented index.
- Enter a message and choose **✓ / Atomic: Record Tracked Changes** (or accept the input box). This records the displayed tracked paths, not untracked files, using the displayed status's concurrency fence. Save or close unsaved repository documents first, including documents opened through symlinked repository paths. Backend fence failures are surfaced, not retried automatically.
- **Atomic History & Views** lists typed **Draft / Shared** views. Expand a view to see its change hashes, then click a hash to inspect the change without switching the working copy. **Load more changes…** pages through that view's history.
- Right-click a repository in that panel for **Create View**, **Switch View**, or **Delete View**. New views derive from the displayed current view. Deletion requires confirmation and excludes the current view. Switching never bypasses Atomic's dirty-working-copy check and also refuses unsaved editor documents.

- **Atomic: Push View** and **Atomic: Pull View** choose a remote and view names, then show **one editable identity input**. With a preview-capable SDK and runtime it is prefilled with the native server user default, explains global-default fallback, and displays local status. Press Enter to proceed with that identity, edit it to override for this operation, or Escape to cancel. Validation errors stay inline; there is no second success/confirmation picker. The standard SDK currently uses the manual-entry compatibility path. **Atomic: Add Remote** records a remote through the native service.
- Interactive sync explicitly requests the server profile's user `identity`, then the global user default—not an automation `agent_identity`, agent environment override, or guessed subdomain identity. CLI/agent transport policy is unchanged. Explicit agent identities remain available if intentionally entered and locally valid. A failed operation is never silently retried as a human.
- The simplified preview flow ignores stale repository overrides and does not remember per-operation changes or modify global identity settings. Clearing the input uses the displayed user default. Native Atomic validates the entered name and rechecks credentials during sync; local availability does not prove signing-key availability or server write access. Older SDKs cannot truthfully provide this user-default policy and retain the explicitly labeled manual-entry compatibility path. Sherpa never reads private keys or reimplements native selection rules in JavaScript.
- **Atomic: Insert View Into View** inserts all changes from one view into another with Atomic's dependency closure and conflict rules. It asks for confirmation and uses the native insertion API; it does not promote Draft/Shared scope. Pull and insertion may refresh the working copy when targeting the current view, so save or close unsaved repository documents first. Inactive targets do not update host files, and unrelated current-working-copy conflict paths are not treated as inactive-target insertion failures.
- Filesystem events trigger debounced refreshes; **Atomic: Refresh Version Control** retries discovery and reloads state. Errors are available in the **Atomic Version Control** output channel.

### Change detail

Expand a view in the left **Views** tree and click a change hash. Hashes use Atomic's CLI-compatible Base32 encoding; full hashes are available in the tooltip and detail page. Inspection never switches the working copy. The change dashboard presents the recorded request/evidence chain, usage, activity, files/impact and trust panels, with the native chronological ledger available through **Raw ledger**.

- **Server insights:** click the repository, or a **Shared** view before selecting a change, to see a snapshot of what its Atomic server holds: recorded cost and tokens, changes with AI usage, recent activity, and the top intents, models and tools. The repository page also counts intents across every view, so work that has not reached the default view is not read as nothing happening. Sherpa reads this over HTTPS as your own Atomic identity, using a five-minute token that the Atomic CLI signs (`atomic identity sign`; the private key never leaves Atomic and the token is never stored or shown). Each snapshot is kept for a minute and shown immediately on return; **Refresh** reads it again. Draft views are never sent to the server. This needs a remote that points at a project on an Atomic server that provides insights, and a user identity registered with that server; otherwise the panel says which of these is missing.
- **Lazy navigation:** expanding a view requests 30 history rows with `allViews=false`. Only clicking a hash loads its change details and explicitly linked intents, including for Shared views. There is no bulk change hydration or aggregate dashboard.
- **Plan ID and intent associations:** the report shows the native API's governing `planId` and its recorded graph/turn source, plus separately labeled intent documents edited by the change. Atomic resolves change-local declarations and current UID/human-key aliases; the webview does not guess governance from filenames, commands or a shared session. Older records with no `plan_id` can still show their associated intent and causal edit evidence without a false “requirement failed” warning. Ambiguous references and partial lookup remain explicit. Current title/Why/source controls are under **Plan, intent & verification notes**; neither a historical intent snapshot nor SHACL/signature/repository-wide 1:1 verification is implied.
- **Recorded attribution:** decoded GetChange metadata supplies vendor/model/tool, input/output/cache/reasoning/reported-total tokens and exact micro-USD cost for the selected change. No model prices are estimated. Conflicting request records are excluded with a warning; missing values remain unknown. These are recorded values, not an independently verified invoice.
- **Native graph and file summaries:** `GetChange.metadata.graphSummary` supplies added vertex spans, changed edge maps, uncompressed content bytes, changed-file count, and each path's native symbol/hunk description. The CLI and libatomic share the same Rust counting and per-path aggregation helpers. No provenance counts, reconstructed diffs or bundle-size estimates are substituted. Older addons show a compatibility notice and known affected paths, not invented zero counts. Tool-read paths are not treated as changed files.
- **Historical file diffs:** click an eligible filename in the change report or a directly edited blast-radius file to open `vscode.diff` beside the report. Both sides are immutable, read-only snapshots of that selected change's before/after content—not the working-copy file—and already-open diffs survive navigation. Indirect caller/importer files are not offered a fabricated change diff. Snapshot contents stay in the extension host, with an 8 MiB UTF-8 text limit per revision and bounded 32 MiB caches. Binary, directory, missing and unsupported revisions are not silently rendered as empty files.
- **Blast radius:** the selected-change panel follows Noname's module × hop heatmap: pink direct-file cells, hop-2 caller/importer cells, total bars, a proximity legend and clickable file drill-down. **Open in change graph →** opens the same change's direct edits and structural links, not repository-wide history. Hop counts deduplicate paths; no co-change inference, hash-jitter impact percentages or score-based hiding of callers is used. Graph drawing is capped at 100 files with a visible note; the matrix/drill-down retains all returned files.
- **Structural coverage:** opt-in native `GetChange.blastRadius` compares recorded before/after sources, including deleted code, and follows incoming current-KG `CALLS`/`INCLUDES`. It does not read unsaved/working-copy sources or automatically enrich the KG. This is a **current repository KG observation, not a historical or view-isolated dependency snapshot**. Unsupported languages, missing content/definitions and bounded analysis are marked partial. An absent result is marked unavailable, never mislabeled a private change or zero impact. See **Analysis coverage** for details.
- **Recorded actions:** the dashboard groups consecutive recorded kinds for display, not inferred agent phases. **Raw ledger** retains the full bounded ledger in recorded order with original kinds and inline command/path previews. Relationship, duration and exact JSON remain under **Recorded ledger metadata**.
- **Attestation evidence:** historical signature validity, source freshness, unknown signer trust and editor-buffer comparison remain separate from link checks and SHACL validation.
- **Metadata boundary:** libatomic projects safe fields from the canonical Rust-loaded change and retains the V3 bundle. nodeatomic generates the updated types from that addon's descriptor. Atomic Sherpa validates the metadata's schema and change hash and sends decimal-string counters, not binary bundles, prompts or reasoning text, into the webview. Graph counters preserve uint64 precision; BigInt arithmetic preserves token and currency precision.
- **Exact signed document:** opens the backend's exact stored signed JSON-LD in a frozen, script-free viewer, never mutable editor text. Already-open snapshots remain unchanged by later navigation or refresh.

All detail reads use the packaged in-process consumer. Webview actions and intent source paths are allowlisted, and later navigation/refresh fences stale results. No CLI subprocess, private-key access, direct database parsing, automatic repair or filesystem fallback is used for evidence reads. Ticket attestation badges remain separate work.

The native-field development path is **Atomic/libatomic → nodeatomic → Atomic Sherpa**: add the decoded projection in the producer, explicitly build/install its addon in nodeatomic, regenerate nodeatomic's codecs/types from the embedded descriptor, then rebuild Atomic Sherpa's consumer/runtime. Missing fields should be exposed along that chain, not decoded from the V3 bundle in JavaScript. Consumer build scripts do not compile or discover the producer. Restart the development extension host after updating its native runtime.

### “Repository upgrade required” on an existing repository

A `.atomic/atomic.redb` file can exist but use an older schema than the packaged native addon. If **Atomic Version Control** output reports `PATH_CLAIMS migration required`, the repository was discovered correctly; the backend is refusing legacy-schema reads.

Back up the repository (including `.atomic` and its change store), stop other Atomic operations, and use a compatible current Atomic CLI to run this **inside each affected repository**:

```sh
atomic doctor repair-native-indexes
```

This explicitly writes/rebuilds derived database indexes from repository authority. If it refuses, preserve the full error and resolve the reported authority problem rather than deleting the database or reinitializing the repository. Once it succeeds, run **Atomic: Refresh Version Control**. The extension does not run migrations or repairs automatically. Click the panel's warning or recovery item to open the exact per-repository error and guidance.

All repository calls run in the extension host through `nodeatomic` → the separately installed Node-enabled `libatomic.dylib`, `libatomic.so`, or `libatomic.dll`. nodeatomic selects the host OS/CPU, validates release metadata/checksums and native method compatibility, then loads the library in-process. Baseline SCM compatibility is independent of the complete ReviewService capability gate; an exact whole-descriptor fingerprint is not a global feature requirement. Incompatible method contracts still fail closed. Discovery follows the active Atomic executable on PATH (including executable symlinks), or explicit `ATOMIC_RUNTIME_DIR`, `LIBATOMIC_ADDON`, or `ATOMIC_BIN` configuration. Do not set `ATOMIC_RUNTIME_DIR` together with `LIBATOMIC_ADDON`; paths must be absolute. Automatic discovery excludes empty/relative PATH entries and the current working directory. Use a trusted installation PATH, not workspace-controlled executables.

SCM/evidence operations, including **Push View**, **Pull View**, **Insert View Into View**, and **Add Remote**, use no CLI subprocess, daemon startup, socket, direct database access, or webview native access. The trusted local Rust service uses authentication shared with the CLI; private keys, JWT signing, and delegation stay in Rust, never JavaScript. Native reports, push refusals, partial pull failures, and insertion conflicts are surfaced in **Atomic Version Control**. Missing/incompatible runtimes fail with installation/recovery guidance, not an automatic download, compiler invocation, schema repair, or fallback to another installation. Native editor diffs use read-only backend content; no automatic repository initialization, untracking, or restore mutation is added by this panel.

### Change / source-intent reviews

Right-click a **recorded change** under **Atomic History & Views → Views → [view]**
and select **Review Change**. Review is no longer an action on the view itself.
The selected full change hash and native recorded governing intent identify the
pair; titles, edited paths and view membership are not ownership evidence.
Multiple resolved sources require an explicit choice. Missing/unavailable
governance fails with guidance rather than falling back to a view-wide review.

Before showing progress, reading governance/review data, or opening a panel,
Sherpa checks the successfully loaded runtime for the complete compatible native
ReviewService lifecycle. Unsupported reviews receive feature-specific upgrade
guidance, not a repository-schema repair or a global “Atomic unavailable” state.
The verified public review baseline for this build is the published **Atomic 0.24.0**
release, with **0.25.0** also supported; an actual capability-bearing development
build must match those native method contracts. Install or
activate a compatible complete runtime on the extension host and fully restart
the editor before trying again. Missing/broken runtimes retain their distinct
integrity, load, platform, or contract errors.

Before preparing anything, Sherpa reads retained native review details for the
exact pair, including completed records:

- **Completed review:** show its retained evidence and original AC judgments;
  do not generate, prepare, reopen native work or create a replacement.
- **Existing incomplete review:** resume the same review without changing its
  judgments, ID or pins. Duplicate matching records require an explicit choice;
  completed records are preferred over incomplete ones.
- **No matching review:** prepare a read-only original-criterion preview. Only
  **Open review work**, followed by host confirmation, stores the exact preview
  through native `openReview`. This does not approve, sign, record, insert or push.
- A source intent marked `done` is not proof that this change was reviewed. If no
  matching review is retained, Sherpa reports that fact and creates nothing.
- Failed/incomplete lookup is not treated as absence. Legacy spanning view
  reviews are retained but never reinterpreted as exact-pair review work.

The React review defaults to **Overview**: a plain-language inspection brief,
concrete files/functions/measurements to inspect next, and visible audit, metric
and blast-radius summaries. **Audits**, **Metrics**, **Blast radius** and **Criteria**
provide focused detail rather than a raw evidence dump:

- Audits distinguish findings, completed checks, skipped checks and execution
  errors. Baseline reads are separate from audit coverage; audits do not execute
  the test suite.
- Metrics show native before/after values and supplied coherent deltas, with
  counting conventions and source regions available on demand. New-file or absent
  baselines are not fabricated zeroes; missing/unsupported observations are grouped.
- Blast radius shows native risk drivers, changed functions, module-level changes,
  bound caller relationships, contract issues and unresolved/search coverage.
  Zero observed callers under incomplete coverage is explicitly not isolation.
- Criteria retain the original source ACs/anchors and stored reviewer judgments.
  Raw card JSON, hashes and long evidence diagnostics remain advanced disclosures;
  exact exports still preserve every original byte.

Calculations come only from the selected change in the retained native subject.
Reopening a completed review does not generate a new report or query a live view
as a substitute for historical dependency evidence. Unsupported/inconsistent
sections remain visibly unavailable. **Open recorded change** is a fixed host
action for source/diff inspection, not a browser-supplied path/hash command.

Unavailable observations are not passing evidence. Stored
`done` and native signature verification are labelled separately; neither proves
reviewer independence, trust, present applicability or defect-free code. The view
appears only as retained evidence context. **Open stored judgments** navigates to
the validated review UID's safe existing document; editing remains the existing
Intent editor workflow. No approval/signing controls are introduced here.

**JSON** exports the exact native `atomic.review.detail.v1` payload for retained
work, or exact `atomic.review.subject.v1` payload for a preview, preserving all
evidence and numeric precision. Opaque subject bytes are never parsed/reserialized
for native transport; the host retains the original bytes. Unsafe integer values
are explicitly omitted from display-only JSON instead of shown as rounded facts.
Opening retains the same UUID/request/subject before awaiting native mutation;
uncertain outcomes require an explicit exact retry, never an automatic replacement.
Pending opening requests are host-memory-only (not persisted UI authority), bounded
to eight previews/requests; restart rechecks native retained work first.

Admission accepts the supported source workflow/worklist/detail schemas, exact
change/source/criterion/card identities and coherent revision pins. Lookup is
capped at 500 review records, envelopes at 64 MiB and arrays at 65,536 entries;
visible criteria/cards are capped at 200 with complete evidence in exports.
Unknown, oversized, unreadable or inconsistent records fail closed.

Review uses shared React/TypeScript, VSCode Elements/Codicons and compiled
Tailwind/VS Code-token styles through Bun. The static shell uses only packaged
assets, a restrictive nonce CSP and validated display messages. No raw evidence,
generic native calls, paths, IDs or signing keys cross the webview action bridge.
Current host revision, trust, owner, cancellation and disposal guard actions.
Bounded/versioned `getState()` / `setState()` restores tabs, searches, filters,
disclosures and scroll, scoped to repository/project/change/source/review/revision.
Cached state never authorizes workflow actions or approval. Intent and Change's
broader frontend migrations and React Flow remain separate work.

### Criterion links

Review task criterion chips open the **original source intent's acceptance
criterion**, not a copied review task or the first matching title. A source
directive such as `:::acceptance-criterion{#<UID>-ac-1 ...}` already carries its
persistent identity; the ticket renders `id="atomic-criterion-<UID>-ac-1"` from
that ID. No HTML anchor or new ID is inserted into signed Markdown.

Bare IDs and `urn:atomic:ac:...` references normalize to the same anchor. Local
links highlight/focus the unique criterion; cross-intent task links resolve only
within the originating canonical vault and open an existing safe source document.
Multiple comma-separated `satisfies`/`criteria` references get individual links.
Missing, duplicate, malformed or conflicting references fail without guessing,
creating files, rewriting evidence or opening arbitrary external targets.

An already-open target editor is reused, including dirty/aliased documents. New
target editors queue the criterion identity until initialization completes.
Ticket mode scrolls/focuses/highlights its criterion; Source mode selects its
current source header. Neither path saves, changes status, resets drafts/history
or signs anything. The host uses a fragment-free document URI so a navigation
anchor cannot create a duplicate dirty editor model. This is a targeted navigation
addition, not the broader Intent frontend migration.

## Adoption analytics

Analytics are **enabled by default**, with the production relay at `https://atomic-sherpa-telemetry.netlify.app/api/sherpa-telemetry`. Before the first collection, Sherpa shows a one-time notice offering **Disable Analytics** and **Keep Enabled**. No installation ID is created and no event is sent while that notice is pending. Choosing Keep Enabled or dismissing the notice preserves the current setting; choosing Disable Analytics saves an application-level opt-out before collection can start. Existing explicit opt-outs are preserved.

Collection is controlled by Sherpa's own settings and **ignores the editor's telemetry setting**: setting `"telemetry.telemetryLevel": "off"` or `"error"` in VS Code does not stop Sherpa analytics. Disable collection at any time with `"sherpa.telemetry.enabled": false`. Workspace settings cannot opt users in. An empty or invalid HTTPS `sherpa.telemetry.endpoint` disables collection rather than falling back to another service. No browser SDK, keystroke/scroll tracking, session replay, or error collection is installed.

The extension uses these 46 fixed event names. Feature events count successful, meaningful use, not arbitrary command invocations:

| Event | Trigger |
| --- | --- |
| `sherpa.activation` | Once per extension-host session when collection first becomes allowed, including a late opt-in. |
| `sherpa.repository_connected` | A newly discovered Atomic repository has successfully loaded status and views. |
| `sherpa.intent_opened` | An `intent.md` or `*.intent.md` custom editor has been created; ordinary Markdown is excluded. |
| `sherpa.change_inspected` | Recorded change details have loaded and been selected in the history webview. |
| `sherpa.change_recorded` | Sherpa's explicit Record command successfully records a change, before refreshing its UI. |
| `sherpa.intent_searched` | A non-empty workspace intent title/ID search is applied. |
| `sherpa.intent_filtered` | A workspace intent status filter is changed. |
| `sherpa.intent_sorted` | The workspace intent sort order is changed. |
| `sherpa.intent_filters_cleared` | Active workspace intent search/status filters are cleared. |
| `sherpa.file_added` | Files are successfully added to Atomic tracking. |
| `sherpa.view_created` | An Atomic view is successfully created. |
| `sherpa.view_switched` | The Atomic working-copy view is successfully switched. |
| `sherpa.view_deleted` | An inactive Atomic view is successfully deleted after confirmation. |
| `sherpa.view_pushed` | A view push succeeds. |
| `sherpa.view_pulled` | A view pull succeeds. |
| `sherpa.view_inserted` | A confirmed view insertion succeeds. |
| `sherpa.remote_added` | An Atomic remote is successfully added. |
| `sherpa.history_opened` | A user-requested history/view display successfully loads, excluding refreshes. |
| `sherpa.project_opened` | The user opens the project page from Atomic History and it is shown. |
| `sherpa.project_insights_opened` | After the user opens the project page, the project's server insights are shown. Excludes refreshes and automatic re-reads. |
| `sherpa.view_insights_opened` | After the user opens a shared view, that view's server insights are shown. Excludes refreshes and automatic re-reads. |
| `sherpa.insights_refreshed` | The user presses Refresh and newly read server insights are shown. |
| `sherpa.file_diff_opened` | A working-copy or recorded-change file diff opens successfully. |
| `sherpa.review_opened` | A recorded-change review preview or retained review is shown. |
| `sherpa.review_started` | A confirmed recorded-change review is successfully created. |
| `sherpa.change_graph_opened` | The user explicitly opens the selected change graph. |
| `sherpa.blast_radius_used` | The user interacts with blast-radius filtering or drill-down. |
| `sherpa.attestation_inspected` | A stored intent attestation is successfully loaded and displayed. |
| `sherpa.signed_document_opened` | The exact stored signed intent is opened read-only. |
| `sherpa.markdown_opened` | An ordinary Markdown custom editor is opened, excluding intent tickets. |
| `sherpa.intent_edited` | An explicit ticket-field Save or Enter applies changed fields to the editor; not an automatic commit or disk-save confirmation. |
| `sherpa.editor_mode_changed` | The user changes the active ticket/live/source editor mode. |
| `sherpa.read_only_toggled` | The user changes the editor read-only setting. |
| `sherpa.outline_toggled` | The user changes editor outline visibility. |
| `sherpa.line_numbers_toggled` | The user changes editor line-number visibility. |
| `sherpa.content_width_toggled` | The user changes constrained editor content width. |
| `sherpa.default_editor_set` | Sherpa is successfully set as the default Markdown editor. |
| `sherpa.theme_selected` | A selected editor theme is successfully applied. |
| `sherpa.theme_reset` | The editor theme is successfully reset to defaults. |
| `sherpa.theme_imported` | A validated theme is successfully imported. |
| `sherpa.theme_exported` | The current theme is successfully exported to a file. |
| `sherpa.theme_deleted` | An imported theme is successfully deleted after confirmation. |
| `sherpa.html_exported` | An HTML document export successfully writes its output. |
| `sherpa.pdf_exported` | A PDF document export successfully writes its output. |
| `sherpa.update_download_clicked` | The user clicks **Download Update** on an update-available notification. |
| `sherpa.update_dismissed` | The user dismisses an update-available notification without choosing an action (**Release Notes** is not counted as either). |

Canceled dialogs, failed/no-op operations, automatic refreshes, typing, and undo do not generate feature-use events. Mode/preference initialization and restoration do not count as user changes. Ticket-field Save/Enter applies changed fields to the editor; `sherpa.intent_edited` does not mean those changes have been saved to disk.

Each request contains six required fields — schema version `1`, event name, a random installation UUID, extension version, coarse OS (`darwin`, `linux`, `win32`, `other`), and coarse editor family (`vscode`, `cursor`, `windsurf`, `vscodium`, `other`) — plus the optional `editorVersion` field carrying the host editor's version (`vscode.version`, for example `1.151.1` or `1.152.0-insider`). VSCodium maps to `vscodium`, VS Code and VS Code Insiders map to `vscode`, and other VS Code forks with unrecognized product names map to `other`. Unknown editor names are never sent verbatim, and malformed `editorVersion` values are omitted rather than sent. The relay accepts both six- and seven-field envelopes so older clients keep working after relay updates. The UUID is created and stored in extension-host global state only after collection is allowed; it is not VS Code's machine/session ID, a repository identity, or a user account. `telemetry.json` publishes the event/property classifications and is included in the VSIX and `code --telemetry` output.

No source code, paths, search text, filter values, repository/view/intent IDs, titles, prompts, command arguments, exception messages, stacks, precise OS build versions, or editor logger common properties are sent. The Netlify Function receives the client's network connection; Netlify may process IP addresses and request metadata for hosting/security and per-IP rate limiting. The function does not log request bodies and does not forward client IP headers, user agents, cookies, URLs, or referrers to Datadog. Datadog receives the relay's connection, the fixed application ID, event name, pseudonymous installation ID, and allowlisted metadata.

**Request identity:** Sherpa supplies only the JSON content-type header, not a custom User-Agent or installation credential. An HTTPS wire capture from the installed extension on VS Code 1.149.1 observed the runtime-added `User-Agent: node`; other hosts may differ. This generic header cannot identify Sherpa. The relay validates the exact event/payload allowlist and applies per-IP rate limits, but does not authenticate installations. A custom User-Agent would also be spoofable; do not use it as an authentication filter or embed a shared secret in the VSIX.

Turning off Sherpa analytics clears queued events, cancels in-flight requests where possible, and removes the local UUID. Re-enabling creates a new UUID. Revocation cannot recall data already received by the relay or Datadog, and is not a request to delete historical provider data. At most 20 events wait in memory, requests are sequential with a three-second client timeout, and nothing is persisted for delivery or retried. Shutdown discards pending work. Network/service failures do not block editor operations. Activity that occurs while disabled is not replayed on opt-in.

These measurements describe **participating extension-host installations**, not unique people, a complete installation census, or bot detection. Profiles, remote hosts, reinstalls, and identity resets can produce multiple IDs; automated agents can also perform legitimate work. Telemetry cannot retroactively classify Open VSX downloads.

### Deploy the Netlify relay

The relay is independent of Atomic's backend and has no database. `netlify.toml` builds `netlify/functions/sherpa-telemetry.mts`; the only ingestion route is `/api/sherpa-telemetry`. Its server-side Datadog application is fixed to **Atomic Sherpa**, ID `82245a6a-6a26-4fa4-a1f8-97e2fe772a8c`, on **US1**. Resolve the identity through Datadog's [application listing API](https://docs.datadoghq.com/api/latest/rum/list-all-the-rum-applications/), not manual transcription. Changing the destination requires a reviewed server-code change, not a client-supplied URL/application ID.

The **Engineering** team's dedicated project is [atomic-sherpa-telemetry](https://app.netlify.com/projects/atomic-sherpa-telemetry), with ingestion at `https://atomic-sherpa-telemetry.netlify.app/api/sherpa-telemetry`. It is separate from the `atomic.dev` website and is the extension's default endpoint. Verify intake and dashboard visibility as described below after relay changes.

Browser visits to the relay's root (`GET /`) return a temporary redirect to the [Atomic Sherpa Quickstart](https://docs.atomic.dev/getting-started/sherpa-quickstart). The redirect does not apply to the telemetry route: `GET /api/sherpa-telemetry` still returns `405` with `Allow: POST`. Verify that the quickstart is live before deploying the root redirect.

1. Revoke any Datadog API key previously exposed in chat or other shared material. Create a replacement API key specifically for this relay. Never paste it into chat, editor settings, a source file, a CLI argument, or the VSIX. Do not use the public client token or an application key.
2. Authenticate to Netlify, create/select a dedicated project in the intended team, and link this checkout. These commands use a pinned CLI without adding it to production dependencies:

   ```sh
   npm exec --yes --package=netlify-cli@27.25.0 -- netlify login
   npm exec --yes --package=netlify-cli@27.25.0 -- netlify sites:create
   npm exec --yes --package=netlify-cli@27.25.0 -- netlify link
   ```

3. In that project's **Environment variables**, enter the replacement as `DD_API_KEY`, mark it secret where supported, and use the **Production** context. Prefer the **Functions**-only scope when the plan supports scoping (Netlify documents this for Pro and above); otherwise the default scope must include Functions. An all-scopes key is also available to builds, so keep build code trusted and never substitute it into client bundles. Do not upgrade a plan automatically. Leave previews without a key. Runtime environment variables belong in Netlify, not `netlify.toml` or this repository. Deploy again after secret changes. See [Netlify's function environment-variable guide](https://docs.netlify.com/build/functions/environment-variables/).
4. Build locally and deploy the linked project:

   ```sh
   npm ci
   npm exec --yes --package=netlify-cli@27.25.0 -- netlify build --offline
   npm exec --yes --package=netlify-cli@27.25.0 -- netlify deploy --prod --context production
   ```

5. Inspect deployment post-processing logs to verify the rate-limit rule was registered. Netlify documents that an invalid rule can leave a deployment successful without applying the limit. The configured rule allows 120 requests per 60 seconds per IP/domain; enforcement can lag by up to ten seconds. See [Netlify rate limiting](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting).
6. Install the freshly built VSIX in a disposable editor profile (this check passes regardless of the editor's telemetry setting). Verify the production endpoint default and the first-run notice before choosing Keep Enabled or dismissing it. In Datadog Product Analytics, choose Atomic Sherpa and **Server Events** and confirm `sherpa.activation` and feature-use events appear. HTTP 202 means intake acceptance, not proof that a dashboard has indexed the event. Exercise each feature group and verify cancellation, no-op actions, automatic refreshes, and Disable Analytics do not produce feature events. Deploy additions to the relay allowlist before distributing the corresponding extension; the previous relay rejects unknown event names. Do not add browser SDK instrumentation to finish the application setup wizard.

For an uninstrumented application that only shows SDK onboarding, the [application update API](https://docs.datadoghq.com/api/latest/rum/update-a-rum-application/) can enable Product Analytics without installing a browser SDK. After reading the existing configuration, set `product_analytics_retention_state` to `MAX`, `product_analytics_replay_sample_rate` to `0`, `apm_rum_flat_sampling_replay_enabled` to `false`, and `apm_rum_flat_sampling_replay_sample_rate` to `0`. Re-read the configuration to confirm those values and preserve unrelated settings, including the RUM processing state and SDK remote configuration. Use a short-lived setup token scoped to `rum_apps_read`, `rum_apps_write`, and `product_analytics_apps_write`; never put it in chat, source files, the VSIX, or the relay environment, and revoke it after setup.

To distinguish intake acceptance from indexing, the [scalar analytics API](https://docs.datadoghq.com/api/latest/product-analytics/compute-scalar-analytics/) can count server events for the application and a fresh verification installation UUID. Check the count before and after sending one marked verification event through the production relay; allow for indexing delay. A `202` alone does not establish that an event is queryable.

The handler accepts only POST JSON with the exact shared schema and at most 1,024 actual streamed bytes. It rejects unknown properties/events and the default `/.netlify/functions/...` alias; a missing server key fails closed. It sends one request to the fixed [Datadog server-event API](https://docs.datadoghq.com/api/latest/product-analytics/send-server-side-events/), with redirects disabled, a five-second timeout, no retries, and no forwarding of upstream response bodies. Only Datadog 202 yields relay 202. Relay sources, local environment files, and Netlify deployment state are excluded from the VSIX.

**Operations:** the endpoint is public and installations are not authenticated. Payload validation and per-IP limits reduce abuse; they do not prevent spoofed valid events, distributed submissions, or shared-NAT contention, and are not a global spending cap. Review Netlify and Datadog billing/retention controls, configure available usage alerts, and assign an owner before rollout. Datadog documents a 15-month server-event retention period; confirm current account terms and deletion controls. Removing the runtime key and redeploying stops Datadog forwarding but is not a Netlify traffic/cost cap. This checkout does not provision provider accounts, change billing plans, or automatically deploy on extension release.

### Adoption dashboards

After confirming real events in Product Analytics, use the Server Events picker to create:

- Daily/weekly active participating installations: unique user IDs on any tracked event, broken down by editor, OS, and extension version.
- Feature adoption: distinct installation IDs per feature event compared with active participating installations in the same time window. Show event counts separately to distinguish reach from repeated use.
- An optional workflow funnel: activation → repository connection → intent opening → change recording → change inspection. Users can take other orders or skip steps; this is not a correctness/workflow gate.
- Retention cohorts from first observed activation to later feature activity. Re-enabling after revocation creates a new identity, and disabled installations are not represented.

No dashboards or production acceptance are implied by a local build. For local development, `netlify dev` runs the actual function; keep development keys out of files tracked or packaged by the extension. The focused checks are `bun test scripts/telemetry.test.mjs scripts/telemetryOnboarding.test.mjs scripts/telemetryRelay.test.mjs`; `npm run typecheck` also checks the relay.

## Develop and package

Build requirements: Node.js 22+/npm (for VSCE 4), Bun, and a VS Code-compatible editor. `npm ci` installs the exact published `@atomicdotdev/nodeatomic@0.3.0` package and its prebuilt JavaScript/codecs using the committed lockfile integrity. A clean checkout builds without a vendor directory or sibling repository. Atomic Sherpa never builds Rust, regenerates SDK codecs, or searches for Atomic producer sources. Building/packaging does not require a native library unless an explicit runtime override requests the native smoke.

The standalone Mermaid browser runtime is also bundled from installed dependencies,
so lockfile sanitizer security updates reach the VSIX instead of leaving an older
DOMPurify copy embedded in an upstream prebuilt script.

The minimum editor, VS Code 1.101.0, bundles Electron 35.5.1 and Node 22.15.1. Puppeteer 25 requires Node 22.12+; VS Code 1.100.x still uses Node 20 and is not supported. Keep Puppeteer's separate ESM export bundle. Packaged HTML/PDF export commands were verified in the actual VS Code 1.101.0 extension host on macOS ARM64 with Chrome, including Mermaid, inline/block math, highlighting, and embedded local images. Windows/Linux minimum-version extension-host validation remains required.

The published SDK's generated codecs and method contracts come from the verified
Atomic v0.25.0 producer (descriptor
`73dd51aad5ff0d6f9f8f15282ba4a28b27a3426db6f2a4074e1f7c6ff532774a`).
The build bundles the installed package's public entry point and copies its
`dist/release-provenance.json` into `dist/nodeatomic/release-provenance.json`.
That file retains the upstream SDK revision and exact native build-input pins;
the VSIX verifier requires its SDK version to match the pinned dependency.
Sherpa maintains no downstream SDK or runtime compatibility patch.

Published Atomic 0.24.0 and 0.25.0 provide the verified SCM and review method
contracts for this build. The complete native ReviewService contract is checked
separately before any review dispatch. A version label alone never authorizes
incompatible methods.
To adopt different native methods, publish a new upstream SDK, update Sherpa's
exact dependency and lockfile, then run the host/native and packaged-VSIX checks.
Matcher/codegen tests live upstream. Never edit only a fingerprint or weaken
integrity, platform, manifest or method-contract checks.
The VSIX does not install or activate a native runtime. Fully restart Catalyst
after explicitly installing/activating a compatible complete runtime on the
extension host.

Local macOS ARM64 handoff artifacts are `releases/atomic-sherpa-0.0.8.vsix` and
`releases/atomic-runtime-0.22.1-source-review-macos-arm64-release-local.tgz`. The runtime
archive contains the prebuilt CLI/library/manifest and its activation/rollback
notes; it is not a public release. It was staged without changing the registered
runtime or shell profile. Extract it into a new directory, explicitly select that
directory as the extension host's `ATOMIC_RUNTIME_DIR` (or register it through an
explicit installation workflow), then fully restart Catalyst. Never overwrite a
runtime that an editor may have loaded. Other platforms need matching producer
artifacts; this local macOS package makes no cross-platform support claim.
This release-profile runtime supersedes the earlier debug-profile archive.
Sherpa 0.0.7/0.0.8 update presentation/navigation and use the same native descriptor
as 0.0.6, so no additional runtime rebuild or activation is needed for these UI updates.
On the development workstation, explicit user-approved activation was subsequently
completed under `CATA::continuouslee::17`, with the old runtime and registration
backup preserved. Extracting the archive alone does not activate it elsewhere.

```sh
npm ci
npm test
npm run typecheck
# Optional integration smoke: Atomic CLI is used only to create a temporary fixture.
# Requires a complete installed runtime on PATH or an explicit ATOMIC_RUNTIME_DIR.
npm run test:atomic:native
# Native dispatch without creating a repository (also supports PATH discovery).
npm run test:atomic:runtime
# Supported SCM runtime: real SCM plus local review refusal, using a matching CLI/library pair.
ATOMIC_RUNTIME_DIR=/path/to/0.24.0 ATOMIC_BIN=/path/to/0.24.0/atomic npm run test:atomic:compatibility:native
# Review-capable runtime: same SCM scenario plus native review inspection.
ATOMIC_RUNTIME_DIR=/path/to/review-runtime ATOMIC_BIN=/path/to/review-runtime/atomic npm run test:atomic:compatibility:native -- --reviews
# Optional view-tree host-module and built overview browser checks (requires Chrome/Edge).
npm run test:atomic:graph
# Draft-review dashboard browser check (requires Chrome/Edge).
# ATOMIC_REVIEW_JSON can additionally supply a real native snapshot report.
npm run test:atomic:review:browser
# Real Node/native recorded-draft report and admission check (installed runtime).
npm run test:atomic:review:native
# Explicit read-only reuse validation against an existing review (no publication).
npm run test:atomic:review:reuse -- --repository /path/to/repo --view draft-name --review EXISTING_ID
npm run package:vsix
# Recheck an existing archive (defaults to the current manifest's release filename).
npm run verify:vsix
```

The extension build bundles only JavaScript/protobuf dependencies as `dist/nodeatomic/index.mjs`. It checks lazy import, codec access and missing-runtime rejection in **Node**, not Bun. With an explicit runtime override it additionally checks actual native dispatch; an import alone is not evidence that a library loaded. The default build does not copy, remove or overwrite native libraries. `.vscodeignore` excludes legacy `dist/native/**` and native filenames even if old build artifacts remain on disk.

`package:vsix` deliberately sets no platform target. It validates the generated archive's identity/version, rejects platform-targeted manifests and native payloads, and runs the exact archived consumer from an isolated temporary directory without `node_modules`. Native dispatch is also checked when a runtime override is present. This guards against accidental sibling-checkout dependencies and stale native assets. `verify:vsix` accepts an archive path as an optional argument. Neither command publishes to the Marketplace.

**Universal packaging is not a claim of tested support on every host.** The external producer currently supplies macOS ARM64, Linux x64 glibc, and Windows x64 runtimes. Validate the same VSIX inside the actual VS Code/Electron extension host on each platform before claiming compatibility. Node-only integration tests do not establish Electron compatibility. Remote hosts need their own matching runtime. Browser preview does not exercise this panel. External Atomic installers and self-update must preserve the complete CLI/library pair; this extension does not implement those installation paths.

Alternatively, open this repository in VS Code and press **F5** to launch its Extension Development Host. Open `examples/sherpa.intent.md` there as **Atomic Intent Ticket**.

For a browser-only demo after building, run `npm run preview` and open `http://127.0.0.1:4173`. The demo uses the same built webview, but changes stay in memory. It does **not** install the extension or test VS Code file saving, host navigation, or CLI integration.

With the preview running and Chrome/Edge installed, `npm run test:browser` runs the browser smoke check. `CHROME_PATH` can select an executable; `SCREENSHOT_PATH` optionally saves a screenshot.

### Prepare a future release

Run the helper from a clean `release` branch. These commands prepare a new version; publishing an existing verified VSIX does not require another version bump.

```sh
npm run release:prep -- patch --dry-run
npm run release:prep -- patch
# Review package.json, package-lock.json, and CHANGELOG.md.
npm run release:finalize
```

Preparation synchronizes the manifest version and both lockfile version fields, then inserts release notes before the existing changelog sections. Finalization accepts either `## 1.2.3` or `## 1.2.3 - YYYY-MM-DD`, checks that all version fields match, and commits only those three release files before creating a local annotated `v<version>` tag (for example `v1.2.3`, matching `release-plan.mjs`). Unrelated working-tree changes are rejected. The helper prints the commands to push the `release` branch and tag and publish the GitHub release; it does not execute those commands, package, or publish anything itself.

### Publish to Open VSX

The **Release** workflow (`.github/workflows/release.yml`) publishes `atomicdotdev.atomic-sherpa` to [Open VSX](https://open-vsx.org/extension/atomicdotdev/atomic-sherpa) when a GitHub release is published. It can also be started from **Actions → Release → Run workflow**, using the `release` branch and an existing version tag. Normal branch pushes, pull requests, and draft releases never publish. Pushing a tag alone does not publish; publish its GitHub release or run the workflow manually.

One-time setup:

1. The workflow uses the repository's [`open-vsx` GitHub environment](https://github.com/atomicdotdev/sherpa-vscode/settings/environments), which [GitHub creates on first use](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments#creating-an-environment) if absent. A repository admin can pre-create or configure it. Leave required reviewers unset for fully automatic publishing; adding reviewers makes publication wait for their approval. If you restrict deployment refs, allow the `release` branch for manual runs and version tags for GitHub release events.
2. As an `atomicdotdev` namespace owner, register a [trusted publisher in Open VSX](https://open-vsx.org/user-settings/trusted-publishers) for `atomic-sherpa`: GitHub owner **`atomicdotdev`**, repository **`sherpa-vscode`**, workflow **`release.yml`**, environment **`open-vsx`**. The environment name must match exactly.

The workflow uses GitHub OIDC and the locked `ovsx` CLI; no `OVSX_PAT` repository secret is needed. Only the publishing job receives `id-token: write`. See the [Open VSX trusted-publishing documentation](https://github.com/eclipse-openvsx/openvsx/tree/master/cli#trusted-publishing).

For each new version, prepare and push the release commit and tag, then publish its GitHub release, for example:

```sh
gh release create 0.1.1 --verify-tag --title "Atomic Sherpa v0.1.1" --generate-notes
```

Tags may be `0.1.1` or `v0.1.1`, must match `package.json` and both root lockfile versions, and must point to a commit already on `release`. The workflow pins that commit, runs the existing typecheck, tests, build, archive verification, and production audit on Linux, macOS, and Windows, then downloads and rechecks the Linux-built universal VSIX before uploading that exact file. It never rebuilds the archive in the publishing job or increments versions automatically.

For published GitHub releases, a separate job attaches the same verified VSIX to that release's **Assets**. Only this asset-upload job receives `contents: write`; it does not check out or execute project code, rebuild the archive, or receive an OIDC token. The Open VSX publishing job retains read-only repository access. Existing release assets are not overwritten automatically. Manual tag-only Open VSX runs do not create or modify a GitHub release; publish a GitHub release to produce its downloadable release asset.

Manual runs publish by default; clear **publish** for validation only. GitHub pre-releases and the manual **prerelease** option mark the VSIX as pre-release during packaging, before verification and upload. Local packaging and verification use `VSIX_PRE_RELEASE=true` for that channel. Already published versions cannot be overwritten: `0.1.0` is already published, so the next release must use a new version. This workflow does not publish to the Microsoft Marketplace or release the separate Atomic runtime/SDK.


## Preservation and safety

The presentation parser never serializes the whole Markdown or YAML document. Field edits preserve unrelated text, unknown attributes, evidence, quotation style, and comments. Conflicting external source changes keep the active draft and block Save rather than overwriting the changed file. Unsafe prose that would prematurely close a directive is rejected.

Atomic CLI generation, JSON-LD lifting, SHACL validation, signing, and verification are not reimplemented. Version-control evidence and draft review inspection use the in-process consumer; publication/signing and ticket attestation badges remain separate work.

Platform-specific VS Code/Electron host smoke testing remains a release checklist; CI covers Node-level integration, typecheck, tests, build, and universal VSIX packaging on macOS, Linux, and Windows. CodeMirror normalizes line endings internally, so exact CRLF round trips through the entire editor are not yet guaranteed, although targeted edit helpers preserve CRLF.

**Production build:** production dependencies audit clean (`npm audit --omit=dev`); the publisher is `atomicdotdev`. CI runs typecheck, tests, build, packaging, and production audit on every pull request and release branch.

Upstream revision and attribution are documented in `docs/UPSTREAM.md`; the upstream README is retained in `docs/MEO-README.md`. The original MIT `LICENSE` is retained unchanged.
