/**
 * URL scheme checks shared by the components that put caller- or user-supplied
 * URLs into `href`, `src`, iframe or download attributes.
 *
 * Angular's own sanitizer already refuses `javascript:` in a bound `[href]` or
 * `[src]`, but a URL that reaches the DOM through `bypassSecurityTrust*`, a
 * hand-built HTML string or a programmatic `a.click()` never meets it. These
 * helpers are the check those paths apply instead — allow-lists, not
 * deny-lists, so an unknown scheme is refused rather than let through.
 *
 * Every check reads the URL the way the browser's URL parser does
 * (`normalizeUrl`), so both see the same scheme.
 */

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

/**
 * The URL as the URL parser reads it (WHATWG URL, "basic URL parser"): without
 * tabs and line breaks, and without control characters and white space at either
 * end. Only for the checks: the components write the URL they were given.
 */
export function normalizeUrl(url: string): string {
  return url
    .replace(/[\t\n\r]/g, '')
    // eslint-disable-next-line no-control-regex -- the URL parser strips C0 controls
    .replace(/^[\u0000-\u0020\s]+|[\u0000-\u0020\s]+$/g, '');
}

/** The URL's scheme, lower-cased, or null for a relative URL / fragment / query. */
export function urlScheme(url: string): string | null {
  return SCHEME.exec(normalizeUrl(url))?.[1]?.toLowerCase() ?? null;
}

/** For `<a href>`: http(s), mailto, tel, or relative. */
export function isSafeLinkUrl(url: string): boolean {
  const scheme = urlScheme(url);
  return scheme === null || scheme === 'http' || scheme === 'https' || scheme === 'mailto' || scheme === 'tel';
}

/** For `<img src>`: everything a link may be, plus blob: and data: images. */
export function isSafeImageUrl(url: string): boolean {
  if (isSafeLinkUrl(url)) return true;
  const scheme = urlScheme(url);
  if (scheme === 'blob') return true;
  return scheme === 'data' && /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp);/i.test(normalizeUrl(url));
}

/**
 * For iframes and programmatic downloads: http(s), blob:, data: PDFs, or
 * relative. Stricter than a link — an iframe navigates a whole browsing
 * context, and a download link is clicked without the user seeing it.
 */
export function isSafeResourceUrl(url: string): boolean {
  const scheme = urlScheme(url);
  if (scheme === null || scheme === 'http' || scheme === 'https' || scheme === 'blob') return true;
  return scheme === 'data' && /^data:application\/pdf[;,]/i.test(normalizeUrl(url));
}
