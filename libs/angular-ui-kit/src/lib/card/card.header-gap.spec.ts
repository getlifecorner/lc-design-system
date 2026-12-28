import { rulesOf, valuesOf } from '../../testing/css-rules';

const SHEET = 'card/card.component.scss';
/** The spec's own part of a rule is what 4.2 added; the boxes are measured in the browser. */
describe('lc-card: the distance below the head (4.2, `--lc-card-header-gap`)', () => {
  it('is 6 px, with `headerSize="sm"` 4 px, unless the hook sets it', () => {
    expect(valuesOf(SHEET, '.card__header')['margin-bottom']).toBe('var(--lc-card-header-gap, 6px)');
    expect(valuesOf(SHEET, '.card-header-sm .card__header')['margin-bottom']).toBe('var(--lc-card-header-gap, 4px)');
  });

  it('a closed head and a head without a body have none, whatever the hook says', () => {
    expect(valuesOf(SHEET, '.card-collapsed .card__header')['margin-bottom']).toBe('0');
    const bare = rulesOf(SHEET).filter((rule) => rule.selectors.some((selector) => selector.includes(':has(> .card__body:empty)') && selector.endsWith('> .card__header')));
    expect(bare.map((rule) => rule.body['margin-bottom'])).toContain('0');
  });
});

describe('lc-card: the toggle above an action that wrapped below it (4.2)', () => {
  const at = (selector: string) => rulesOf(SHEET).filter((rule) => rule.selectors.includes(selector));

  it('its layer starts up to 12 px higher, inside the padding of the card, on a phone and with a coarse pointer', () => {
    const [rule, ...more] = at('.card-collapsible .card__header:has(> .card__header-action:not(:empty)) .card__toggle::after');
    expect(more).toEqual([]);
    expect(rule.at).toBe('@media (max-width: 1023.98px), (pointer: coarse)');
    expect(rule.body).toEqual({
      'inset-block-start': 'min(max(-12px, -1 * var(--_lc-surface-in, 0px)), (100% - 44px) / 2)',
    });
  });

  it('a head without an action keeps its layer of 44 px, now with a coarse pointer too', () => {
    const [, touch] = at('.card__toggle::after');
    expect(touch.at).toBe('@media (max-width: 1023.98px), (pointer: coarse)');
    expect(touch.body).toEqual({ 'inset-block': 'min(0px, (100% - 44px) / 2)' });
  });
});
