import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
// Types only: a value import would load lc-sidenav eagerly.
import type { SidenavItemSize, SidenavPosition, SidenavVariant } from '@lifecorner/angular-ui-kit/sidenav';
import {
  containsItem,
  currentItemParents,
  currentNavigationItem,
  hasIconColumn,
  isLinkedGroup,
  isNavigationGroup,
  navigationLinks,
  navigationPath,
  sortNavigationItems,
  sortRailNavigationItems,
} from '@lifecorner/angular-ui-kit/internal/navigation';

/** Label bar widths, cycled per row. */
const LABEL_WIDTHS = ['64%', '48%', '72%', '56%'] as const;

/**
 * Stand-in for a docked `lc-sidenav` while it loads (since 3.6): an inert
 * skeleton of the rail with exactly the sidenav's boxes — the same container,
 * width, logo block, rows, sections and expanded groups, built from the same
 * classes and the same box rules — so swapping it for the sidenav moves nothing
 * (CLS 0). Give it the sidenav's bindings, with `expandedGroups` and
 * `collapsedSections` where the app sets them. Content in `[sidenav-top]` needs its
 * height in `topHeight` (since 4.1), e.g. `topHeight="40px"` for a search field.
 * Since 4.2 `railItems` takes the entries of the collapsed rail, and `railTopHeight` and
 * `bottomHeight` the heights of the slots above its icons and at the bottom edge.
 * Since 4.3 `showCollapseToggle` keeps the row of the collapse button.
 *
 * Since 4.2 that holds at enlarged text too: from 125 % text on `lc-sidenav` shows every
 * name whole, on as many lines as it needs, and the placeholder keeps their room. Set the
 * language (`lang`) around both, as it decides the hyphens.
 *
 * Use it as the `@placeholder` of a `@defer (on viewport)` block. In the app
 * shell the navigation column is hidden below 1024 px, so on a phone the
 * trigger never fires and the sidenav's JavaScript never loads:
 *
 * @example
 * ```html
 * <div shell-nav>
 *   @defer (on viewport) {
 *     <lc-sidenav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
 *                 variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" [activeRoute]="url()" />
 *   } @placeholder {
 *     <lc-sidenav-placeholder [open]="true" width="100%" variant="transparent" [items]="nav" [activeRoute]="url()" />
 *   }
 * </div>
 * ```
 * Import `SidenavComponent` from `@lifecorner/angular-ui-kit/sidenav` and use
 * it only inside the `@defer` block; any other use of it in the same
 * component makes Angular load it eagerly. With a percentage `width`, give
 * the block a container of definite width (the app shell's column is one):
 * in a shrink-to-fit container the sidenav's width follows its label text.
 *
 * Accessibility: the whole placeholder is `aria-hidden="true"` and `inert` — no
 * landmark, no tab stop, nothing announced, so focus can never be inside it
 * when it is swapped. The navigation landmark, the current item
 * (`aria-current`) and the tab order arrive with `lc-sidenav`. Static, no
 * shimmer. The skeleton shapes are filled with `--lc-sidenav-placeholder-fill`;
 * the `--lc-sidenav-*` colour hooks apply as on `lc-sidenav`: set them on the
 * element or any ancestor (since 3.15), e.g. one rule on an ancestor of both. A
 * value on the element wins over an ancestor's, and both win over `theme`.
 */
@Component({
  selector: 'lc-sidenav-placeholder',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './sidenav-placeholder.component.html',
  styleUrl: './sidenav-placeholder.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-sidenav-container lc-sidenav-container--docked',
    '[class.lc-sidenav-container--open]': 'open()',
    // The theme's values sit on the host, as on lc-sidenav; `auto` takes the frame's roles.
    // Like lc-sidenav: a transparent rail keeps the inks of what is behind it.
    '[class.lc-frame]': "theme() === 'auto' && variant() !== 'transparent'",
    '[class.lc-theme-light]': "theme() === 'light'",
    '[class.lc-theme-dark]': "theme() === 'dark'",
    'aria-hidden': 'true',
    inert: '',
  },
})
export class SidenavPlaceholderComponent {
  private readonly router = inject(Router, { optional: true });
  /** The router's URL, as on `lc-sidenav`; read only when `activeRoute` is empty. */
  private readonly routerUrl = signal(this.router?.url ?? '/');

