import { resolve } from 'path';
import { compile } from 'sass';

/**
 * The 4.0 foundation for contrast specs: compiles `_foundation.scss`, applies a
 * profile (theme, frame, brand colour, frame scope) and evaluates the CSS colour
 * functions the foundation uses (`var()`, `light-dark()`, `color-mix()` in oklab and srgb,
 * `oklch()` and `oklch(from …)` with `min()`, `max()`, `clamp()` and `calc()`), so the specs rate
 * the same colours a browser paints.
 */
export interface FoundationProfile {
  theme: 'light' | 'dark';
  frame?: 'brand' | 'light';
  brand?: string;
  /** Custom properties the project or the part sets itself, e.g. `--lc-band-color`. */
  own?: Record<string, string>;
  /** Read the tokens inside the frame (header, side navigation). */
  inFrame?: boolean;
  /**
   * Read the tokens inside a band (`.lc-band`: `lc-summary-band`, `lc-hero`, a dark footer);
   * `'bright'` with `.lc-band--bright` beside it.
   */
  inBand?: boolean | 'bright';
}

/** Linear-light sRGB, not clipped, plus alpha. */
type Color = { rgb: [number, number, number]; alpha: number };

const css = compile(resolve(__dirname, '../styles/_foundation.scss')).css;

/** The custom properties of every rule whose selector list contains `selector`. */
function block(selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = m[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').map((s) => s.trim());
    if (!selectors.includes(selector)) continue;
    for (const d of m[2].matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[d[1]] = d[2].trim().replace(/\s+/g, ' ');
  }
  return out;
}

const root = block(':root');
const lightFrame = block(":root[data-lc-frame=light]");
const inFrame = block('.lc-app-shell__nav');
const inBand = block('.lc-band');
const brightBand = block('.lc-band--bright');

/** Splits at the top-level occurrences of `separator`. */
function split(text: string, separator: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of text) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (depth === 0 && separator.test(char)) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const toLinear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const each = (fn: (v: number) => number) => (rgb: Color['rgb']): Color['rgb'] => rgb.map(fn) as Color['rgb'];

function toOklab([r, g, b]: Color['rgb']): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: [number, number, number]): Color['rgb'] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const OPERATIONS: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };

/** `min()`, `max()`, `clamp()`, `calc()`, brackets, and the channel names of a relative colour. */
function number(expression: string, channels: Record<string, number>): number {
  const text = expression.trim();
  if (text in channels) return channels[text];
  const parts = split(text, /\s/);
  // A calculation: split at the last operator, sums before products.
  for (const operators of ['+-', '*/']) {
    const at = parts.reduce((last, part, i) => (part.length === 1 && operators.includes(part) ? i : last), -1);
    if (at > 0) return OPERATIONS[parts[at]](number(parts.slice(0, at).join(' '), channels), number(parts.slice(at + 1).join(' '), channels));
  }
  const call = text.match(/^(min|max|clamp|calc|)\((.*)\)$/);
  if (call) {
    const values = split(call[2], /,/).map((p) => number(p, channels));
    if (call[1] === 'min') return Math.min(...values);
    if (call[1] === 'max') return Math.max(...values);
    if (call[1] === 'clamp') return Math.max(values[0], Math.min(values[1], values[2]));
    return values[0];
  }
  const value = Number(text);
  if (Number.isNaN(value)) throw new Error(`not a number: ${expression}`);
  return value;
}

export class Foundation {
  private readonly tokens: Record<string, string>;
  private readonly page: Record<string, string>;

  constructor(private readonly profile: FoundationProfile) {
    this.page = { ...root, ...(profile.frame === 'light' ? lightFrame : {}), ...(profile.brand ? { '--lc-brand': profile.brand } : {}) };
    this.tokens = { ...this.page, ...(profile.inFrame ? inFrame : {}), ...(profile.inBand ? inBand : {}), ...(profile.inBand === 'bright' ? brightBand : {}), ...profile.own };
  }

  /** The band and the frame are dark in both themes, except the light frame; a bright band is light in both. */
  private get scheme(): 'light' | 'dark' {
    if (this.profile.inBand) return this.profile.inBand === 'bright' ? 'light' : 'dark';
    return this.profile.inFrame && this.profile.frame !== 'light' ? 'dark' : this.profile.theme;
  }

