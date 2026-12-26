import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { audit, violations } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { TableComponent, type TableColumn } from './table.component';

const TABLE = 'table/table.component.scss';
const COLUMNS: TableColumn[] = [
  { key: 'number', label: 'No.', sticky: 'start' },
  { key: 'name', label: 'Cost centre', cellStyle: { fontWeight: '600' } },
  { key: 'spent', label: 'Spent', align: 'end' },
];
const DATA = [
  { id: '4711', number: '4711', name: 'Garden care', spent: '18,240 €', parent: null },
  { id: '4712', number: '4712', name: 'Irrigation', spent: '6,310 €', parent: '4711' },
];

@Component({
  imports: [TableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      caption="Cost centres"
      idKey="id"
      [columns]="columns()"
      [data]="data"
      [rowHeaderKey]="key()"
      [treeColumn]="tree() ? 'name' : undefined"
      [parentKey]="tree() ? 'parent' : undefined"
      [editable]="editable()"
      [footerRow]="footer"
    />
  `,
})
class HostComponent {
  readonly columns = signal<TableColumn[]>(COLUMNS);
  readonly data = DATA;
  readonly key = signal<string | undefined>(undefined);
  readonly tree = signal(false);
  readonly editable = signal(false);
  readonly footer = { number: 'Total', spent: '24,550 €' };
}

/** Since 4.1: `rowHeaderKey`, the column whose cells name their row (WCAG 1.3.1). */
describe('TableComponent.rowHeaderKey (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const root = (): HTMLElement => fixture.nativeElement;
  const headers = () => Array.from(root().querySelectorAll<HTMLElement>('tbody th'));

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });
  const set = (change: () => void) => {
    change();
    fixture.detectChanges();
  };

  it('has no row header without the input, nor for a key that is no column', () => {
    expect(headers()).toEqual([]);
    set(() => host.key.set('missing'));
    expect(headers()).toEqual([]);
  });

  it('makes the cells of the column th scope="row", one per row', () => {
    set(() => host.key.set('name'));
    expect(headers().map((th) => [th.getAttribute('scope'), th.getAttribute('role'), th.textContent?.trim()])).toEqual([
      ['row', null, 'Garden care'],
      ['row', null, 'Irrigation'],
    ]);
    expect(headers().every((th) => (th.closest('tr') as HTMLElement).querySelectorAll('td').length === 2)).toBe(true);
  });

  it('changes the element alone: the classes, the styles and the content stay', () => {
    const cells = () => Array.from(root().querySelectorAll<HTMLElement>('tbody tr > *')).map((cell) => [cell.className, cell.getAttribute('style'), cell.innerHTML]);
    for (const key of ['number', 'name', 'spent']) {
      set(() => host.key.set(undefined));
      const before = cells();
      set(() => host.key.set(key));
      expect(headers()).toHaveLength(2);
      expect(cells()).toEqual(before);
    }
  });

  it('is a rowheader where the table names its roles itself: as a tree and as a phone list', () => {
    const roles = () => Array.from(root().querySelectorAll<HTMLElement>('tbody tr:first-child > *')).map((cell) => cell.getAttribute('role'));
    set(() => host.key.set('name'));
    set(() => host.tree.set(true));
    expect(roles()).toEqual(['gridcell', 'rowheader', 'gridcell']);
    set(() => {
      host.tree.set(false);
      host.columns.set(COLUMNS.map((column) => (column.key === 'name' ? { ...column, phone: 'title' } : column)));
    });
    expect(roles()).toEqual(['cell', 'rowheader', 'cell']);
  });

  it('is edited by a double click like the other cells', () => {
    set(() => host.key.set('name'));
    set(() => host.editable.set(true));
    headers()[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    fixture.detectChanges();
    expect(headers()[0].querySelector<HTMLInputElement>('input')?.value).toBe('Garden care');
  });

  it('axe passes: flat, as a tree and as a phone list', async () => {
    set(() => host.key.set('name'));
    expect(violations(await audit(root()))).toEqual([]);
    set(() => host.tree.set(true));
    expect(violations(await audit(root()))).toEqual([]);
    set(() => {
      host.tree.set(false);
      host.columns.set(COLUMNS.map((column) => (column.key === 'name' ? { ...column, phone: 'title' } : column)));
    });
    expect(violations(await audit(root()))).toEqual([]);
  });

  it('every rule of a body cell holds for the th too, and the weight and the alignment of a th go', () => {
    const onlyTd = rulesOf(TABLE).flatMap(({ selectors }) => selectors.filter((selector) => /tbody tr (?:> )?td/.test(selector)));
    // The one cell of an empty table is never a header.
    expect([...new Set(onlyTd)]).toEqual(['.lc-table--phone-list tbody tr td.lc-table__empty']);
    expect(valuesOf(TABLE, ':where(.lc-table tbody tr th)')).toEqual({ 'font-weight': 'inherit', 'text-align': 'inherit' });
  });
});
