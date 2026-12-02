---
author: continuouslee
created_by: continuouslee <lee@atomic.dev>
goals: []
id: CATA::continuouslee::17
priority: medium
project: CATA
seq: 17
status: needs-review
title: Activate the verified release review runtime with rollback and default-discovery checks
uid: 01M8SYCDCNQJF7JXZHN6G5BYM4
view: brave-field-51dd
entry_type: intent
content_hash: 4ONEHGI4RPXEE47UFBMWGKWWFEGDSKQ5Z4KSZCJXNXDZBORPR5ZQ
created_at: 2026-12-01T23:22:19.127067+00:00
updated_at: 2026-12-01T23:22:19.127067+00:00
---
:::why
The user's Catalyst screenshot reports an incompatible Atomic runtime after the source-review UI upgrade. Read-only diagnosis confirms the install record still selects the old generation-only descriptor, while the verified new release archive is packaged but not activated. The user explicitly authorized installing/registering the new runtime with backups and preserving the old installation, without interrupting Catalyst or unsaved work.
:::

:::acceptance-criterion{#01M8SYCDCNQJF7JXZHN6G5BYM4-ac-1 status=met verifiedBy="archive hash, Node ABI/descriptor/integrity preflight, guarded registration activation and rollback-byte checks" evidence="Verified a41e48537920b40da9294971124608333ecd57b6fd423de9c9f90bf815190cfc archive, extracted into new 0.22.1-source-review-ed66f252-release-20261201 directory and loaded call/descriptor exports against full consumer fingerprint before activation. Backed up exact old registration with COPYFILE_EXCL, guarded both reads against old registration SHA-256 9ec4dd96d510bb056d65eca7c21309c52589afdbc8f7d611c07d055e8b5667c9, fsynced staged registration and atomically renamed it into place. Old native library hash remains 2c74ae35d575995a2f51c88158612de5320d559fb1164ca7c49e65511e0f818e. No old library, application process, extension installation or source build was modified."}
Verify the supplied release archive hash, stage its exact CLI/library/manifest into a new versioned user runtime directory, validate its descriptor and native loading before activation, preserve the old runtime and exact install record backup, and update only runtime discovery metadata with a concurrent-change guard. No native build, overwriting loaded libraries, credential/approval mutation, application quit or extension install occurs.
:::

:::acceptance-criterion{#01M8SYCDCNQJF7JXZHN6G5BYM4-ac-2 status=met verifiedBy="default-discovery VSIX/native workflow, fresh login shell and installed-extension consumer under Catalyst Electron Node" evidence="With all three runtime overrides removed, native verification of archived Sherpa 0.0.6 passes and the packaged consumer completes the disposable governed-source-review workflow, including completed reuse without regeneration/mutation. A fresh zsh login shell selects/loads the registration with no overrides. No matching persistent overrides exist in .zprofile/.zshenv/.zshrc/.profile or launchctl, so no profile edit was made. Installed atomicdotdev.atomic-sherpa@0.0.6 consumer byte-matches the package and performs a native vault read under Catalyst Electron 42.8.1 / Node 24.18.1 / Node-API 10 with ELECTRON_RUN_AS_NODE=1 and default registration. User's running GUI was not restarted; a full user-driven quit/reopen remains required."}
With runtime/library/executable overrides removed, default registered discovery selects the installed release runtime and the packaged consumer passes native review workflow checks in a disposable project. Check shell-profile/launch overrides without exposing unrelated environment secrets, remove only confirmed stale entries if necessary with backups, and verify a fresh login shell. Where available, directly test the packaged consumer under Catalyst's Electron Node host without starting/quitting the user's editor. Document rollback and the full-restart requirement honestly; actual running-host restart remains the user's action.
:::

:::task{#01M8SYCDCNQJF7JXZHN6G5BYM4-1 status=done criteria=01M8SYCDCNQJF7JXZHN6G5BYM4-ac-1}
Install the hash-verified complete release runtime into a fresh versioned directory, preserve old bytes and registration backup, and perform guarded activation after preflight loading.
::file-ref{path=releases/atomic-runtime-0.22.1-source-review-macos-arm64-release-local.tgz}
::file-ref{path=/Users/leefaus/.local/state/atomic/install.json}
:::

:::task{#01M8SYCDCNQJF7JXZHN6G5BYM4-2 status=done criteria=01M8SYCDCNQJF7JXZHN6G5BYM4-ac-2}
Verify default installed discovery with the exact packaged consumer and real native source review fixture, clean login-shell selection and optional Electron Node compatibility. Record exact activation/rollback paths and restart instructions.
::file-ref{path=scripts/atomicSourceReviewNativeSmoke.mjs}
::file-ref{path=scripts/verify-universal-vsix.mjs}
::file-ref{path=README.md}
:::

:::scope-in
The explicitly authorized user-local runtime installation and discovery registration with exact rollback backup; targeted stale runtime override remediation only if inspection establishes an entry; validation and durable operational handoff notes. Repository UI/code and existing release archives remain unchanged.
:::

:::scope-out
No native/source compilation, changes to producer code or runtime compatibility guards, replacing old mapped libraries or PATH CLI binaries, blanket shell-profile edits, killing/restarting Catalyst, automatic VSIX installation, production review approval/signing, grants, changing demo-1 or public release publication.
:::

:::constraint
User authorized activation, not disruption. Verify before activation, keep old runtime and original registration intact for rollback, guard against concurrent registration edits, and never weaken integrity/descriptor checks. Do not infer persistent shell configuration from an inherited process variable. Clear overrides only within verification subprocesses unless a confirmed stale persistent entry is found and backed up. Explain that already-running processes retain their environments and loaded libraries until the user fully restarts them.
:::

## Activation record

Explicit user approval followed the reproduced ATOMIC_RUNTIME_CONTRACT error for the old registered generation-only runtime. Installed the exact prebuilt release archive into /Users/leefaus/.local/share/atomic/runtimes/0.22.1-source-review-ed66f252-release-20261201. The runtime contains atomic, libatomic.dylib, libatomic-runtime.json, LICENSE and README.txt. Archive SHA-256: a41e48537920b40da9294971124608333ecd57b6fd423de9c9f90bf815190cfc. CLI SHA-256: 58f89a295191740962f2dd98533386a200f5cae56d36abfb02b160c82de3895e. Library SHA-256: 266f416009fc94d72b837025277b9d642c794632028f1f040662987b7b22622b. Full descriptor: c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985. CLI reports atomic 0.22.1 (dev ed66f25271ec-dirty); this remains a local development build, not a public release.

Updated /Users/leefaus/.local/state/atomic/install.json at 2026-12-01T23:18:49.309Z to point runtime_dir and install_path at the new complete runtime, preserving schema/source semantics and updating version/platform/provenance/archive URL and CLI checksum. Staged JSON was patched separately, validated, chmodded to the original 0644, fsynced, then atomically renamed only while the original registration still matched the captured hash. No library was overwritten and no PATH CLI binary/symlink was changed.

Exact rollback registration: /Users/leefaus/.local/state/atomic/install.json.before-source-review-release-20261201T231849309Z. Its SHA-256 remains 9ec4dd96d510bb056d65eca7c21309c52589afdbc8f7d611c07d055e8b5667c9. The previous runtime remains intact at /Users/leefaus/.local/share/atomic/runtimes/0.22.1-review-e55b6c0f-20261130; verified unchanged library hash 2c74ae35d575995a2f51c88158612de5320d559fb1164ca7c49e65511e0f818e. To roll back, quit native consumers and restore that backed-up registration through a guarded/atomic replacement, then restart them; retain both versioned runtime directories. The older runtime does not support the current 0.0.6 source-review contract, so rollback requires a corresponding consumer version.

## Verification and restart handoff

Default discovery after removing only subprocess overrides resolves the new runtime via install.json. Exact archived VSIX consumer native dispatch and the complete packaged source-review fixture pass with no runtime override, no producer fallback, no native rebuild and no production approval. The fixture's isolated source/review complete as expected and repeated completed-pair reuse preserves its database and intent-document bytes.

A fresh /bin/zsh -lic with inherited overrides stripped found no persistent re-export and loaded the correct default registered runtime. .zprofile, .zshenv, .zshrc and .profile contain no ATOMIC_RUNTIME_DIR/LIBATOMIC_ADDON/ATOMIC_BIN entries; launchctl has no values for these variables. No profile or launch environment change was needed. The long-running OpenCode process still inherits its old 0.20.0 ATOMIC_RUNTIME_DIR, which cannot be removed from the parent through a subprocess; do not misdiagnose that as a remaining profile setting.

Confirmed installed Catalyst extension is atomicdotdev.atomic-sherpa@0.0.6 at /Users/leefaus/.catalyst/extensions/atomicdotdev.atomic-sherpa-0.0.6. Its dist/nodeatomic/index.mjs byte-matches the verified package. Launched only a separate ELECTRON_RUN_AS_NODE=1 compatibility process using the existing Catalyst executable, with overrides removed; Electron 42.8.1 / Node 24.18.1 / Node-API 10 loaded that exact installed consumer and performed a successful read-only native vault query using default registration. This is actual Electron/Node compatibility, not a claim that the already-running GUI has restarted or that its warning has visually disappeared.

User must fully quit Catalyst with Command-Q and reopen it from Dock/Finder, then run Atomic: Refresh Version Control. Launching from a terminal that still exports an old override can bypass the new registration; unset ATOMIC_RUNTIME_DIR, LIBATOMIC_ADDON and ATOMIC_BIN in that terminal first if using it to launch. No Catalyst process was killed/restarted, no unsaved work was touched, no VSIX reinstall occurred and demo-1 was not changed.
