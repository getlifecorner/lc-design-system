import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeroComponent, type HeroEdge } from './hero.component';

/**
 * 3.55 (request 076, website one-pager): `color="aurora"` (G-OP1, AC-1 to
 * AC-5), `grid` (AC-2), `edge="curve"` (G-OP4, AC-7 to AC-9) and the host
 * without a `title` attribute (D-13, owner 2026-12-07). Contrast is computed
 * with the WCAG 2.2 formula on 8-bit values, floored to 2 decimals. The look
 * is proven by the story shots.
 */
const SCSS_PATH = resolve(__dirname, 'hero.component.scss');
const scss = readFileSync(SCSS_PATH, 'utf-8');
const css = '\n' + compile(SCSS_PATH).css;

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(selector: string, from = 0): string {
  const at = css.indexOf(`\n${selector} {`, from);
  expect([selector, at > -1]).toEqual([selector, true]);
  const open = css.indexOf('{', at);
  return css.slice(open + 1, css.indexOf('}', open));
}

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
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
const floor2 = (n: number) => Math.floor(n * 100) / 100;
/** Every 6-digit stop of a rule's background, lower case. */
const stopsOf = (body: string) => (body.match(/#[0-9a-f]{6}/gi) ?? []).map((s) => s.toLowerCase());
const channel = (cs: Rgb[], pick: (...v: number[]) => number): Rgb => [0, 1, 2].map((i) => pick(...cs.map((c) => c[i]))) as Rgb;

const WHITE = hex('#ffffff');
const INK = hex('#1f2937');

/** The class list, sorted (jsdom writes a `[class]` binding in its own order). */
const classes = (el: Element) => [...el.classList].sort().join(' ');

@Component({
  imports: [HeroComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-hero title="Willkommen" color="primary"><p>Body</p></lc-hero>
    <lc-hero [title]="title()" [color]="'aurora'" [grid]="grid()" [edge]="edge()" />
  `,
})
class HostComponent {
  readonly title = signal('Gebunden');
  readonly grid = signal(false);
  readonly edge = signal<HeroEdge>('straight');
}

describe('lc-hero 3.55 (request 076): aurora, grid, curved edge, no host title', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [staticHost, boundHost] = Array.from(fixture.nativeElement.querySelectorAll('lc-hero')) as HTMLElement[];
    return { fixture, staticHost, boundHost, band: () => boundHost.querySelector('.hero') as HTMLElement };
  }

  describe('classes (AC-1, AC-2, AC-7, D-5)', () => {
    it('the default class string is the one of 3.54: no grid or edge class', () => {
      const { staticHost } = render();
      expect(classes(staticHost.querySelector('.hero') as HTMLElement)).toBe(
        'hero hero--content-full hero--default hero--md hero--primary hero--radius-lg',
      );
    });

    it('aurora is a colour class; grid and edge-curve are added only when set', () => {
      const { fixture, band } = render();
      expect(classes(band())).toBe('hero hero--aurora hero--content-full hero--default hero--md hero--radius-lg');
      fixture.componentInstance.grid.set(true);
      fixture.detectChanges();
      expect(band().classList).toContain('hero--grid');
      expect(band().classList).not.toContain('hero--edge-curve');
      fixture.componentInstance.edge.set('curve');
      fixture.detectChanges();
      expect(classes(band())).toBe(
        'hero hero--aurora hero--content-full hero--default hero--edge-curve hero--grid hero--md hero--radius-lg',
      );
      fixture.componentInstance.grid.set(false);
      fixture.componentInstance.edge.set('straight');
      fixture.detectChanges();
      expect(classes(band())).toBe('hero hero--aurora hero--content-full hero--default hero--md hero--radius-lg');
    });

    it('adds no DOM: the grid and the arc are pseudo-elements', () => {
      const { fixture, band } = render();
      const before = band().innerHTML;
      fixture.componentInstance.grid.set(true);
      fixture.componentInstance.edge.set('curve');
      fixture.detectChanges();
      expect(band().innerHTML).toBe(before);
    });
  });

  describe('D-13: the host keeps no title attribute (owner 2026-12-07)', () => {
    it('a static title="…" sets the heading and leaves no title on the host', () => {
      const { staticHost } = render();
      expect(staticHost.hasAttribute('title')).toBe(false);
      expect(staticHost.getAttribute('color')).toBe('primary');
      expect(staticHost.querySelector('h1.hero__title')?.textContent).toBe('Willkommen');
    });

    it('a bound [title] never writes it, also after a change', () => {
      const { fixture, boundHost } = render();
      expect(boundHost.hasAttribute('title')).toBe(false);
      fixture.componentInstance.title.set('Neu');
      fixture.detectChanges();
      expect(boundHost.hasAttribute('title')).toBe(false);
      expect(boundHost.querySelector('.hero__title')?.textContent).toBe('Neu');
    });
  });

  describe('the aurora band (AC-1, D-1, D-2)', () => {
    it('is its own rule after the nine loop colours and before the sizes, with the three layers of D-1', () => {
      const at = css.indexOf('\n.hero--aurora {');
      expect(at).toBeGreaterThan(css.indexOf('\n.hero--accent-violet {'));
      expect(at).toBeLessThan(css.indexOf('\n.hero--sm {'));
      expect(rule('.hero--aurora').replace(/\s+/g, ' ').trim()).toBe(
        'background: radial-gradient(60% 80% at 85% 0%, #1a6a79 0%, transparent 100%), radial-gradient(55% 70% at 0% 110%, #144f5b 0%, transparent 100%), linear-gradient(160deg, #0f3e47 0%, #082328 100%); --_lc-hero-band-from: #0f3e47;',
      );
    });

    it('the pastel aurora (variant light) uses primary-200 / -100 glows over primary-50 → -100', () => {
      expect(stopsOf(rule('.hero--light.hero--aurora'))).toEqual(['#c1e3e9', '#e0f1f4', '#f0f8fa', '#e0f1f4']);
    });

    it('AC-5: pure CSS in the stylesheet, no image file', () => {
      expect(scss).not.toMatch(/url\(/);
    });
  });

  describe('AC-3: contrast on the aurora (channel bound of every stop)', () => {
    // Each glow fades into `transparent` (premultiplied), so every point of the
    // band is a convex mix of its stops: no channel exceeds the stops' maximum
    // (the lightest bound for white text) or falls below their minimum (the
    // darkest bound for the pastel's dark ink).
    it('white label, title, body and body link reach 6.21:1 at the lightest bound; 5.20:1 on a grid line there', () => {
      const lightest = channel(stopsOf(rule('.hero--aurora')).map(hex), Math.max);
      expect(lightest).toEqual(hex('#1a6a79'));
      expect(floor2(ratio(WHITE, lightest))).toBe(6.21);
      const line = rule('.hero--aurora.hero--grid:not(.hero--light)::before').match(/rgba\(255, 255, 255, (0\.\d+)\) 1px/);
      expect(line?.[1]).toBe('0.08');
      expect(floor2(ratio(WHITE, over(WHITE, lightest, 0.08)))).toBe(5.2);
    });

    it('the emphasis chip ink on the band-from #0f3e47: 11.66', () => {
      expect(floor2(ratio(WHITE, hex('#0f3e47')))).toBe(11.66);
    });

    it('pastel aurora: title 10.78, body (75 %) 5.40, label (70 %) 4.72 at the darkest bound', () => {
      const darkest = channel(stopsOf(rule('.hero--light.hero--aurora')).map(hex), Math.min);
      expect(darkest).toEqual(hex('#c1e3e9'));
      const values = [1, 0.75, 0.7].map((a) => floor2(ratio(over(INK, darkest, a), darkest)));
      expect(values).toEqual([10.78, 5.4, 4.72]);
      for (const value of values) expect(value).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe('the grid (AC-2, D-3)', () => {
    it('draws only on the aurora default and slim band, behind the content, never a pointer target, every 56 px', () => {
      const body = rule('.hero--aurora.hero--grid:not(.hero--light)::before');
      expect(body).toMatch(/content: "";/);
      expect(body).toMatch(/position: absolute;/);
      expect(body).toMatch(/inset: 0;/);
      expect(body).toMatch(/z-index: -1;/);
      expect(body).toMatch(/pointer-events: none;/);
      expect(body).toMatch(/background-size: 56px 56px;/);
      expect(body).toMatch(/mask-image: radial-gradient\(90% 100% at 85% 0%, #000 0%, transparent 100%\);/);
      expect(rule('.hero--aurora.hero--grid:not(.hero--light)')).toMatch(/isolation: isolate;/);
      // The only `::before` of the stylesheet.
      expect(css.match(/::before/g)).toHaveLength(2);
    });
  });

  describe('the curved edge (AC-7, AC-8, D-4)', () => {
    it('an ellipse in the hook colour that meets both bottom corners', () => {
      const body = rule('.hero--edge-curve::after');
      expect(body).toMatch(/inset-inline: -25%;/);
      expect(body).toMatch(/top: calc\(100% - var\(--_lc-hero-edge-depth\)\);/);
      expect(body).toMatch(/block-size: calc\(7\.856 \* var\(--_lc-hero-edge-depth\)\);/);
      expect(body).toMatch(/border-radius: 50%;/);
      expect(body).toMatch(/background: var\(--lc-hero-edge-color, var\(--color-background\)\);/);
      expect(body).toMatch(/pointer-events: none;/);
      // rx = 0.75 W, ry = 3.928 d, centre 2.928 d below the edge: at x = ±W/2 the arc is at the edge.
      const ry = 7.856 / 2;
      expect(ry * Math.sqrt(1 - (0.5 / 0.75) ** 2)).toBeCloseTo(ry - 1, 3);
    });

    /** `prop` of every rule whose selector is exactly `selector`, in stylesheet order (base, from 640, from 1024 px). */
    const values = (selector: string, prop: string) =>
      [...css.matchAll(new RegExp(`\\n\\s*${selector.replace(/\./g, '\\.')} \\{([^}]*)\\}`, 'g'))].map(
        (m) => m[1].match(new RegExp(`${prop}: ([^;]+);`))?.[1],
      );

    // Design §3: the depth is the bottom padding less 8 px (0.5rem) at each width, so the arc stays in the padding.
    it.each([
      { size: 'sm', depths: ['1rem', '1.5rem', '2rem'] },
      { size: 'md', depths: ['1.5rem', '2rem', '2.5rem'] },
      { size: 'lg', depths: ['2rem', '2.5rem', '3.5rem'] },
      { size: 'slim', depths: ['0.5rem', '0.75rem', '1rem'] },
    ])('$size: depth = bottom padding − 0.5rem below 640, from 640 and from 1024 px', ({ size, depths }) => {
      const found = values(`.hero--edge-curve.hero--${size}`, '--_lc-hero-edge-depth');
      expect(found).toEqual(depths);
      const paddings = values(`.hero--${size}`, 'padding').map((p) => parseFloat(p ?? 'NaN'));
      expect(paddings).toHaveLength(3);
      for (let i = 0; i < 3; i++) expect(paddings[i] - parseFloat(found[i] ?? 'NaN')).toBeCloseTo(0.5, 5);
    });

    it('slim comes after the three sizes, so its depth wins as its padding does', () => {
      const slim = css.indexOf('\n.hero--edge-curve.hero--slim {');
      for (const size of ['sm', 'md', 'lg']) expect(slim).toBeGreaterThan(css.indexOf(`\n.hero--edge-curve.hero--${size} {`));
    });
  });

  describe('forced colours and motion (AC-4, AC-9)', () => {
    it('hides the grid and the arc, so the band is flat Canvas', () => {
      expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.hero--grid::before,\s*\.hero--edge-curve::after \{\s*display: none;\s*\}/);
    });

    it('introduces no animation or transition', () => {
      expect(scss).not.toMatch(/animation|transition|@keyframes/);
    });
  });
});
