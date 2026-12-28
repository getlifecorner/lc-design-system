import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.1 (AC-38): a notch has a physical side, the side navigation a logical one. From
 * 1024 px the nav column stands at the left, or at the right under `dir="rtl"`, and
 * takes the safe-area inset of that side; the page and a header beside the nav keep
 * the inset of the other one. jsdom has no layout: the rules are pinned here, the
 * positions with insets of 40 and 24 px are measured in the story
 * `layout-app-shell--full-height-nav-rtl`. 4.2: so does the footer, which stands beside
 * the nav since 4.0 and took the inset of the nav's side too.
 */
const SHEET = 'app-shell/app-shell.component.scss';
const DESKTOP = /^@media \(min-width: 1024px\)$/;
const LEFT = 'env(safe-area-inset-left, 0px)';
const RIGHT = 'env(safe-area-inset-right, 0px)';

const NAV = '.lc-app-shell__nav';
const BODY = '.lc-app-shell:not(:has(> .lc-app-shell__nav:empty)) .lc-app-shell__body';
const FOOTER = '.lc-app-shell:not(:has(> .lc-app-shell__nav:empty)) > .lc-app-shell__footer';
const HEADER = '.lc-app-shell--nav-full-height:not(:has(> .lc-app-shell__nav:empty)) > .lc-app-shell__header';

describe('lc-app-shell: the side of a notch, right to left (4.1)', () => {
  /** The rules of the insets; the sheet mirrors the corners of the page with `:dir()` as well. */
  const rtl = rulesOf(SHEET).filter((rule) => 'padding-left' in rule.body && rule.selectors.some((selector) => selector.includes(':dir(')));

  it('the nav column takes the inset at the right', () => {
    expect(valuesOf(SHEET, `${NAV}:dir(rtl)`, DESKTOP)).toEqual({ 'padding-left': '0', 'padding-right': RIGHT });
  });

  it.each([
    ['the page', BODY],
    ['the footer', FOOTER],
    ['the header beside a full-height nav', HEADER],
  ])('%s keeps the inset at the left', (_name, selector) => {
    expect(valuesOf(SHEET, `${selector}:dir(rtl)`, DESKTOP)).toEqual({ 'padding-left': LEFT, 'padding-right': '0' });
  });

  it('left to right stays as it was', () => {
    expect(valuesOf(SHEET, NAV, DESKTOP)).toMatchObject({ 'padding-left': LEFT });
    expect(valuesOf(SHEET, NAV, DESKTOP)).not.toHaveProperty('padding-right');
    expect(valuesOf(SHEET, BODY, DESKTOP)).toEqual({ 'padding-left': '0' });
    expect(valuesOf(SHEET, FOOTER, DESKTOP)).toEqual({ 'padding-left': '0' });
    expect(valuesOf(SHEET, HEADER, DESKTOP)).toEqual({ 'padding-left': '0' });
  });

  it('holds from 1024 px only: below, both sides keep their insets in every writing direction', () => {
    expect(rtl).toHaveLength(2);
    for (const rule of rtl) expect(rule.at).toMatch(DESKTOP);
    for (const selector of ['.lc-app-shell__header', '.lc-app-shell__body', '.lc-app-shell__footer']) {
      expect(valuesOf(SHEET, selector)).toMatchObject({ 'padding-left': LEFT, 'padding-right': RIGHT });
    }
  });

  it('comes after the rules it turns round', () => {
    const rules = rulesOf(SHEET);
    const first = rules.indexOf(rtl[0]);
    for (const selector of [NAV, BODY, FOOTER, HEADER]) {
      const last = Math.max(...rules.map((rule, index) => (rule.selectors.includes(selector) && DESKTOP.test(rule.at) ? index : -1)));
      expect(last).toBeGreaterThan(-1);
      expect(last).toBeLessThan(first);
    }
  });
});
