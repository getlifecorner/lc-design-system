import { compile } from 'sass';
import { resolve } from 'path';

/**
 * Stylesheet contract of lc-button and a[lcButton] (one shared stylesheet).
 * jsdom applies no stylesheets, so the rules are read from the compiled CSS.
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;

/** The declarations of the rule whose selector list is exactly `selector`. */
function rule(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
}

describe('lc-button styles', () => {
  // SI-7 (WCAG 1.4.4, 1.4.10): a nowrap label wider than the viewport overflows
  // at 320 px or 200 % text. Every button wraps, as a[lcButton] already did.
  describe('labels wrap (SI-7)', () => {
    it('lets <button> labels wrap and centres the lines', () => {
      const base = rule('.btn');
      expect(base).toMatch(/white-space:\s*normal/);
      expect(base).not.toMatch(/white-space:\s*nowrap/);
      expect(base).toMatch(/text-align:\s*center/);
    });

    it('breaks a single word that is wider than the button instead of overflowing', () => {
      // 3.11 (AS-30): through the hook --lc-button-overflow-wrap, whose default is
      // the same break-word (see button.overflow-wrap.spec.ts).
      expect(rule('.btn')).toMatch(/overflow-wrap:\s*var\(--lc-button-overflow-wrap, break-word\)/);
    });

    it('nothing re-enables nowrap for a button or a link variant', () => {
      // 3.56 (request 077, D-2): the one `nowrap` is the visually hidden full
      // label below 768 px (1 × 1 and clipped, the kit's .sr-only
      // declarations), never a visible label; everything else stays as before.
      const hidden = /\n {2}\.btn > \.btn__label \{[^}]*\}/;
      expect(css.match(/white-space:\s*nowrap/g)).toHaveLength(1);
      expect(css.match(hidden)?.[0]).toMatch(/width: 1px;[^}]*overflow: hidden;\s*clip: rect\(0, 0, 0, 0\);\s*white-space: nowrap;/);
      expect(css.replace(hidden, '')).not.toMatch(/white-space:\s*nowrap/);
    });

    it('the inline variant keeps flowing with the surrounding text', () => {
      const inline = rule('.btn-inline');
      expect(inline).toMatch(/white-space:\s*normal/);
      expect(inline).toMatch(/text-align:\s*inherit/);
    });
  });

  // G-41 (request 012, AC-8): `transition: all` animated padding and font size
  // on the first layout inside lc-next-step-card, so the CTAs grew for 150 ms.
  describe('transition list (G-41)', () => {
    function transitionProperties(selector: string): string[] {
      const list = rule(selector).match(/transition-property:\s*([^;]+);/)?.[1] ?? '';
      return list.split(',').map((p) => p.trim());
    }

    it('.btn animates only color, background-color, border-color and box-shadow', () => {
      expect(transitionProperties('.btn')).toEqual(['color', 'background-color', 'border-color', 'box-shadow']);
    });

    it('.btn keeps the duration and the timing of 3.11.1', () => {
      const base = rule('.btn');
      expect(base).toMatch(/transition-duration:\s*var\(--lc-duration\);/);
      expect(base).toMatch(/transition-timing-function:\s*var\(--lc-ease\);/);
    });

    it('no rule of the stylesheet animates every property, and no shorthand resets the list', () => {
      expect(css).not.toMatch(/transition:\s*all\b/);
      expect(css).not.toMatch(/transition-property:\s*all\b/);
      expect(css).not.toMatch(/\stransition:/);
    });

    it('.btn.btn-inline keeps its own, identical list', () => {
      expect(transitionProperties('.btn.btn-inline')).toEqual(['color', 'background-color', 'border-color', 'box-shadow']);
    });
  });

  // AS-19 (WCAG 1.4.1, axe link-in-text-block): the inline link carries a
  // non-colour cue at rest, through a documented hook (AC-13 to AC-15, request 002).
  describe('inline link underline (AS-19)', () => {
    it('underlines .btn.btn-inline at rest through --lc-button-inline-text-decoration (default underline)', () => {
      const inline = rule('.btn.btn-inline');
      expect(inline).toMatch(/text-decoration:\s*var\(--lc-button-inline-text-decoration,\s*underline\)/);
      expect(inline).toMatch(/text-decoration-thickness:\s*max\(1px,\s*0\.0625em\)/);
      expect(inline).toMatch(/text-underline-offset:\s*0\.15em/);
    });

    it('outranks the a.btn reset (no underline on button links) by specificity', () => {
      // a.btn is (0,1,1); .btn.btn-inline is (0,2,0).
      expect(rule('a.btn')).toMatch(/text-decoration:\s*none/);
      expect(css.indexOf('\n.btn.btn-inline {')).toBeGreaterThan(-1);
    });

    it('keeps the line on hover, thicker, without animating it', () => {
      expect(rule('.btn.btn-inline:hover:not(:disabled, .btn-loading)')).toMatch(/text-decoration-thickness:\s*max\(2px,\s*0\.125em\)/);
      const transition = rule('.btn.btn-inline').match(/transition-property:\s*([^;]+);/)?.[1] ?? '';
      expect(transition.split(',').map((p) => p.trim())).toEqual(['color', 'background-color', 'border-color', 'box-shadow']);
    });

    it('no rule removes the line from the inline variant (focus, disabled and forced colours keep it)', () => {
      const removing = [...css.matchAll(/\n([^{}\n]*btn-inline[^{}\n]*)\{([^}]*)\}/g)]
        .filter(([, , body]) => /text-decoration(-line)?:\s*none/.test(body))
        .map(([, selector]) => selector.trim());
      expect(removing).toEqual([]);
    });
  });

  // 4.0: the inverse variants are gone. A coloured ground (`lc-band`, the app frame)
  // changes the roles by itself, and the contrast of each band is checked centrally
  // (`component-pairs.spec.ts`), so this sheet has no white-variant measurements.
  describe('coloured ground (4.0)', () => {
    it('has no inverse variant: the ground changes the roles (band.spec.ts), so the stylesheet has no white variant', () => {
      expect(css).not.toMatch(/btn-inverse/);
    });
  });

});
