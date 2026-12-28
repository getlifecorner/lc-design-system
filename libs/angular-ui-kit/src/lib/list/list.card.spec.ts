import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * `variant="card"` (4.2): every card has its line on all four sides, and the selected one the
 * ground of a selected row. Until 4.1 the heavier rules of the flat lists took the lower line,
 * drew their divider into the card, and the plain card's own ground covered the selected one.
 * jsdom has no cascade, so the rules are read from the compiled CSS.
 */
const FILE = 'list/list.component.scss';
const FORCED = /^@media \(forced-colors: active\)$/;
const FLAT = ':where(:not(.lc-list--card))';
const SELECTED = [
  '.lc-list--card .lc-list__item--selected',
  '.lc-list--card .lc-list__item--link.lc-list__item--selected:hover',
  '.lc-list--card.lc-list--clickable .lc-list__item--selected:hover:not(.lc-list__item--disabled, .lc-list__item--busy)',
];

describe('ListComponent, variant card', () => {
  it('has one line around the whole card', () => {
    expect(valuesOf(FILE, '.lc-list--card .lc-list__item')).toMatchObject({
      border: '1px solid var(--lc-hairline)',
      background: 'var(--lc-surface)',
    });
  });

  it('the dividers and the open end of the last row stay with the flat lists', () => {
    const heavier = rulesOf(FILE)
      .filter((rule) => ['background-image', 'border-bottom', 'border-bottom-color', 'border-inline-end', 'border-inline-end-color'].some((name) => name in rule.body))
      .flatMap((rule) => rule.selectors)
      // The transparent lines of a flat row weigh as much as the card's own line, which comes later.
      .filter((selector) => !['.lc-list--vertical .lc-list__item', '.lc-list--horizontal .lc-list__item'].includes(selector));
    expect(heavier).toHaveLength(10);
    expect(heavier.filter((selector) => !selector.includes(FLAT))).toEqual([]);
  });

  it.each(SELECTED)('a selected card has the ground of a selected row and the line of a selected card: %s', (selector) => {
    expect(valuesOf(FILE, selector)).toEqual({ background: 'var(--lc-selected)', 'border-color': 'var(--lc-mark)' });
  });

  it('that comes after the plain, the hovered and the pressed card, which weigh as much', () => {
    const at = (selector: string) => rulesOf(FILE).findIndex((rule) => rule.selectors.includes(selector) && 'background' in rule.body);
    const others = [
      '.lc-list--card .lc-list__item',
      '.lc-list--card .lc-list__item--link:hover:not(.lc-list__item--disabled, .lc-list__item--busy)',
      '.lc-list--card.lc-list--clickable .lc-list__item:hover:not(.lc-list__item--disabled, .lc-list__item--busy)',
      '.lc-list--card.lc-list--clickable .lc-list__item:active:not(.lc-list__item--disabled, .lc-list__item--busy)',
    ].map(at);
    expect(others.every((index) => index >= 0)).toBe(true);
    for (const selector of SELECTED) expect(at(selector)).toBeGreaterThan(Math.max(...others));
  });

  it.each(SELECTED)('forced colours drop the ground, so the bar of a selected row shows it: %s', (selector) => {
    expect(valuesOf(FILE, selector, FORCED)).toEqual({ 'border-inline-start': '3px solid Highlight' });
  });
});
