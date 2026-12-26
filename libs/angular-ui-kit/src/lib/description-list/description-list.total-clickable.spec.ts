import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * A clickable total: its line is straight and its ground stays on hover, as on the sum row
 * of `lc-table`, and its ring stands inside the ground of a card. Until 4.0 the row had
 * round corners, and pseudo-elements drew its rules (3.48).
 */
describe('DescriptionListComponent clickable total row (3.48, 4.1)', () => {
  const FILE = 'description-list/description-list.component.scss';
  const rules = rulesOf(FILE);
  const selectors = rules.flatMap((rule) => rule.selectors);
  /** Where the first rule with this selector stands in the sheet. */
  const at = (selector: string) => {
    const index = rules.findIndex((rule) => rule.selectors.includes(selector));
    expect([selector, index > -1]).toEqual([selector, true]);
    return index;
  };

  it('the line is the border of the row, straight because the total has no round corners', () => {
    expect(valuesOf(FILE, '.lc-dl .lc-dl__row--total')).toMatchObject({ 'border-top': '2px solid var(--lc-mark)', 'border-radius': '0' });
    // No drawn lines and no margins for them any more.
    expect(selectors.filter((selector) => /--total[^ ]*::(before|after)/.test(selector))).toEqual([]);
    expect(selectors.filter((selector) => selector.endsWith('.lc-dl__row--total.lc-dl__row--clickable'))).toEqual([]);
    // Equal weight (0,2,0), so the order decides: after the corners of a clickable row.
    expect(valuesOf(FILE, '.lc-dl__row--clickable')['border-radius']).toBe('var(--lc-radius-badge)');
    expect(at('.lc-dl .lc-dl__row--total')).toBeGreaterThan(at('.lc-dl__row--clickable'));
  });

  it('keeps its ground on hover', () => {
    expect(valuesOf(FILE, '.lc-dl__row--clickable:hover')).toEqual({ background: 'var(--lc-hover)' });
    expect(valuesOf(FILE, '.lc-dl .lc-dl__row--total')['background-color']).toBe('var(--lc-selected)');
    // Equal weight (0,2,0) again.
    expect(at('.lc-dl .lc-dl__row--total')).toBeGreaterThan(at('.lc-dl__row--clickable:hover'));
  });

  it('the ring stands 6 px inside the ground in a card and 2 px outside on the page', () => {
    const ring = { 'border-radius': 'var(--lc-radius-control)', 'outline-offset': 'max(-6px, 2px - var(--_in))' };
    const button = '.lc-dl__row--total .lc-dl__action';
    const link = '.lc-dl__row--total.lc-dl__row--link .lc-dl__link::after';
    expect([valuesOf(FILE, button), valuesOf(FILE, link)]).toEqual([ring, ring]);
    // After the rings of the other rows, whose weight is the same.
    expect(valuesOf(FILE, '.lc-dl__action:focus-visible')['outline-offset']).toBe('2px');
    expect(at(button)).toBeGreaterThan(at('.lc-dl__action:focus-visible'));
    expect(valuesOf(FILE, '.lc-dl__row--link .lc-dl__link:focus-visible::after')['outline-offset']).toBe('2px');
    expect(at(link)).toBeGreaterThan(at('.lc-dl__row--link .lc-dl__link:focus-visible::after'));
  });

  it('the ring of the row above, or of its action, stays on top of the ground, in a list with a total only', () => {
    const list = '.lc-dl:has(> .lc-dl__row--total)';
    expect(valuesOf(FILE, list)).toEqual({ isolation: 'isolate' });
    expect(valuesOf(FILE, `${list} > .lc-dl__row:focus-within`)).toEqual({ 'z-index': '1' });
    // A row whose only control is its `action` has no position: there the action lies on top itself.
    expect(valuesOf(FILE, '.lc-dl__item-action')).toMatchObject({ position: 'relative', 'z-index': '1' });
    expect(selectors.filter((selector) => selector.includes('focus-within'))).toEqual([`${list} > .lc-dl__row:focus-within`]);
  });

  it('stands before the separators of clickable rows and before the narrow rows, which stay last', () => {
    const total = at('.lc-dl .lc-dl__row--total');
    expect(total).toBeLessThan(at('.lc-dl--rows.lc-dl--sep-line .lc-dl__row.lc-dl__row--clickable:not(.lc-dl__row--total, :last-child)'));
    expect(total).toBeLessThan(at('.lc-dl--rows > .lc-dl__row'));
  });
});