  /**
   * Navigation items, the same value as on `lc-sidenav`: they give the number
   * of rows, the sections and the groups that start expanded.
   * @default []
   */
  readonly items = input<NavigationItem[]>([]);

  /**
   * The current route, as on `lc-sidenav`. It decides which group starts
   * expanded; when empty, the router's URL does (3.5 rules).
   * @default ''
   */
  readonly activeRoute = input('');

  /**
   * The 66 px icon rail. One-way here (a `model` on `lc-sidenav`).
   * @default false
   */
  readonly collapsed = input(false);

  /**
   * Whether the docked rail is open; a closed one is 0 px wide, as on `lc-sidenav`.
   * @default false
   */
  readonly open = input(false);

  /**
   * Width of the rail, as on `lc-sidenav`.
   * @default '320px'
   */
  readonly width = input('320px');

  /**
   * Surface, as on `lc-sidenav`: `default` (the rail) or `transparent` (the
   * side navigation on the page, 48 px pills).
   * @default 'default'
   */
  readonly variant = input<SidenavVariant>('default');

  /**
   * Height of the rows, as on `lc-sidenav` (since 3.65): `'sm'` draws 36 px
   * rows from 1024 px window width with a mouse or trackpad. Give both the
   * same value, else the rail shifts when it loads.
   * @default 'md'
   */
  readonly itemSize = input<SidenavItemSize>('md');

  /**
   * Theme, as on `lc-sidenav`.
   * @default 'auto'
   */
  readonly theme = input<'light' | 'dark' | 'auto'>('auto');

  /**
   * Position, as on `lc-sidenav`.
   * @default 'left'
   */
  readonly position = input<SidenavPosition>('left');

  /**
   * Reserves the logo block, as `showLogo` on `lc-sidenav`.
   * @default false
   */
  readonly showLogo = input(false);

  /**
   * Height of the logo block, as on `lc-sidenav`.
   * @default 'md'
   */
  readonly logoSize = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');

  /**
   * Height of what stands in `[sidenav-top]` of `lc-sidenav`, e.g. `'40px'` or
   * `'2.5rem'` (since 4.1): draws a shape of that height above the rows. Empty:
   * no room. Follows `--lc-sidenav-top`; not shown on the collapsed rail.
   * @default ''
   */
  readonly topHeight = input('');

  /**
   * What the collapsed rail draws instead of `items`, as on `lc-sidenav` (since 4.2):
   * one icon per entry. Not used while expanded. `null`: the rail draws `items`.
   * @default null
   */
  readonly railItems = input<NavigationItem[] | null>(null);

  /**
   * Height of what stands in `[sidenav-rail-top]` of `lc-sidenav`, e.g. `'44px'` (since
   * 4.2): draws a shape of that height, 44 px wide, above the icons of the collapsed
   * rail. Empty: no room. Not shown while expanded.
   * @default ''
   */
  readonly railTopHeight = input('');

  /**
   * Height of what stands at the bottom edge of `lc-sidenav`, e.g. `'44px'` for an
   * account button (since 4.2): `[sidenav-bottom]`, on the collapsed rail
   * `[sidenav-rail-bottom]` where the app fills it. Empty: no room.
   * @default ''
   */
  readonly bottomHeight = input('');

  /**
   * Keeps the row of the collapse button at the bottom of the rail, as
   * `showCollapseToggle` on `lc-sidenav` (since 4.3): a shape stands for its icon.
   * Give both the same value, else the entries above it can move when the sidenav loads.
   * @default false
   */
  readonly showCollapseToggle = input(false);

  /**
   * Ids of the open groups, at any depth, as on `lc-sidenav` (since 4.1); the
   * groups around the current item are open anyway. One-way here.
   * @default []
   */
  readonly expandedGroups = input<readonly string[]>([]);

