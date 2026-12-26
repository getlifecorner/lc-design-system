import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../testing/css-rules';
import { Foundation } from '../testing/foundation-tokens';

/**
 * What the foundation declares beside its colours: the profile, the measures of the
 * densities, what covers the edges of a page and the order the critical CSS needs. The
 * contrast of every pair of roles is in `role-contrast.spec.ts` and `band.spec.ts`,
 * the scopes that keep one theme in `theme-modes.spec.ts`.
 */
const BRANDS = ['#1a6a79', '#0b5d4b', '#c8102e', '#ffcc00', '#7b2ff7', '#f4f4f4', '#111111'];
const css = compile(resolve(__dirname, '_foundation.scss')).css;
const v = (token: string): string => `var(${token})`;

describe('foundation profile', () => {
  it('the light frame keeps the page theme, the brand frame is dark in both', () => {
    const light = new Foundation({ theme: 'light', frame: 'light', inFrame: true });
    const brand = new Foundation({ theme: 'light', inFrame: true });
    expect(light.contrast(v('--lc-frame'), '#ffffff')).toBeLessThan(1.3);
    expect(brand.contrast(v('--lc-frame'), '#ffffff')).toBeGreaterThan(10);
  });

  it('the dark grounds do not depend on the brand colour', () => {
    const grounds = BRANDS.map((brand) => new Foundation({ theme: 'dark', brand }).painted(v('--lc-sheet')).join());
    expect(new Set(grounds).size).toBe(1);
  });
});

describe('foundation density', () => {
  const TOUCH = /@media \(max-width: 1023\.98px\), \(pointer: coarse\) \{\s*([^{]+)\{([^}]*)\}/;
  const [, selector, touch] = css.match(TOUCH) ?? [];
  const value = (name: string): string | undefined => touch.match(new RegExp(`--lc-${name}: ([^;]+);`))?.[1];

  // The rule names `[data-lc-density]` too, so a density set by the app does not win over it.
  it('gives every control and navigation row at least 44 px to touch, in both densities', () => {
    expect(selector.split(',').map((s) => s.trim())).toEqual([':root', '[data-lc-density]']);
    for (const name of ['control-height-xs', 'control-height-sm', 'control-height', 'control-height-lg', 'row-height', 'nav-item-height', 'nav-item-height-nested']) {
      expect([name, parseFloat(value(name) ?? '0') >= 44]).toEqual([name, true]);
    }
    expect(css).toMatch(/--lc-touch: 2\.75rem;/);
  });

  // iOS zooms the page when a field with less than 16 px gets the focus.
  it('gives fields 16 px text to touch in all four sizes', () => {
    expect(['field-text-xs', 'field-text-sm', 'field-text', 'field-text-lg'].map(value)).toEqual(['1rem', '1rem', '1rem', '1rem']);
  });

  it('comes after both densities, so its values win on a touch screen', () => {
    expect(css.search(TOUCH)).toBeGreaterThan(css.lastIndexOf('[data-lc-density=roomy] {', css.search(TOUCH)));
    expect(css.lastIndexOf('[data-lc-density=roomy] {', css.search(TOUCH))).toBeGreaterThan(-1);
  });

  // A custom property is computed where it is declared: a part with a density of its
  // own needs every measure again, also those that follow from another one.
  it('declares the same measures for both densities as for the page', () => {
    const measures = (rule: string): string[] => {
      const at = css.indexOf(`${rule} {`);
      return [...css.slice(at, css.indexOf('}', at)).matchAll(/(--lc-[\w-]+):/g)].map((match) => match[1]).sort();
    };
    const compact = measures('[data-lc-density=compact]');
    expect(compact.length).toBeGreaterThan(30);
    expect(measures('[data-lc-density=roomy]')).toEqual(compact);
    expect(measures('  :root').filter((name) => compact.includes(name))).toEqual(compact);
  });

  // A phone gives its width to the content (4.1).
  it('gives the roomy density the spaces of the compact one on a phone, and its own from 768 px', () => {
    const steps = (values: Record<string, string>): string[] =>
      Object.entries(values).filter(([name]) => /^--lc-(gap|card-padding)(-|$)/.test(name)).map(([name, value]) => `${name}: ${value}`);
    const density = (name: string, phone: boolean) =>
      valuesOf('styles/_foundation.scss', `[data-lc-density=${name}]`, phone ? /max-width: 767\.98px/ : /^(?!.*@media)/);

    const compact = steps(density('compact', false));
    expect(compact).toHaveLength(10);
    expect(steps(density('roomy', true))).toEqual(compact);
    expect(Object.keys(density('roomy', true)).filter((name) => !/gap|card-padding/.test(name))).toEqual(['--lc-title']);
    expect(steps(density('roomy', false)).map((step) => parseInt(step.split(': ')[1], 10))).toEqual([6, 10, 20, 28, 40, 10, 14, 22, 30, 40]);
    expect(steps(density('compact', true))).toEqual([]);
    // The same weight as the rule of the density, so it has to come later.
    expect(css.lastIndexOf('[data-lc-density=roomy] {')).toBeGreaterThan(css.indexOf('(max-width: 767.98px)'));
  });

  it('sets the page title and the card title per density', () => {
    const sizes = (name: string) => [...css.matchAll(new RegExp(`--lc-${name}: ([\\d.]+rem);`, 'g'))].map((m) => m[1]);
    // The page, compact, roomy, and roomy on a phone.
    expect(sizes('title')).toEqual(['1.4375rem', '1.4375rem', '2rem', '1.6875rem']);
    expect(sizes('heading')).toEqual(['1rem', '1rem', '1.0625rem']);
  });
});

describe('foundation: what covers the lower edge', () => {
  it('keeps focused controls above lc-action-bar, by its measured height or a fallback per width', () => {
    const rules = [...css.matchAll(/:root:has\(\.lc-action-bar\) \{\s*scroll-padding-block-end: ([^;]+);/g)].map((m) => m[1]);
    expect(rules).toEqual(['calc(var(--_lc-action-bar-space, 64px) + 16px)', 'calc(var(--_lc-action-bar-space, 112px) + 16px)']);
    // After the bottom navigation's rule: the bar stands on it and counts it in.
    expect(css.indexOf(':root:has(.lc-action-bar)')).toBeGreaterThan(css.indexOf(':root:has(.lc-bottom-nav--fixed)'));
  });
});

describe('foundation in the inlined critical CSS', () => {
  it('keeps its rules when a stray semicolon follows every @property block', () => {
    const afterLast = css.slice(css.lastIndexOf('@property'));
    const next = afterLast.slice(afterLast.indexOf('}') + 1).trimStart();
    expect(next).toMatch(/^:root \{\s*--_lc-after-property: 0;\s*\}\s*@layer lc\.foundation \{/);
  });
});
