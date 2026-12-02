# Review-enabled VSIX runtime rollout

The universal Sherpa VSIX carries JavaScript and protobuf codecs, not Atomic's
CLI or native library. Installing the VSIX does not update the host's Atomic
installation. The current consumer extends `NODE::continuouslee::4`'s generation
contract with `NODE::continuouslee::6`'s complete review surface. Sherpa's local
compatibility patch keeps ordinary SCM on the published 0.22.0 baseline while
requiring the full native review capability only when reviews are requested.

## Complete-review binding update

The consumer now generates the full ReviewService message/enum closure and
exposes `generateReview`, `renderReview`, `prepareSourceReview`, `openReview`,
`getReview`, `approveReview`, `inspectReviews` and `cancelReviewJob`. A
generation-only runtime cannot perform this lifecycle, even with the same
v0.22.1 version label. The upcoming public review minimum is **0.23.0**; it is not
currently published. Compatible development builds can expose the capability
below that version. Method compatibility is validated before native dispatch,
and platform/manifest/binary/descriptor integrity checks remain mandatory.

For a development check, supply a freshly built producer artifact explicitly:

```sh
LIBATOMIC_ADDON=/absolute/path/to/new/libatomic.dylib npm run build
LIBATOMIC_ADDON=/absolute/path/to/new/libatomic.dylib \
  ATOMIC_BIN=/absolute/path/to/matching/atomic npm test
```

Do not set `ATOMIC_RUNTIME_DIR` together with `LIBATOMIC_ADDON`. These commands
regenerate/build the consumer, not the producer, and do not install a runtime.
`ATOMIC_BIN` is used by tests to provision disposable fixtures, not by review
wrappers. Current producer lifecycle-dispatch limitations can still fail the
separate lifecycle integration tests; do not add a CLI fallback or downgrade the
review contract to make them pass.

Before a VSIX rollout, verify both the supported ordinary-SCM baseline and the
review-enabled producer. The historical validation records below refer to their
original artifacts; they do not attest this compatibility patch or imply that
updating bindings replaces a loaded editor runtime. See README's complete review
workflow for opaque subjects, exact retries and explicit human approval.

## Distribution contract

Release a matching pair:

1. **Atomic producer:** a complete platform archive containing `atomic`
   (`atomic.exe` on Windows), the Node-enabled platform library, and
   `libatomic-runtime.json`. Build the CLI and library separately from the same
   pinned revision. The existing producer packaging tool calculates the library
   and full descriptor SHA-256 values; do not hand-edit those checksums.
2. **Consumer/VSIX:** generate nodeatomic's codecs and method-contract data from
   pinned producer descriptors, retaining only explicitly validated baseline
   alternatives. Vendor the consumer and regeneration tooling into Sherpa, then
   package the universal VSIX. Do not accept arbitrary version labels or silently
   drop unsupported request fields to make a runtime pass.

Install the complete native archive outside the extension using Atomic's
installer. Its `runtime_dir` registration lets an editor launched normally find
the installation without a project checkout, a shell launcher, or a special PATH.
Retain older versioned installations; never overwrite a library an editor may
have mapped. Restart the actual editor/extension host after changing runtimes.

The supported Node release matrix is macOS ARM64, Linux x64 glibc, and Windows
x64. A universal VSIX is not proof that other native hosts are supported.

## Discovery and overrides

nodeatomic selects, in order:

1. `ATOMIC_RUNTIME_DIR` (complete manifest-bearing installation).
2. `LIBATOMIC_ADDON` (explicit development artifact; cannot be combined with the
   first variable).
3. `ATOMIC_BIN` (runtime adjacent to the resolved executable).
4. `runtime_dir` in `${XDG_STATE_HOME:-$HOME/.local/state}/atomic/install.json`.
5. The first trusted Atomic executable on PATH and its adjacent runtime.

An invalid selected installation fails closed. Registration cannot override a
stale environment variable. Inspect the **extension host's** environment, not
only a build terminal. Remote extension hosts need their own installed runtime.
The registration is discovery metadata, not a signature or authenticity proof.

Before this rehearsal, `/Users/leefaus/.zprofile` exported a development
`ATOMIC_RUNTIME_DIR` ending in `local-0.20.0-20261025`. The existing install record
was CLI-only and had no `runtime_dir`. Clearing the override alone fell through
to a development CLI on PATH without adjacent runtime metadata. Neither path
represented the required review-enabled complete installation.

## Local rehearsal versus a public release

Use the producer's existing `libatomic/scripts/package-runtime.mjs` to stage a
fresh directory. Copy in the separately built CLI from the same checkout, then
validate the descriptor against the already-built consumer **before** activating.
A local build must be labelled local in its registration and evidence; staging
it does not publish a release or prove the matching artifact is available to
external users.

Activation requires approval and should preserve the old install record and any
stale shell override for rollback. Register the staged candidate by absolute path,
keep its CLI/library/manifest together, and leave old runtime files untouched.
Do not change a system CLI binary or edit compatibility hashes as a shortcut.

