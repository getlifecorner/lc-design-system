import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { ButtonComponent } from './button.component';
import { ButtonLinkComponent } from './button-link.component';

/**
 * 3.58.1 (request 080, kit-gap-hero-focus-ring, AC-2 … AC-5, AC-10, design
 * §2, §5): the focus ring of a primary button on an lc-hero band. jsdom applies
 * no stylesheets, so the rules are read from the compiled CSS and the contrast
 * is computed with the WCAG 2.2 formula on 8-bit values from the hero's band
 * stops (101 steps per gradient), floored to 2 decimals. The look is proven by
 * the story `layout-hero--primary-action-focus`.
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;
const hero = '\n' + compile(resolve(__dirname, '../hero/hero.component.scss')).css;

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(selector: string, text = css): string {
  const at = text.indexOf(`\n${selector} {`);
  expect([selector, at > -1]).toEqual([selector, true]);
  const open = text.indexOf('{', at);
  return text.slice(open + 1, text.indexOf('}', open));
}

/** The bodies of every `@media (forced-colors: active)` block, joined. */
const forcedColors = () => [...css.matchAll(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');

/**
 * Specificity (a, b, c) of a compound-chain selector as used here: `:not(x)`
 * counts as `x`, attributes, classes and pseudo-classes add to b, type
 * selectors to c, `*` adds nothing.
 */
function specificity(selector: string): [number, number, number] {
  const flat = selector.replace(/:not\(([^)]*)\)/g, ' $1 ');
  const b = (flat.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) ?? []).length;
  const c = (flat.match(/(^|[\s>+~])[a-z][\w-]*/g) ?? []).length;
  return [(flat.match(/#[\w-]+/g) ?? []).length, b, c];
}
const weight = ([a, b, c]: [number, number, number]) => a * 10000 + b * 100 + c;

type Rgb = [number, number, number];
const hex = (h: string): Rgb => {
  const full = h.length === 4 ? `#${[...h.slice(1)].map((c) => c + c).join('')}` : h;
  return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
};
const lum = (c: Rgb) =>
  c
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const over = (top: Rgb, base: Rgb, alpha: number): Rgb => [0, 1, 2].map((i) => Math.round(top[i] * alpha + base[i] * (1 - alpha))) as Rgb;
const lerp = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as Rgb;
const floor2 = (n: number) => Math.floor(n * 100) / 100;
const stopsOf = (body: string) => (body.match(/#[0-9a-f]{6}/gi) ?? []).map((s) => hex(s.toLowerCase()));
const channel = (cs: Rgb[], pick: (...v: number[]) => number): Rgb => [0, 1, 2].map((i) => pick(...cs.map((c) => c[i]))) as Rgb;

const WHITE = hex('#ffffff');

const RING = 'lc-hero .btn.btn-primary:not([hero-media] *):focus-visible';
const LOADING = 'lc-hero .btn.btn-primary.btn-loading:not([hero-media] *):focus-visible';

/** The nine 135° bands (default and light), read from the compiled hero CSS. */
function bands(light: boolean): [string, Rgb, Rgb][] {
  const prefix = light ? '\\.hero--light\\.hero--' : '\\.hero--';
  const re = new RegExp(`\\n${prefix}([\\w-]+) \\{\\s*background: linear-gradient\\(135deg, (#[0-9a-f]{6}) 0%, (#[0-9a-f]{6}) 100%\\)`, 'gi');
  return [...hero.matchAll(re)].map((m) => [m[1], hex(m[2]), hex(m[3])]);
}
/** Minimum contrast of `ink` over a 135° band, floored. */
const worst = (ink: Rgb, [, from, to]: [string, Rgb, Rgb]) =>
  floor2(Math.min(...Array.from({ length: 101 }, (_, k) => ratio(ink, lerp(from, to, k / 100)))));

describe('primary button focus ring on an lc-hero band (3.58.1, request 080)', () => {
  describe('the rules (AC-10, design §2)', () => {
    it('exactly three lc-hero rules, each scoped to lc-hero, outside [hero-media] and :focus-visible', () => {
      const selectors = [...css.matchAll(/\n\s*([^{}\n]*lc-hero[^{}\n]*) \{/g)].map((m) => m[1].trim());
      expect(selectors).toEqual([RING, LOADING, RING]);
      for (const s of selectors) {
        expect(s.startsWith('lc-hero ')).toBe(true);
        expect(s.endsWith(':focus-visible')).toBe(true);
        expect(s).toContain(':not([hero-media] *)');
      }
    });

    it('the ring: the band ink as the outline, a 3 px white shadow under it; nothing else', () => {
      expect(rule(RING).replace(/\s+/g, ' ').trim()).toBe(
        'outline-color: var(--_lc-hero-ink); box-shadow: 0 0 0 3px var(--color-neutral-white);',
      );
    });

    it('comes after the .btn ring and the loading rings, so equal-weight rules cannot undo it', () => {
      const at = css.indexOf(`\n${RING} {`);
      expect(at).toBeGreaterThan(css.indexOf('\n.btn:focus-visible {'));
      expect(at).toBeGreaterThan(css.indexOf('\n.btn.btn-inverse-ghost.btn-loading:focus-visible {'));
    });

    it('the ink comes from the hero: white on .hero, neutral-800 on .hero--light', () => {
      expect(rule('.hero', hero)).toMatch(/--_lc-hero-ink: #fff;/);
      expect(rule('.hero--light', hero)).toMatch(/--_lc-hero-ink: #1f2937;/);
    });
  });

  describe('defaults unchanged (AC-4)', () => {
    it('the .btn ring, the loading ring and .btn-primary are the 3.58.0 rules', () => {
      expect(rule('.btn:focus-visible').replace(/\s+/g, ' ').trim()).toBe('outline: 2px solid var(--color-primary-500); outline-offset: 2px;');
      expect(rule('.btn.btn-loading:focus-visible').replace(/\s+/g, ' ').trim()).toBe('outline-color: var(--color-text-primary);');
      expect(rule('.btn-primary').replace(/\s+/g, ' ').trim()).toBe(
        'background-color: var(--color-primary-fill); color: var(--color-on-primary);',
      );
    });

    it('no rule outside :focus-visible names lc-hero or hero-media (rest and outside a hero unchanged)', () => {
      const selectors = [...css.matchAll(/\n\s*([^{}\n@]+) \{/g)].map((m) => m[1].trim());
      const touched = selectors.filter((s) => /lc-hero|hero-media/.test(s));
      expect(touched.length).toBeGreaterThan(0);
      expect(touched.every((s) => s.endsWith(':focus-visible'))).toBe(true);
    });

    it('a primary button outside a hero, in the band and in [hero-media]: same classes; only the band one matches', () => {
      @Component({
        standalone: true,
        imports: [HeroComponent, ButtonComponent, ButtonLinkComponent],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          <lc-button variant="primary">Außen</lc-button>
          <lc-hero title="Band" color="aurora">
            <lc-button variant="primary" size="lg">Freigeben</lc-button>
            <a lcButton variant="primary" size="lg" href="#warteliste">Auf die Warteliste</a>
            <div hero-media><lc-button variant="primary">Karte</lc-button></div>
          </lc-hero>
        `,
      })
      class Host {}
      TestBed.configureTestingModule({ imports: [Host] });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const all = Array.from(el.querySelectorAll('.btn')) as HTMLElement[];
      expect(all.map((b) => [...b.classList].sort().join(' '))).toEqual([
        'btn btn-md btn-primary',
        'btn btn-lg btn-primary',
        'btn btn-lg btn-primary',
        'btn btn-md btn-primary',
      ]);
      // The band buttons sit inside .hero, which sets the ink; the selector without :focus-visible.
      const scope = RING.replace(':focus-visible', '');
      expect(all.map((b) => b.matches(scope))).toEqual([false, true, true, false]);
      expect(all.map((b) => b.closest('.hero') !== null)).toEqual([false, true, true, true]);
      fixture.destroy();
    });
  });

  describe('loading (AC-3)', () => {
    it('opaque while focused, and heavier than the loading ring, so it keeps the band ring', () => {
      expect(rule(LOADING).replace(/\s+/g, ' ').trim()).toBe('opacity: 1;');
      expect(specificity(RING)).toEqual([0, 4, 1]);
      expect(specificity(LOADING)).toEqual([0, 5, 1]);
      expect(specificity('.btn.btn-loading:focus-visible')).toEqual([0, 3, 0]);
      expect(weight(specificity(RING))).toBeGreaterThan(weight(specificity('.btn.btn-loading:focus-visible')));
      // The 3.17 loading opacity it lifts.
      expect(css).toMatch(/\n\.btn:disabled, \.btn\.btn-loading \{[^}]*opacity: 0\.5;/);
    });
  });

  describe('forced colours (AC-5)', () => {
    it('Highlight and no shadow, after the band ring; its weight also covers a focused loading button', () => {
      const blocks = forcedColors();
      const own = blocks.match(new RegExp(`${RING.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`));
      expect(own?.[1].replace(/\s+/g, ' ').trim()).toBe('outline-color: Highlight; box-shadow: none;');
      // Same selector as the band ring, later in the sheet.
      expect(css.lastIndexOf(`\n  ${RING} {`)).toBeGreaterThan(css.indexOf(`\n${LOADING} {`));
      // The 3.17 forced-colours loading ring stays and is lighter (0,3,0) than (0,4,1); the loading opacity rule still applies.
      expect(blocks).toMatch(/\.btn\.btn-loading:focus-visible \{\s*opacity: 1;\s*outline-color: Highlight;\s*\}/);
    });
  });

  describe('contrast (AC-1, AC-2, design §5)', () => {
    const DARK = bands(false);
    const LIGHT = bands(true);

    it('reads nine bands of each variant', () => {
      const names = ['primary', 'secondary', 'neutral', 'success', 'info', 'warning', 'accent-orange', 'accent-purple', 'accent-violet'];
      expect(DARK.map(([n]) => n)).toEqual(names);
      expect(LIGHT.map(([n]) => n)).toEqual(names);
    });

    // Floored over the gradient; design §5 quotes them rounded (neutral 7.56, accent-violet 8.87).
    it('white outline on the dark bands: at least 4.58 (accent-purple)', () => {
      const values = Object.fromEntries(DARK.map((b) => [b[0], worst(WHITE, b)]));
      expect(values).toEqual({
        primary: 4.6,
        secondary: 4.61,
        neutral: 7.55,
        success: 4.69,
        info: 6.17,
        warning: 4.63,
        'accent-orange': 4.62,
        'accent-purple': 4.58,
        'accent-violet': 8.86,
      });
      expect(Math.min(...Object.values(values))).toBeGreaterThanOrEqual(3);
    });

    it('neutral-800 outline on the pastel bands: at least 10.57 (accent-violet)', () => {
      const ink = hex(rule('.hero--light', hero).match(/--_lc-hero-ink: (#[0-9a-f]{3,6});/)?.[1] ?? '');
      expect(ink).toEqual(hex('#1f2937'));
      const values = LIGHT.map((b) => worst(ink, b));
      expect(Math.min(...values)).toBe(10.57);
      // White vs neutral-800, the two tones of the light ring (C40 needs 9); floored, design §5 rounds to 14.68.
      expect(floor2(ratio(WHITE, ink))).toBe(14.67);
    });

    // Channel bound of every aurora stop (as hero.aurora-edge.spec.ts); design §5 rounds to 5.21 / 10.79.
    it('aurora: white 6.21 at the lightest bound, 5.20 on a grid line; pastel aurora 10.78', () => {
      const lightest = channel(stopsOf(rule('.hero--aurora', hero)), Math.max);
      expect(floor2(ratio(WHITE, lightest))).toBe(6.21);
      expect(floor2(ratio(WHITE, over(WHITE, lightest, 0.08)))).toBe(5.2);
      const darkest = channel(stopsOf(rule('.hero--light.hero--aurora', hero)), Math.min);
      expect(floor2(ratio(hex('#1f2937'), darkest))).toBe(10.78);
    });

    // primary-600 / -700 / -800 in both themes; design §5 rounds the active value to 13.18.
    it('the white gap on the fill at rest, hover and active: 6.21 / 9.13 / 13.17', () => {
      const fills = ['#1a6a79', '#144f5b', '#0d353d'].map((h) => floor2(ratio(WHITE, hex(h))));
      expect(fills).toEqual([6.21, 9.13, 13.17]);
    });

    it('negative control: the 3.58.0 primary-500 ring on the aurora fill and the primary band fails', () => {
      const ring = hex('#208497');
      expect(floor2(ratio(ring, hex('#1a6a79')))).toBeLessThan(3);
      expect(worst(ring, DARK[0])).toBeLessThan(3);
    });
  });
});
