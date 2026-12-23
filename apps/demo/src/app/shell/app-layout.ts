import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AppShellComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BottomNavComponent, type BottomNavItem } from '@lifecorner/angular-ui-kit/bottom-nav';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import {
  COMMAND_PALETTE_LABELS_DE,
  CommandPaletteComponent,
  type CommandPaletteGroup,
  type CommandPaletteSelectEvent,
} from '@lifecorner/angular-ui-kit/command-palette';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { NotificationCenterComponent, type Notification } from '@lifecorner/angular-ui-kit/notification-center';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { ToastOutletComponent } from '@lifecorner/angular-ui-kit/toast';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import { customerById, invoiceNumber, invoices, me, projects, referenceDate, tasks } from '../data/sample';
import { LangService } from '../i18n/lang.service';
import { DemoFooter } from './demo-footer';
import { LangButton } from './lang-button';
import { SkipLink } from './skip-link';

/**
 * The signed-in pages: header (search, notifications, theme, language, user
 * menu), side navigation from 1024 px, floating bottom navigation below, the
 * command palette, the notification drawer and the toast outlet.
 */
@Component({
  selector: 'demo-app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    AppShellComponent,
    HeaderComponent,
    SidenavComponent,
    BottomNavComponent,
    ButtonComponent,
    ButtonLinkComponent,
    IconComponent,
    TooltipDirective,
    CommandPaletteComponent,
    DrawerComponent,
    NotificationCenterComponent,
    ToastOutletComponent,
    LangButton,
    SkipLink,
    DemoFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <demo-skip-link />
    <lc-app-shell>
      <lc-header
        shell-header
        size="sm"
        [title]="lang.text(product)"
        titleTag="p"
        logoEmblemSrc="sample/mark.svg"
        logoDarkEmblemSrc="sample/mark-dark.svg"
        [logoEmblemSrcWidth]="88"
        [logoEmblemSrcHeight]="88"
        logoAlt="Farnholm"
        [homeAriaLabel]="t().nav.home"
        homeHref="/demo/overview"
        [showThemeButton]="true"
        [themeToDarkAriaLabel]="t().header.toDark"
        [themeToLightAriaLabel]="t().header.toLight"
        userMenuTrigger="avatar"
        userAvatarColor="member-1"
        [userName]="me.name"
        [userEmail]="me.email"
        [userMenuAriaLabel]="t().header.userMenu"
        [profileLabel]="t().header.profile"
        [logoutLabel]="t().header.logout"
        (profileClick)="go('/settings')"
        (logoutClick)="go('/')"
      >
        <lc-button
          slot="end"
          #searchButton
          variant="ghost"
          size="sm"
          hitArea="touch"
          [iconOnly]="true"
          [ariaLabel]="t().header.search + ' (' + t().header.searchHint + ')'"
          [lcTooltip]="t().header.search + ' (' + t().header.searchHint + ')'"
          ariaHasPopup="dialog"
          (clicked)="paletteOpen.set(true)"
        ><lc-icon name="search" [decorative]="true" /></lc-button>
        <lc-button
          slot="end"
          variant="ghost"
          size="sm"
          hitArea="touch"
          [iconOnly]="true"
          [ariaLabel]="t().header.notifications"
          ariaHasPopup="dialog"
          [ariaExpanded]="drawerOpen()"
          (clicked)="drawerOpen.set(true)"
        ><lc-icon name="bell-alert" [decorative]="true" /></lc-button>
        <demo-lang-button slot="end" />
      </lc-header>
      <lc-sidenav
        shell-nav
        mode="docked"
        [isOpen]="true"
        width="100%"
        [mobileBreakpoint]="0"
        [showCollapseToggle]="true"
        [collapseTitle]="t().nav.collapse"
        [(collapsed)]="navCollapsed"
        [ariaLabel]="t().nav.main"
        itemSize="sm"
        [items]="navItems()"
        [activeRoute]="activeRoute()"
      >
        <a sidenav-bottom lcButton variant="ghost" size="sm" hitArea="touch" routerLink="/components">{{ t().nav.components }}</a>
      </lc-sidenav>
      <router-outlet />
      <demo-footer shell-footer />
      <lc-bottom-nav shell-bottom-nav variant="floating" [ariaLabel]="t().nav.main" [items]="barItems()" [activeRoute]="activeRoute()" />
    </lc-app-shell>
    <lc-command-palette
      [(open)]="paletteOpen"
      [(query)]="query"
      shortcut="mod+k"
      [groups]="paletteGroups()"
      [labels]="paletteLabels()"
      (itemSelect)="pick($event)"
    />
    <lc-drawer
      [open]="drawerOpen()"
      position="right"
      size="md"
      [heading]="t().header.notifications"
      [closeAriaLabel]="t().start.close"
      (closed)="drawerOpen.set(false)"
    >
      <lc-notification-center
        [notifications]="notifications()"
        [title]="t().header.notifications"
        [dateLocale]="lang.locale()"
        [showFilter]="false"
        [emptyMessage]="kit().notifications.empty"
        [markAllReadLabel]="kit().notifications.readAll"
        [clearAllLabel]="kit().notifications.clearAll"
        [searchPlaceholder]="kit().notifications.search"
        [searchAriaLabel]="kit().notifications.searchName"
        [dismissAriaLabel]="kit().notifications.dismiss"
        [highPriorityLabel]="kit().notifications.high"
        [justNowLabel]="kit().notifications.justNow"
        [minutesAgoLabel]="kit().notifications.minutes"
        [hoursAgoLabel]="kit().notifications.hours"
        [daysAgoLabel]="kit().notifications.days"
      />
    </lc-drawer>
    <lc-toast-outlet [closeAriaLabel]="t().start.close" />
  `,
})
export class AppLayout {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  protected readonly me = me;
  protected readonly product = { en: 'Farnholm Workspace', de: 'Farnholm Projektraum' };

  protected readonly paletteOpen = signal(false);
  protected readonly drawerOpen = signal(false);
  protected readonly query = signal('');
  /** The side navigation folds to its icons; the choice lasts while the app is open. */
  protected readonly navCollapsed = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** The nav item of the current page; a project page belongs to Projects. */
  protected readonly activeRoute = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    return path.startsWith('/projects') ? '/projects' : path;
  });

  protected readonly navItems = computed<NavigationItem[]>(() => {
    const n = this.t().nav;
    return [
      { id: 'overview', icon: 'home', label: n.overview, route: '/overview', displayOrder: 1, accent: 1 },
      { id: 'projects', icon: 'clipboard', label: n.projects, route: '/projects', displayOrder: 2, matchRoutes: ['/projects'], accent: 2 },
      { id: 'reports', icon: 'chart-bar-square', label: n.reports, route: '/reports', displayOrder: 3, accent: 3 },
      { id: 'settings', icon: 'settings', label: n.settings, route: '/settings', displayOrder: 4, accent: 4 },
    ];
  });

  protected readonly barItems = computed<BottomNavItem[]>(() =>
    this.navItems().map(({ id, icon, label, route, displayOrder }) => ({ id, icon, label, route, displayOrder })),
  );

  protected readonly paletteLabels = computed(() => (this.lang.lang() === 'de' ? COMMAND_PALETTE_LABELS_DE : {}));

  protected readonly paletteGroups = computed<CommandPaletteGroup<string>[]>(() => {
    const q = this.query().trim().toLowerCase();
    const match = (label: string) => !q || label.toLowerCase().includes(q);
    const t = this.t();
    const pages = [
      { id: 'p-overview', label: t.nav.overview, icon: 'home', data: '/overview' },
      { id: 'p-projects', label: t.nav.projects, icon: 'clipboard', data: '/projects' },
      { id: 'p-reports', label: t.nav.reports, icon: 'chart-bar-square', data: '/reports' },
      { id: 'p-settings', label: t.nav.settings, icon: 'settings', data: '/settings' },
      { id: 'p-components', label: t.nav.components, icon: 'chart-bar-square', data: '/components' },
    ].filter((i) => match(i.label));
    const projectItems = projects
      .map((p) => ({
        id: `pr-${p.slug}`,
        label: this.lang.text(p.name),
        description: this.lang.text(customerById(p.customer).name),
        icon: 'clipboard',
        data: `/projects/${p.slug}`,
      }))
      .filter((i) => match(i.label) || match(i.description));
    return [
      { id: 'pages', heading: t.nav.pages, items: pages },
      { id: 'projects', heading: t.nav.projects, items: projectItems },
    ];
  });

  protected readonly notifications = computed<Notification[]>(() => {
    const de = this.lang.lang() === 'de';
    const overdue = invoices.find((i) => i.status === 'overdue')!;
    const crane = tasks.find((x) => x.id === 't10')!;
    const review = tasks.find((x) => x.id === 't6')!;
    const day = (offsetHours: number) => new Date(referenceDate.getTime() - offsetHours * 3_600_000);
    return [
      {
        id: 'n1',
        title: invoiceNumber(overdue, this.lang.lang()),
        message: this.t().overview.overdueText,
        type: 'error',
        priority: 'high',
        timestamp: day(2),
      },
      { id: 'n2', title: this.lang.text(crane.title), message: de ? 'Gründach Halmgrund · Jonas Weber' : 'Halmgrund green roof · Jonas Weber', type: 'warning', timestamp: day(5) },
      { id: 'n3', title: this.lang.text(review.title), message: de ? 'Emil Sandoval bittet um Prüfung.' : 'Emil Sandoval asks for a review.', type: 'info', timestamp: day(26), read: true },
    ];
  });

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }

  protected pick(event: CommandPaletteSelectEvent<unknown>): void {
    const target = event.item.data;
    if (typeof target === 'string') this.go(target);
  }
}
