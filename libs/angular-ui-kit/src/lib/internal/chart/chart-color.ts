/**
 * Colour helpers for text drawn on top of chart fills.
 */

/** Parses `#rgb`, `#rrggbb`, `rgb()` and `rgba()`. Anything else → null. */
export function parseRgb(color: string): [number, number, number] | null {
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1];
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = color.match(/^rgba?\(([^)]+)\)/i);
  if (rgb) {
    const p = rgb[1].split(',').map(s => parseFloat(s));
    if (p.length >= 3 && p.every(n => !Number.isNaN(n))) return [p[0], p[1], p[2]];
  }
  return null;
}

const INK_LIGHT = '#f9fafb';
const INK_DARK = '#111827';

/** Relative luminance (WCAG) of a parsed colour. */
function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast (WCAG) of two luminances. */
const contrast = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Ink that stays readable on `fill`, or `null` when that cannot be decided.
 *
 * A literal colour (`#…`, `rgb()`) is measured: the light ink where it reaches
 * `minimum` (4.5:1 for text, 3 for an icon), otherwise the one of the two inks
 * with the higher contrast (since 4.0; before, light ink stood on mid-tones with
 * as little as 2.2:1). A `var(--…)` token can't be resolved without the
 * DOM — and its resolution flips with the theme — so `null` is returned and
 * the caller should draw the label in `--lc-ink` with a
 * `--lc-surface` halo (`paint-order: stroke`), which reads on any fill in
 * both themes.
 */
export function readableInk(fill: string, minimum = 4.5): string | null {
  const rgb = parseRgb(fill);
  if (!rgb) return null;
  const ground = luminance(rgb);
  const light = contrast(luminance(parseRgb(INK_LIGHT)!), ground);
  const dark = contrast(luminance(parseRgb(INK_DARK)!), ground);
  return light >= minimum || light >= dark ? INK_LIGHT : INK_DARK;
}
