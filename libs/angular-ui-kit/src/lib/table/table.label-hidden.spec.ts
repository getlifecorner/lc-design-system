import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computeAccessibleName } from 'dom-accessibility-api';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, axe, outcome, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { TableCellDirective } from './table-cell.directive';
import { TableHeadDirective } from './table-head.directive';
import { TableComponent, type SortEvent, type TableColumn } from './table.component';

/**
 * 4.1: `TableColumn.labelHidden`, a column whose cells say what they are (a button, a
 * link, an icon). jsdom has no layout: the classes, the names and the compiled CSS are
 * pinned here, the widths and the place of the arrow are measured in the story.
 */
const COLUMNS: TableColumn[] = [
  { key: 'number', label: 'Invoice', phone: 'title' },
  { key: 'customer', label: 'Customer', phone: 'meta' },
  { key: 'amount', label: 'Amount', align: 'end', phone: 'detail' },
  { key: 'attachment', label: 'Attachment', sortable: true, width: '56px' },
];
const DATA = [
  { number: 'INV-2026-0408', customer: 'Halmgrund Housing', amount: '€38,400.00', attachment: 'Delivery note' },
  { number: 'INV-2026-0409', customer: 'Tannlicht Cinema', amount: '€1,240.50', attachment: '' },
];

