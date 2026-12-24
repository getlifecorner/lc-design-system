import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { AppShellComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BottomNavComponent } from '@lifecorner/angular-ui-kit/bottom-nav';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { COMMAND_PALETTE_LABELS_DE, CommandPaletteComponent, type CommandPaletteSelectEvent } from '@lifecorner/angular-ui-kit/command-palette';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import type { MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { NotificationCenterComponent, type Notification } from '@lifecorner/angular-ui-kit/notification-center';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';
import { ToastOutletComponent } from '@lifecorner/angular-ui-kit/toast';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import { invoiceNumber, me, overdueInvoice, projectOf, referenceDate, tasks } from '../data/sample';
import { LangService } from '../i18n/lang.service';
import { LangButton } from './lang-button';
import { barItems, navigationTree, paletteGroups, railItems } from './navigation';
import { SkipLink } from './skip-link';

/** Below this width the navigation is a drawer, and the bottom bar stands at the edge. */
const NARROW = '(max-width: 1023.98px)';

/**
 * The frame of the workspace: the navigation tree at full height on the left
 * (folds to its symbols), a slim header (search, language, notifications,
 * theme, account), and below 1024 px a bottom bar whose "More" opens the same
 * tree as a drawer. The command palette, the notification drawer and the toast
 * outlet belong to every page.
 */
@Component({
  selector: 'demo-app-layout',
  imports: [
    NgTemplateOutlet, RouterLink, RouterOutlet, AppShellComponent, BottomNavComponent, ButtonComponent, CommandPaletteComponent, DrawerComponent, HeaderComponent, IconComponent,
    LangButton, NotificationCenterComponent, SidenavComponent, SkipLink, ToastOutletComponent, TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.scss',
})
export class AppLayout {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  protected readonly me = me;

  /** Phone and tablet: set after the first render, so the prerendered page is the desktop one. */
  protected readonly narrow = signal(false);
  protected readonly folded = signal(false);
  protected readonly drawer = signal(false);
  protected readonly openGroups = signal<readonly string[]>(['projects']);
  protected readonly paletteOpen = signal(false);
  protected readonly query = signal('');
  protected readonly inboxOpen = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      tap(() => this.drawer.set(false)),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly path = computed(() => this.url().split(/[?#]/)[0]);
  /** The area in the bottom bar: a project page belongs to Projects, the import to Tasks. */
  protected readonly area = computed(() => `/${this.path().split('/')[1] ?? ''}`);

  private readonly words = computed(() => {
    const lang = this.lang.lang();
    return { t: this.t(), text: (value: { en: string; de: string }) => value[lang] };
  });
  protected readonly tree = computed(() => navigationTree(this.words()));
  protected readonly rail = computed(() => railItems(this.tree()));
  protected readonly bar = computed(() => barItems(this.words()));
  protected readonly palette = computed(() => paletteGroups(this.words(), this.query()));
  protected readonly paletteLabels = computed(() => (this.lang.lang() === 'de' ? COMMAND_PALETTE_LABELS_DE : {}));

  protected readonly menuLabel = computed(() => (this.folded() ? this.t().nav.unfold : this.t().nav.fold));
  protected readonly accountItems = computed<MenuItem[]>(() => [{ id: 'lang', label: this.t().lang.label, icon: 'world' }]);

  protected readonly notifications = computed<Notification[]>(() => {
    const text = this.words().text;
    const task = (id: string) => tasks.find((x) => x.id === id) ?? tasks[0];
    const crane = task('t10');
    const review = task('t6');
    const before = (hours: number) => new Date(referenceDate.getTime() - hours * 3_600_000);
    return [
      {
        id: 'n1', type: 'error', priority: 'high', timestamp: before(2),
        title: invoiceNumber(overdueInvoice, this.lang.lang()), message: this.t().overview.overdueText,
      },
      { id: 'n2', type: 'warning', timestamp: before(5), title: text(crane.title), message: `${text(projectOf(crane.project).name)} · ${crane.assignee}` },
      { id: 'n3', type: 'info', timestamp: before(26), read: true, title: text(review.title), message: this.t().header.asksReview.replace('{name}', review.assignee) },
    ];
  });

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const query = matchMedia(NARROW);
      const apply = () => this.narrow.set(query.matches);
      apply();
      query.addEventListener('change', apply);
      destroy.onDestroy(() => query.removeEventListener('change', apply));
    });
  }

  protected account(item: MenuItem): void {
    if (item.id === 'lang') this.lang.toggle();
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }

  protected pick(event: CommandPaletteSelectEvent<unknown>): void {
    const target = event.item.data;
    if (typeof target === 'string') this.go(target);
  }
}
