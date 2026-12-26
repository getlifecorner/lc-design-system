import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableCellDirective } from './table-cell.directive';
import { TableRowLinkDirective } from './table-row-link.directive';
import { TableComponent, type TableColumn } from './table.component';

const columns: TableColumn[] = [
  { key: 'task', label: 'Task' },
  { key: 'due', label: 'Due' },
];
const data = [
  { id: 'a', task: 'Order the grow lights', due: '12 Jan', link: false },
  { id: 'b', task: 'Check the irrigation', due: '14 Jan', link: false },
  { id: 'c', task: 'Plan the raised beds', due: '19 Jan', link: true },
];

@Component({
  imports: [TableComponent, TableCellDirective, TableRowLinkDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table idKey="id" [columns]="columns" [data]="data()" [clickable]="clickable()">
      <ng-template lcTableCell="task" let-row>
        @if (row.link) {
          <a lcTableRowLink [href]="'#' + row.id">{{ row.task }}</a>
        } @else {
          {{ row.task }}
        }
      </ng-template>
    </lc-table>
  `,
})
class HostComponent {
  readonly table = viewChild.required(TableComponent);
  readonly columns = columns;
  readonly data = signal<Record<string, unknown>[]>(data);
  readonly clickable = signal(false);
}

/**
 * Since 4.1: `focusRow()` reaches a row that isn't clickable too, for example the one a page
 * has just added. The ring needs a browser: it is measured in the story `focus-a-plain-row`.
 */
describe('TableComponent.focusRow on a plain row (4.1)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let focus: jest.SpyInstance;
  const rows = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('tbody tr'));
  const stops = () => rows().map((row) => row.getAttribute('tabindex'));

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    focus = jest.spyOn(HTMLElement.prototype, 'focus');
  });
  afterEach(() => focus.mockRestore());

  it('gives the row the focus, and only that row a tabindex, which is no tab stop', () => {
    expect(stops()).toEqual([null, null, null]);
    fixture.componentInstance.table().focusRow('b');
    expect(document.activeElement).toBe(rows()[1]);
    expect(stops()).toEqual([null, '-1', null]);
  });

  it('asks for the ring, also after a click', () => {
    for (const id of ['a', 'c']) fixture.componentInstance.table().focusRow(id);
    expect(focus.mock.calls).toEqual([[{ focusVisible: true }], [{ focusVisible: true }]]);
    expect(focus.mock.contexts).toEqual([rows()[0], rows()[2].querySelector('a')]);
  });

  it('takes the link of a row that has one and leaves the row as it is', () => {
    fixture.componentInstance.table().focusRow('c');
    expect(document.activeElement).toBe(rows()[2].querySelector('a'));
    expect(stops()).toEqual([null, null, null]);
  });

  it('leaves the tab stops of a clickable table alone', () => {
    fixture.componentInstance.clickable.set(true);
    fixture.detectChanges();
    const before = stops();
    expect(before).toEqual(['0', '0', '0']);
    fixture.componentInstance.table().focusRow('a');
    expect(document.activeElement).toBe(rows()[0]);
    expect(stops()).toEqual(before);
  });

  it('changes nothing for a row that is not there', () => {
    const active = document.activeElement;
    for (const id of ['missing', '']) fixture.componentInstance.table().focusRow(id);
    expect(document.activeElement).toBe(active);
    expect(stops()).toEqual([null, null, null]);
  });
});
