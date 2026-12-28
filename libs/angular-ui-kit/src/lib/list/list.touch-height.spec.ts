import { valuesOf } from '../../testing/css-rules';

/**
 * One line in a clickable row (4.2): below 1024 px it is as high as every other row, 48 px. A
 * clickable row counts its lines into the height, so with the touch target alone it had 44 px,
 * and a list of clickable rows was lower than the same list of links. Measured in Chromium at 360 px.
 */
describe('ListComponent, height of a clickable row on a phone', () => {
  const FILE = 'list/list.component.scss';
  const PHONE = /^@media \(max-width: 1023\.98px\)$/;
  const height = (selector: string) => valuesOf(FILE, selector, PHONE)['min-block-size'];

  it('is at least the row height of the density and a touch target', () => {
    expect(height('.lc-list--clickable:not(.lc-list--sm) .lc-list__item')).toBe('max(var(--lc-touch), var(--lc-row-height))');
  });

  it('is a touch target in the small size, which has a height of its own', () => {
    expect(height('.lc-list--clickable .lc-list__item')).toBe('var(--lc-touch)');
  });
});
