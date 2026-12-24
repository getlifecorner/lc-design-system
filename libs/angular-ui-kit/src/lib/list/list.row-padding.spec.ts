import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 4.0: `--lc-list-row-padding-inline` sets the room at both sides of every row,
 * so the rows of a list in a card can start at the card's title. Without the
 * hook every size keeps the padding it had.
 */
describe('ListComponent --lc-list-row-padding-inline', () => {
  const css = '\n' + compile(resolve(__dirname, 'list.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at)).replace(/\s+/g, ' ');
  };

  it.each([
    // 4.0: a row is a row height high (min-height), with a space-2 (sm: space-1) block padding.
    ['.lc-list__item', 'padding: var(--lc-space-2) var(--lc-list-row-padding-inline, var(--lc-card-padding))'],
    ['.lc-list--sm .lc-list__item', 'padding: var(--lc-space-1) var(--lc-list-row-padding-inline, var(--lc-card-padding-sm))'],
    ['.lc-list--lg .lc-list__item', 'padding: var(--lc-card-padding) var(--lc-list-row-padding-inline, var(--lc-space-5))'],
    ['.lc-list--card .lc-list__item', 'padding: 0.75rem var(--lc-list-row-padding-inline, 1rem)'],
    ['.lc-list--sm .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--lc-card-padding-sm))'],
    ['.lc-list--lg .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, var(--lc-space-5))'],
    ['.lc-list--card .lc-list__heading-item', 'padding-inline: var(--lc-list-row-padding-inline, 1rem)'],
  ])('%s reads the hook and falls back to its size', (selector, expected) => {
    expect(rule(selector)).toContain(expected);
  });

  it('an indented row starts at the hook plus its steps', () => {
    expect(rule('.lc-list--sm :is(.lc-list__item, .lc-list__heading-item).lc-list__indent-2')).toContain(
      'padding-inline-start: calc(var(--lc-list-row-padding-inline, var(--lc-card-padding-sm)) + 2 * var(--_lc-list-indent-step))',
    );
  });
});
