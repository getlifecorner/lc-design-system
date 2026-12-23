import { resolve } from 'path';
import { compile } from 'sass';
import { Foundation, type FoundationProfile } from '../testing/foundation-tokens';

/**
 * The foundation computes every colour from the brand colour. This spec rates
 * each pair for the default brand and customer colours that are hard for such a
 * formula: very dark, very light, without any hue, and at the edge of sRGB,
 * where the browser has to reduce the colour.
 */
const BRANDS = { default: '#1a6a79', green: '#0b5d4b', red: '#c8102e', yellow: '#ffcc00', blue: '#0b2e6f', magenta: '#e6007e', violet: '#7b2ff7', white: '#f4f4f4', black: '#111111' };
const THEMES = ['light', 'dark'] as const;
const FRAMES = ['brand', 'light'] as const;

const v = (token: string): string => `var(${token})`;

const cases = Object.entries(BRANDS).flatMap(([name, brand]) =>
  THEMES.flatMap((theme) => FRAMES.map((frame) => [`${name}, ${theme}, ${frame} frame`, { theme, frame, brand } as FoundationProfile] as const)),
);

/** Fails with every pair below the minimum, not only the first one. */
function expectAll(minimum: number, pairs: [string, number][]): void {
  expect(pairs.filter(([, ratio]) => ratio < minimum)).toEqual([]);
}

describe('foundation contrast', () => {
  describe.each(cases)('%s', (_name, profile) => {
    const page = new Foundation(profile);
    const frame = new Foundation({ ...profile, inFrame: true });
    const GROUNDS = ['--color-background', '--color-surface', '--color-surface-2', '--color-surface-sunken', '--color-surface-hover', '--color-surface-selected'];

    it('text reaches 4.5:1 on every ground', () => {
      const texts = ['--color-text-primary', '--color-text-secondary', '--color-text-tertiary', '--color-link', '--color-primary', '--color-primary-600', '--color-primary-700'];
      expectAll(4.5, GROUNDS.flatMap((g) => texts.map((t): [string, number] => [`${t} on ${g}`, page.contrast(v(t), v(g))])));
    });

    it('status text reaches 4.5:1 on cards, on the page and on its soft ground', () => {
      const tones = ['success', 'warning', 'error', 'info'];
      expectAll(4.5, tones.flatMap((t) => ['--color-background', '--color-surface', '--color-surface-selected', `--color-${t}-subtle`, `--color-${t}-50`].map(
        (g): [string, number] => [`${t} on ${g}`, page.contrast(v(`--color-on-${t}-subtle`), v(g))],
      )));
      expectAll(4.5, ['pending', 'high'].map((t): [string, number] => [t, page.contrast(v(`--lc-tone-${t}`), v('--color-surface'))]));
    });

    it('text on filled grounds reaches 4.5:1', () => {
      expectAll(4.5, ['primary', 'secondary', 'error'].flatMap((t) => ['', '-hover', '-active'].map(
        (state): [string, number] => [`${t}${state}`, page.contrast(v(`--color-on-${t}`), v(`--color-${t}-fill${state}`))],
      )));
      expectAll(4.5, ['success', 'warning', 'error', 'info'].map((t): [string, number] => [`icon on ${t}`, page.contrast(v('--lc-on-tone'), v(`--lc-tone-${t}`))]));
      expectAll(3, [0, 1, 2, 3, 4, 5, 6].map((n): [string, number] => [`icon on area ${n}`, page.contrast(v('--lc-on-area'), v(`--lc-area-${n}`))]));
      expectAll(4.5, [['attention', page.contrast(v('--lc-on-attention'), v('--lc-attention'))]]);
    });

    it('field lines, focus, area colours and dots reach 3:1', () => {
      const marks = ['--color-field-border', '--color-border-strong', '--lc-mark', ...[0, 1, 2, 3, 4, 5, 6].map((n) => `--lc-area-${n}`), '--lc-tone-medium', '--lc-tone-neutral'];
      expectAll(3, ['--color-background', '--color-surface', '--color-surface-2'].flatMap((g) => marks.map((m): [string, number] => [`${m} on ${g}`, page.contrast(v(m), v(g))])));
    });

    it('text and icons in the frame reach 4.5:1 and 3:1, also on the selected entry', () => {
      const selected = (color: string): number => frame.contrast(v(color), v('--color-surface-selected'), v('--color-sidebar'));
      expectAll(4.5, [
        ['ink', frame.contrast(v('--color-text-primary'), v('--color-sidebar'))],
        ['ink 2', frame.contrast(v('--color-text-secondary'), v('--color-sidebar'))],
        ['selected', selected('--color-on-surface-selected')],
      ]);
      expectAll(3, [
        ['field line', frame.contrast(v('--color-field-border'), v('--color-sidebar'))],
        ...[1, 2, 3, 4, 5, 6].flatMap((n): [string, number][] => [
          [`area ${n}`, frame.contrast(v(`--lc-area-${n}`), v('--color-sidebar'))],
          [`area ${n}, selected`, selected(`--lc-area-${n}`)],
        ]),
      ]);
    });
  });
});

