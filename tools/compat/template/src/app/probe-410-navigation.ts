import { ChangeDetectionStrategy, Component } from '@angular/core';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { SidenavPlaceholderComponent } from '@lifecorner/angular-ui-kit/sidenav-placeholder';

/**
 * 4.1 (request 092, side navigation), rendered on the server:
 * - `lc-sidenav groupLinks`: the group whose page is current is a link with
 *   `aria-current` beside its named button, and its items are open (AC-25).
 *   `reserveIcon`: the item without an icon keeps the icon column (AC-26).
 * - `lc-sidenav-placeholder`: the room of `topHeight`, the open groups at any
 *   depth, and a folded section's heading without its items (AC-73, 76, 77).
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-410-navigation',
  imports: [SidenavComponent, SidenavPlaceholderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" id="compat-410-navigation" style="height: 480px">
      <lc-sidenav id="compat-sidenav-410" mode="docked" [open]="true" width="240px" [mobileBreakpoint]="0" ariaLabel="Projektraum"
                  [items]="nav" activeRoute="/projekte" [groupLinks]="true" groupToggleAriaLabel="Unterseiten von {label}" [reserveIcon]="true" />
      <lc-sidenav-placeholder id="compat-placeholder-410" [open]="true" width="240px" [items]="nav" activeRoute="/start" topHeight="40px"
                              [expandedGroups]="openGroups" [collapsedSections]="folded" />
    </div>
  `,
})
export class Probe410Navigation {
  protected readonly openGroups: readonly string[] = ['projekte', 'halmgrund'];
  protected readonly folded: readonly string[] = ['buero'];
  protected readonly nav: NavigationItem[] = [
    { id: 'start', icon: 'home', label: 'Übersicht', route: '/start', displayOrder: 1 },
    {
      id: 'projekte', icon: 'folder', label: 'Projekte', route: '/projekte', displayOrder: 2,
      children: [
        {
          id: 'halmgrund', icon: 'home', label: 'Gründach Halmgrund', route: '/projekte/halmgrund', displayOrder: 1,
          children: [{ id: 'plan', icon: 'pencil', label: 'Pflanzplan', route: '/projekte/halmgrund/pflanzplan', displayOrder: 1 }],
        },
      ],
    },
    {
      id: 'buero', icon: '', label: 'Büro', route: '', displayOrder: 3, isSection: true, collapsible: true,
      children: [
        { id: 'rechnungen', icon: 'document-text', label: 'Rechnungen', route: '/rechnungen', displayOrder: 1 },
        { id: 'vertraege', icon: '', label: 'Verträge', route: '/vertraege', displayOrder: 2 },
      ],
    },
  ];
}
