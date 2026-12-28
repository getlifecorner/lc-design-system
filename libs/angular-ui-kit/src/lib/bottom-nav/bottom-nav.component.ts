import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_DOTS } from '@lifecorner/angular-ui-kit/icons';
import { BadgeComponent, type BadgeTone } from '@lifecorner/angular-ui-kit/badge';

/** A count or status on a bottom-nav entry (`BottomNavItem.badge`, `moreBadge`). */
export interface BottomNavBadge {
  /** Text or number inside the badge. */
  value: string | number;
  /** Tone of the badge. @default 'neutral' */
  tone?: BadgeTone;
}

/**
 * A destination in the bottom navigation bar. A subset of `NavigationItem`, so
 * the side navigation's items can be passed as they are (sections and children
 * are ignored).
 */
export interface BottomNavItem {
  /** Unique id. */
  id: string;
  /** Visible label, always shown below the icon. */
  label: string;
  /** Icon name (`lc-icon`), drawn at 24 px. */
  icon: string;
  /** Router path the item links to (`routerLink`). */
  route: string;
  /** Sort order; items without one keep their array order. */
  displayOrder?: number;
  /** Count or status shown on the icon; read out through `badgeAriaLabel`. */
  badge?: BottomNavBadge;
}

/** Surface of the bar: `docked` spans the bottom edge, `floating` is an inset pill. */
export type BottomNavVariant = 'docked' | 'floating';

/** One rendered entry: a destination or the overflow entry ("More"). */
interface BottomNavEntry {
  item: BottomNavItem;
  current: boolean;
  more: boolean;
  /** The label's words, one per line, as they stand below each other when it wraps. */
  words: string;
  /** Estimated width of the label on one line, in em. */
  labelEm: number;
  /** Estimated width of its longest word, in em. */
  wordEm: number;
}

/** At least 44 px at 11 px, so every column stays a full touch target. */
const LEAST_EM = 4;

/** The width of a text in em, rather too wide than too narrow: the styles use it only as a cap and for "does it fit". */
function estimateEm(text: string): number {
  let sum = 0;
  for (const letter of text) {
    if (letter === '\u00AD') continue;
    if ("ijlI.,:;'|!()".includes(letter)) sum += 0.28;
    else if ('frt-/ '.includes(letter)) sum += 0.4;
    else if ('mwMW@%&'.includes(letter) || letter > '\u024F') sum += 1;
    else if (/[\p{Lu}\d]/u.test(letter)) sum += 0.72;
    else sum += 0.6;
  }
  return round(Math.max(LEAST_EM, sum + 0.28));
}

const round = (value: number): number => Math.round(value * 100) / 100;

/**
 * Bottom navigation bar for phones and tablets: the app's main destinations as
 * links in the thumb zone.
 *
 * Use for the main destinations of an app on phones, in the thumb zone; the links at the end of a website are `lc-footer`.
 *
 * - Renders `<nav aria-label><ul><li><a routerLink>` — links, not tabs — with
 *   `aria-current="page"` on the current destination.
 * - Items are at least 64 px high and 44 px wide: a 24 px icon over a 12 px
 *   label (11 px in narrow columns) that is always visible and wraps at large
 *   text sizes.
 * - Label budget: a column is at least 44 px wide and grows with its label
 *   (since 4.2), so five labels stand on one line as long as they fit the bar
 *   together („Übersicht“, „Projekte“, „Dokumente“, „Rechnungen“ and „Mehr“ in
 *   the docked bar of a 320 px phone). Otherwise the columns are equal and a long label wraps
 *   (hyphenated by the page `lang`): every item grows from 74 to 86 px.
 *   A current label is as wide as before (its emphasis is
 *   painted), so selecting an item never re-wraps the bar. Keep labels to one
 *   short word; give a long compound a soft hyphen at the joint
 *   (`'Bauprojekt\u00ADübersicht'`).
 * - The current item sits on a 56 × 32 px pill in `--lc-selected`,
 *   its icon drawn heavier and its label emphasised (painted; underlined in forced
 *   colours) in `--lc-on-selected`.
 * - The current item follows `activeRoute` by its first path segment, so a
 *   sub-page (`/projects/members`) keeps its destination current; `/` only
 *   matches itself. Query and fragment are ignored.
 * - More than `maxItems` destinations: the first `maxItems − 1` stay, the
 *   rest move behind a "More" entry (`moreLabel`, `moreIcon`, `moreRoute`);
 *   without `moreRoute` the entry is a button that emits `moreClick`.
 * - `showMore`: "More" on request, also when every destination fits (fixed
 *   slots); it takes one of the `maxItems` entries.
 * - Tapping the current item emits `itemReselect` (scroll the page to the top).
 * - `variant="floating"`: an inset pill 10 px from the sides and above the
 *   safe-area inset, radius 20 px (`--lc-bottom-nav-radius`), elevated. `docked` (default) spans the
 *   bottom edge with a top border and pads the safe-area inset.
 * - Fixed to the viewport by default (`fixed`), below menus and dialogs
 *   (`z-index` 900). Reserve space for it at the end of the page (see
 *   `lc-app-shell`, which does that for you).
 * - Light and dark from the semantic tokens; no hover-only information;
 *   transitions are off under `prefers-reduced-motion`.
 *
 * @example
 * ```html
 * <lc-bottom-nav
 *   variant="floating"
 *   ariaLabel="Hauptnavigation"
 *   [items]="[
 *     { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
 *     { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects' }
 *   ]"
 *   [activeRoute]="router.url"
 *   (itemReselect)="scrollToTop()"
 * />
 * ```
 */
