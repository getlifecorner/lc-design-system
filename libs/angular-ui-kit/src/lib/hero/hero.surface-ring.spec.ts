import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { HeroComponent } from './hero.component';
import { contrast, tokenColor, Theme } from '../../testing/theme-tokens';

/**
 * 3.59 (request 082 D, 080-s1 … s3, AC-15 … AC-19, design §3 D, §5): the
 * focus ring of a button in an lc-hero follows the surface it sits on. jsdom
 * applies no stylesheets, so the rules are read from the compiled CSS, their
 * reach is checked with `Element.matches()` on a rendered hero, and the
 * contrast is computed with the WCAG 2.2 formula on 8-bit values, floored to
 * 2 decimals. The look is proven by the stories
 * `layout-hero--focus-ring-on-every-variant` and `…--focus-ring-on-surfaces`.
 */
const hero = '\n' + compile(resolve(__dirname, 'hero.component.scss')).css;
const button = '\n' + compile(resolve(__dirname, '../button/button.component.scss')).css;

const NOT_INVERSE = '.btn-inverse, .btn-inverse-outline, .btn-inverse-ghost';
const BAND = `:host ::ng-deep .btn:not(.btn-primary, .btn-warning, ${NOT_INVERSE}):focus-visible`;
const WARNING = ':host ::ng-deep .btn.btn-warning:focus-visible';
const SURFACE_IN = `:host ::ng-deep :is([hero-media], [hero-surface], lc-card, lc-next-step-card) .btn:not(.btn-warning, ${NOT_INVERSE}):focus-visible`;
const SURFACE_SELF = `:host ::ng-deep .btn[hero-media]:not(.btn-warning, ${NOT_INVERSE}):focus-visible`;
const SURFACE = `${SURFACE_IN},\n${SURFACE_SELF}`;
const LOADING = `:host ::ng-deep .btn.btn-loading:not(${NOT_INVERSE}):focus-visible`;
/** The 3.58.1 primary band ring in the button sheet (request 080). */
const PRIMARY_080 = 'lc-hero .btn.btn-primary:not([hero-media] *):focus-visible';

/** The declarations of the first rule whose selector list is exactly `selector`, whitespace collapsed. */
function rule(selector: string, text = hero, from = 0): string {
  const at = text.indexOf(`\n${selector} {`, from);
  expect([selector.slice(0, 60), at > -1]).toEqual([selector.slice(0, 60), true]);
  const open = text.indexOf('{', at + selector.length);
  return text.slice(open + 1, text.indexOf('}', open)).replace(/\s+/g, ' ').trim();
}

/** Split a selector list at top-level commas. */
function list(selector: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  [...selector].forEach((ch, i) => {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(selector.slice(start, i).trim());
      start = i + 1;
    }
  });
  return [...out, selector.slice(start).trim()];
}

/**
 * Specificity of one complex selector after Angular's emulation (`:host` →
 * one attribute, `::ng-deep` → nothing): `:is()`/`:not()` count as their
 * heaviest argument, attributes, classes and pseudo-classes add to b, type
 * selectors to c.
 */
function specificity(selector: string): [number, number, number] {
  let s = selector.replace(/:host/g, '[_nghost]').replace(/::ng-deep/g, ' ');
  let extra: [number, number, number] = [0, 0, 0];
  const fn = /:(?:is|not)\(([^()]*)\)/;
  for (let m = s.match(fn); m; m = s.match(fn)) {
    const heaviest = list(m[1])
      .map(specificity)
      .sort((x, y) => weight(y) - weight(x))[0];
    extra = [extra[0] + heaviest[0], extra[1] + heaviest[1], extra[2] + heaviest[2]];
    s = s.replace(m[0], ' ');
  }
  const b = (s.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) ?? []).length;
  const c = (s.match(/(^|[\s>+~])[a-z][\w-]*/g) ?? []).length;
  return [extra[0], extra[1] + b, extra[2] + c];
}
const weight = ([a, b, c]: [number, number, number]) => a * 10000 + b * 100 + c;

type Rgb = [number, number, number];
const hex = (h: string): Rgb => {
  const full = h.length === 4 ? `#${[...h.slice(1)].map((c) => c + c).join('')}` : h;
  return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
};
const rate = (a: Rgb, b: Rgb) => contrast([...a, 1], [...b, 1]);
const lerp = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as Rgb;
const rgb = (theme: Theme, token: string): Rgb => tokenColor(theme, token).slice(0, 3) as Rgb;

const WHITE = hex('#ffffff');
const INK_900 = hex('#111827');
const INK_800 = hex('#1f2937');

