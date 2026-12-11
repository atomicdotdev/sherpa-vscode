# Local sync-identity test builds

This pipeline produces a matched **local test set**, not a public release:

- Atomic CLI/runtime **0.23.1**, optimized release build, macOS ARM64.
- `@atomicdotdev/nodeatomic` **0.1.2-sync-identity.2**, private local tarball.
- Atomic Sherpa **0.1.4**, universal VSIX marked pre-release and labeled Local Sync Test.

The SDK in this checkout is exact-descriptor pinned. Unlike the published SDK's
multi-version compatibility policy, this test SDK requires the matching runtime.
Its review capability check validates the exact generated complete native
contract without an RPC. Do not install it alongside an arbitrary registered
runtime and expect baseline compatibility. The VSIX embeds the SDK; no separate
SDK installation is needed for editor testing.

## Preparation

Build the standalone CLI **without** the library's Node feature. Build the
Node-enabled library separately: combining both packages and enabling
`libatomic/node` unifies features and can introduce unresolved N-API symbols into
the CLI. Prefer separate temporary Cargo target directories so an existing
development CLI is never overwritten.

Pass the resulting CLI and Cargo-named `liblibatomic.dylib` in one explicit
directory to the local packager:

```sh
node scripts/prepare-local-sync-release.mjs \
  --atomic-root /absolute/path/to/atomic \
  --sdk-root /absolute/path/to/nodeatomic \
  --native-build-dir /absolute/path/to/matched-release-binaries \
  --base-revision REFERENCE_40_HEX_REVISION \
  --probe-root /absolute/path/to/atomic-skills \
  --output /absolute/path/to/new-test-artifact-directory
```

The output directory must not exist. The base revision is explicitly disclosed
as a reference only: the artifacts include source snapshots, dirty-state
disclosures, source hashes, native descriptor/library checksums and npm package
integrity. Local changes are not represented as a clean public build of that
revision. The packager changes version manifests only in isolated staging and
reuses existing dependencies through build-only links; stable source manifests,
runtime registration and the installed editor remain untouched.

The pipeline generates SDK codecs from the actual staged producer, tests the
SDK, packs it, stages Sherpa with that tarball, typechecks/tests/builds the
extension, checks real native SCM/review compatibility in disposable fixtures,
and verifies the exact archived universal VSIX consumer. The optional probe
only reads native identity preview; it does not push.

These are workstation test binaries, not a claim of minimum-macOS or
clean-machine portability. In particular, the locally linked CLI may rely on
Homebrew libraries. A public release still requires normal review, release
provenance, platform builds, compatibility gates and publishing authorization.

## Testing and rollback

Use the generated output directory's `README.md` for exact install/launch paths.
Fully quit Catalyst before replacing the extension or changing the native
library. Install the local VSIX explicitly, then launch Catalyst with
`ATOMIC_RUNTIME_DIR` and `ATOMIC_BIN` pointing at the matched expanded runtime.
Dock launches without those variables retain the old registered runtime.

The identity step is one editable input prefilled with the native server user
default (for this setup, `continuouslee`), not the old reviewer/automation
identity. Edit to override for this operation; invalid identities show inline
errors. Escape cancels without publishing. Enter validates and proceeds directly
to the push—there is no second confirmation screen. Overrides are not remembered
by this simplified flow, and CLI/agent selection policy is unchanged. Public
metadata reads or a no-op push are not proof of write authorization.

To roll back, fully quit Catalyst, reinstall the previous VSIX if replaced, and
launch without the test environment overrides (or restore your prior explicit
values). The original runtime registration and all credentials/grants remain
unchanged. This input does not save per-operation overrides. Preferences from an
older test UI are left untouched but ignored by the new user-default flow.