@Component({
  selector: 'lc-bottom-nav',
  standalone: true,
  imports: [NgTemplateOutlet, RouterModule, IconComponent, BadgeComponent],
  // The default "more" glyph (moreIcon); the items' glyphs are the app's.
  viewProviders: [ɵprovideKitIcons([ICON_DOTS])],
  templateUrl: './bottom-nav.component.html',
  styleUrl: './bottom-nav.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-bottom-nav-host',
  },
})
export class BottomNavComponent {
  /**
   * Destinations, left to right (sorted by `displayOrder` when given).
   * @default []
   */
  readonly items = input<readonly BottomNavItem[]>([]);

  /**
   * The current URL (e.g. `router.url`). The item whose route matches its
   * first path segment is current; `/` matches only itself.
   *
   * @default ''
   */
  readonly activeRoute = input('');

  /**
   * Accessible name of the `<nav>` landmark.
   * @default 'Main navigation'
   */
  readonly ariaLabel = input('Main navigation');

  /**
   * `docked` spans the bottom edge; `floating` is the inset, elevated pill.
   * @default 'docked'
   */
  readonly variant = input<BottomNavVariant>('docked');

  /**
   * Pin the bar to the bottom of the viewport. Turn off to render it in the
   * document flow (previews, tests, a custom container).
   *
   * @default true
   */
  readonly fixed = input(true);

  /**
   * Most entries the bar shows, "More" included. With more destinations, or
   * with `showMore`, the first `maxItems − 1` stay and the rest go behind the
   * "More" entry.
   *
   * @default 5
   */
  readonly maxItems = input(5);

  /**
   * Always end the bar with the "More" entry (`moreLabel`, `moreIcon`, and
   * `moreRoute` or `moreClick`), even when every destination fits: for a bar
   * with fixed slots, such as two destinations plus "More". "More" takes one
   * of the `maxItems` entries, so the first `maxItems − 1` destinations stay
   * and any others move behind it, as on overflow.
   *
   * @default false
   */
  readonly showMore = input(false);

  /**
   * Label of the "More" entry (on overflow or with `showMore`).
   *
   * @default 'More'
   */
  readonly moreLabel = input('More');

  /**
   * Icon of the "More" entry (on overflow or with `showMore`).
   *
   * @default 'dots'
   */
  readonly moreIcon = input('dots');

  /**
   * Route of the "More" entry (on overflow or with `showMore`): a page that
   * lists the remaining destinations. Empty renders the entry as a button that
   * emits `moreClick`.
   *
   * @default ''
   */
  readonly moreRoute = input('');

