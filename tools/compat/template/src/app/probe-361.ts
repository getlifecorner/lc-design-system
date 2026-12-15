import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { MonthGridComponent, type MonthGridMonth, type MonthGridStateLabels } from '@lifecorner/angular-ui-kit/month-grid';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';
import { ToolbarComponent } from '@lifecorner/angular-ui-kit/toolbar';

/**
 * 3.61 (request 085), rendered on the server (AC-30, AC-44):
 * - ST-2 (AC-28 to AC-30): `lc-month-grid` with all twelve month buttons,
 *   their names and the single Tab stop in the HTML, German month names.
 * - AC-4: `currentRowKey` on `lc-table` marks one row `aria-current="true"`.
 * - AC-8/9: `asideFill` on `lc-app-page`, its class and sticky rule before JS.
 * - AC-17: `inset=false` on a transparent `lc-toolbar`, the flush class.
 * - AC-37: stacked built-in actions put the primary first in the DOM.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-361',
  imports: [AppPageComponent, MonthGridComponent, NextStepCardComponent, TableComponent, ToolbarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="compat-month-361" lang="de">
      <lc-month-grid [year]="2026" [months]="months" [stateLabels]="german" ariaLabel="Kontoauszüge 2026" />
    </div>
    <div id="compat-table-361" lang="de">
      <lc-table [columns]="columns" [data]="rows" idKey="key" currentRowKey="100620" caption="Auszüge" />
    </div>
    <lc-app-page id="compat-page-361" mainId="compat-main-361" [asideFill]="true" asideAriaLabel="Assistent">
      <p>Datenlandkarte</p>
      <div page-aside><p>Assistent</p></div>
    </lc-app-page>
    <div id="compat-toolbar-361" lang="de">
      <lc-toolbar [inset]="false"><button type="button">Filtern</button></lc-toolbar>
    </div>
    <div id="compat-nsc-361" lang="de">
      <lc-next-step-card cardTitle="Auszug hochladen" actionsLayout="stacked" primaryLabel="Hochladen" secondaryLabel="Später" />
    </div>
  `,
})
export class Probe361 {
  protected readonly german: MonthGridStateLabels = { covered: 'vorhanden', missing: 'fehlt', before: 'vor dem ersten Auszug' };
  protected readonly months: MonthGridMonth[] = [
    { state: 'before' },
    { state: 'missing' },
    { state: 'covered', label: '2 Auszüge' },
  ];
  protected readonly columns: TableColumn[] = [
    { key: 'month', label: 'Monat' },
    { key: 'count', label: 'Auszüge' },
  ];
  protected readonly rows = [
    { key: '100520', month: 'Mai', count: 1 },
    { key: '100620', month: 'Juni', count: 2 },
  ];
}