/** The nine 135° bands (default or light), read from the compiled hero CSS. */
function bands(light: boolean): [string, Rgb, Rgb][] {
  const prefix = light ? '\\.hero--light\\.hero--' : '\\.hero--';
  const re = new RegExp(`\\n${prefix}([\\w-]+) \\{\\s*background: linear-gradient\\(135deg, (#[0-9a-f]{6}) 0%, (#[0-9a-f]{6}) 100%\\)`, 'gi');
  return [...hero.matchAll(re)].map((m) => [m[1], hex(m[2]), hex(m[3])]);
}
/** Minimum contrast of `ink` over a 135° band (101 steps), floored. */
const worst = (ink: Rgb, [, from, to]: [string, Rgb, Rgb]) =>
  Math.min(...Array.from({ length: 101 }, (_, k) => rate(ink, lerp(from, to, k / 100))));

describe('lc-hero: focus rings follow the surface (3.59, request 082 D)', () => {
  describe('the rules (design §3 D)', () => {
    it('band: the band ink as the outline over a 3 px white shadow (the 3.58.1 primary ring)', () => {
      expect(rule(BAND)).toBe('outline-color: var(--_lc-hero-ink); box-shadow: 0 0 0 3px var(--color-neutral-white);');
      expect(rule(PRIMARY_080, button)).toBe(rule(BAND));
    });

    it('warning: a white outline over a 3 px #111827 shadow', () => {
      expect(rule(WARNING)).toBe('outline-color: var(--color-neutral-white); box-shadow: 0 0 0 3px #111827;');
    });

    it('surface: a #111827 outline over a 3 px white shadow (two-tone, C40)', () => {
      expect(rule(SURFACE)).toBe('outline-color: #111827; box-shadow: 0 0 0 3px var(--color-neutral-white);');
    });

    it('loading: opaque while focused (not the inverse variants, which have their own rule)', () => {
      expect(rule(LOADING)).toBe('opacity: 1;');
    });

    it('forced colours: Highlight and no shadow on all three rings', () => {
      // The first forced-colours block after the surface rule (082 O2a adds one for the box ring at the end).
      const media = hero.indexOf('\n@media (forced-colors: active) {', hero.indexOf(`\n${SURFACE} {`));
      const fc = [BAND, WARNING, SURFACE_IN, SURFACE_SELF].map((s) => `  ${s}`).join(',\n');
      expect(rule(fc, hero, media)).toBe('outline-color: Highlight; box-shadow: none;');
      expect(hero.indexOf(`\n${fc} {`, media)).toBeGreaterThan(hero.indexOf(`\n${SURFACE} {`));
    });

    it('weights: band and warning (0,4,0), surface (0,5,0) written after them, loading (0,5,0)', () => {
      expect(specificity(BAND)).toEqual([0, 4, 0]);
      expect(specificity(WARNING)).toEqual([0, 4, 0]);
      expect(list(SURFACE).map(specificity)).toEqual([
        [0, 5, 0],
        [0, 5, 0],
      ]);
      expect(specificity(LOADING)).toEqual([0, 5, 0]);
      expect(hero.indexOf(`\n${SURFACE} {`)).toBeGreaterThan(hero.indexOf(`\n${BAND} {`));
      expect(hero.indexOf(`\n${SURFACE} {`)).toBeGreaterThan(hero.indexOf(`\n${WARNING} {`));
      // The surface ring beats the button's 3.58.1 primary band ring on a card in the body.
      expect(weight(specificity(SURFACE_IN))).toBeGreaterThan(weight(specificity(PRIMARY_080)));
      // And the band/warning rings beat the .btn ring and the loading ring of the button sheet.
      expect(weight(specificity(BAND))).toBeGreaterThan(weight(specificity('.btn.btn-loading:focus-visible')));
    });

    it('every new rule is a :focus-visible rule scoped to the host (at rest nothing changes)', () => {
      const start = hero.indexOf(`\n${BAND} {`);
      // 3.59 (082 O2): the page-ink rules for the band follow the rings at the
      // file end; they are pinned in hero.band-ink.spec.ts, so the ring rules end there.
      const end = hero.indexOf('\n:host ::ng-deep .btn.btn-outline:not([aria-pressed=true])', start);
      const selectors = [...hero.slice(start, end > -1 ? end : undefined).matchAll(/\n\s*([^{}\n@][^{}]*?) \{/g)].map((m) => m[1].trim());
      // band, warning, surface, loading and the forced-colours group.
      expect(selectors.length).toBe(5);
      for (const group of selectors) {
        for (const s of list(group)) {
          expect(s.startsWith(':host ::ng-deep ')).toBe(true);
          expect(s.endsWith(':focus-visible')).toBe(true);
        }
      }
    });
  });

  describe('reach (AC-15 … AC-18): which ring each button gets', () => {
    @Component({
      standalone: true,
      imports: [HeroComponent, ButtonComponent, ButtonLinkComponent, CardComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <lc-button variant="secondary" data-k="outside">Außen</lc-button>
        <lc-hero title="Band" color="aurora">
          <lc-button variant="secondary" data-k="body-secondary">A</lc-button>
          <a lcButton variant="ghost" href="#x" data-k="body-ghost">B</a>
          <lc-button variant="primary" data-k="body-primary">C</lc-button>
          <lc-button variant="warning" data-k="body-warning">D</lc-button>
          <lc-button variant="inverse" data-k="body-inverse">E</lc-button>
          <div hero-surface><lc-button variant="primary" data-k="surface-primary">F</lc-button></div>
          <div hero-media>
            <lc-button variant="primary" data-k="media-primary">G</lc-button>
            <lc-button variant="warning" data-k="media-warning">H</lc-button>
            <lc-card title="Karte"><lc-button variant="outline" data-k="card-outline">I</lc-button></lc-card>
          </div>
          <a lcButton hero-media variant="secondary" href="#y" data-k="self-media">J</a>
          <div hero-footer><lc-button variant="danger" data-k="footer-danger">K</lc-button></div>
        </lc-hero>
      `,
    })
    class Host {}

    /** The ring that wins for each button, by weight then order (the selectors without `:focus-visible`). */
    function winners(): Record<string, string> {
      TestBed.configureTestingModule({ imports: [Host], providers: [provideHttpClient(withXhr())] });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      const rings: [string, string][] = [
        ['band-080', PRIMARY_080],
        ['band', BAND],
        ['warning', WARNING],
        ['surface', SURFACE_IN],
        ['surface', SURFACE_SELF],
      ];
      const out: Record<string, string> = {};
      for (const btn of Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.btn'))) {
        const key = (btn.closest('[data-k]') as HTMLElement).getAttribute('data-k') as string;
        const hit = rings
          .map(([name, s], order) => ({ name, order, s, w: weight(specificity(s)) }))
          .filter(({ s }) => btn.matches(s.replace(':host ::ng-deep ', 'lc-hero ').replace(':focus-visible', '')))
          .sort((x, y) => x.w - y.w || x.order - y.order)
          .pop();
        out[key] = hit?.name ?? 'btn default';
      }
      fixture.destroy();
      return out;
    }

    it('band ring in the body and the footer slot, surface ring in media, cards and [hero-surface]', () => {
      expect(winners()).toEqual({
        outside: 'btn default',
        'body-secondary': 'band',
        'body-ghost': 'band',
        'body-primary': 'band-080',
        'body-warning': 'warning',
        'body-inverse': 'btn default',
        'surface-primary': 'surface',
        'media-primary': 'surface',
        'media-warning': 'warning',
        'card-outline': 'surface',
        'self-media': 'surface',
        'footer-danger': 'band',
      });
    });
  });

  describe('contrast (AC-15 … AC-17, design §5, floored)', () => {
    const DARK = bands(false);
    const LIGHT = bands(true);

    it('the band ink: white on the nine dark bands at least 4.58, neutral-800 on the pastels at least 10.57', () => {
      expect(DARK).toHaveLength(9);
      expect(LIGHT).toHaveLength(9);
      expect(Math.min(...DARK.map((b) => worst(WHITE, b)))).toBe(4.58);
      expect(Math.min(...LIGHT.map((b) => worst(INK_800, b)))).toBe(10.57);
    });

    it('the white gap on the fills at rest / hover / active, both themes', () => {
      const gap = (theme: Theme, tokens: string[]) => tokens.map((t) => rate(WHITE, rgb(theme, t)));
      const fill = (name: string) => [`--color-${name}-fill`, `--color-${name}-fill-hover`, `--color-${name}-fill-active`];
      expect(gap('light', fill('secondary'))).toEqual([4.61, 7.14, 11.37]);
      expect(gap('dark', fill('secondary'))).toEqual([4.61, 3.11, 7.14]);
      expect(gap('light', fill('error'))).toEqual([8.39, 12.58, 12.58]);
      expect(gap('dark', fill('error'))).toEqual([8.39, 6.21, 12.58]);
      expect(gap('light', fill('primary'))).toEqual([6.21, 9.13, 13.17]);
      expect(gap('light', ['--color-primary-600'])).toEqual([6.21]);
      // info: literal $color-info-default / -dark in both themes.
      expect([rate(WHITE, hex('#3b6588')), rate(WHITE, hex('#27445c'))]).toEqual([6.17, 10.15]);
    });

    it('warning: the #111827 gap on the fill 7.85, the white outline on the dark bands 4.58, #111827 on the pastels 12.77', () => {
      expect(rate(INK_900, hex('#e1a040'))).toBe(7.85);
      expect(Math.min(...DARK.map((b) => worst(WHITE, b)))).toBe(4.58);
      expect(Math.min(...LIGHT.map((b) => worst(INK_900, b)))).toBe(12.77);
    });

    it('surface: #111827 on a white card 17.73, white on the dark card at least 15, the two tones 17.73', () => {
      expect(rate(INK_900, rgb('light', '--color-surface'))).toBe(17.73);
      expect(rate(WHITE, rgb('dark', '--color-surface'))).toBeGreaterThanOrEqual(15);
      expect(rate(WHITE, INK_900)).toBe(17.73);
      // Directly on the band ([hero-media] without a card): the white tone on the dark bands.
      expect(Math.min(...DARK.map((b) => worst(WHITE, b)))).toBeGreaterThanOrEqual(3);
    });
  });
});