  /**
   * Badge on the "More" entry (on overflow or with `showMore`), e.g. the open
   * tasks on the pages behind it: drawn like an item badge and read after the
   * label through `badgeAriaLabel`. The kit doesn't add up the hidden
   * destinations' badges; pass the value to show. It sits on the bar's last
   * entry; values up to three characters (`'99+'`) fit: on the last entry a
   * badge that would pass the entry's edge moves left until it ends there
   * (since 3.33). `null` or `undefined`: no badge. Known limit (since 3.35):
   * '99+' on the last entry of a five-entry bar at 360 px starts 3.2 px
   * (docked) / 3.4 px (floating) left of the pill centre and covers two of the
   * More glyph's three dots; the label and the read badge text still name the
   * entry.
   *
   * @default null
   */
  readonly moreBadge = input<BottomNavBadge | null | undefined>(null);

  /**
   * Text read after an item's label, and after the "More" label with
   * `moreBadge`, when it has a badge; `{value}` is replaced with the badge
   * value (e.g. "3 new").
   *
   * @default '{value} new'
   */
  readonly badgeAriaLabel = input('{value} new');

  /** The current item was tapped again (e.g. scroll the page to the top). */
  readonly itemReselect = output<BottomNavItem>();

  /** The "More" entry was tapped while it has no `moreRoute`. */
  readonly moreClick = output<void>();

  /** Destinations in display order. */
  private readonly sortedItems = computed(() =>
    [...this.items()].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
  );

  /** Path of `activeRoute` without query and fragment. */
  private readonly activePath = computed(() => this.activeRoute().split(/[?#]/)[0] || '/');

  /** Entries as rendered, each with what its column needs. */
  protected readonly entries = computed<BottomNavEntry[]>(() =>
    this.shownEntries().map((entry) => {
      const label = entry.item.label;
      // A soft hyphen shows as a hyphen where the label breaks.
      const words = label.replace(/\u00AD/g, '-\n').replace(/ +/g, '\n');
      return { ...entry, words, labelEm: estimateEm(label), wordEm: Math.max(...words.split('\n').map(estimateEm)) };
    }),
  );

  /** What all labels need together: on one line each, and with one word a line. */
  protected readonly sums = computed(() => {
    const entries = this.entries();
    return {
      labels: round(entries.reduce((sum, entry) => sum + entry.labelEm, 0)),
      words: round(entries.reduce((sum, entry) => sum + entry.wordEm, 0)),
    };
  });

  /**
   * The destinations plus, on overflow or with `showMore`, the "More" entry,
   * which then takes one of the `maxItems` entries.
   */
  private shownEntries(): Pick<BottomNavEntry, 'item' | 'current' | 'more'>[] {
    const items = this.sortedItems();
    const max = Math.max(1, Math.floor(this.maxItems()));
    if (!this.showMore() && items.length <= max) {
      return items.map((item) => ({ item, current: this.matches(item.route), more: false }));
    }
    const visible = items.slice(0, max - 1);
    const hidden = items.slice(max - 1);
    const moreRoute = this.moreRoute();
    const moreItem: BottomNavItem = {
      id: '__more',
      label: this.moreLabel(),
      icon: this.moreIcon(),
      route: moreRoute,
      badge: this.moreBadge() ?? undefined,
    };
    const moreCurrent =
      (moreRoute !== '' && this.matches(moreRoute)) || hidden.some((item) => this.matches(item.route));
    return [
      ...visible.map((item) => ({ item, current: this.matches(item.route), more: false })),
      { item: moreItem, current: moreCurrent, more: true },
    ];
  }

  protected readonly navClasses = computed(() => {
    const classes = ['lc-bottom-nav', `lc-bottom-nav--${this.variant()}`];
    if (this.fixed()) classes.push('lc-bottom-nav--fixed');
    return classes.join(' ');
  });

  /** Visually hidden badge text for screen readers. */
  protected badgeText(item: BottomNavItem): string {
    const badge = item.badge;
    return badge ? this.badgeAriaLabel().replace('{value}', () => String(badge.value)) : '';
  }

  protected onItemClick(entry: BottomNavEntry): void {
    if (entry.current && !entry.more) {
      this.itemReselect.emit(entry.item);
    }
  }

  protected onMoreButtonClick(): void {
    this.moreClick.emit();
  }

  /** First-segment match: `/projects/members` keeps `/projects` current. */
  private matches(route: string): boolean {
    const path = this.activePath();
    const target = route.split(/[?#]/)[0] || '/';
    if (target === '/') return path === '/';
    const normalized = target.endsWith('/') ? target.slice(0, -1) : target;
    return path === normalized || path.startsWith(`${normalized}/`);
  }
}
