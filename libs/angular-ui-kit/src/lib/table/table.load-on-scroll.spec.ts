import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { audit, violations } from '../../testing/axe-jsdom';
import { TableCellDirective } from './table-cell.directive';
import { TableRowLinkDirective } from './table-row-link.directive';
import { TableComponent, type SelectionChangeEvent, type TableColumn } from './table.component';

const rows = (count: number) => Array.from({ length: count }, (_, i) => ({ id: String(i + 1), number: `#${2001 + i}`, subject: `Request ${i + 1}` }));

@Component({
  imports: [TableComponent, TableCellDirective, TableRowLinkDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      caption="Requests"
      idKey="id"
      [columns]="columns"
      [data]="data()"
      [loadOnScroll]="on()"
      [paginate]="paginate()"
      [pageSize]="20"
      [(visibleRows)]="visible"
      [selectable]="true"
      [filterable]="filterable()"
      [footerRow]="footer()"
      [parentKey]="parentKey()"
      [visibleRowsLabel]="label()"
      (selectionChange)="selection = $event"
    >
      @if (links()) {
        <ng-template lcTableCell="subject" let-row><a lcTableRowLink [href]="'#' + row.id">{{ row.subject }}</a></ng-template>
      }
    </lc-table>
  `,
})
class HostComponent {
  readonly columns: TableColumn[] = [
    { key: 'number', label: 'Number', sortable: true },
    { key: 'subject', label: 'Subject' },
  ];
  readonly data = signal<Record<string, unknown>[]>(rows(50));
  readonly on = signal(true);
  readonly paginate = signal(false);
  readonly visible = signal<number | undefined>(undefined);
  readonly filterable = signal(false);
  readonly footer = signal<Record<string, unknown> | undefined>(undefined);
  readonly parentKey = signal<string | undefined>(undefined);
  readonly links = signal(true);
  readonly label = signal((visible: number, total: number) => `${visible} of ${total} rows`);
  selection?: SelectionChangeEvent;
}

/** The observers in use; `near()` reports the end of the rows as visible. */
let observers: { callback: IntersectionObserverCallback; target?: Element; options?: IntersectionObserverInit }[] = [];

/** Since 4.0: `loadOnScroll`, one list that goes on instead of pages. */
describe('lc-table that loads on scroll (4.0)', () => {
  const before = globalThis.IntersectionObserver;
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = (): HTMLElement => fixture.nativeElement;
  const body = () => [...el().querySelectorAll<HTMLElement>('tbody tr')];
  const status = () => el().querySelector('.lc-table-pagination--more [role="status"]')?.textContent?.trim();
  const button = () => el().querySelector<HTMLButtonElement>('.lc-table-pagination--more button');
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const near = async (isIntersecting = true) => {
    const last = observers[observers.length - 1];
    last.callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    await settle();
  };

  beforeEach(async () => {
    observers = [];
    globalThis.IntersectionObserver = class {
      private readonly entry: (typeof observers)[number];
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.entry = { callback, options };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.target = target;
      }
      disconnect() {
        observers = observers.filter((entry) => entry !== this.entry);
      }
    } as unknown as typeof IntersectionObserver;
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    await settle();
  });

  afterEach(() => {
    globalThis.IntersectionObserver = before;
  });

  it('starts with one step of rows, says how many there are and has no pager', () => {
    expect(body()).toHaveLength(20);
    expect(status()).toBe('20 of 50 rows');
    expect(button()?.textContent?.trim()).toBe('Load more');
    expect(el().querySelector('.lc-table-pagination__pager')).toBeNull();
  });

  it('adds a step whenever the end comes near, until all rows are there', async () => {
    expect(observers).toHaveLength(1);
    expect(observers[0].options?.rootMargin).toBe('0px 0px 600px 0px');
    await near(false);
    expect(body()).toHaveLength(20);
    await near();
    expect(body()).toHaveLength(40);
    expect(host.visible()).toBe(40);
    // A new observer reports again if the end is still near.
    expect(observers).toHaveLength(1);
    await near();
    expect(body()).toHaveLength(50);
    expect(status()).toBe('50 of 50 rows');
    expect(button()).toBeNull();
    expect(observers).toHaveLength(0);
  });

  it('keeps the rows that are there, so the focus and the reading place stay', async () => {
    const first = body()[0];
    await near();
    expect(body()[0]).toBe(first);
  });

  it('adds a step by the button and goes on at the first new row', async () => {
    document.body.appendChild(el());
    button()?.click();
    await settle();
    expect(body()).toHaveLength(40);
    expect(document.activeElement).toBe(body()[20].querySelector('a'));
    host.links.set(false);
    await settle();
    button()?.click();
    await settle();
    expect(document.activeElement).toBe(body()[40]);
  });

  it('opens at the number of rows the page kept', async () => {
    host.visible.set(45);
    await settle();
    expect(body()).toHaveLength(45);
    host.visible.set(5);
    await settle();
    expect(body()).toHaveLength(20);
  });

  it('starts over when the table sorts or filters, not when a row changes', async () => {
    await near();
    host.data.update((all) => all.map((row) => (row['id'] === '3' ? { ...row, subject: 'Changed' } : row)));
    await settle();
    expect(body()).toHaveLength(40);
    el().querySelector<HTMLElement>('th.sortable')?.click();
    await settle();
    expect(body()).toHaveLength(20);
    expect(host.visible()).toBeUndefined();
  });

  it('names the full length and the place of each row', async () => {
    const table = () => el().querySelector('table') as HTMLTableElement;
    expect(table().getAttribute('aria-rowcount')).toBe('51');
    expect(body()[0].getAttribute('aria-rowindex')).toBe('2');
    host.filterable.set(true);
    host.footer.set({ number: 'Total' });
    await settle();
    expect(table().getAttribute('aria-rowcount')).toBe('53');
    expect(body()[19].getAttribute('aria-rowindex')).toBe('22');
    expect(el().querySelector('tfoot tr')?.getAttribute('aria-rowindex')).toBe('53');
  });

  it('selects the shown rows only', async () => {
    el().querySelector<HTMLInputElement>('thead .lc-table__checkbox')?.click();
    await settle();
    expect(host.selection?.selected).toHaveLength(20);
    await near();
    const all = el().querySelector<HTMLInputElement>('thead .lc-table__checkbox') as HTMLInputElement;
    expect(all.checked).toBe(false);
    expect(all.indeterminate).toBe(true);
  });

  it('counts the root rows of a tree and leaves its roles alone', async () => {
    host.data.set(rows(30).flatMap((row) => [row, { id: `${row.id}-1`, number: '', subject: 'Part', parent: row.id }]));
    host.parentKey.set('parent');
    await settle();
    expect(status()).toBe('20 of 30 rows');
    expect(body()).toHaveLength(40);
    expect(el().querySelector('table')?.hasAttribute('aria-rowcount')).toBe(false);
  });

  it('wins over pages, and off everything is as before', async () => {
    host.paginate.set(true);
    await settle();
    expect(el().querySelector('.lc-table-pagination__pager')).toBeNull();
    host.on.set(false);
    await settle();
    expect(el().querySelector('.lc-table-pagination__pager')).not.toBeNull();
    expect(el().querySelector('.lc-table-pagination--more')).toBeNull();
    expect(el().querySelector('table')?.hasAttribute('aria-rowcount')).toBe(false);
    expect(body()[0].hasAttribute('aria-rowindex')).toBe(false);
  });

  it('takes its texts from the page and has no axe violation', async () => {
    host.label.set((visible, total) => `${visible} von ${total} Anfragen`);
    await settle();
    expect(status()).toBe('20 von 50 Anfragen');
    expect(violations(await audit(el()))).toEqual([]);
  });
});