The published latest release observed during this rehearsal was v0.22.1 at
`bf9893adb57dccbaa8f7e14277e02d060d74bf53`, while the local review-enabled
producer checkout was `e55b6c0f0ff7e9eb2feb9911210a59e2c1452882`, also identifying
as v0.22.1. **The same version label is not evidence of a matching contract.**
Do not tell users to install an arbitrary v0.22.1 archive as a guaranteed review
fix. Ordinary SCM supports the published 0.22.0 baseline; reviews require the
compatible lifecycle planned for 0.23.0. Verify that complete producer release
before recommending it as an available public review installation.

## Validation gates

- Resolve and load the registered runtime with all three overrides removed.
- Verify the manifest, library checksum and loaded descriptor integrity, then
  validate the invoked method's request/response closure against the consumer.
- Run ordinary SCM and unsupported-review refusal on the published 0.22.0
  baseline; confirm SCM is still usable afterward. Exercise a real review on the
  review-enabled producer, not just an import or an unknown-method refusal.
- Extract the exact VSIX and exercise its bundled consumer against the registered
  runtime, explicitly enabling native smoke even without an environment override.
  Also verify that the archive contains no native binaries or target metadata.
- Launch Catalyst normally after fully exiting the prior process. Verify Atomic
  History & Views refresh and a real review. Preserve the exact backend error from
  the Atomic Version Control output if either fails. A Node test cannot establish
  Catalyst/Electron-host compatibility.
- Repeat the runtime and actual extension-host gates on every supported platform
  before claiming distributed support. No cross-platform claim follows from this
  local macOS rehearsal.

The selected producer currently rejects the existing local
`/atomic.ProvenanceService/DispatchTurnEvent` method. Review-generation tests pass,
but the two lifecycle integration tests fail. Track that producer limitation;
do not silently skip those tests or claim the whole native API is release-ready.

## Rollback

Restore the preserved previous install record and shell profile, then fully
restart Catalyst. That restores the prior runtime selection; it does **not** make
the new VSIX compatible with the old descriptor. To restore a working old pairing,
also reinstall the previously compatible VSIX/consumer. Keep both native
installations available until the new host checks have passed.

## November 30 local activation evidence

Follow-up intent: `NODE::continuouslee::5` (intent 4 remains unchanged).

- Candidate installation:
  `/Users/leefaus/.local/share/atomic/runtimes/0.22.1-review-e55b6c0f-20261130`.
- Contents: optimized CLI, optimized Node-enabled `libatomic.dylib`, and
  producer-generated `libatomic-runtime.json`. The CLI identifies itself as
  `atomic 0.22.1 (dev e55b6c0f0ff7-dirty)`; this is not an official release.
- Descriptor SHA-256:
  `57dcfea85171b61fa59b772fe7b2b93a669e3b21d25ec14d44ce9a6cc6b9e7d2`.
- Library SHA-256:
  `2c74ae35d575995a2f51c88158612de5320d559fb1164ca7c49e65511e0f818e`.
- Installed CLI SHA-256:
  `c7ae4fb2bdb26ff50521ca426aba41504b347f4a9e6e41f951cfd0c10878b46a`.
- Tested VSIX: `sherpa-vscode/releases/atomic-sherpa-0.0.2.vsix`, SHA-256
  `92064ab793b9638f92f5d275586e1f19598ed8294a91b4a0eed93d6954b6197b`.
- Producer packaging tests: 11 passed. Consumer runtime/build-boundary tests:
  27 passed. Review/loading tests against the staged installation: 9 passed,
  no skips. Review tests after activation with all runtime overrides removed:
  6 passed, no skips.
- Registered library load succeeded with `ATOMIC_RUNTIME_DIR`, `LIBATOMIC_ADDON`,
  and `ATOMIC_BIN` removed and with PATH empty.
- The exact archived VSIX passed universal-content and native-boundary checks
  with automatic registration discovery. Its extracted consumer also created a
  temporary fixture, generated a real view review with schema/source pins, and
  preserved database bytes and dirty source. Native CLI use was fixture setup
  only; review generation was in-process.

Activation was explicitly approved. The user install record is labelled
`local-development`, references the complete candidate, and makes no official
installer/download claim. The old runtime and system CLI binaries were retained.
The only old shell-profile line was replaced by a registration comment.

Rollback copies, verified identical before activation:

```text
/Users/leefaus/.local/state/atomic/install.json.before-node-intent-5-20261130
/Users/leefaus/.zprofile.before-node-intent-5-20261130
```

**Pending human gate:** fully quit and reopen Catalyst normally, then verify
History & Views and Review View in the actual extension host. No custom launcher
is needed. A terminal that was already open may still export the obsolete
runtime variables; if launching from that terminal, clear them once before
starting Catalyst. Editing `.zprofile` cannot change an existing process's
environment. Catalyst/Electron and cross-platform validation are not claimed.
