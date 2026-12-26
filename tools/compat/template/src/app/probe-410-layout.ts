import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';

/**
 * 4.1 (request 092, part A), rendered on the server:
 * - `lc-hero align="center"` is a class and CSS, so the text stands in the
 *   middle and the media below it before JS (AC-21).
 * - `rowHeaderKey`: the cells of the column are row headers (AC-35).
 * - a dialog and a drawer that are open on the server have no `popover`: the
 *   browser hides an element with it until it is raised (AC-30).
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-410-layout',
  imports: [ButtonComponent, CardComponent, DrawerComponent, HeroComponent, ModalComponent, TableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" id="compat-410-layout">
      <lc-hero id="compat-hero-410" align="center" label="Dachgärten" title="Mehr Grün fürs Dach." [headingLevel]="2">
        <p>Von der Statik bis zur Pflege aus einer Hand.</p>
        <div><lc-button variant="primary" size="lg">Beratung anfragen</lc-button></div>
        <div hero-media><lc-card title="Dachgarten Morgenbucht">Im Plan, 72 %</lc-card></div>
      </lc-hero>
      <lc-table id="compat-table-410" idKey="key" rowHeaderKey="name" [columns]="columns" [data]="rows" [caption]="'Kostenstellen'" />
      <lc-modal id="compat-modal-410" [open]="true" ariaLabel="Lieferung planen"><p slot="body">Dienstag, 24. November</p></lc-modal>
      <lc-drawer id="compat-drawer-410" [open]="true" title="Filter">Nur offene Aufgaben</lc-drawer>
    </div>
  `,
})
export class Probe410Layout {
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Kostenstelle' },
    { key: 'actual', label: 'Ist', align: 'end' },
  ];
  protected readonly rows = [
    { key: '4711', name: '4711 Gartenpflege', actual: '58.200,00 €' },
    { key: '4714', name: '4714 Lager und Fuhrpark', actual: '96.400,00 €' },
  ];
}
