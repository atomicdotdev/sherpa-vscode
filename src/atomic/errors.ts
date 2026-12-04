export type AtomicIssue = {
  title: string;
  detail: string;
  recovery: string;
  requiresUpgrade: boolean;
  requiresRuntimeSetup: boolean;
};

/** Feature absence is distinct from a broken or incompatible baseline runtime. */
export function isReviewUnsupportedError(error: unknown): boolean {
  return !!error && typeof error === 'object' && 'code' in error && error.code === 'ATOMIC_FEATURE_UNSUPPORTED'
    && 'feature' in error && error.feature === 'reviews';
}

/** Runtime loader errors have stable codes; repository errors still need text matching. */
export function describeAtomicError(error: unknown): AtomicIssue {
  const detail = error instanceof Error ? error.message : String(error);
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  if (isReviewUnsupportedError(error)) {
    return {
      title: 'Atomic reviews require a compatible runtime',
      detail,
      recovery: 'Ordinary Atomic version control remains available. Open Atomic: Installation Guide or View Diagnostics. Reviews require the complete native ReviewService contract; the minimum public version is Atomic 0.23.0, which is upcoming and not currently published. A verified development runtime with that contract can also support reviews. Install or activate a compatible complete runtime on the extension host, then fully restart the editor; Remote SSH/WSL/containers need the remote installation. Sherpa does not install, update, retry or repair Atomic automatically.',
      requiresUpgrade: false,
      requiresRuntimeSetup: true,
    };
  }
  if (code.startsWith('ATOMIC_RUNTIME_') || code === 'ATOMIC_UNSUPPORTED_PLATFORM' || code === 'ATOMIC_NODE_API_UNSUPPORTED') {
    return {
      title: code === 'ATOMIC_RUNTIME_NOT_FOUND' ? 'Install Atomic to enable version control' : 'Atomic runtime unavailable or incompatible',
      detail,
      recovery: 'Open Atomic: Installation Guide and follow the official instructions at https://docs.atomic.dev/getting-started/installation. Install a compatible complete Atomic release on the extension host, keeping its CLI, platform library and libatomic-runtime.json together. The official installer registers the installation; a manual release archive can use an absolute ATOMIC_RUNTIME_DIR. Fully restart the editor after installation or updates. Remote SSH/WSL/containers need the remote installation. Sherpa does not bundle, download, install, update or repair Atomic.',
      requiresUpgrade: false,
      requiresRuntimeSetup: true,
    };
  }
  if (/PATH_CLAIMS migration required/i.test(detail)) {
    return {
      title: 'Repository upgrade required',
      detail,
      recovery: 'This repository predates the native addon’s PATH_CLAIMS schema. Back up the repository, stop other Atomic operations, then run `atomic doctor repair-native-indexes` in this repository with a compatible current Atomic CLI. This modifies derived database indexes. After it succeeds, run Atomic: Refresh Version Control. The editor does not run repairs automatically.',
      requiresUpgrade: true,
      requiresRuntimeSetup: false
    };
  }
  return {
    title: 'Atomic unavailable',
    detail,
    recovery: 'Open Atomic Version Control output for the backend error, resolve it, then run Atomic: Refresh Version Control.',
    requiresUpgrade: false,
    requiresRuntimeSetup: false
  };
}
