import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.33 (request 052, 050-n6, AC-27, D-2): on the last entry a badge that
 * would pass the entry's edge ends there; one that fits stays put. jsdom has
 * no layout: the rules are pinned here, the badge edges (docked 367 / bar
 * 375, floating 366 / 374) are measured in the story.
 */
describe('lc-bottom-nav — badge on the last entry stays inside (3.33, 050-n6)', () => {
  const css = compile(resolve(__dirname, 'bottom-nav.component.scss')).css;
  /** Bodies of rules whose selector contains `fragment` (emulation is applied later, so plain selectors). */
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(at, css.indexOf('}', at));
  };

  it('the badge keeps its place on every other entry', () => {
    // 4.1 (AC-38): the inline start instead of `left`. Left to right it is the same place; right to
    // left the badge stood on the icon's right and now stands on its left, as the text reads.
    expect(rule('.lc-bottom-nav__badge')).toMatch(
      /position: absolute;\s*top: -4px;\s*inset-inline-start: calc\(50% \+ 6px\);\s*display: flex;\s*pointer-events: none;/,
    );
  });

  it('the last entry is the containing block (its pill no longer is)', () => {
    expect(rule('.lc-bottom-nav__entry:last-child')).toMatch(/position: relative;/);
    expect(rule('.lc-bottom-nav__entry:last-child .lc-bottom-nav__pill')).toMatch(/position: static;/);
  });

  // 4.1 (AC-38): the box of 3.33 turned its direction round to overflow towards the start, which
  // holds in one writing direction only. An unseen spacer behind the badge does the same in both:
  // it takes what a short badge leaves free, and a wide one leaves it nothing.
  it('its badge box spans from the pill centre + 6 px to the entry end, and a wide badge overflows towards the start', () => {
    const last = '.lc-bottom-nav__entry:last-child .lc-bottom-nav__badge';
    expect(rule(last)).toMatch(/top: 2px;\s*inset-inline-end: 0;\s*justify-content: flex-end;/);
    expect(rule(`${last} > lc-badge`)).toMatch(/flex: none;/);
    expect(rule(`${last}::after`)).toMatch(/content: "";\s*flex: 1;/);
  });

  it('sets no direction, so the text of a badge follows the page on every entry', () => {
    expect(css).not.toMatch(/[\s;{]direction:/);
  });

  it('documents the three-character limit in the JSDoc', () => {
    const src = readFileSync(resolve(__dirname, 'bottom-nav.component.ts'), 'utf-8');
    expect(src).toMatch(/values up to three characters \(`'99\+'`\) fit/);
    expect(src).not.toMatch(/keep it to two characters/);
  });
});
