import { TestBed } from '@angular/core/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { ListComponent, type ListItem } from './list.component';

/**
 * A badge, a metadata text or an action at the end of a row, with text enlarged by the
 * reader. Beside it the text of the row kept 0 to 133 px on a 360 px phone at 200 %: one
 * or two letters per line. Since 4.1 the end part goes below the text where the text would
 * keep less than 7rem. jsdom has no layout, so the rules are read from the compiled CSS and
 * the parts they look for from the rendered rows.
 */
const FILE = 'list/list.component.scss';
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
const ROW = '.lc-list--vertical .lc-list__item:has(> .lc-list__trailing:not(:empty))';
const CHEVRON = 'calc(20px + var(--_lc-list-gap))';
const enlarged = (part = '') => valuesOf(FILE, `${ROW}${part}`, ENLARGED);

describe('ListComponent, rows at enlarged text', () => {
  describe('at 100 % text', () => {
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

    it('no row wraps', () => {
      const wrapping = rulesOf(FILE).filter((rule) => rule.body['flex-wrap'] && !ENLARGED.test(rule.at));
      expect(wrapping.map((rule) => rule.selectors)).toEqual([]);
    });
  });

  describe('at enlarged text', () => {
    it('only a row with an end part changes its layout, in a vertical list', () => {
      const rules = rulesOf(FILE).filter((rule) => ENLARGED.test(rule.at) && rule.selectors.some((selector) => selector.includes('.lc-list__item')));
      expect(rules.length).toBeGreaterThan(0);
      expect(rules.flatMap((rule) => rule.selectors).filter((selector) => !selector.startsWith(ROW))).toEqual([]);
    });

    it('the end part goes below the text, at the end edge, where the text has less than 7rem', () => {
      expect(enlarged()).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '4px' });
      // Never more than the row has beside the picture, or the text would leave the picture's line.
      expect(enlarged(' > .lc-list__content')).toEqual({ 'flex-basis': 'min(7rem, 100% - var(--_lc-list-lead) - var(--_lc-list-lead-gap))' });
      // The text grows into the rest of its line.
      expect(valuesOf(FILE, '.lc-list__content')['flex']).toBe('1');
      expect(enlarged(' > .lc-list__trailing')).toEqual({ 'margin-inline-start': 'auto', 'max-inline-size': '100%' });
      expect(enlarged(' .lc-list__metadata')).toEqual({ 'white-space': 'normal', 'text-align': 'end' });
    });

    it('the chevron keeps its place beside the end part: its room is a margin of the end part', () => {
      expect(enlarged(' > .lc-list__trailing:has(+ .lc-list__chevron)')).toEqual({
        'margin-inline-end': CHEVRON,
        'max-inline-size': `calc(100% - ${CHEVRON})`,
      });
      expect(enlarged(' > .lc-list__chevron')).toEqual({ 'margin-inline-start': `calc(-1 * ${CHEVRON})` });
    });
  });

  describe('the rendered row', () => {
    const LIST: ListItem[] = [
      { id: 'none', label: 'Dachbegrünung' },
      { id: 'badge', label: 'Dachbegrünung', badge: 'Offen' },
      { id: 'metadata', label: 'Dachbegrünung', metadata: '12. November' },
      { id: 'action', label: 'Dachbegrünung', action: 'Öffnen' },
      // The action of a link row isn't drawn: a button can't stand in a link.
      { id: 'link-action', label: 'Dachbegrünung', action: 'Öffnen', href: '#dach' },
      { id: 'link-badge', label: 'Dachbegrünung', badge: 'Offen', href: '#dach' },
    ];

    it('has an empty end part without badge, metadata and action, and the chevron right after the end part', () => {
      const fixture = TestBed.createComponent(ListComponent);
      fixture.componentRef.setInput('items', LIST);
      fixture.componentRef.setInput('showChevron', true);
      fixture.detectChanges();
      const rows = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.lc-list__item')];
      const ends = rows.map((row) => row.querySelector(':scope > .lc-list__content + .lc-list__trailing'));
      expect(ends.map((end) => end?.matches(':empty'))).toEqual([true, false, false, false, true, false]);
      expect(ends.map((end) => end?.nextElementSibling?.classList.contains('lc-list__chevron') ?? false)).toEqual([false, false, false, false, true, true]);
    });
  });
});
