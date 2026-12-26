import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.1: `showChevron` marks the rows that lead somewhere and lets a link take the press on
 * its whole row; `separator` also draws in the `stacked` layout. The boxes are measured in
 * the browser; here the classes, the rows that get a chevron, and the rules.
 */
const FILE = 'description-list/description-list.component.scss';

describe('DescriptionListComponent — chevron rows and stacked lines (4.1)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      // An app that registers no icon: the chevron comes with the kit.
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideLcIcons([], { unregistered: 'placeholder' })],
    }),
  );
  afterEach(() => fixture?.destroy());

  const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}) => {
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
    return root;
  };
  const rows = () => Array.from(root.querySelectorAll<HTMLElement>('.lc-dl__row'));
  const list = () => root.querySelector('dl') as HTMLElement;

  const links: DescriptionListItem[] = [
    { term: 'Invoice', value: 'INV-2026-0410', href: '#invoice' },
    { term: 'Payment terms', value: '30 days net' },
    { term: 'Contract', value: 'Framework agreement 2026', href: 'https://example.com/contract', external: true },
  ];

  describe('showChevron', () => {
    it('is off: no chevron, no class, and a link row is a plain row', () => {
      render(links);
      expect(root.querySelector('.lc-dl__chevron')).toBeNull();
      expect(list().className).toBe('lc-dl lc-dl--md lc-dl--rows lc-dl--sep-line');
      expect(rows().map((row) => row.className)).toEqual(Array(3).fill('lc-dl__row'));
    });

    it('marks a link row and makes it a target; a row without a link and an external link stay plain', () => {
      render(links, { showChevron: true });
      expect(list().classList.contains('lc-dl--chevrons')).toBe(true);
      expect(rows().map((row) => row.className)).toEqual(['lc-dl__row lc-dl__row--clickable lc-dl__row--link', 'lc-dl__row', 'lc-dl__row']);

      const chevron = rows()[0].lastElementChild as HTMLElement;
      expect(root.querySelectorAll('.lc-dl__chevron')).toHaveLength(1);
      expect([chevron.className, chevron.getAttribute('aria-hidden')]).toEqual(['lc-dl__chevron', 'true']);
      // The kit's own glyph, not the placeholder of a missing icon (a rect and a text).
      expect(Array.from(chevron.querySelectorAll('svg > *')).map((part) => part.tagName)).toEqual(['path']);
      expect(rows()[2].querySelector('.lc-dl__external-icon')).not.toBeNull();
    });

    it('marks every row of a `clickable` list, whose own button stays the target', () => {
      render([...links, { term: 'Total', value: '€29,400.00', total: true }], { showChevron: true, clickable: true });
      expect(rows().map((row) => row.lastElementChild?.className)).toEqual(Array(4).fill('lc-dl__chevron'));
      expect(root.querySelector('.lc-dl__row--link')).toBeNull();
      expect(root.querySelectorAll('.lc-dl__action')).toHaveLength(4);
    });

    // There is no link to press then, so nothing may promise one.
    it.each<[string, DescriptionListItem]>([
      ['a badge with the same word', { term: 'Status', value: 'Open', badge: 'Open', href: '#status' }],
      ['the lines of a total', { term: 'Total', value: '', total: true, href: '#total', values: [{ term: 'Plan', value: '€84,000.00' }] }],
    ])('draws none when %s replaces the link', (_, item) => {
      render([item], { showChevron: true });
      expect(root.querySelector('a, .lc-dl__chevron, .lc-dl__row--link, .lc-dl__row--clickable')).toBeNull();
    });

    it('a press on a link row emits `itemClick` once, as a press on the link did', () => {
      render(links, { showChevron: true });
      const emitted: DescriptionListItem[] = [];
      fixture.componentInstance.itemClick.subscribe((item) => emitted.push(item));
      root.querySelector('a')?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      expect(emitted).toEqual([links[0]]);
    });

    it('rules: 20 px at the row’s end with 8 px before it; in `rows` on every row, so the values end on one line', () => {
      const padding = { 'padding-inline-end': 'calc(20px + var(--lc-space-2))' };
      expect(valuesOf(FILE, '.lc-dl--chevrons.lc-dl--rows > .lc-dl__row')).toEqual(padding);
      expect(valuesOf(FILE, '.lc-dl--chevrons.lc-dl--stacked > .lc-dl__row:has(> .lc-dl__chevron)')).toEqual(padding);
      expect(valuesOf(FILE, '.lc-dl__chevron')).toMatchObject({ position: 'absolute', 'inset-block': '0', 'margin-block': 'auto', 'inset-inline-end': '0', color: 'var(--lc-ink-3)', 'pointer-events': 'none' });
      expect(valuesOf(FILE, '.lc-dl__chevron:dir(rtl)')).toEqual({ transform: 'scaleX(-1)' });
    });

    it('rules: the link covers its row, and its ring goes round the row, in forced colours too', () => {
      const link = '.lc-dl__row--link .lc-dl__link';
      expect(valuesOf(FILE, `${link}::after`)).toEqual({ content: '""', position: 'absolute', inset: '0', 'border-radius': 'var(--lc-radius-badge)' });
      expect(valuesOf(FILE, `${link}:focus-visible`)).toEqual({ outline: 'none' });
      const own = valuesOf(FILE, '.lc-dl__action:focus-visible');
      expect(valuesOf(FILE, `${link}:focus-visible::after`)).toEqual(own);
      expect(valuesOf(FILE, `${link}:focus-visible::after`, /forced-colors/)).toEqual({ 'outline-color': 'Highlight' });
      // The row is what the area is placed in, also when only a link makes it a target.
      expect(valuesOf(FILE, '.lc-dl__row--clickable')['position']).toBe('relative');
    });
  });

  describe('separator', () => {
    it('left out: lines in `rows`, none in `stacked`; a value draws in both', () => {
      render(links);
      const separator = () => [...list().classList].filter((name) => name.startsWith('lc-dl--sep-'));
      const set = (inputs: Record<string, unknown>) => {
        for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        return separator();
      };
      expect(separator()).toEqual(['lc-dl--sep-line']);
      expect(set({ layout: 'stacked' })).toEqual(['lc-dl--sep-none']);
      for (const layout of ['rows', 'stacked']) {
        for (const value of ['line', 'divider', 'none']) expect(set({ layout, separator: value })).toEqual([`lc-dl--sep-${value}`]);
      }
      expect(set({ layout: 'rows', separator: undefined })).toEqual(['lc-dl--sep-line']);
    });

    const ROW = '.lc-dl--stacked:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row';

    it('rules: a line in the divider colour under every stacked row but the last and a total', () => {
      expect(valuesOf(FILE, ROW)).toEqual({ '--_line': '1px solid var(--lc-divider)', 'padding-block': 'var(--lc-space-3)' });
      expect(valuesOf(FILE, '.lc-dl--stacked.lc-dl--sep-divider > .lc-dl__row')).toEqual({ '--_line': '1px dashed var(--lc-divider)' });
      expect(valuesOf(FILE, '.lc-dl--sm.lc-dl--stacked:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row')).toEqual({ 'padding-block': 'var(--lc-space-2)' });
      expect(valuesOf(FILE, `${ROW}:not(.lc-dl__row--total, :last-child)`)).toEqual({ 'border-bottom': 'var(--_line)' });
      // A total's line lies on the line of the row before it, as in `rows`: one rule for both layouts.
      expect(rulesOf(FILE).flatMap(({ selectors }) => selectors).filter((selector) => selector.startsWith(`${ROW}.lc-dl__row--total`))).toEqual([]);
      const total = '.lc-dl:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row.lc-dl__row--total';
      expect(valuesOf(FILE, `${total}:not(:first-child)`)).toEqual({ 'margin-block-start': '-1px' });
    });

    it('rules: straight across a clickable row, whose corners are round', () => {
      const clickable = `${ROW}.lc-dl__row--clickable:not(.lc-dl__row--total, :last-child)`;
      expect(valuesOf(FILE, clickable)).toEqual({ 'border-bottom': '0', 'margin-block-end': '1px' });
      expect(valuesOf(FILE, `${clickable}::after`)).toMatchObject({ position: 'absolute', 'inset-inline': '0', bottom: '-1px', 'border-bottom': 'var(--_line)', 'pointer-events': 'none' });
    });

    it('rules: a stacked list without a separator keeps its rows', () => {
      const plain = rulesOf(FILE).filter(({ selectors }) => selectors.includes('.lc-dl--stacked .lc-dl__row'));
      expect(plain.map(({ body }) => body)).toEqual([{ 'flex-direction': 'column', 'align-items': 'stretch', gap: 'var(--lc-space-1)', 'padding-block': 'var(--lc-space-2)' }]);
      expect(rulesOf(FILE).flatMap(({ selectors }) => selectors).filter((selector) => selector.includes('sep-none'))).toEqual([]);
    });
  });
});
