import { valuesOf } from '../../testing/css-rules';

const SHEET = 'card/card.component.scss';
const FORCED = /forced-colors: active/;

/**
 * Forced colours drop the ground and the accent line of a selected card, so it looked
 * like every other card. Since 4.2 it has a line of 3 px in the colour of a selection.
 */
describe('lc-card selected, in forced colours', () => {
  it.each(['.card-selected', '.card-selected:hover'])('%s: its border has the colour of a selection', (selector) => {
    expect(valuesOf(SHEET, selector, FORCED)).toEqual({ 'border-color': 'Highlight' });
  });

  it('a second line outside, so its height stays, and it differs from `highlighted` (2 px)', () => {
    expect(valuesOf(SHEET, '.card-selected:not(:focus-visible):not(:has(.card__link:focus-visible))', FORCED)).toEqual({
      outline: '2px solid Highlight',
    });
    expect(valuesOf(SHEET, '.card-highlighted', FORCED)).toEqual({ border: '2px solid Highlight' });
  });

  it('keeps the look of 4.1 elsewhere', () => {
    expect(valuesOf(SHEET, '.card-selected', '')).toEqual({
      '--_lc-plate': 'var(--lc-surface)',
      border: '1px solid var(--lc-mark)',
      'background-color': 'var(--lc-selected)',
    });
  });
});
