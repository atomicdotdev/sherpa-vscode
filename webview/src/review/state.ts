export type ReviewTab = 'overview' | 'audits' | 'conformance' | 'impact' | 'metrics';
export const tabs: readonly ReviewTab[] = ['overview', 'audits', 'conformance', 'impact'];
export type ReviewUi = { version: 1; scope: string; revision: string; tab: ReviewTab; scopeOpen: boolean;
  filters: Record<string, string>; searches: Record<string, string>; expanded: string[]; scroll: Record<string, number> };
export function initialUi(scope: string, revision: string): ReviewUi {
  return { version: 1, scope, revision, tab: 'overview', scopeOpen: false, filters: {}, searches: {}, expanded: [], scroll: {} };
}
export function restoreUi(value: unknown, scope: string, revision: string): ReviewUi {
  const fresh = initialUi(scope, revision);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fresh;
  const v = value as ReviewUi;
  const map = (x: unknown, test: (v: unknown) => boolean) => !!x && typeof x === 'object' && !Array.isArray(x) &&
    Object.entries(x).length <= 512 && Object.entries(x).every(([key, val]) => /^[\w:.-]{1,160}$/.test(key) && test(val));
  if (Object.keys(v).sort().join() !== Object.keys(fresh).sort().join() || v.version !== 1 || v.scope !== scope || v.revision !== revision ||
    ![...tabs, 'metrics'].includes(v.tab) || typeof v.scopeOpen !== 'boolean' || !map(v.filters, x => typeof x === 'string' && ['all', 'code', 'vault', 'executed', 'not-run', 'issues', 'unknown', 'pending', 'met', 'unmet'].includes(x)) ||
    !map(v.searches, x => typeof x === 'string' && x.length <= 256) || !map(v.scroll, x => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 10_000_000) ||
    !Array.isArray(v.expanded) || v.expanded.length > 512 || !v.expanded.every(x => typeof x === 'string' && /^[\w:.-]{1,160}$/.test(x))) return fresh;
  return { ...v, filters: { ...v.filters }, searches: { ...v.searches }, expanded: [...v.expanded], scroll: { ...v.scroll } };
}
