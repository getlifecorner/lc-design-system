import { valuesOf } from '../../testing/css-rules';

/**
 * Rows in forced colours (since 4.2). The browser paints the transparent lower border of a row
 * there, so it is the line between two rows; the corner of a row in a card bent its ends.
 */
const FILE = 'list/list.component.scss';
const FORCED = /^@media \(forced-colors: active\)$/;

describe('ListComponent, rows in forced colours', () => {
  it('the line between two rows and the bar of the selected one are straight to their ends', () => {
    expect(valuesOf(FILE, '.lc-list--default .lc-list__item', FORCED)).toEqual({ 'border-radius': '0' });
  });

  it('outside them a row keeps its corners', () => {
    expect(valuesOf(FILE, '.lc-list__item')['border-radius']).toBe('var(--_lc-list-row-radius, 0)');
  });

  it('the rows of the card variant are cards of their own and stay round', () => {
    expect(valuesOf(FILE, '.lc-list--card .lc-list__item')['border-radius']).toBe('var(--lc-radius-control)');
    expect(valuesOf(FILE, '.lc-list--card .lc-list__item', FORCED)).toEqual({});
  });
});
