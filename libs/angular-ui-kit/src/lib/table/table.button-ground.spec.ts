import { rulesOf, type CssRule } from '../../testing/css-rules';

/**
 * 4.2: a `secondary` button on a tinted row stands on the plain surface (`--_lc-plate`),
 * because its own tint on the row's tint took its label below 4.5:1. The value is inherited
 * by every button of the row and set beside each ground, so both have the same conditions.
 */
describe('TableComponent, the ground of a button on a tinted row (4.2)', () => {
  const TINTS = ['var(--lc-hover)', 'var(--lc-selected)', 'var(--lc-selected) !important'];
  const rules = rulesOf('table/table.component.scss');
  /** Rules that tint a whole row: their last part is the row itself, in one of its states. */
  const tintsRow = (rule: CssRule) =>
    TINTS.includes(rule.body['background-color'] ?? '') &&
    rule.selectors.some((selector) => /(^|[\s>])(tr|\.lc-table__row--selected)(:[\w-]+(\([^)]*\))?|\.[\w-]+)*$/.test(selector));

  it('every tint of a row sets it', () => {
    const rows = rules.filter(tintsRow);
    expect(rows.flatMap((rule) => rule.selectors)).toEqual([
      '.lc-table--hoverable tbody tr:hover',
      '.lc-table--clickable tbody tr.lc-table__row--pointer:hover',
      '.lc-table__row--selected',
      '.lc-table > tfoot > tr',
      '.lc-table tbody tr:has(.lc-table__row-link):hover',
    ]);
    for (const rule of rows) expect([rule.selectors, rule.body['--_lc-plate']]).toEqual([rule.selectors, 'var(--lc-surface)']);
  });

  it('and nothing else: a row without a tint keeps the button of 4.1', () => {
    expect(rules.filter((rule) => '--_lc-plate' in rule.body && !tintsRow(rule))).toEqual([]);
  });
});
