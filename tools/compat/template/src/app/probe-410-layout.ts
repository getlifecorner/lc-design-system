import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DeviceFrameComponent } from '@lifecorner/angular-ui-kit/device-frame';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { HeaderComponent, type HeaderLinksAlign, type HeaderNavItem } from '@lifecorner/angular-ui-kit/header';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';

/**
 * 4.1 (request 092, part A and frame), rendered on the server:
 * - `lc-hero align="center"` is a class and CSS, so the text stands in the
 *   middle and the media below it before JS (AC-21).
 * - `mediaLayout="overlap"` is a class and CSS too: the laptop and the phone
 *   stand in their places before JS (AC-88). `titleHighlight` splits the title
 *   in the server HTML, and the heading stays one text (AC-86).
 * - `lc-header linksAlign="end" [showLogoOnDesktop]="false"`: both are classes
 *   on the bar, so the links stand before the end group and the logo is hidden
 *   from 1024 px before JS (AC-91, AC-23).
 * - `rowHeaderKey`: the cells of the column are row headers (AC-35).
 * - a dialog and a drawer that are open on the server have no `popover`: the
 *   browser hides an element with it until it is raised (AC-30).
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-410-layout',
  imports: [ButtonComponent, CardComponent, DeviceFrameComponent, DrawerComponent, HeaderComponent, HeroComponent, ModalComponent, TableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" id="compat-410-layout">
      <lc-hero id="compat-hero-410" align="center" label="Dachgärten" title="Mehr Grün fürs Dach." [headingLevel]="2">
        <p>Von der Statik bis zur Pflege aus einer Hand.</p>
        <div><lc-button variant="primary" size="lg">Beratung anfragen</lc-button></div>
        <div hero-media><lc-card title="Dachgarten Morgenbucht">Im Plan, 72 %</lc-card></div>
      </lc-hero>
      <lc-hero id="compat-hero-410-pair" title="Mehr Grün fürs Dach." titleHighlight="fürs Dach." mediaLayout="overlap" [headingLevel]="2">
        <lc-device-frame hero-media device="laptop"><p>Dein Projektraum</p></lc-device-frame>
        <lc-device-frame hero-media size="sm"><p>Deine Aufgaben</p></lc-device-frame>
      </lc-hero>
      <lc-header id="compat-header-410" title="Projektraum" titleTag="span" [sticky]="false" [showUserMenu]="false" brandHref="/" brandAriaLabel="Farnholm – Startseite"
                 navAriaLabel="Website" [navItems]="links" [linksAlign]="linksAlign" [showLogoOnDesktop]="false">
        <a slot="end" href="/en/" hreflang="en" lang="en">English</a>
      </lc-header>
      <lc-table id="compat-table-410" idKey="key" rowHeaderKey="name" [columns]="columns" [data]="rows" [caption]="'Kostenstellen'" />
      <lc-modal id="compat-modal-410" [open]="true" ariaLabel="Lieferung planen"><p slot="body">Dienstag, 24. November</p></lc-modal>
      <lc-drawer id="compat-drawer-410" [open]="true" title="Filter">Nur offene Aufgaben</lc-drawer>
    </div>
  `,
})
export class Probe410Layout {
  protected readonly linksAlign: HeaderLinksAlign = 'end';
  protected readonly links: readonly HeaderNavItem[] = [
    { label: 'Für wen', href: '#fuer-wen' },
    { label: 'Vertrauen', href: '#vertrauen' },
  ];
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Kostenstelle' },
    { key: 'actual', label: 'Ist', align: 'end' },
  ];
  protected readonly rows = [
    { key: '4711', name: '4711 Gartenpflege', actual: '58.200,00 €' },
    { key: '4714', name: '4714 Lager und Fuhrpark', actual: '96.400,00 €' },
  ];
}
