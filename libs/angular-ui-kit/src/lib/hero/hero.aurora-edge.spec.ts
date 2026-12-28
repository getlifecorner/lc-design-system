import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { HeroComponent, type HeroEdge } from './hero.component';

/**
 * The aurora band (`color="aurora"`), the grid, the curved edge and the host
 * without a `title` attribute. The contrast of the band's roles is checked
 * centrally (band.spec.ts). The look is proven by the story shots.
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

/** The class list, sorted (jsdom writes a `[class]` binding in its own order). */
const classes = (el: Element) => [...el.classList].sort().join(' ');

@Component({
  imports: [HeroComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-hero title="Willkommen" color="primary"><p>Body</p></lc-hero>
    <lc-hero [title]="title()" [color]="'aurora'" [showGrid]="grid()" [edge]="edge()" />
  `,
})
class HostComponent {
  readonly title = signal('Gebunden');
  readonly grid = signal(false);
  readonly edge = signal<HeroEdge>('straight');
}

describe('lc-hero 3.55: aurora, grid, curved edge, no host title', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [staticHost, boundHost] = Array.from(fixture.nativeElement.querySelectorAll('lc-hero')) as HTMLElement[];
    return { fixture, staticHost, boundHost, band: () => boundHost.querySelector('.hero') as HTMLElement };
  }

  describe('classes ', () => {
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

  describe('the aurora band ', () => {
    it('is its own rule after the default colours and before the sizes, on the three band layers', () => {
      const at = css.indexOf('\n.hero--aurora {');
      expect(at).toBeGreaterThan(css.indexOf('\n.hero--primary {'));
      expect(at).toBeLessThan(css.indexOf('\n.hero--sm {'));
      expect(rule('.hero--aurora')).toMatch(/background:\s*radial-gradient\(60% 80% at 85% 0%, var\(--lc-band-glow\), transparent\)/);
      expect(rule('.hero--aurora')).toContain('var(--lc-band-1)');
    });

    it('the pastel aurora (variant light) tints from the band colour, not from a fixed palette', () => {
      expect(rule('.hero--light.hero--aurora')).toContain('color-mix(in oklab, var(--_tint) 20%, var(--lc-on-dark))');
    });

    it('AC-5: pure CSS in the stylesheet, no image file', () => {
      expect(scss).not.toMatch(/url\(/);
    });
  });

  describe('the grid ', () => {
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
      // The only `::before` of the stylesheet; the three others hide it: in forced colours, on a
      // phone behind the second colour of a slim title (4.1, `hero.title-media.spec.ts`), and on
      // paper, where the band is white (4.3, `styles/print.spec.ts`).
      expect(css.match(/::before \{\s*content:/g)).toHaveLength(1);
      expect(css.match(/::before/g)).toHaveLength(4);
    });
  });

  describe('the curved edge ', () => {
    it('an ellipse in the hook colour that meets both bottom corners', () => {
      const body = rule('.hero--edge-curve::after');
      expect(body).toMatch(/inset-inline: -25%;/);
      expect(body).toMatch(/top: calc\(100% - var\(--_edge\)\);/);
      expect(body).toMatch(/block-size: calc\(7\.856 \* var\(--_edge\)\);/);
      expect(body).toMatch(/border-radius: 50%;/);
      expect(body).toMatch(/background: var\(--lc-hero-edge-color, var\(--_lc-page-sheet\)\);/);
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

    // The arc's depth is the size's bottom padding less 8 px (0.5rem) at each width, so it stays in the padding.
    it.each([
      { size: 'sm', depths: ['1rem', '1.5rem', '2rem'] },
      { size: 'md', depths: ['1.5rem', '2rem', '2.5rem'] },
      { size: 'lg', depths: ['2rem', '2.5rem', '3.5rem'] },
      { size: 'slim', depths: ['0.5rem', '0.75rem', '1rem'] },
    ])('$size: depth = bottom padding − 0.5rem below 640, from 640 and from 1024 px', ({ size, depths }) => {
      const found = values(`.hero--${size}`, '--_edge');
      expect(found).toEqual(depths);
      const paddings = values(`.hero--${size}`, '--_pad-block').map((p) => parseFloat(p ?? 'NaN'));
      expect(paddings).toHaveLength(3);
      for (let i = 0; i < 3; i++) expect(paddings[i] - parseFloat(found[i] ?? 'NaN')).toBeCloseTo(0.5, 5);
    });

    it('slim comes after the three sizes, so its depth wins as its padding does', () => {
      const slim = css.indexOf('\n.hero--slim {');
      expect(slim).toBeGreaterThan(-1);
      expect(slim).toBeGreaterThan(css.indexOf('\n.hero--lg {'));
    });
  });

  describe('forced colours and motion ', () => {
    it('hides the grid and the arc, so the band is flat Canvas', () => {
      expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.hero--grid::before,\s*\.hero--edge-curve::after \{\s*display: none;\s*\}/);
    });

    it('introduces no animation or transition', () => {
      expect(scss).not.toMatch(/animation|transition|@keyframes/);
    });
  });
});
