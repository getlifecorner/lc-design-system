import { compile } from 'sass';
import { resolve } from 'path';

/** jsdom applies no stylesheets, so the utility contract is read from the compiled CSS. */
const css = compile(resolve(__dirname, '_utilities.scss')).css;

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
}

describe('Accessibility utilities', () => {
  describe('.skip-to-content', () => {
    const base = rule('.skip-to-content');
    const focused = rule('.skip-to-content:focus');

    it('uses the fill with its ink, also for the ring inside', () => {
      expect(base).toMatch(/background-color:\s*var\(--lc-fill\)/);
      expect(base).toMatch(/\bcolor:\s*var\(--lc-on-fill\)/);
      expect(focused).toMatch(/outline:\s*2px solid var\(--lc-on-fill\)/);
    });

    it('is at least 44 px high', () => {
      expect(base).toMatch(/min-height:\s*var\(--lc-touch\)/);
    });

    it('stays focusable while hidden and appears on focus', () => {
      expect(base).toMatch(/transform:\s*translateY\(-100%\)/);
      expect(base).not.toMatch(/display:\s*none|visibility:\s*hidden/);
      expect(focused).toMatch(/transform:\s*none/);
      expect(focused).toMatch(/outline:\s*2px solid/);
    });

    it('stands above a sticky lc-header (z-index 1000)', () => {
      const z = Number(base.match(/z-index:\s*(\d+)/)?.[1]);
      expect(z).toBeGreaterThan(1000);
    });
  });

  describe('prefers-reduced-motion', () => {
    const start = css.indexOf('@media (prefers-reduced-motion: reduce) {');
    const block = css.slice(start, css.indexOf('\n}', start));

    it('covers every element and its two pseudo elements', () => {
      expect(start).toBeGreaterThan(-1);
      expect(block).toMatch(/\*,\s*\*::before,\s*\*::after \{/);
      expect(block).toMatch(/transition-duration:\s*0\.01ms !important;/);
    });

    // `transition-property` starts as `all`, and 0.01 ms is a transition: without this line it
    // moves the registered switch `--_lc-text-enlarged` on every element, and Firefox keeps
    // every block of enlarged text off when the text size changes on the open page (4.2).
    it('an element that names no property moves none', () => {
      expect(block).toMatch(/transition-property:\s*none;/);
    });

    it('a rule that names its properties keeps them, and with them its `transitionend`', () => {
      expect(block).not.toMatch(/transition-property:[^;]*!important/);
      expect(block).not.toMatch(/transition-duration:\s*0s/);
    });
  });

  it('.sr-only hides content visually without removing it from the accessibility tree', () => {
    const srOnly = rule('.sr-only');
    expect(srOnly).toMatch(/position:\s*absolute/);
    expect(srOnly).toMatch(/clip:\s*rect\(0, 0, 0, 0\)/);
    expect(srOnly).not.toMatch(/display:\s*none|visibility:\s*hidden/);
  });
});
