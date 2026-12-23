import { resolve } from 'path';
import { compile } from 'sass';

/**
 * The textarea's error ink and focus ring match lc-input and lc-select: a 2 px
 * outline in the focus role, no halo. Contrast is checked centrally.
 */
describe('lc-textarea — error ink and focus ring', () => {
  const css = compile(resolve(__dirname, 'textarea.component.scss')).css;
  /** The body of the rule whose selector is exactly `selector` (first match after a newline). */
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(at, css.indexOf('}', at));
  };
  const RING = /outline: 2px solid var\(--lc-focus\);\s*outline-offset: 0;\s*box-shadow: none;/;

  it('the error message uses --lc-tone-danger', () => {
    expect(rule('.lc-textarea-error-message')).toMatch(/color: var\(--lc-tone-danger\);/);
  });

  it.each(['.lc-textarea:focus', '.lc-textarea--outline:focus', '.lc-textarea--filled:focus'])(
    'AC-14: %s draws the 2 px primary ring, no halo',
    (selector) => {
      expect(rule(selector)).toMatch(RING);
    },
  );

  it('AC-14: no 20 % halo is left', () => {
    expect(css).not.toMatch(/color-mix\(in srgb, var\(--lc-mark\) 20%/);
  });

  // 4.0: every field has the one ground `--lc-field` (it was the surface here, lighter in the dark theme).
  it('AC-14: the filled field takes the ground of a field on focus', () => {
    expect(rule('.lc-textarea--filled:focus')).toMatch(/background-color: var\(--lc-field\);/);
  });

  it('keeps the error focus ring in the error colour', () => {
    expect(rule('.lc-textarea--error:focus')).toMatch(
      /border-color: var\(--lc-tone-danger\);\s*outline: 2px solid var\(--lc-tone-danger\);\s*outline-offset: 0;\s*box-shadow: none;/,
    );
  });

  it('AC-14: every focus ring is Highlight in forced colours', () => {
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-textarea:focus,\s*\.lc-textarea--error:focus \{\s*outline-color: Highlight;\s*\}/);
  });
});
