import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  afterEveryRender,
  inject,
  input,
  signal,
  computed,
  output,
} from '@angular/core';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_BELL,
  ICON_CHECK_CIRCLE,
  ICON_CIRCLE_X,
  ICON_EXCLAMATION_TRIANGLE,
  ICON_INFORMATION_CIRCLE,
  ICON_X_MARK,
} from '@lifecorner/angular-ui-kit/icons';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { injectLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { onSurface } from '@lifecorner/angular-ui-kit/internal/surface';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What a notification means. */
export type NotificationTone = Extract<Tone, 'info' | 'success' | 'warning' | 'danger'>;
export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Notification {
  id: string;
  title: string;
  message?: string;
  /** What it means: picks the colour, the icon and the filter. @default 'info' */
  tone?: NotificationTone;
  /** Sorts the list (urgent first); `urgent` also takes the danger tile. @default 'medium' */
  priority?: NotificationPriority;
  timestamp: Date;
  /** Unread rows have a dot on the tile and a semibold title. @default false */
  read?: boolean;
  /** An icon that says what it is about (since 4.0). @default the icon of `tone` */
  icon?: string;
  /** Small word in the last line, or the group (`groupByCategory`). */
  category?: string;
  /** Text of the row's own action (`notificationActionClick`). */
  actionLabel?: string;
  /** Not used by the kit: comes back with `notificationActionClick`. */
  actionUrl?: string;
}

const TONE_ICONS: Record<NotificationTone, string> = {
  info: 'information-circle',
  success: 'check-circle',
  warning: 'exclamation-triangle',
  danger: 'x-circle',
};

let nextId = 0;

/**
 * The list of messages a reader comes back to, with a search and a filter by tone.
 *
 * For one message that leaves by itself, take the toast service; for a message
 * that stays on its page, `lc-alert`.
 *
 * Features:
 * - A tile with an icon in the tone, title, message, time and category per row
 * - Unread rows have a dot and a semibold title
 * - The higher priority comes first; `showPriority` names it in a badge
 * - `groupByCategory` puts the rows under their category
 * - An action of its own per row, and dismissing one row or all of them
 *
 * @example
 * ```html
 * <lc-notification-center
 *   [notifications]="notifications()"
 *   (notificationClick)="open($event)"
 *   (notificationDismiss)="dismiss($event)"
 *   (markAllRead)="markAllRead()" />
 * ```
 */
@Component({
  selector: 'lc-notification-center',
  standalone: true,
  imports: [IconComponent, SearchInputComponent],
  viewProviders: [ɵprovideKitIcons([ICON_INFORMATION_CIRCLE, ICON_CHECK_CIRCLE, ICON_EXCLAMATION_TRIANGLE, ICON_CIRCLE_X, ICON_BELL, ICON_X_MARK])],
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
    '[class.lc-nc-host--bare]': 'inSurface && !hasFrame()',
  },
})
export class NotificationCenterComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly lang = injectLang(() => this.locale());
  private readonly document = inject(DOCUMENT);

  /** The button just pressed, and where the focus goes when the button is gone. */
  private pressed: { button: Element; next: () => HTMLElement | null } | null = null;

  constructor() {
    afterEveryRender(() => this.keepFocus());
  }

  /** The messages, in any order: the list shows the higher priority first, then the newer one. */
  readonly notifications = input.required<Notification[]>();
  /**
   * Heading of the panel. Since 3.55: the host keeps no `title` attribute, so a
   * static `title="…"` shows no browser tooltip over the whole component.
   * Since 4.0 `title=""` leaves out the heading and its count, for a drawer or a
   * popover that already has a heading.
   * @default 'Notifications'
   */
  readonly title = input('Notifications');

  /**
   * The panel as one card: hairline, card corners (since 4.0). Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`, where its rows use the whole width.
   * @default true on the page, false in a card, a drawer, a dialog or a popover
   */
  readonly framed = input<boolean | undefined>(undefined);

  /** Whether a card, a drawer, a dialog or a popover is around the panel. */
  protected readonly inSurface = onSurface();

  protected readonly hasFrame = computed(() => this.framed() ?? !this.inSurface);

  /**
   * The search field above the list (since 4.0). `false` for a short list.
   * @default true
   */
  readonly showSearch = input(true);

  /**
   * The switch that filters by tone, with a count for each.
   * @default true
   */
  readonly showFilter = input(true);

  /**
   * How long ago, in the last line of a row.
   * @default true
   */
  readonly showTimestamps = input(true);

  /**
   * A badge beside the title for every priority but `medium`.
   * @default false
   */
  readonly showPriority = input(false);

  /**
   * Text of the empty list.
   * @default 'No notifications'
   */
  readonly emptyMessage = input('No notifications');

  /**
   * Height from which the list scrolls, a CSS length; `none` for no limit.
   * @default '480px'
   */
  readonly maxHeight = input('480px');

  /**
   * Rows under the names of their categories.
   * @default false
   */
  readonly groupByCategory = input(false);

  /**
   * BCP 47 locale of the dates (older than a week). Empty: the language of the
   * page (the closest `lang`), else English.
   * @default ''
   */
  readonly locale = input('');

  /**
   * Label of the mark-all-read action.
   * @default 'Mark all read'
   */
  readonly markAllReadLabel = input('Mark all read');

  /**
   * Label of the clear-all action.
   * @default 'Clear all'
   */
  readonly clearAllLabel = input('Clear all');

  /**
   * Placeholder of the search field.
   * @default 'Search notifications…'
   */
  readonly searchPlaceholder = input('Search notifications…');

  /**
   * Accessible name of the search field (since 3.64).
   * @default 'Search'
   */
  readonly searchAriaLabel = input('Search');

  /**
   * Label of the "all" filter (the count follows).
   * @default 'All'
   */
  readonly filterAllLabel = input('All');

  /**
   * Label of the filter for tone `danger` (the input keeps its name).
   * @default 'Error'
   */
  readonly filterErrorLabel = input('Error');

  /**
   * Label of the warning filter.
   * @default 'Warning'
   */
  readonly filterWarningLabel = input('Warning');

  /**
   * Label of the success filter.
   * @default 'Success'
   */
  readonly filterSuccessLabel = input('Success');

  /**
   * Label of the info filter.
   * @default 'Info'
   */
  readonly filterInfoLabel = input('Info');

  /**
   * Read after the title of an unread row, whose dot only the eye sees (since 4.0).
   * @default 'Unread'
   */
  readonly unreadLabel = input('Unread');

  /**
   * Accessible name of a dismiss button, followed by the notification's title.
   * @default 'Dismiss notification:'
   */
  readonly dismissAriaLabel = input('Dismiss notification:');

  /**
   * Group header for notifications without `category` (`groupByCategory`).
   * @default 'Other'
   */
  readonly otherCategoryLabel = input('Other');

  /**
   * The word on the badge of each priority (`showPriority`, since 4.0); `medium` has
   * no badge. Translate it with the locale of the page.
   * @default { low: 'Low', high: 'High', urgent: 'Urgent' }
   */
  readonly priorityLabels = input<Record<'low' | 'high' | 'urgent', string>>({
    low: 'Low',
    high: 'High',
    urgent: 'Urgent',
  });

  /**
   * Timestamp of notifications younger than a minute.
   * @default 'Just now'
   */
  readonly justNowLabel = input('Just now');

  /**
   * Timestamp under an hour; `{n}` is replaced by the minutes.
   * @default '{n}m ago'
   */
  readonly minutesAgoLabel = input('{n}m ago');

  /**
   * Timestamp under a day; `{n}` is replaced by the hours.
   * @default '{n}h ago'
   */
  readonly hoursAgoLabel = input('{n}h ago');

  /**
   * Timestamp under a week; `{n}` is replaced by the days (older ones show the date in `locale`).
   * @default '{n}d ago'
   */
  readonly daysAgoLabel = input('{n}d ago');

  readonly notificationClick = output<Notification>();
  readonly notificationDismiss = output<string>();
  readonly notificationActionClick = output<Notification>();
  readonly markAllRead = output<void>();
  readonly clearAll = output<void>();

  protected readonly unreadId = `lc-notification-center-${++nextId}-unread`;
  private readonly chosenFilter = signal<NotificationTone | 'all'>('all');
  protected searchQuery = signal('');

  protected readonly unreadCount = computed(() =>
    this.notifications().filter(n => !n.read).length
  );

  protected readonly filteredNotifications = computed(() => {
    let items = this.notifications();
    const filter = this.activeFilter();
    const query = this.searchQuery().toLowerCase().trim();

    if (filter !== 'all') {
      items = items.filter(n => (n.tone ?? 'info') === filter);
    }

    if (query) {
      items = items.filter(
        n =>
          n.title.toLowerCase().includes(query) ||
          n.message?.toLowerCase().includes(query) ||
          n.category?.toLowerCase().includes(query)
      );
    }

    // Copy before sorting: without a filter `items` is the caller's array and
    // `sort` would reorder it in place
    return [...items].sort((a, b) => {
      const prio = this.priorityWeight(b.priority) - this.priorityWeight(a.priority);
      if (prio !== 0) return prio;
      return b.timestamp.getTime() - a.timestamp.getTime();
    });
  });

  /**
   * The list as rendered: one group per category, or a single group without a
   * category (`null`, no header) when grouping is off.
   */
  protected readonly groupedNotifications = computed((): { category: string | null; items: Notification[] }[] => {
    const items = this.filteredNotifications();
    if (!this.groupByCategory()) return [{ category: null, items }];
    const map = new Map<string, Notification[]>();
    for (const n of items) {
      const cat = n.category || this.otherCategoryLabel();
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(n);
    }
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  });

  /** "All" and one filter per tone that occurs, the most urgent first. */
  protected readonly filters = computed((): { id: NotificationTone | 'all'; label: string; count: number }[] => {
    const items = this.notifications();
    const count = (tone: NotificationTone) => items.filter(n => (n.tone ?? 'info') === tone).length;
    const tones: { id: NotificationTone; label: string; count: number }[] = [
      { id: 'danger', label: this.filterErrorLabel(), count: count('danger') },
      { id: 'warning', label: this.filterWarningLabel(), count: count('warning') },
      { id: 'success', label: this.filterSuccessLabel(), count: count('success') },
      { id: 'info', label: this.filterInfoLabel(), count: count('info') },
    ];
    return [{ id: 'all', label: this.filterAllLabel(), count: items.length }, ...tones.filter(tone => tone.count > 0)];
  });

  /** The chosen filter, or "All" once its last notification is gone. */
  protected readonly activeFilter = computed((): NotificationTone | 'all' => {
    const chosen = this.chosenFilter();
    return this.filters().some(filter => filter.id === chosen) ? chosen : 'all';
  });

  protected readonly hasNotifications = computed(() => this.filteredNotifications().length > 0);

  protected toneIcon(tone?: NotificationTone): string {
    return tone ? TONE_ICONS[tone] : 'information-circle';
  }

  protected formatTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return this.justNowLabel();
    if (mins < 60) return this.minutesAgoLabel().replace('{n}', String(mins));
    const hours = Math.floor(mins / 60);
    if (hours < 24) return this.hoursAgoLabel().replace('{n}', String(hours));
    const days = Math.floor(hours / 24);
    if (days < 7) return this.daysAgoLabel().replace('{n}', String(days));
    return date.toLocaleDateString(this.lang(), { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  protected setFilter(filter: NotificationTone | 'all'): void {
    this.chosenFilter.set(filter);
  }

  protected onSearch(query: string): void {
    this.searchQuery.set(query);
  }

  protected onClick(notification: Notification): void {
    this.notificationClick.emit(notification);
  }

  protected onDismiss(id: string, event: Event): void {
    event.stopPropagation();
    const index = this.elements('.lc-nc__item-dismiss').indexOf(event.currentTarget as HTMLElement);
    this.follow(event, () => {
      const rows = this.elements('.lc-nc__item-dismiss');
      return rows[Math.min(index, rows.length - 1)];
    });
    this.notificationDismiss.emit(id);
  }

  protected onAction(notification: Notification, event: Event): void {
    event.stopPropagation();
    this.notificationActionClick.emit(notification);
  }

  protected onMarkAllRead(event: Event): void {
    // Not to "Clear all" beside it: a second press of the key would empty the list.
    this.follow(event, () => this.elements('.lc-nc__item-title')[0]);
    this.markAllRead.emit();
  }

  protected onClearAll(event: Event): void {
    this.follow(event, () => undefined);
    this.clearAll.emit();
  }

  private elements(selector: string): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>(selector));
  }

  /** Remembers a focused button that its own press may remove; an emptied list takes the focus itself. */
  private follow(event: Event, next: () => HTMLElement | undefined): void {
    const button = event.currentTarget as Element;
    this.pressed =
      this.document.activeElement === button
        ? { button, next: () => next() ?? this.elements('.lc-nc__empty')[0] ?? null }
        : null;
  }

  /** A removed row takes its button along: the focus goes to what follows, not to the top of the page. */
  private keepFocus(): void {
    const pressed = this.pressed;
    const active = this.document.activeElement;
    if (!pressed || active === pressed.button) return;
    this.pressed = null;
    const lost = !active || active === this.document.body;
    if (lost && !pressed.button.isConnected) pressed.next()?.focus();
  }

  private priorityWeight(p?: NotificationPriority): number {
    switch (p) {
      case 'urgent': return 4;
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 2;
    }
  }
}
