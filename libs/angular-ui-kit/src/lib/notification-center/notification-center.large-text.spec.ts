import { valuesOf } from '../../testing/css-rules';

/**
 * A notification with text enlarged by the reader (since 4.2): the title has its own room beside
 * the ×. jsdom has no layout, so the rules are read from the compiled CSS.
 */
const FILE = 'notification-center/notification-center.component.scss';

describe('NotificationCenterComponent, a row at enlarged text', () => {
  it('the × keeps its 44 px, so it does not grow over the title', () => {
    const close = valuesOf(FILE, '.lc-nc__item-dismiss');
    expect(close).toMatchObject({ 'inline-size': 'min(var(--lc-touch), 44px)', 'block-size': 'min(var(--lc-touch), 44px)', flex: 'none' });
  });

  it('it stands in the middle of the first line of the title', () => {
    expect(valuesOf(FILE, '.lc-nc__item-dismiss')['margin-block']).toBe('calc((max(24px, 1.4 * var(--lc-text)) - 44px) / 2)');
    expect(valuesOf(FILE, '.lc-nc__item-title')).toMatchObject({ 'min-block-size': '24px', 'font-size': 'var(--lc-text)', 'line-height': '1.4' });
  });

  it('a long word of the title breaks beside the ×, at a hyphen where the language has one', () => {
    expect(valuesOf(FILE, '.lc-nc__item-title')['overflow-wrap']).toBe('anywhere');
    const enlarged = valuesOf(FILE, '.lc-nc__item-title', /^@container style\(--_lc-text-enlarged: 1px\)$/);
    expect(enlarged).toMatchObject({ hyphens: 'auto', 'hyphenate-limit-chars': 'var(--_lc-hyphenate-limit, 12 4 3)' });
  });

  it('a long number breaks inside the column of the text', () => {
    expect(valuesOf(FILE, '.lc-nc__item-message')['overflow-wrap']).toBe('anywhere');
    expect(valuesOf(FILE, '.lc-nc__item-body')['min-width']).toBe('0');
  });
});
