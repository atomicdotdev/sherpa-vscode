/** Where a project lives on a server, derived only from its remote URL. */
export type ServerProject = {
  /** REST base: the remote's own origin, including a tenant subdomain when there is one. */
  origin: string;
  /** Token audience: the server the identity is registered with. */
  audience: string;
  workspace: string;
  project: string;
};

export class ServerRemoteError extends Error {
  constructor(readonly reason: 'not-a-project' | 'insecure', message: string) { super(message); }
}

const slug = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const loopback = (host: string) => host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host === '[::1]';

/**
 * Same rule as the Atomic CLI: a token is for the server, not the tenant, so the
 * first host label is dropped when there is one (`acme.atomic.storage` → `atomic.storage`).
 */
export function tokenAudience(url: URL): string {
  const host = url.hostname.toLowerCase();
  const dot = host.indexOf('.');
  // An address has no tenant label to drop.
  const address = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
  const apex = dot === -1 || address ? host : host.slice(dot + 1);
  return `${url.protocol}//${apex}${url.port ? `:${url.port}` : ''}`;
}

/** Accepts `https://host/workspaces/<workspace>/projects/<project>[/code]`. */
export function parseProjectRemote(remote: string): ServerProject {
  let url: URL;
  try { url = new URL(remote.trim()); }
  catch { throw new ServerRemoteError('not-a-project', 'The remote is not a server URL.'); }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ServerRemoteError('not-a-project', 'The remote is not an Atomic server URL.');
  }
  // A token is a credential: never send one in the clear to another machine.
  if (url.protocol === 'http:' && !loopback(url.hostname.toLowerCase())) {
    throw new ServerRemoteError('insecure', 'Insights are only read over HTTPS. This remote uses plain HTTP.');
  }
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 4 || parts.length > 5 || parts[0] !== 'workspaces' || parts[2] !== 'projects'
    || (parts.length === 5 && parts[4] !== 'code')) {
    throw new ServerRemoteError('not-a-project', 'The remote does not point at a project on an Atomic server.');
  }
  let workspace: string, project: string;
  try { workspace = decodeURIComponent(parts[1]); project = decodeURIComponent(parts[3]); }
  catch { throw new ServerRemoteError('not-a-project', 'The remote has an unreadable workspace or project name.'); }
  if (!slug.test(workspace) || !slug.test(project)) {
    throw new ServerRemoteError('not-a-project', 'The remote has an unreadable workspace or project name.');
  }
  // Credentials in the URL belong to push and pull; they are never reused for reads here.
  return { origin: `${url.protocol}//${url.host}`, audience: tokenAudience(url), workspace, project };
}

/** The remote a project is pushed to: the default one, else `origin`, else the only one. */
export function pickRemote(remotes: ReadonlyArray<{ name?: string | null; url?: string | null; default?: boolean | null }>):
  { name: string; url: string } | undefined {
  const usable = remotes.filter((remote): remote is { name: string; url: string; default?: boolean | null } =>
    typeof remote.name === 'string' && !!remote.name && typeof remote.url === 'string' && !!remote.url);
  const chosen = usable.find((remote) => remote.default) ?? usable.find((remote) => remote.name === 'origin')
    ?? (usable.length === 1 ? usable[0] : undefined);
  return chosen ? { name: chosen.name, url: chosen.url } : undefined;
}
