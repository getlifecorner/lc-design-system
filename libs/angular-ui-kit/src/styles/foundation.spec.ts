import { resolve } from 'path';
import { compile } from 'sass';
import { Foundation, type FoundationProfile } from '../testing/foundation-tokens';

/**
 * The foundation computes every colour from the brand colour. This spec rates
 * each pair for the default brand and four customer colours that are hard for
 * such a formula: a dark green, a strong red, a light yellow and a dark blue.
 */
const BRANDS = { default: '#1a6a79', green: '#0b5d4b', red: '#c8102e', yellow: '#ffcc00', blue: '#0b2e6f' };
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
});
