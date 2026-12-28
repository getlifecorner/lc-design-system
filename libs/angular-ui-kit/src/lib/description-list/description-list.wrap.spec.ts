import { join } from 'path';
import { compile } from 'sass';

/**
 * In the rows layout a row that is too narrow is shared, so a short value
 * ("10") no longer breaks inside next to a long term ("Sekundäre Kostenart
 * (Umlage)"); with leaders the dots sit on the first line. This spec pins the
 * rules that do it and the order of the sheet's appended rules.
 */
describe('DescriptionListComponent shared row width (3.26)', () => {
  const css = compile(join(__dirname, 'description-list.component.scss')).css;

  const SHARE =
    '.lc-dl--rows .lc-dl__term, .lc-dl--rows .lc-dl__value {\n  flex: 1000000 1 0%;\n  max-width: max-content;\n}\n';
  const TERM = '.lc-dl--rows .lc-dl__term {\n  min-width: 0;\n  overflow-wrap: break-word;\n}\n';
  const LEADER =
    '@supports (margin-block-start: 1lh) {\n  .lc-dl--leaders .lc-dl__leader {\n' +
    '    align-self: flex-start;\n    margin-block-start: calc(0.5lh - 0.5px);\n  }\n}\n';

  const count = (needle: string) => css.split(needle).length - 1;
  /** The first top-level block of a selector (the base rule), as the older specs read it. */
  const firstBlock = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect(start).toBeGreaterThanOrEqual(0);
    return css.slice(start, css.indexOf('}', start));
  };

  it('term and value of a rows layout grow from 0 to their max-content with equal weight', () => {
    expect(count(SHARE)).toBe(1);
    // The weight outweighs the leader's flex-grow 1 (below ~1e5 the leader takes sub-pixels from the value).
    expect(firstBlock('.lc-dl__leader')).toMatch(/flex: 1 1 auto;/);
  });

  it('the term may shrink and wraps at spaces, with no hyphenation', () => {
    expect(count(TERM)).toBe(1);
    expect(css.indexOf(TERM)).toBeGreaterThan(css.indexOf(SHARE));
    // 3.39 appends `hyphens: auto` for long compounds in
    // its narrow-row rules at the file end (description-list.narrow-row.spec.ts);
    // before them only the term of the stacked layout hyphenates (4.1), which had
    // no break inside a word and ran out of its box, and with enlarged text the
    // action of a row (4.3), for the same reason. The value never does.
    const narrow = css.indexOf('\n.lc-dl--rows > .lc-dl__row {');
    expect(narrow).toBeGreaterThan(css.indexOf(TERM));
    const hyphenated = [...css.slice(0, narrow).matchAll(/([^{}]+)\{[^{}]*hyphens/g)].map(([, selector]) => selector.trim());
    expect(hyphenated).toEqual(['.lc-dl--stacked > .lc-dl__row > .lc-dl__term', '.lc-dl__item-action']);
  });

  it('the value keeps its wrap of long unbroken strings', () => {
    const value = firstBlock('.lc-dl__value');
    expect(value).toMatch(/flex: 0 1 auto;/);
    expect(value).toMatch(/min-width: 0;/);
    expect(value).toMatch(/overflow-wrap: anywhere;/);
  });

  it('applies only to the rows layout, after the base rules the stacked layout uses', () => {
    for (const block of [SHARE, TERM]) {
      const selectors = block.slice(0, block.indexOf('{')).split(',').map((s) => s.trim());
      expect(selectors.every((s) => s.startsWith('.lc-dl--rows .lc-dl__'))).toBe(true);
    }
    expect(css.indexOf(SHARE)).toBeGreaterThan(css.indexOf('\n.lc-dl__term {'));
    expect(css.indexOf(SHARE)).toBeGreaterThan(css.indexOf('\n.lc-dl__value {'));
    expect(firstBlock('.lc-dl__term')).toMatch(/flex-shrink: 0;/);
  });

  it('puts the leader on the first line where lh is supported, centred otherwise', () => {
    expect(count(LEADER)).toBe(1);
    expect(firstBlock('.lc-dl__leader')).toMatch(/align-self: center;/);
    expect(firstBlock('.lc-dl--leaders .lc-dl__leader')).toMatch(/transform: translateY\(-0\.15em\);/);
    expect(css.indexOf(LEADER)).toBeGreaterThan(css.indexOf('\n.lc-dl--leaders .lc-dl__leader {'));
  });

  // 3.27: the link ring and its forced-colours rule are the
  // only other additions; the rest still compiles exactly as in 3.25.2.
  const LINK_RING = '.lc-dl__link:focus-visible {\n  outline: 2px solid var(--lc-focus);\n  outline-offset: 2px;\n}\n';
  const LINK_FORCED = '\n@media (forced-colors: active) {\n  .lc-dl__link:focus-visible {\n    outline-color: Highlight;\n  }\n}';

  it('the rows-layout rules come before the appended ones, in order', () => {
    expect([count(LINK_RING), count(LINK_FORCED)]).toEqual([1, 1]);
    // The badge and total rules are appended at the end of the
    // file; they are cut off whole first (description-list.badge-total.spec.ts
    // pins them), so the rules before them are checked on their own.
    const at = css.search(/\s*\nlc-badge\.lc-dl__badge \{/);
    expect(at).toBeGreaterThan(css.indexOf(LINK_FORCED));
    const appended = css.slice(at);
    const selectors = [...appended.matchAll(/\n([^\s@}][^{\n]*) \{/g)].map((m) => m[1]);
    // The separator, the narrow-row, icon, external-link and term-line rules
    // are appended after them (see their own specs), and so are the rules that
    // carry the ground of a total to the edges of a card (4.1, `:host`).
    expect(
      selectors.every((s) => /lc-dl__badge|lc-dl__row--total|lc-dl__sr-only|lc-dl__term-line|lc-dl__icon|lc-dl__external|lc-dl__sep|^\.lc-dl--rows > \.lc-dl__row|:host/.test(s)),
    ).toBe(true);
    expect(css.slice(0, at)).toContain(SHARE);
    expect(css.slice(0, at)).toContain(TERM);
    expect(css.slice(0, at)).toContain(LEADER);
  });
});
