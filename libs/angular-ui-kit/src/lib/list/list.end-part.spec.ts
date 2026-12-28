import { TestBed } from '@angular/core/testing';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { ListComponent, type ListItem } from './list.component';

/**
 * A badge, a metadata text or an action at the end of a row takes its room from the text.
 * In a dialog on a 360 px phone a German label kept 83 to 90 px beside a badge and broke into
 * three lines. Since 4.1 the end part goes below the text at enlarged text, since 4.2 at every
 * size, wherever the text would keep less than 7rem. jsdom has no layout, so the rules are read
 * from the compiled CSS and the parts they look for from the rendered rows.
 */
const FILE = 'list/list.component.scss';
const ROW = '.lc-list--vertical .lc-list__item:has(> .lc-list__trailing:not(:empty))';
const CHEVRON = 'calc(20px + var(--_lc-list-gap))';
const row = (part = '') => valuesOf(FILE, `${ROW}${part}`);

describe('ListComponent, the end part of a row', () => {
  it('only a row with an end part wraps, in a vertical list, at every text size', () => {
    const wrapping = rulesOf(FILE).filter((rule) => rule.body['flex-wrap'] && rule.body['flex-wrap'] !== 'nowrap');
    expect(wrapping.map((rule) => [rule.selectors, rule.at])).toEqual([[[ROW], '']]);
    expect(row()).toEqual({ 'flex-wrap': 'wrap', 'row-gap': '4px' });
  });

  it('it goes below the text, at the end edge, where the text would keep less than 7rem', () => {
    expect(row(' > .lc-list__trailing')).toEqual({ 'margin-inline-start': 'auto', 'max-inline-size': '100%' });
    // Never more than the row has beside the picture, or the text would leave the picture's line;
    // with less than 3rem there it does.
    expect(row(' > .lc-list__content')['flex-basis']).toBe('min(7rem, max(3rem, 100% - var(--_lc-list-lead) - var(--_lc-list-lead-gap)))');
    // The text grows into the rest of its line.
    expect(valuesOf(FILE, '.lc-list__content')['flex']).toBe('1');
  });

  it('a text that needs less than 7rem counts as what it needs: "Inbox" stays beside its badge in a list as wide as its content', () => {
    expect(row(' > .lc-list__content')['max-inline-size']).toBe('max-content');
  });

  it('a metadata text counts whole for the least width of the list, and breaks where the row ends', () => {
    expect(row(' .lc-list__metadata')).toEqual({ 'inline-size': 'max-content', 'max-inline-size': '100%', 'white-space': 'normal', 'text-align': 'end' });
  });

  it('the chevron keeps its place beside the end part: its room is a margin of the end part', () => {
    expect(row(' > .lc-list__trailing:has(+ .lc-list__chevron)')).toEqual({
      'margin-inline-end': CHEVRON,
      'max-inline-size': `calc(100% - ${CHEVRON})`,
    });
    expect(row(' > .lc-list__chevron')).toEqual({ 'margin-inline-start': `calc(-1 * ${CHEVRON})` });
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
      const ends = rows.map((element) => element.querySelector(':scope > .lc-list__content + .lc-list__trailing'));
      expect(ends.map((end) => end?.matches(':empty'))).toEqual([true, false, false, false, true, false]);
      expect(ends.map((end) => end?.nextElementSibling?.classList.contains('lc-list__chevron') ?? false)).toEqual([false, false, false, false, true, true]);
    });
  });
});
