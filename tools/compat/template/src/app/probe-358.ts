import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TableComponent, type TableAction, type TableColumn } from '@lifecorner/angular-ui-kit/table';

/**
 * 3.58 (request 079, finance-intelligence quellen-2026-12-08 row 1, AC-15),
 * rendered on the server: a row action that is loading on first render is
 * busy in the HTML (`aria-busy`, `aria-disabled`, no native `disabled`), with
 * its content wrapped and kept under the spinner, so hydration shifts nothing.
 * Secondary entry only.
 */
@Component({
  selector: 'lc-compat-358',
  imports: [TableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-table-358" lang="de">
      <lc-table caption="Quellen" [columns]="columns" [data]="rows" [actions]="actions" idKey="id" actionsLabel="Aktionen" actionsAlign="end" />
    </div>
  `,
})
export class Probe358 {
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Quelle' },
    { key: 'status', label: 'Status' },
  ];
  protected readonly rows = [
    { id: 'plan', name: 'Plan', status: 'Läuft' },
    { id: 'ist', name: 'Ist', status: 'Bereit' },
  ];
  protected readonly actions: TableAction[] = [
    {
      key: 'upload',
      label: 'Hochladen',
      icon: 'upload',
      ariaLabel: (row) => `Hochladen: ${row['name']}`,
      loading: (row) => row['id'] === 'plan',
    },
  ];
}