  /** Evaluates a CSS colour. */
  color(value: string, tokens = this.tokens, scheme = this.scheme, depth = 0): Color {
    if (depth > 40) throw new Error(`${value} does not resolve`);
    const text = value.trim();
    const next = (v: string): Color => this.color(v, tokens, scheme, depth + 1);
    const call = text.match(/^([\w-]+)\((.*)\)$/s);

    if (text.startsWith('#')) {
      let hex = text.slice(1);
      if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
      return { rgb: [0, 2, 4].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as Color['rgb'], alpha: 1 };
    }
    if (text === 'transparent') return { rgb: [0, 0, 0], alpha: 0 };
    if (!call) throw new Error(`not a colour: ${text}`);
    const [, name, body] = call;

    if (name === 'var') {
      const [token, ...rest] = split(body, /,/);
      // Registered colours are computed at :root, with the page's theme.
      if (/^--lc-frame/.test(token) && !this.profile.inBand) return this.color(this.page[token], this.page, this.profile.theme, depth + 1);
      if (tokens[token] === undefined) {
        if (rest.length) return next(rest.join(', '));
        throw new Error(`${token} is not defined`);
      }
      // A token of the page that the frame does not set is inherited unresolved.
      return next(tokens[token]);
    }
    if (name === 'light-dark') return next(split(body, /,/)[scheme === 'light' ? 0 : 1]);
    if (name === 'rgba') {
      const [r, g, b, a] = split(body, /,/).map(Number);
      return { rgb: [r, g, b].map((v) => toLinear(v / 255)) as Color['rgb'], alpha: a };
    }
    if (name === 'color-mix') {
      const [space, first, second] = split(body, /,/);
      if (space !== 'in oklab' && space !== 'in srgb') throw new Error(`unexpected space: ${space}`);
      const [colorA, share] = split(first, /\s/);
      const p = parseFloat(share) / 100;
      const [a, b] = [next(colorA), next(second)];
      const alpha = a.alpha * p + b.alpha * (1 - p);
      const [into, from] = space === 'in oklab' ? [toOklab, fromOklab] : [each(toGamma), each(toLinear)];
      const [partA, partB] = [into(a.rgb), into(b.rgb)];
      const mixed = [0, 1, 2].map((i) => (partA[i] * a.alpha * p + partB[i] * b.alpha * (1 - p)) / (alpha || 1));
      return { rgb: from(mixed as Color['rgb']), alpha };
    }
    if (name === 'oklch') {
      const parts = split(body, /\s/);
      let channels: Record<string, number> = {};
      if (parts[0] === 'from') {
        const [L, a, b] = toOklab(next(parts[1]).rgb);
        // CSS gives the hue as 0 to 360 degrees; `atan2` gives the blues and purples as negative angles.
        channels = { l: L, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
        parts.splice(0, 2);
      }
      const [L, c, h] = parts.map((p) => number(p, channels));
      const angle = (h * Math.PI) / 180;
      return { rgb: fromOklab([L, c * Math.cos(angle), c * Math.sin(angle)]), alpha: 1 };
    }
    throw new Error(`unknown colour function: ${name}`);
  }

  /** `value` as 8-bit sRGB over `ground`, as a browser paints it. */
  painted(value: string, ground?: string): [number, number, number] {
    const top = this.color(value);
    const rgb = top.rgb.map((v) => Math.min(1, Math.max(0, toGamma(Math.max(0, v))))) as Color['rgb'];
    if (top.alpha === 1 || !ground) return rgb.map((v) => Math.round(v * 255)) as Color['rgb'];
    const base = this.painted(ground);
    return rgb.map((v, i) => Math.round(v * 255 * top.alpha + base[i] * (1 - top.alpha))) as Color['rgb'];
  }

  /** WCAG 2.2 contrast of a token on a ground, floored to 2 decimals. */
  contrast(color: string, ground: string, under?: string): number {
    const luminance = (c: [number, number, number]): number => {
      const [r, g, b] = c.map((v) => toLinear(v / 255));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const base = this.painted(ground, under);
    const top = this.color(color);
    const gamma = top.rgb.map((v) => Math.min(1, Math.max(0, toGamma(Math.max(0, v)))) * 255);
    const mixed = gamma.map((v, i) => Math.round(v * top.alpha + base[i] * (1 - top.alpha))) as [number, number, number];
    const [a, b] = [luminance(mixed), luminance(base)].sort((x, y) => y - x);
    return Math.floor(((a + 0.05) / (b + 0.05)) * 100) / 100;
  }
}
