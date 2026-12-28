import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: a link that is a value is 44 px high to touch (WCAG 2.5.5). jsdom has no layout: here
 * the rules and where they hold; link and row are measured with touch on the stories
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

  // The link stands above its first and below its last line, so the row has that room as padding: a
  // least height helps a link of one line only. Measured at 360 px, `sm`: a link of two lines reached
  // 10 px into the rows beside it, and a tap there opened the wrong link.
  it('its row in `rows` has the same room around all lines; `stacked` has it already', () => {
    const rows = touch.filter((rule) => rule.selectors.some((selector) => selector.includes(':has(> .lc-dl__value .lc-dl__link)')));
    expect(rows.map((rule) => [rule.selectors, rule.body])).toEqual([
      [
        ['.lc-dl--rows > .lc-dl__row:not(.lc-dl__row--with-action, .lc-dl__row--clickable):has(> .lc-dl__value .lc-dl__link)'],
        { 'padding-block': 'max(var(--lc-space-2), (44px - 1lh) / 2)' },
      ],
      [
        ['.lc-dl--rows.lc-dl--sm > .lc-dl__row:not(.lc-dl__row--with-action, .lc-dl__row--clickable, .lc-dl__row--total):has(> .lc-dl__value .lc-dl__link)'],
        { 'padding-block': 'max(var(--lc-space-1), (44px - 1lh) / 2)' },
      ],
    ]);
  });

  it('beside a mouse a value link has no padding', () => {
    const others = rulesOf(FILE).filter((rule) => !touch.includes(rule) && rule.selectors.some((selector) => /\.lc-dl__link$/.test(selector)));
    expect(others.length).toBeGreaterThan(0);
    for (const rule of others) expect(Object.keys(rule.body).filter((name) => name.startsWith('padding'))).toEqual([]);
  });
});
