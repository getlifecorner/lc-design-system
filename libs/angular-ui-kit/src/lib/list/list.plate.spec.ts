import { rulesOf, valuesOf } from '../../testing/css-rules';

const FILE = 'list/list.component.scss';

/** 4.2: a `secondary` button on the ground of a hovered, pressed or selected row stands on the plain surface. */
describe('ListComponent, the ground of a button in a tinted row', () => {
  it.each([
    '.lc-list--clickable .lc-list__item:hover:not(.lc-list__item--disabled, .lc-list__item--busy)',
    '.lc-list--clickable .lc-list__item:active:not(.lc-list__item--disabled, .lc-list__item--busy)',
    '.lc-list__item--link:hover:not(.lc-list__item--busy)',
    '.lc-list__item--link:active:not(.lc-list__item--busy)',
    '.lc-list__item--selected',
  ])('%s names it', (selector) => {
    expect(valuesOf(FILE, selector)).toMatchObject({
      '--_lc-plate': 'var(--lc-surface)',
      'background-color': expect.stringMatching(/^var\(--lc-(hover|selected)\)$/),
    });
  });

  it('a row without a ground does not', () => {
    const plated = rulesOf(FILE).filter((rule) => '--_lc-plate' in rule.body).flatMap((rule) => rule.selectors);
    expect(plated.filter((selector) => !/:hover|:active|--selected/.test(selector))).toEqual([]);
    expect(plated).toHaveLength(5);
  });
});
