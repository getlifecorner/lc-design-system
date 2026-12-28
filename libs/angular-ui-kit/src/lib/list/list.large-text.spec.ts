import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * A list with text enlarged by the reader. The place of a badge, a metadata text or an action
 * is the same rule at every text size since 4.2 (`list.end-part.spec.ts`). jsdom has no layout,
 * so the rules are read from the compiled CSS.
 */
const FILE = 'list/list.component.scss';
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;

describe('ListComponent, rows at enlarged text', () => {
  it('the gap of a row keeps its value in every size, under one name', () => {
    expect(valuesOf(FILE, '.lc-list__item')).toMatchObject({ gap: 'var(--_lc-list-gap)', '--_lc-list-gap': 'var(--lc-gap-sm)' });
    expect(valuesOf(FILE, '.lc-list .lc-list__item.lc-list__item--lead')['--_lc-list-gap']).toBe('var(--_lc-list-lead-gap)');
    expect(valuesOf(FILE, '.lc-list--sm .lc-list__item')['--_lc-list-gap']).toBe('var(--lc-gap-sm)');
    expect(valuesOf(FILE, '.lc-list--lg .lc-list__item')['--_lc-list-gap']).toBe('var(--lc-gap)');
    const gaps = rulesOf(FILE).filter((rule) => rule.body['gap'] && rule.selectors.some((selector) => /\.lc-list__item(?:--lead)?$/.test(selector)));
    expect(gaps.map((rule) => rule.selectors)).toEqual([['.lc-list__item']]);
    const measures = valuesOf('styles/_foundation.scss', '[data-lc-density=compact]', /^(?!.*@media)/);
    expect([measures['--lc-gap-sm'], measures['--lc-gap']]).toEqual(['7px', '14px']);
  });

  it('no row has a layout of its own there: the rule for the end part holds at every size', () => {
    const rules = rulesOf(FILE).filter((rule) => ENLARGED.test(rule.at));
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.flatMap((rule) => rule.selectors).filter((selector) => selector.includes('.lc-list__item'))).toEqual([]);
  });

  it('a clamped description shows every line, and in a small list it stays away', () => {
    expect(valuesOf(FILE, '.lc-list__description')['-webkit-line-clamp']).toBe('2');
    expect(valuesOf(FILE, '.lc-list .lc-list__description', ENLARGED)).toEqual({ '-webkit-line-clamp': 'none' });
    expect(valuesOf(FILE, '.lc-list--sm .lc-list__description')).toEqual({ display: 'none' });
  });
});