  /**
   * Ids of the folded sections, as on `lc-sidenav` (since 4.1): their items are
   * left out. The section with the current item stays open, and the rail ignores
   * folding.
   * @default []
   */
  readonly collapsedSections = input<readonly string[]>([]);

  /**
   * Set it as on `lc-sidenav`: the same groups then stand open (since 4.1).
   * @default false
   */
  readonly groupLinks = input(false);

  /**
   * Items of a section without an `icon` keep the icon column, so all labels
   * start on one line (since 4.1). Inside a group the column is kept when another
   * item of the group has an icon. Not on the collapsed rail.
   * @default false
   */
  readonly reserveIcon = input(false);

  /** The items in display order. @internal */
  protected readonly sortedItems = computed(() => sortNavigationItems(this.items()));

  /** The entries of the collapsed rail, plain icons in display order, or `null` where it draws `items`. @internal */
  protected readonly railEntries = computed(() => {
    const rail = this.collapsed() ? this.railItems() : null;
    return rail && sortRailNavigationItems(rail).map((item) => ({ ...item, children: undefined, hasChildren: false }));
  });

  /** The current item, by `lc-sidenav`'s rules. @internal */
  private readonly current = computed(() => {
    const active = this.activeRoute();
    const path = active === '' && this.router ? navigationPath(this.router, this.routerUrl()) : '';
    return currentNavigationItem(navigationLinks(this.sortedItems(), this.groupLinks()), active, path);
  });

  /** The groups `lc-sidenav` opens on load: `expandedGroups` and the groups of the current item. @internal */
  private readonly expanded = computed(() => new Set([...this.expandedGroups(), ...currentItemParents(this.items(), this.current())]));

  /** The rail's classes, in `lc-sidenav`'s order, always docked. @internal */
  protected readonly railClasses = computed(() => {
    const classes = ['lc-sidenav', `lc-sidenav--${this.position()}`, 'lc-sidenav--docked'];
    if (this.open()) classes.push('lc-sidenav--open');
    if (this.collapsed()) classes.push('lc-sidenav--collapsed');
    if (this.theme() !== 'auto') classes.push(`lc-sidenav--${this.theme()}`);
    if (this.variant() === 'transparent') classes.push('lc-sidenav--transparent');
    if (this.itemSize() === 'sm') classes.push('lc-sidenav--items-sm');
    return classes.join(' ');
  });

  /** The rail's width, as `lc-sidenav` sets it. @internal */
  protected readonly railWidth = computed(() => (this.collapsed() ? '66px' : this.width()));

  constructor() {
    this.router?.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.routerUrl.set(this.router?.url ?? '/'));
  }

  /** Whether the item is a group. @internal */
  protected readonly isGroup = isNavigationGroup;

  /** Whether the item is a group with a page of its own: its arrow is a button beside it. @internal */
  protected isLinked(item: NavigationItem): boolean {
    return isLinkedGroup(item, this.groupLinks());
  }

  /** How heavy `lc-sidenav` draws the label: it decides where the lines break. @internal */
  protected weight(item: NavigationItem): 'strong' | 'quiet' | null {
    const current = this.current();
    if (item === current) return 'strong';
    if (this.variant() === 'transparent') return null;
    if (item.muted) return 'quiet';
    return current && containsItem(item, current) ? 'strong' : null;
  }

  /** Whether an item of the group draws an icon. @internal */
  protected readonly hasIconColumn = hasIconColumn;

  /** Whether the item is a group that starts expanded. @internal */
  protected isExpanded(item: NavigationItem): boolean {
    return isNavigationGroup(item) && this.expanded().has(item.id);
  }

  /** Whether a section starts folded: not on the rail, nor around the current item. @internal */
  protected isFolded(section: NavigationItem): boolean {
    if (!section.collapsible || this.collapsed() || !this.collapsedSections().includes(section.id)) return false;
    const current = this.current();
    return !current || !containsItem(section, current);
  }

  /** The label bar's width for the row at `index`. @internal */
  protected labelWidth(index: number): string {
    return LABEL_WIDTHS[index % LABEL_WIDTHS.length];
  }
}
