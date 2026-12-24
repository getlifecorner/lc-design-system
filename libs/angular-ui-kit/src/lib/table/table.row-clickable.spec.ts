import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableComponent, type TableColumn } from './table.component';

/**
 * 4.0: `rowClickable` (rows that take a click), the footer bar (`TableColumnBar.footer`)
 * and `focusRow()`.
 */
const columns: TableColumn[] = [
  { key: 'name', label: 'Task' },
  { key: 'amount', label: 'Amount', align: 'end', bar: { footer: true } },
];
const data = [
  { id: 'a', name: 'Open', amount: 40, open: true },
  { id: 'b', name: 'Closed', amount: 80, open: false },
  { id: 'c', name: 'Open too', amount: 20, open: true },
];

@Component({
  standalone: true,
  imports: [TableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      idKey="id"
      [columns]="columns"
      [data]="data"
      [clickable]="true"
      [rowClickable]="isOpen"
      [treeColumn]="treeColumn"
      [parentKey]="treeColumn ? 'parent' : undefined"
      [footerRow]="footer"
      (rowClick)="clicks.push($event)"
    />
  `,
})
class HostComponent {
  readonly table = viewChild.required(TableComponent);
  columns = columns;
  data: Record<string, unknown>[] = data;
  isOpen = (row: Record<string, unknown>) => row['open'] === true;
  treeColumn: string | undefined;
  footer: Record<string, unknown> | undefined = { name: 'Total', amount: 140 };
  clicks: unknown[] = [];
}

describe('TableComponent rowClickable, footer bar and focusRow (4.0)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  });

  const rows = () => Array.from(root.querySelectorAll<HTMLElement>('tbody tr'));

  it('gives only the rows that take a click a pointer, a tab stop and the hover class', () => {
    const [open, closed, openToo] = rows();
    expect(open.classList).toContain('lc-table__row--pointer');
    expect(closed.classList).not.toContain('lc-table__row--pointer');
    expect(open.getAttribute('tabindex')).toBe('0');
    expect(closed.getAttribute('tabindex')).toBeNull();
    expect(openToo.getAttribute('tabindex')).toBe('0');
  });

  it('emits rowClick for a clickable row, by click and by key, and never for the other', () => {
    const [open, closed] = rows();
    closed.click();
    closed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(fixture.componentInstance.clicks).toEqual([]);
    open.click();
    open.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(fixture.componentInstance.clicks).toEqual([data[0], data[0]]);
  });

  it('draws the footer bar only with bar.footer, on the rows scale; a total beyond it runs on', () => {
    const cells = Array.from(root.querySelectorAll<HTMLElement>('tfoot td'));
    expect(cells.length).toBe(1);
    const bar = root.querySelector('tfoot .lc-table__bar-cell');
    expect(bar).not.toBeNull();
    // 140 is beyond the longest row (80): the bar is marked as running on.
    expect(bar?.classList).toContain('lc-table__bar-cell--over');
    expect(root.querySelector('tbody .lc-table__bar-cell--over')).toBeNull();
  });

  it('focusRow() focuses the row and leaves an unknown id alone', () => {
    const table = fixture.componentInstance.table();
    expect(() => table.focusRow('missing')).not.toThrow();
    expect(() => table.focusRow('')).not.toThrow();
    table.focusRow('c');
    expect(document.activeElement).toBe(rows()[2]);
  });

  it('keeps the roving tab stop of tree mode on a row that takes a click', () => {
    const tree = TestBed.createComponent(HostComponent);
    tree.componentInstance.data = [
      { id: 'p', name: 'Parent', amount: 10, open: false, parent: null },
      { id: 'q', name: 'Child', amount: 10, open: true, parent: 'p' },
    ];
    tree.componentInstance.treeColumn = 'name';
    tree.componentInstance.footer = undefined;
    tree.detectChanges();
    const [parent, child] = Array.from(tree.nativeElement.querySelectorAll('tbody tr')) as HTMLElement[];
    expect(parent.getAttribute('tabindex')).toBe('-1');
    expect(child.getAttribute('tabindex')).toBe('0');
  });
});
