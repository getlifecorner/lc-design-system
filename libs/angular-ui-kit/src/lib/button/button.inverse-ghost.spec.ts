import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent, type ButtonVariant } from './button.component';
import { ButtonLinkComponent } from './button-link.component';

/**
 * 3.56 (request 077, G-OP19, AC-17 … AC-22, design D-6, §4, §5):
 * `inverse-ghost`, the text link on the lc-hero bands and on a dark header.
 * Values computed from the compiled CSS and the hero's band gradients, as the
 * inverse-outline spec does.
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;
const hero = compile(resolve(__dirname, '../hero/hero.component.scss')).css;

/** The declarations of the rule whose selector list is exactly `selector`. */
function rule(selector: string, text = css): string {
  const start = text.indexOf(`\n${selector} {`);
  expect(start).toBeGreaterThan(-1);
  return text.slice(start, text.indexOf('}', start));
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
/** Composited and rounded to 8 bit, as a browser paints it (design §5). */
const mix = (top: Rgb, base: Rgb, alpha: number): Rgb => [0, 1, 2].map((i) => Math.round(top[i] * alpha + base[i] * (1 - alpha))) as Rgb;
const lerp = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as Rgb;
const floor2 = (n: number) => Math.floor(n * 100) / 100;

const WHITE: Rgb = [255, 255, 255];
const BANDS = [...hero.matchAll(/\n\.hero--([\w-]+) \{\s*background: linear-gradient\(135deg, (#[0-9a-f]{6}) 0%, (#[0-9a-f]{6}) 100%\)/gi)].map(
  (m) => [m[1], hex(m[2]), hex(m[3])] as const,
);
/** min over every band and t = 0 … 1 of `f(band colour)`. */
const worst = (f: (bg: Rgb) => number) =>
  Math.min(...BANDS.flatMap(([, from, to]) => Array.from({ length: 101 }, (_, k) => f(lerp(from, to, k / 100)))));

function rgba(value: string): [Rgb, number] {
  const m = value.match(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/);
  expect(m).not.toBeNull();
  return [[Number(m?.[1]), Number(m?.[2]), Number(m?.[3])], Number(m?.[4])];
}

describe('variant="inverse-ghost" (3.56, G-OP19)', () => {
  describe('classes (AC-17)', () => {
    it('lc-button and a[lcButton] get btn-inverse-ghost and nothing else changes', () => {
      @Component({
        standalone: true,
        imports: [ButtonComponent, ButtonLinkComponent],
        changeDetection: ChangeDetectionStrategy.OnPush,
        template: `
          <lc-button [variant]="variant" size="lg">So funktioniert's</lc-button>
          <a lcButton [variant]="variant" size="lg" href="#so-gehts">So funktioniert's</a>
        `,
      })
      class Host {
        variant: ButtonVariant = 'inverse-ghost';
      }
      TestBed.configureTestingModule({ imports: [Host] });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect((el.querySelector('lc-button button') as HTMLElement).className).toBe('btn btn-inverse-ghost btn-lg');
      // jsdom lists a [class] binding sorted.
      expect((el.querySelector('a') as HTMLElement).className).toBe('btn btn-inverse-ghost btn-lg');
      fixture.destroy();
    });
  });

  describe('styles (AC-17, AC-18, AC-19, AC-20)', () => {
    it('rest: transparent, white text and icons (currentColor), no border of its own', () => {
      const base = rule('.btn-inverse-ghost');
      expect(base).toMatch(/background-color: transparent;/);
      expect(base).toMatch(/\scolor: var\(--color-neutral-white\);/);
      expect(base).not.toMatch(/border|box-shadow|text-decoration/);
      // The .btn border is 1px solid transparent: no visible border, same box as inverse.
      expect(rule('.btn')).toMatch(/border: 1px solid transparent;/);
    });

    it('hover .24 and active .36 of #111827, both with an underline (not colour alone)', () => {
      for (const [state, alpha] of [['hover', '0.24'], ['active', '0.36']] as const) {
        const r = rule(`.btn-inverse-ghost:${state}:not(:disabled, .btn-loading)`);
        expect(r).toMatch(new RegExp(`background-color: rgba\\(17, 24, 39, ${alpha.replace('.', '\\.')}\\);`));
        expect(r).toMatch(/text-decoration: underline;\s*text-decoration-thickness: max\(1px, 0\.0625em\);\s*text-underline-offset: 0\.15em;/);
      }
    });

    it('the .btn box, so the heights equal inverse at every size (no box declarations of its own)', () => {
      const own = [...css.matchAll(/\n([^{}\n]*btn-inverse-ghost[^{}\n]*)\{([^}]*)\}/g)].map(([, , body]) => body).join('\n');
      expect(own).not.toMatch(/padding|border-width|border:|height|font|line-height|gap|min-|max-|width/);
    });

    it('focus ring: white over a 2 px #111827 band, after the .btn ring; focused loading opaque', () => {
      const ring = rule('.btn-inverse-ghost:focus-visible');
      expect(ring).toMatch(/outline-color: var\(--color-neutral-white\);/);
      expect(ring).toMatch(/box-shadow: 0 0 0 2px #111827;/);
      expect(css.indexOf('\n.btn-inverse-ghost:focus-visible {')).toBeGreaterThan(css.indexOf('\n.btn:focus-visible {'));
      expect(rule('.btn.btn-inverse-ghost.btn-loading:focus-visible')).toMatch(/opacity: 1;\s*outline-color: var\(--color-neutral-white\);/);
    });

    it('forced colours: only the Highlight ring (focused and focused loading), no border rule', () => {
      const blocks = [...css.matchAll(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
      expect(blocks).toMatch(/\.btn-inverse-ghost:focus-visible \{\s*outline-color: Highlight;\s*\}/);
      expect(blocks).toMatch(/\.btn\.btn-inverse-ghost\.btn-loading:focus-visible \{\s*outline-color: Highlight;\s*\}/);
      expect(blocks.match(/btn-inverse-ghost/g)).toHaveLength(2);
    });
  });

  describe('contrast (AC-19, AC-20, design §5)', () => {
    const [tint, hoverAlpha] = rgba(rule('.btn-inverse-ghost:hover:not(:disabled, .btn-loading)').match(/background-color: (rgba\([^)]*\))/)?.[1] ?? '');
    const [, activeAlpha] = rgba(rule('.btn-inverse-ghost:active:not(:disabled, .btn-loading)').match(/background-color: (rgba\([^)]*\))/)?.[1] ?? '');
    const band = hex(rule('.btn-inverse-ghost:focus-visible').match(/box-shadow: 0 0 0 2px (#[0-9a-f]{6})/)?.[1] ?? '');
    const text = (alpha: number) => worst((bg) => ratio(WHITE, alpha ? mix(tint, bg, alpha) : bg));

    it('reads nine bands; the tint and the ring band are #111827', () => {
      expect(BANDS.map(([name]) => name)).toEqual([
        'primary', 'secondary', 'neutral', 'success', 'info', 'warning', 'accent-orange', 'accent-purple', 'accent-violet',
      ]);
      expect(tint).toEqual(hex('#111827'));
      expect(band).toEqual(tint);
    });

    // Floored over the whole gradient (101 steps, 8-bit composite): rest 4.58
    // (accent-purple's light end), hover 6.41, active 7.62 (design §5 quotes 7.63–7.66
    // per band at the light stops; build.md notes the 0.01–0.02 difference).
    it('white text 4.5:1 on every band at rest, hover and active', () => {
      expect([floor2(text(0)), floor2(text(hoverAlpha)), floor2(text(activeAlpha))]).toEqual([4.58, 6.41, 7.62]);
    });

    // Two-tone (C40): the better of white and #111827 against the band holds 3:1
    // everywhere; at the light stops of the six bands where white is below 5:1, the dark band adds 3.77+ (floored; design §5 rounds to 3.78).
    it('ring 3:1: the two-tone ring at least 4.58 on every band, the #111827 band 3.77+ where white is weakest', () => {
      expect(floor2(worst((bg) => Math.max(ratio(WHITE, bg), ratio(band, bg))))).toBe(4.58);
      const lightStop = BANDS.map(([name, from, to]) => [name, lum(from) > lum(to) ? from : to] as const);
      const weakWhite = lightStop.filter(([, stop]) => ratio(WHITE, stop) < 5);
      expect(weakWhite.map(([name]) => name)).toEqual(['primary', 'secondary', 'success', 'warning', 'accent-orange', 'accent-purple']);
      expect(floor2(Math.min(...weakWhite.map(([, stop]) => ratio(band, stop))))).toBe(3.77);
      expect(floor2(ratio(WHITE, band))).toBe(17.73); // design §5: 17.74 rounded
    });

    // Floored; design §5 quotes them rounded (19.40, 17.27).
    it('the aurora band and the dark headers (design §5): 6.21 and more at rest', () => {
      // Aurora's lightest point #1a6a79; theme="dark" header #070e15, dark root #101c26, the life-os band header #0d353d.
      const grounds = ['#1a6a79', '#070e15', '#101c26', '#0d353d'].map(hex);
      expect(grounds.map((g) => floor2(ratio(WHITE, g)))).toEqual([6.21, 19.39, 17.26, 13.17]);
    });
  });
});
