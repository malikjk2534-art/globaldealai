/** Public Amazon Associates tag used when a product URL has none yet. */
export const DEFAULT_AMAZON_TAG = 'globaldeala0c-20';

export function isAmazonUrl(url: string): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'amzn.to' || host === 'a.co' || host.includes('amazon.');
  } catch {
    return /amazon\.|amzn\.to/i.test(url);
  }
}

/** Always set our tag on an Amazon URL, replacing any existing tag. */
export function withAmazonTag(url: string, tag: string): string {
  const trimmed = tag.trim();
  if (!url || !trimmed || !isAmazonUrl(url)) return url;
  try {
    const u = new URL(url);
    u.searchParams.set('tag', trimmed);
    return u.toString();
  } catch {
    const stripped = url.replace(/([?&])tag=[^&]*/i, '$1').replace(/[?&]$/, '');
    const join = stripped.includes('?') ? '&' : '?';
    return `${stripped}${join}tag=${encodeURIComponent(trimmed)}`;
  }
}

/**
 * Add the default tag only when an Amazon link does not already have one.
 * A tag applied from admin_settings is left as-is.
 */
export function ensureAmazonTag(url: string, tag = DEFAULT_AMAZON_TAG): string {
  if (!url || !isAmazonUrl(url)) return url;
  try {
    const u = new URL(url);
    if (u.searchParams.get('tag')) return url;
  } catch {
    if (/[?&]tag=/i.test(url)) return url;
  }
  return withAmazonTag(url, tag);
}
