/** Presentation/navigation identities only; never rewrites canonical documents. */
export const CRITERION_LINK_SCHEME = 'atomic-criterion:';
const URN = 'urn:atomic:ac:';
const ANCHOR = 'atomic-criterion-';
export function criterionId(value: unknown): string | null {
  if (typeof value !== 'string' || !value || value.length > 4096) return null;
  const id = value.startsWith(URN) ? value.slice(URN.length) : value;
  if (!id || id.startsWith('urn:') || /[\s/\\\x00-\x1f\x7f#?,]/.test(id)) return null;
  try { encodeURIComponent(id); } catch { return null; }
  return id;
}
export function criterionAnchor(value: unknown): string | null {
  const id = criterionId(value); return id ? `${ANCHOR}${encodeURIComponent(id)}` : null;
}
export function criterionFromFragment(fragment: string): string | null {
  try { return criterionId(decodeURIComponent(fragment.startsWith(ANCHOR) ? fragment.slice(ANCHOR.length) : fragment)); }
  catch { return null; }
}
export function criterionSourceUid(value: unknown): string | null {
  const id = criterionId(value); return id?.match(/^([0-9A-HJKMNP-TV-Z]{26})-/)?.[1] || null;
}
export function criterionHref(value: unknown): string | null {
  const id = criterionId(value); return id ? `${CRITERION_LINK_SCHEME}${encodeURIComponent(`${URN}${id}`)}` : null;
}
export function criterionFromHref(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith(CRITERION_LINK_SCHEME) || value.length > 65536) return null;
  try { const reference = decodeURIComponent(value.slice(CRITERION_LINK_SCHEME.length)); return reference.startsWith(URN) ? criterionId(reference) : null; }
  catch { return null; }
}
/** Mirrors native task satisfies/criteria comma-list syntax, not prose matching. */
export function taskCriteria(attributes: Record<string, string | undefined>): string[] {
  const value = attributes.satisfies ?? attributes.criteria;
  if (typeof value !== 'string' || value.length > 32768) return [];
  const values = [...new Set(value.split(',').map(v => v.trim()).filter(Boolean))];
  return values.length <= 128 ? values : [];
}
