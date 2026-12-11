import type { InputBoxOptions, Memento } from 'vscode';

/** Presentation subset only. Native Atomic owns default identity selection. */
export type SyncIdentityPreview = {
  identityName: string; source: string; sourceDetail: string; status: string;
  expiresAt?: string | null; detail: string; interactiveUser?: boolean; fallbackReason?: string;
};
export type SyncIdentityPreviewClient = {
  previewSyncIdentity?: (options: { remote: string; identity?: string; interactiveUser?: boolean }) => Promise<SyncIdentityPreview>;
};
type Confirmation = {
  remote: string;
  operation: 'Push' | 'Pull';
  preview?: SyncIdentityPreviewClient['previewSyncIdentity'];
};

/** One editable input, prefilled from the server's user identity. Overrides in
 * this flow are per operation, not stale remembered defaults or auth retries. */
export async function promptSyncIdentity(
  root: string,
  state: Pick<Memento, 'get' | 'update'>,
  showInputBox: (options: InputBoxOptions) => Thenable<string | undefined>,
  confirmation?: Confirmation
): Promise<{ identity?: string } | undefined> {
  if (confirmation?.preview) {
    const preview = confirmation.preview;
    let defaultIdentity = '', source = 'server user default unavailable', localStatus = '', fallback = '';
    try {
      const initial = await preview({ remote: confirmation.remote, interactiveUser: true });
      // Old SDKs can silently discard unknown request fields. Do not mistake
      // their transport/agent selection for the requested user default.
      if (initial.interactiveUser === true) {
        defaultIdentity = initial.identityName?.trim() || '';
        source = initial.source === 'server_identity'
          ? `server default${initial.sourceDetail ? ` (${initial.sourceDetail})` : ''}`
          : initial.source === 'default' ? 'global user default' : 'remote identity';
        localStatus = initial.status === 'available'
          ? 'Local status: available (signing key and server access not checked).'
          : `Local status: ${initial.status || 'unknown'}.`;
        fallback = initial.fallbackReason === 'server_identity_missing'
          ? 'Server identity was not found; using the global user default.'
          : initial.fallbackReason === 'server_identity_not_user'
            ? 'Server identity is an agent; using the global user default.'
            : initial.fallbackReason === 'no_server_identity'
              ? 'No server identity is configured; using the global user default.'
              : initial.fallbackReason ? 'Native identity selection used a fallback.' : '';
      }
    } catch {
      // Still allow an explicit name, but do not guess a default or suppress
      // validation errors when the user submits it.
    }
    const resolve = async (value: string): Promise<string> => {
      const identity = value.trim() || defaultIdentity;
      if (!identity) throw new Error('Enter an identity name. A server user default could not be resolved.');
      const checked = await preview({ remote: confirmation.remote, identity, interactiveUser: true });
      if (checked.status !== 'available' || !checked.identityName?.trim()) {
        const reason = checked.status === 'missing' ? 'was not found'
          : checked.status === 'revoked' || checked.status === 'expired' ? `is ${checked.status}`
          : 'could not be validated locally';
        throw new Error(`Identity “${identity}” ${reason}. Enter a different identity.`);
      }
      if (checked.identityName.toLowerCase() !== identity.toLowerCase()) {
        throw new Error('Atomic returned a different identity. No fallback identity will be used.');
      }
      return checked.identityName;
    };
    const value = await showInputBox({
      title: `${confirmation.operation} to ${confirmation.remote}`,
      prompt: [`Initial identity — ${source}.`, localStatus, fallback,
        `Edit to override; Enter to ${confirmation.operation.toLowerCase()}.`].filter(Boolean).join(' '),
      value: defaultIdentity,
      placeHolder: defaultIdentity || 'Identity name',
      ignoreFocusOut: true,
      validateInput: async (input) => {
        try { await resolve(input); return undefined; }
        catch (error) { return error instanceof Error ? error.message : String(error); }
      }
    });
    if (value === undefined) return undefined;
    // Fresh check after Enter. Pin the displayed/typed name, not a later default.
    return { identity: await resolve(value) };
  }

  // Preserve the older SDK's explicit manual-entry compatibility path. It
  // cannot truthfully display a server default; do not reconstruct policy in JS.
  const key = `sherpaAtomic.syncIdentity:${root}`;
  const value = await showInputBox({
    prompt: confirmation ? 'Identity preview unavailable in this SDK. Enter an override, or leave blank for native selection.'
      : 'Atomic identity (blank uses native server/agent/default selection)',
    placeHolder: 'Identity name, as in atomic push --identity work',
    value: state.get<string>(key) ?? '',
    ignoreFocusOut: true
  });
  if (value === undefined) return undefined;
  const identity = value.trim();
  await state.update(key, identity || undefined);
  return identity ? { identity } : {};
}