@Component({
  imports: [TableComponent, TableCellDirective, TableHeadDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div lang="en">
      <lc-table caption="Open invoices" [columns]="columns()" [data]="data" [responsive]="true" (sortChange)="sorts.push($event)">
        @if (extra(); as key) {
          <ng-template [lcTableHead]="key"><span class="extra">2026</span></ng-template>
        }
      </lc-table>
    </div>
  `,
})
class HostComponent {
  readonly columns = signal<TableColumn[]>(COLUMNS);
  readonly extra = signal<string | null>(null);
  readonly data = DATA;
  readonly sorts: SortEvent[] = [];
}

describe('lc-table labelHidden (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = (): HTMLElement => fixture.nativeElement;
  const heads = () => [...el().querySelectorAll('thead tr:last-child th')] as HTMLTableCellElement[];
  const head = (label: string) => heads().find((th) => th.textContent?.includes(label)) as HTMLTableCellElement;
  /** Sorted: Angular adds the classes of a binding in its own order. */
  const classes = (th: Element) => [...th.classList].sort().join(' ');
  /** The rendered nodes of an element, Angular's comment anchors aside. */
  const nodes = (parent: Element) =>
    [...parent.childNodes].filter((n) => n.nodeType !== Node.COMMENT_NODE).map((n) => [n.nodeName, n.textContent]);
  const css = compile(resolve(__dirname, 'table.component.scss')).css.replace(/\s+/g, ' ');

  /** The columns with one of them changed. */
  function change(key: string, change: Partial<TableColumn>, columns = COLUMNS): TableColumn[] {
    return columns.map((column) => (column.key === key ? { ...column, ...change } : column));
  }

  function show(columns: TableColumn[], extra: string | null = null): void {
    host.columns.set(columns);
    host.extra.set(extra);
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('without the option', () => {
    const markup = () => heads().map((th) => th.outerHTML.replace(/<!--[\s\S]*?-->/g, ''));

    it('keeps the text, the classes and the children of 4.0', () => {
      expect(heads().map(classes)).toEqual([
        'lc-table__cell--phone-title',
        'lc-table__cell--phone-meta',
        'lc-table__cell--end lc-table__cell--phone-detail',
        'lc-table__cell--phone-hidden sortable',
      ]);
      expect(heads().map(nodes)).toEqual([[['#text', ' Invoice ']], [['#text', ' Customer ']], [['SPAN', 'Amount']], [['#text', ' Attachment ']]]);
      expect(nodes(heads()[2].firstElementChild as Element)).toEqual([['#text', 'Amount']]);
      expect(el().querySelector('.lc-table__sr-only, .lc-table__sort-idle, .lc-table__cell--label-hidden')).toBeNull();
    });

    it('shows no sign on a sortable head that isn’t sorted, and the arrow right after the label once it is', () => {
      head('Attachment').click();
      fixture.detectChanges();
      expect(nodes(head('Attachment'))).toEqual([
        ['#text', ' Attachment '],
        ['SPAN', ' ↑ '],
      ]);
    });

    it('renders `false` like no value, in both branches of the head', () => {
      const before = markup();
      show(COLUMNS.map((column) => ({ ...column, labelHidden: false })));
      expect(markup()).toEqual(before);
      show(COLUMNS, 'customer');
      const extra = markup();
      show(COLUMNS.map((column) => ({ ...column, labelHidden: false })), 'customer');
      expect(markup()).toEqual(extra);
    });
  });

  it('hides the label and keeps it as the name of the column, from text and not from aria-label', () => {
    show(change('customer', { labelHidden: true, tooltip: 'Who pays', width: '56px', cssClass: 'page-col' }));
    const th = head('Customer');
    expect(nodes(th)).toEqual([['SPAN', 'Customer']]);
    expect(th.firstElementChild?.className).toBe('lc-table__sr-only');
    expect(classes(th)).toBe('lc-table__cell--label-hidden lc-table__cell--phone-meta page-col');
    expect(th.hasAttribute('aria-label')).toBe(false);
    expect(computeAccessibleName(th)).toBe('Customer');
    // what the head had before stays
    expect([th.getAttribute('scope'), th.style.width, th.title, th.getAttribute('tabindex')]).toEqual(['col', '56px', 'Who pays', null]);
    // the cells and the other heads are the same
    expect(el().querySelectorAll('td.lc-table__cell--label-hidden')).toHaveLength(0);
    expect(nodes(head('Invoice'))).toEqual([['#text', ' Invoice ']]);
  });

  it('passes axe, `empty-table-header` included (best practice)', async () => {
    show(COLUMNS.map((column) => ({ ...column, labelHidden: column.key !== 'number' })));
    expect(violations(await audit(el()))).toEqual([]);
    expect(outcome(await axe.run(el(), { runOnly: ['empty-table-header'] }), 'empty-table-header')).toBe('pass');
  });

  it('follows the column: the label comes back with the option off', () => {
    show(change('customer', { labelHidden: true }));
    show(COLUMNS);
    expect(head('Customer').className).toBe('lc-table__cell--phone-meta');
    expect(nodes(head('Customer'))).toEqual([['#text', ' Customer ']]);
  });

  describe('sortable', () => {
    const idle = () => head('Attachment').querySelector('.lc-table__sort-idle');

    beforeEach(() => show(change('attachment', { labelHidden: true })));

    it('shows a quiet ↕ while the column isn’t sorted, for the eye only', () => {
      const th = head('Attachment');
      expect(idle()?.textContent).toBe('↕\uFE0E');
      expect(idle()?.getAttribute('aria-hidden')).toBe('true');
      expect(idle()?.classList).toContain('sort-indicator');
      expect(computeAccessibleName(th)).toBe('Attachment');
      expect([th.getAttribute('tabindex'), th.getAttribute('aria-sort')]).toEqual(['0', null]);
    });

    it('a click sorts: the arrow with its text takes the place of ↕', () => {
      const th = head('Attachment');
      th.click();
      fixture.detectChanges();
      expect(idle()).toBeNull();
      expect(th.querySelector('.sort-indicator')?.textContent).toBe(' ↑ ');
      expect(th.querySelector('.sort-indicator')?.getAttribute('aria-label')).toBe('sorted ascending');
      expect(th.getAttribute('aria-sort')).toBe('ascending');
      expect(classes(th)).toBe('lc-table__cell--label-hidden lc-table__cell--phone-hidden sortable sorted-asc');
      th.click();
      fixture.detectChanges();
      expect(th.querySelector('.sort-indicator')?.textContent).toBe(' ↓ ');
      expect(host.sorts).toEqual([
        { column: 'attachment', direction: 'asc' },
        { column: 'attachment', direction: 'desc' },
      ]);
    });

    it('Enter and Space sort as well', () => {
      const th = head('Attachment');
      for (const key of ['Enter', ' ']) th.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
      expect(host.sorts.map((sort) => sort.direction)).toEqual(['asc', 'desc']);
    });

    it('sorting by another column brings ↕ back', () => {
      show(change('number', { sortable: true }, change('attachment', { labelHidden: true })));
      head('Attachment').click();
      head('Invoice').click();
      fixture.detectChanges();
      expect(idle()).not.toBeNull();
      expect(head('Invoice').querySelector('.sort-indicator')?.textContent).toBe(' ↑ ');
    });
  });

  it("align: 'end' keeps the label box, without white space between the label and the sign", () => {
    show(change('amount', { labelHidden: true, sortable: true }));
    const th = head('Amount');
    const box = th.querySelector('.lc-table__sort-label') as HTMLElement;
    expect(classes(th)).toBe('lc-table__cell--end lc-table__cell--label-hidden lc-table__cell--phone-detail sortable');
    expect(nodes(box)).toEqual([
      ['SPAN', 'Amount'],
      ['SPAN', '↕\uFE0E'],
    ]);
    th.click();
    fixture.detectChanges();
    expect(nodes(box)).toEqual([
      ['SPAN', 'Amount'],
      ['SPAN', ' ↑ '],
    ]);
  });

  it("sticky: 'start' stays sticky: its rule outweighs the hidden label's box", () => {
    show(change('number', { labelHidden: true, sticky: 'start', phone: undefined }, COLUMNS.map((column) => ({ ...column, phone: undefined }))));
    const th = head('Invoice');
    expect(th.classList).toContain('lc-table__cell--sticky');
    expect(th.classList).toContain('lc-table__cell--label-hidden');
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    try {
      expect(getComputedStyle(th).position).toBe('sticky');
      expect(getComputedStyle(th.querySelector('.lc-table__sr-only') as HTMLElement).position).toBe('absolute');
    } finally {
      style.remove();
    }
  });

  it('hideBelow takes the head away with its hidden label', () => {
    show(change('customer', { labelHidden: true, hideBelow: 'sm' }));
    expect(head('Customer').classList).toContain('lc-table__cell--hide-sm');
    expect(valuesOf('table/table.component.scss', '.lc-table:not(.lc-table--phone-list) .lc-table__cell--hide-sm', /width < 560px/)['display']).toBe('none');
  });

  it('lcTableHead stands under a hidden label, which keeps the height of its line', () => {
    show(change('attachment', { labelHidden: true }), 'attachment');
    const th = head('Attachment');
    expect(nodes(th)).toEqual([
      ['SPAN', 'Attachment↕\uFE0E'],
      ['DIV', '2026'],
    ]);
    expect(css).toContain('.lc-table__cell--label-hidden .lc-table__sort-label { min-height: 1lh; vertical-align: top; }');
  });

  it('the phone list says the label once, before the value, and shows only the value', () => {
    const text = () => (el().querySelector('tbody tr') as HTMLElement).textContent?.replace(/\s+/g, ' ').trim();
    const before = text();
    expect(before).toBe('INV-2026-0408 Customer: Halmgrund Housing Amount: €38,400.00 Delivery note');
    show(COLUMNS.map((column) => ({ ...column, labelHidden: true })));
    expect(text()).toBe(before);
    // clipped for every column since 4.0
    expect(valuesOf('table/table.component.scss', '.lc-table--phone-list .lc-table__phone-label', /width < 560px/)['clip']).toBe('rect(0, 0, 0, 0)');
  });

  it('the head is the box of the hidden label, and ↕ has the third ink over the arrow’s colour', () => {
    expect(css).toContain('.lc-table__cell--label-hidden { position: relative; }');
    // Same weight as the arrow's rule: it has to come later.
    const colors = rulesOf('table/table.component.scss').filter((rule) => rule.selectors.some((s) => /^\.lc-table thead tr th\.sortable \.(sort-indicator|lc-table__sort-idle)$/.test(s)) && rule.body['color']);
    expect(colors.map((rule) => [rule.selectors[0].split(' .').at(-1), rule.body['color']])).toEqual([
      ['sort-indicator', 'var(--lc-mark)'],
      ['lc-table__sort-idle', 'var(--lc-ink-3)'],
    ]);
  });
});
