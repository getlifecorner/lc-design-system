import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: a link that is a value is 44 px high to touch (WCAG 2.5.5). jsdom has no layout: here
 * the two rules and where they hold; link and row are measured with touch on the stories
 * "Link and primary values" and "External Links".
 */
describe('DescriptionListComponent, value links to touch (4.2)', () => {
  const FILE = 'description-list/description-list.component.scss';
  const touch = rulesOf(FILE).filter((rule) => /pointer: coarse/.test(rule.at));

  it('the inline box of the link grows, so neither its text nor its line moves, and lies over a badge on the next line', () => {
    const link = touch.find((rule) => rule.selectors.some((selector) => selector.endsWith('.lc-dl__link')));
    expect(link?.selectors).toEqual(['.lc-dl__row:not(.lc-dl__row--link) .lc-dl__link']);
    expect(link?.body).toEqual({ position: 'relative', 'padding-block': 'max(0px, (44px - 1.1em) / 2)' });
  });

  it('its row in `rows` is at least as high; `stacked` has the room already', () => {
    const row = touch.find((rule) => 'min-block-size' in rule.body && rule.selectors.some((selector) => selector.includes('.lc-dl__link')));
    expect(row?.selectors).toEqual(['.lc-dl--rows > .lc-dl__row:has(> .lc-dl__value .lc-dl__link)']);
    expect(row?.body).toEqual({ 'box-sizing': 'border-box', 'min-block-size': '44px', 'align-content': 'center' });
  });

  it('beside a mouse a value link has no padding', () => {
    const others = rulesOf(FILE).filter((rule) => !touch.includes(rule) && rule.selectors.some((selector) => /\.lc-dl__link$/.test(selector)));
    expect(others.length).toBeGreaterThan(0);
    for (const rule of others) expect(Object.keys(rule.body).filter((name) => name.startsWith('padding'))).toEqual([]);
  });
});
