import { resolve } from 'path';
import { compile } from 'sass';

/**
 * Theme colour tokens for component contrast specs (3.55, request 076): the
 * custom properties of the compiled `_theme-light.scss` / `_theme-dark.scss`
 * (a later declaration of the same name wins, as in `theme-contrast.spec.ts`),
 * resolved through `var()` to 8-bit RGBA, composited and rated with the WCAG
 * 2.2 formula, floored to 2 decimals.
 */
export type Rgba = [number, number, number, number];
export type Theme = 'light' | 'dark';

const cache = new Map<Theme, Record<string, string>>();

/** Every custom property of a theme file. */
export function themeTokens(theme: Theme): Record<string, string> {
  let tokens = cache.get(theme);
  if (!tokens) {
    const css = compile(resolve(__dirname, `../styles/_theme-${theme}.scss`)).css;
    tokens = {};
    for (const m of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
    cache.set(theme, tokens);
  }
  return tokens;
}

function parse(value: string): Rgba {
  const rgba = value.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
  if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), rgba[4] === undefined ? 1 : Number(rgba[4])];
  if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)) throw new Error(`not a color: ${value}`);
  let h = value.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as Rgba;
}

/** A token's colour, following `var()` references. */
export function tokenColor(theme: Theme, name: string, depth = 0): Rgba {
  const tokens = themeTokens(theme);
  const value = tokens[name];
  if (value === undefined) throw new Error(`${name} is not defined in ${theme}`);
  const ref = value.match(/^var\((--[\w-]+)(?:,\s*(.+))?\)$/);
  if (ref) {
    if (depth > 10) throw new Error(`${name} does not resolve`);
    return tokens[ref[1]] !== undefined ? tokenColor(theme, ref[1], depth + 1) : parse(ref[2]);
  }
  return parse(value);
}

/** `top` composited over an opaque `base`, rounded to 8 bits. */
export function over(top: Rgba, base: Rgba): Rgba {
  const a = top[3];
  return [0, 1, 2].map((i) => Math.round(top[i] * a + base[i] * (1 - a))).concat(1) as Rgba;
}

function luminance(c: Rgba): number {
  const [r, g, b] = c.slice(0, 3).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast of two opaque colours, floored to 2 decimals. */
export function contrast(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.floor(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** Contrast of token `fg` over token `bg` (translucent ones composited) on the opaque token `surface`. */
export function tokenContrast(theme: Theme, fg: string, bg: string, surface = bg): number {
  const base = tokenColor(theme, surface);
  const fill = over(tokenColor(theme, bg), base);
  return contrast(over(tokenColor(theme, fg), fill), fill);
}
