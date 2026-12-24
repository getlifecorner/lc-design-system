import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableCellDirective } from './table-cell.directive';
import { TableRowLinkDirective } from './table-row-link.directive';
import { TableComponent, type TableColumn } from './table.component';

/**
 * Since 4.0: `lcTableRowLink` in tree mode. Only some rows carry the link (here
 * the leaves); the group rows keep the row's own focus and click.
 */
const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'value', label: 'Value', align: 'end' },
];
const DATA = [
  { id: 'g', parentId: '', kind: 'group', name: 'Group', value: '—' },
  { id: 'a', parentId: 'g', kind: 'item', name: 'Item A', value: '1' },
  { id: 'b', parentId: 'g', kind: 'item', name: 'Item B', value: '2' },
];

@Component({
  imports: [TableComponent, TableCellDirective, TableRowLinkDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-table
      [columns]="columns"
      [data]="data"
      idKey="id"
      parentKey="parentId"
      treeColumn="name"
      [clickable]="true"
      (rowClick)="clicked.set($event.id)"
    >
      <ng-template lcTableCell="name" let-row>
        @if (row.kind === 'item') {
          <a lcTableRowLink [href]="'#' + row.id">{{ row.name }}</a>
        } @else {
          <span>{{ row.name }}</span>
        }
      </ng-template>
    </lc-table>
  `,
})
class TreeHostComponent {
  readonly columns = COLUMNS;
  readonly data = DATA;
  readonly clicked = signal<string | null>(null);
}

describe('TableComponent row links in tree mode', () => {
  let fixture: ComponentFixture<TreeHostComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TreeHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(TreeHostComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  function rows(): HTMLElement[] {
    return Array.from(el.querySelectorAll<HTMLElement>('tbody > tr'));
  }

  it('gives a link to the leaves only; the group row has none and no link class', () => {
    const [group, a, b] = rows();
    expect(group.querySelector('.lc-table__row-link')).toBeNull();
    expect(a.querySelector('.lc-table__row-link')?.textContent?.trim()).toBe('Item A');
    expect(b.querySelector('.lc-table__row-link')).not.toBeNull();
  });

  it('a click on a group row toggles it and emits rowClick; the leaves emit it too', () => {
    const [group, a] = rows();
    group.querySelector<HTMLElement>('td')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.clicked()).toBe('g');
    expect(rows().length).toBe(3);
    a.querySelector<HTMLElement>('td')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.clicked()).toBe('a');
  });

  it('focusRow puts the focus on the link of a leaf and on the row of a group', () => {
    const table = fixture.debugElement.children[0].componentInstance as TableComponent;
    table.focusRow('a');
    expect(document.activeElement?.textContent?.trim()).toBe('Item A');
    table.focusRow('g');
    expect(document.activeElement?.tagName).toBe('TR');
  });
});
