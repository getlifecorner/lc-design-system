import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.62 (request 086, review r2 #4 and r3 #5/#6, design §10/§11): a label never
 * leaves its column (reach capped at 0 at every width), in a column under
 * 67 px it is 11 px, and a current label is as wide as any other (painted
 * emphasis, underlined in forced colours since 3.63), so selecting an item never re-wraps
 * the bar. jsdom has no layout and no container queries: the compiled rules
 * are pinned here, the gaps and bar heights are measured in the stories
 * (build.md 086).
 */
describe('lc-bottom-nav — labels in narrow columns (3.62, 086)', () => {
  const css = compile(resolve(__dirname, 'bottom-nav.component.scss')).css;
  const rule = (selector: string, from = 0) => {
    const at = css.indexOf(`\n${selector} {`, from);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(at, css.indexOf('}', at));
  };
  const query = '@container lc-bottom-nav-entry (width < 67px) {';

  it('every entry is a named inline-size query container', () => {
    expect(rule('.lc-bottom-nav__entry')).toMatch(
      /display: flex;\s*flex: 1 1 0;\s*min-width: 0;\s*container: lc-bottom-nav-entry ?\/ ?inline-size;/,
    );
  });

  // §11: the reach line moved to the base rule; the block keeps the size only.
  it('under 67 px the label is 11 px', () => {
    const at = css.indexOf(query);
    expect(at).toBeGreaterThan(-1);
    const block = css.slice(at, css.indexOf('}\n}', at) + 3);
    expect(block).toMatch(/\.lc-bottom-nav__label \{\s*font-size: var\(--font-size-2xs, 0\.6875rem\);\s*\}\s*\}$/);
    // One container rule, after the base label rule (same weight: it must come later to win).
    expect(css.split('@container').length - 1).toBe(1);
    expect(at).toBeGreaterThan(css.indexOf('\n.lc-bottom-nav__label {'));
  });

  // Stated reason (design §11, review r3 #5/#6): the 8 px reach let two wrapped
  // neighbours overlap (lazy German −4.0/−4.7/−5.4 px at 320/360/375) and only
  // the reach kept bold current labels on one line; reach is now 0 at 100 %.
  it('the base label rule: 12 px, no reach at 100 %, 4 px gutter from 150 % (AS-31)', () => {
    const base = rule('.lc-bottom-nav__label');
    expect(base).toMatch(/--_reach: clamp\(-4px, 32px - 1\.5rem, 0px\);/);
    expect(base).toMatch(/font-size: var\(--font-size-xs, 0\.75rem\);/);
    expect(base).toMatch(/line-height: 1rem;/);
    expect(base).toMatch(/overflow-wrap: anywhere;\s*hyphens: auto;/);
  });

  it('the current label keeps the regular weight and paints its emphasis', () => {
    const current = rule('.lc-bottom-nav__item--current .lc-bottom-nav__label');
    expect(current).not.toMatch(/font-weight/);
    expect(current).toMatch(/text-shadow: 0\.03em 0 0 currentColor, -0\.03em 0 0 currentColor;/);
    // No other rule outside forced colours makes a current label heavier.
    const outsideForced = css.slice(0, css.indexOf('@media (forced-colors: active)'));
    expect(outsideForced).not.toMatch(/--current[^{]*\.lc-bottom-nav__label \{[^}]*font-weight/);
  });

  // Stated reason (087 design §1, AC-3, 086-n4): the bold current label
  // re-wrapped „Dokumente“ in forced colours (bar 74 → 86 px); the underline
  // marks it without changing its width, and the weight stays regular.
  it('forced colours (no text-shadow) underline the current label without a heavier weight', () => {
    expect(css).toMatch(
      /@media \(forced-colors: active\) \{\s*\.lc-bottom-nav__item--current \.lc-bottom-nav__label \{\s*text-decoration: underline 2px;\s*text-underline-offset: 3px;\s*\}\s*\}/,
    );
    expect(css).not.toMatch(/--current[^{]*\.lc-bottom-nav__label \{[^}]*font-weight/);
  });

  it('documents the label budget in the JSDoc', () => {
    const src = readFileSync(resolve(__dirname, 'bottom-nav.component.ts'), 'utf-8').replace(/\s*\n\s*\*\s*/g, ' ');
    // 3.63.1: neutral sample compound in the JSDoc, so the example changed.
    expect(src).toContain(
      'Label budget: labels never leave their column, so neighbours never overlap, and a current label is as wide as before (its emphasis is painted), so selecting an item never re-wraps the bar. In columns under 67 px (five items at 360 px) labels are 11 px; one line holds about 61 px (≈ 9 characters, „Dokumente“ 61.3). A longer label wraps (hyphenated by the page `lang`) and every item grows from 74 to 86 px. Keep labels to one short word; give a long compound a soft hyphen at the joint (`\'Bauprojekt\\u00ADübersicht\'`).',
    );
  });
});
