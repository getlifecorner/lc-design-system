import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPageComponent, AppShellComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AssignmentComponent, type AssignmentItem, type AssignmentSlot, type AssignmentValue } from '@lifecorner/angular-ui-kit/assignment';
import { BarChartComponent, type BarChartItem } from '@lifecorner/angular-ui-kit/bar-chart';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { TableCellDirective, TableComponent, TableHeadDirective, type TableColumn } from '@lifecorner/angular-ui-kit/table';
import { TargetBarComponent } from '@lifecorner/angular-ui-kit/target-bar';
import { TermBandComponent, TermScaleComponent } from '@lifecorner/angular-ui-kit/term-band';

/**
 * 3.65 (request 090), rendered on the server (AC-58, AC-91):
 * - the shell: `horizonPlacement="top"`, the sidenav's bottom slot and
 *   `itemSize="sm"`, `lc-app-page columns` with two `page-column`s,
 *   `title-compact`, `lc-next-step-card layout="row"`, `footerLayout="equal-inline"`.
 * - `lc-assignment`: every slot with its select before JS.
 * - the table: the sticky first column, a `bar` column, a head template with
 *   the term scale and a cell with the term band.
 * - `lc-target-bar` and the ticks of `lc-bar-chart`.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-365',
  imports: [
    AppPageComponent, AppShellComponent, AssignmentComponent, BarChartComponent, ButtonComponent, CardComponent,
    NextStepCardComponent, PageHeaderComponent, SidenavComponent, TableCellDirective, TableComponent, TableHeadDirective,
    TargetBarComponent, TermBandComponent, TermScaleComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-shell id="compat-shell-365" lang="de" navPlacement="full-height" [horizon]="true" horizonPlacement="top">
      <lc-sidenav shell-nav [items]="nav" mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0" itemSize="sm" ariaLabel="Bereiche">
        <div sidenav-bottom><button type="button">Konto von Marlene Lindqvist</button></div>
      </lc-sidenav>
      <lc-app-page id="compat-page-365" mainId="compat-main-365" columns="main-side">
        <lc-page-header title="Dachgarten" size="title-compact" [level]="2" />
        <div page-column>
          <lc-next-step-card layout="row" variant="soft" cardTitle="Lieferscheine prüfen" message="Zwei sind neu." primaryLabel="Prüfen" />
        </div>
        <div page-column>
          <lc-card title="Ortstermin" footerLayout="equal-inline">
            Dienstag, 24. November
            <div card-footer>
              <lc-button variant="outline" size="lg" [fullWidth]="true">Passt</lc-button>
              <lc-button variant="outline" size="lg" [fullWidth]="true">Anderer Termin</lc-button>
            </div>
          </lc-card>
        </div>
      </lc-app-page>
    </lc-app-shell>
    <div id="compat-assignment-365" lang="de">
      <lc-assignment [slots]="slots" [items]="items" [value]="value" poolLabel="Spalten" slotsLabel="Felder" />
    </div>
    <div id="compat-table-365" lang="de">
      <lc-table [columns]="columns" [data]="rows" idKey="key" caption="Kostenstellen">
        <ng-template lcTableHead="term"><lc-term-scale scaleStart="2026-10-01" scaleEnd="2028-03-31" today="2026-11-17" locale="de-DE" /></ng-template>
        <ng-template lcTableCell="term" let-row>
          <lc-term-band scaleStart="2026-10-01" scaleEnd="2028-03-31" [start]="row.start" [end]="row.end" today="2026-11-17" locale="en-GB" />
        </ng-template>
      </lc-table>
    </div>
    <div id="compat-bars-365" lang="de">
      <lc-target-bar [value]="60" [forecast]="104" [target]="100" valueLabel="Ist" forecastLabel="Prognose" targetLabel="Budget" />
      <lc-bar-chart [data]="months" labelLayout="thin" chartLabel="Balkendiagramm" targetLabel="Plan" noValueLabel="kein Wert" />
    </div>
  `,
})
export class Probe365 {
  protected readonly nav: NavigationItem[] = [
    { id: 'home', displayOrder: 1, label: 'Übersicht', icon: 'home', route: '/' },
    { id: 'projects', displayOrder: 2, label: 'Projekte', icon: 'folder', route: '/projekte' },
  ];
  protected readonly slots: AssignmentSlot[] = [
    { key: 'title', label: 'Titel', required: true },
    { key: 'due', label: 'Fälligkeit' },
  ];
  protected readonly items: AssignmentItem[] = [
    { key: 'a', label: 'Aufgabe', sample: 'Kran buchen' },
    { key: 'b', label: 'Fällig am', sample: '24.11.2026' },
  ];
  protected readonly value: AssignmentValue = { title: 'a', due: null };
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Kostenstelle', sticky: 'start' },
    { key: 'variance', label: 'Abweichung', align: 'end', bar: { diverging: true } },
    { key: 'term', label: 'Laufzeit' },
  ];
  protected readonly rows = [
    { key: '4711', name: '4711 Gartenpflege', variance: 2400, start: '2025-03-01', end: '2027-02-28' },
    { key: '4714', name: '4714 Lager und Fuhrpark', variance: -5300, start: '2024-07-01', end: '2028-06-30' },
  ];
  protected readonly months: BarChartItem[] = [
    { label: 'Okt', value: 12, target: 10 },
    { label: 'Nov', value: 0, target: 11, noValue: true },
  ];
}
