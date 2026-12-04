import { randomBytes } from 'node:crypto';
import { escapeEvidenceHtml as escape } from './evidenceHtml';

export type ReviewAssets = { script: string; style: string; icons: string; cspSource: string };
/** Static local shell only. Evidence arrives over the validated data bridge. */
export function reviewDashboardHtml(assets: ReviewAssets, nonce = randomBytes(24).toString('hex')): string {
  if (!/^[a-zA-Z0-9]+$/.test(nonce)) throw new Error('Invalid review dashboard nonce');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${escape(assets.cspSource)}; font-src ${escape(assets.cspSource)}; connect-src 'none'; img-src 'none'; base-uri 'none'; form-action 'none'">
    <title>Atomic Draft Review</title><link rel="stylesheet" href="${escape(assets.style)}"><link id="vscode-codicon-stylesheet" rel="stylesheet" href="${escape(assets.icons)}"></head>
    <body><div id="root"><p role="status">Loading recorded review evidence…</p></div><script type="module" nonce="${nonce}" src="${escape(assets.script)}"></script></body></html>`;
}
