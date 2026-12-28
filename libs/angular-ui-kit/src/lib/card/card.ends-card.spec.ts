import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.2: `flushEnd` of `lc-list` and `lc-description-list` marks a list or a total that ends
 * its card or popover (`lc-ends-card`). A list in a component of the page can't reach the
 * lower edge by itself, so the element around it, the last child of the body, takes the
 * rest of the card and its lower corners. The boxes are measured in the browser.
 */
describe('a list or a total that ends its card', () => {
  const NESTED = ':not(:has(:is(.card, .popover__panel, .lc-drawer__panel, .lc-modal) .lc-ends-card))';

  it.each([
    // The body is a flex column: the element takes the rest of a card higher than its content.
    ['card/card.component.scss', '.card__body:last-child', { 'flex-grow': '1', 'inline-size': 'auto', 'max-inline-size': 'none' }],
    // The panel is as wide as its content: a width set there stays.
    ['popover/popover.component.scss', '.popover__panel', { 'box-sizing': 'content-box' }],
  ])('%s: the last child of %s closes the lower edge and the corners', (sheet, body, size) => {
    const rules = rulesOf(sheet).filter((rule) => rule.selectors.some((selector) => selector.includes('.lc-ends-card')));
    expect(rules[0].at).toBe('');
    // The nearest card only: a list that ends a card in this card is left out.
    expect(rules[0].selectors).toEqual([`${body} > ::ng-deep :last-child:has(.lc-ends-card)${NESTED}`]);
    expect(rules[0].body).toEqual({
      ...size,
      'margin-block': '-4px calc(-1 * var(--_lc-surface-in, 0px))',
      'margin-inline': 'calc(-1 * var(--_lc-surface-in, 0px))',
      padding: '4px var(--_lc-surface-in, 0px) 0',
      overflow: 'clip',
      'border-end-start-radius': 'inherit',
      'border-end-end-radius': 'inherit',
    });
  });

  it('a component without a display of its own is a block in the panel, at zero weight', () => {
    expect(valuesOf('popover/popover.component.scss', ':where(.popover__panel) > ::ng-deep :where(:last-child:has(.lc-ends-card))')).toEqual({ display: 'block' });
  });
});
