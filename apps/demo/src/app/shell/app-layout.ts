import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { AppShellComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BadgeComponent } from '@lifecorner/angular-ui-kit/badge';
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
import { me, projectOf, tasks } from '../data/sample';
import { LangService } from '../i18n/lang.service';
import { LangButton } from './lang-button';
import { barItems, navigationTree, paletteGroups, railItems } from './navigation';
import { SkipLink } from './skip-link';

/** Below this width the navigation is a drawer, and the bottom bar stands at the edge. */
const NARROW = '(max-width: 1023.98px)';

/** The page that a notification opens. */
const NOTE_PATH: Record<string, string> = {
  invoice: '/costs?view=invoices',
  crane: '/tasks?project=halmgrund-green-roof',
  review: '/tasks?project=ostkai-courtyard',
};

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
    NgTemplateOutlet, RouterLink, RouterOutlet, AppShellComponent, BadgeComponent, BottomNavComponent, ButtonComponent, CommandPaletteComponent, DrawerComponent, HeaderComponent, IconComponent,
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
  protected readonly accountItems = computed((): MenuItem[] => [{ id: 'lang', label: this.t().lang.label, icon: 'world' }]);

  /** What the visitor did with the notifications. */
  protected readonly readNotes = signal<readonly string[]>(['review']);
  protected readonly removedNotes = signal<readonly string[]>([]);
  protected readonly notifications = computed((): Notification[] => {
    const { t, text } = this.words();
    const task = (id: string) => tasks.find((x) => x.id === id) ?? tasks[0];
    const crane = task('t10');
    const review = task('t6');
    // The list says how long ago; it counts from now, not from the sample's day.
    const before = (hours: number) => new Date(Date.now() - hours * 3_600_000);
    const all: Notification[] = [
      { id: 'invoice', tone: 'danger', icon: 'banknotes', priority: 'high', timestamp: before(2), title: t.overview.overdueTitle, message: t.overview.overdueText },
      { id: 'crane', tone: 'warning', icon: 'calendar', timestamp: before(5), title: text(crane.title), message: `${text(projectOf(crane.project).name)} · ${crane.assignee}` },
      {
        id: 'review', tone: 'info', icon: 'arrow-path', timestamp: before(22),
        title: t.overview.asksReview.replace('{name}', review.assignee), message: `${text(review.title)} · ${text(projectOf(review.project).name)}`,
      },
    ];
    return all.filter((n) => !this.removedNotes().includes(n.id)).map((n) => ({ ...n, read: this.readNotes().includes(n.id) }));
  });
  protected readonly unread = computed(() => this.notifications().filter((n) => !n.read).length);
  protected readonly bellLabel = computed(() => (this.unread() ? this.t().header.newNotifications.replace('{n}', `${this.unread()}`) : this.t().header.notifications));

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

  protected open(note: Notification): void {
    this.readNotes.update((ids) => [...ids, note.id]);
    this.inboxOpen.set(false);
    this.go(NOTE_PATH[note.id]);
  }

  protected readAll(): void {
    this.readNotes.set(this.notifications().map((n) => n.id));
  }

  protected remove(id: string): void {
    this.removedNotes.update((ids) => [...ids, id]);
  }

  protected clearAll(): void {
    this.removedNotes.set(this.notifications().map((n) => n.id).concat(this.removedNotes()));
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }

  protected pick(event: CommandPaletteSelectEvent<unknown>): void {
    const target = event.item.data;
    if (typeof target === 'string') this.go(target);
  }
}