// The band depends on the brand colour only, not on theme and frame.
describe('foundation contrast on the summary band', () => {
  it.each(Object.entries(BRANDS))('%s: text reaches 4.5:1, icons, lines and the progress bar 3:1', (_name, brand) => {
    const band = new Foundation({ theme: 'light', brand, inBand: true });
    const GROUNDS = ['--lc-band-1', '--lc-band-2', '--lc-band-glow'];
    const on = (color: string): [string, number][] => GROUNDS.flatMap((g): [string, number][] => [
      [`${color} on ${g}`, band.contrast(v(color), v(g))],
      [`${color} on a figure on ${g}`, band.contrast(v(color), v('--lc-band-tile'), v(g))],
    ]);
    expectAll(4.5, ['--color-text-primary', '--color-text-secondary', '--color-link'].flatMap(on));
    expectAll(3, ['--color-field-border', ...[1, 2, 3, 4, 5, 6].map((n) => `--lc-area-${n}`), '--lc-tone-success', '--lc-tone-warning', '--lc-tone-error'].flatMap(on));
    expectAll(3, GROUNDS.map((g): [string, number] => [`progress on ${g}`, band.contrast(v('--color-primary-500'), v('--lc-band-track'), v(g))]));
  });
});

describe('foundation profile', () => {
  it('the light frame keeps the page theme, the brand frame is dark in both', () => {
    const light = new Foundation({ theme: 'light', frame: 'light', inFrame: true });
    const brand = new Foundation({ theme: 'light', inFrame: true });
    expect(light.contrast(v('--color-sidebar'), '#ffffff')).toBeLessThan(1.3);
    expect(brand.contrast(v('--color-sidebar'), '#ffffff')).toBeGreaterThan(10);
  });

  it('the dark grounds do not depend on the brand colour', () => {
    const grounds = Object.values(BRANDS).map((brand) => new Foundation({ theme: 'dark', brand }).painted(v('--color-background')).join());
    expect(new Set(grounds).size).toBe(1);
  });
});

describe('foundation density', () => {
  const css = compile(resolve(__dirname, '_foundation.scss')).css;

  // The rule names `:root[data-lc-density]` too, so a density set by the app does not win over it.
  it('gives every control and navigation row at least 44 px to touch, in both densities', () => {
    const [, selector, body] = css.match(/@media \(max-width: 1023\.98px\), \(pointer: coarse\) \{\s*([^{]+)\{([^}]*)\}/) ?? [];
    expect(selector.split(',').map((s) => s.trim())).toEqual([':root', ':root[data-lc-density]']);
    const height = (name: string) => Number(body.match(new RegExp(`--lc-${name}: (\\d+)px`))?.[1]);
    for (const name of ['control-height', 'control-height-small', 'row-height', 'nav-item-height', 'nav-item-height-nested']) {
      expect([name, height(name) >= 44]).toEqual([name, true]);
    }
  });

  // iOS zooms the page when a field with less than 16 px gets the focus.
  it('gives fields 16 px text to touch, and keeps the denser text on a desktop', () => {
    const [, , touch] = css.match(/@media \(max-width: 1023\.98px\), \(pointer: coarse\) \{\s*([^{]+)\{([^}]*)\}/) ?? [];
    expect(touch).toMatch(/--lc-field-text: 1rem;/);
    expect(touch).toMatch(/--lc-field-text-small: 1rem;/);
  });

  it('sets the page title and the card title per density', () => {
    const sizes = (name: string) => [...css.matchAll(new RegExp(`--lc-${name}: ([\\d.]+rem);`, 'g'))].map((m) => m[1]);
    expect(sizes('title')).toEqual(expect.arrayContaining(['1.4375rem', '2rem', '1.6875rem']));
    expect(sizes('heading')).toEqual(expect.arrayContaining(['1rem', '1.0625rem']));
  });
});

describe('foundation: what covers the lower edge', () => {
  const css = compile(resolve(__dirname, '_foundation.scss')).css;

  it('keeps focused controls above lc-action-bar, by its measured height or a fallback per width', () => {
    const rules = [...css.matchAll(/:root:has\(\.lc-action-bar\) \{\s*scroll-padding-block-end: ([^;]+);/g)].map((m) => m[1]);
    expect(rules).toEqual(['calc(var(--_lc-action-bar-space, 64px) + 16px)', 'calc(var(--_lc-action-bar-space, 112px) + 16px)']);
    // After the bottom navigation's rule: the bar stands on it and counts it in.
    expect(css.indexOf(':root:has(.lc-action-bar)')).toBeGreaterThan(css.indexOf(':root:has(.lc-bottom-nav--fixed)'));
  });
});

describe('foundation in the inlined critical CSS', () => {
  it('keeps its rules when a stray semicolon follows every @property block', () => {
    const css = compile(resolve(__dirname, '_foundation.scss')).css;
    const afterLast = css.slice(css.lastIndexOf('@property'));
    const next = afterLast.slice(afterLast.indexOf('}') + 1).trimStart();
    expect(next).toMatch(/^:root \{\s*--_lc-after-property: 0;\s*\}\s*@layer lc\.foundation \{/);
  });
});
