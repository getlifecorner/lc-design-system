import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.2: a `secondary` button in a hovered or selected item stands on the plain surface
 * (`--_lc-plate`, inherited). The tint of the item lies on the `::before` of its button, so
 * the value has a rule of its own, with the same two conditions.
 */
describe('TimelineComponent, the ground of a button on a tinted item (4.2)', () => {
  const FILE = 'timeline/timeline.component.scss';

  it('a hovered and a selected item set it, and no other rule does', () => {
    const plates = rulesOf(FILE).filter((rule) => '--_lc-plate' in rule.body);
    expect(plates).toHaveLength(1);
    expect(plates[0]).toMatchObject({
      at: '',
      selectors: ['.timeline__item--selected', '.timeline__item:has(.timeline__button:hover)'],
      body: { '--_lc-plate': 'var(--lc-surface)' },
    });
  });

  it('those are the two states with a tint', () => {
    expect(valuesOf(FILE, '.timeline__button:hover::before')).toEqual({ 'background-color': 'var(--lc-hover)' });
    expect(valuesOf(FILE, '.timeline__item--selected .timeline__button::before')).toEqual({ 'background-color': 'var(--lc-selected)' });
  });
});
