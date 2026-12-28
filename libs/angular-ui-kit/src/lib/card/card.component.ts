import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  HostListener,
  computed,
  effect,
  isDevMode,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, type Params } from '@angular/router';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHEVRON_DOWN } from '@lifecorner/angular-ui-kit/icons';
import type { BadgeTone } from '@lifecorner/angular-ui-kit/badge';
import { provideSurface } from '@lifecorner/angular-ui-kit/internal/surface';

/** Visual variant of `lc-card`. */
export type CardVariant = 'outlined' | 'flat' | 'muted';

/** Heading level of `lc-card`'s built-in title. */
export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;

/**
 * Layout of `lc-card`'s `[card-footer]` slot: `default` (a flex row, end-aligned),
 * `equal` (children at equal width, stacked in a narrow card) or `equal-inline`
 * (since 3.65: equal columns at every card width).
 */
export type CardFooterLayout = 'default' | 'equal' | 'equal-inline';

/**
 * Where the button role of a `clickable` card sits (since 3.44): `card` (the
 * card itself, as before) or `heading` (a button inside the title's heading,
 * stretched over the card).
 */
export type CardClickTarget = 'card' | 'heading';

/** Spacing of `lc-card`'s built-in head (since 3.44): `md` (as before) or the denser `sm`. */
export type CardHeaderSize = 'md' | 'sm';

/** Counter for generated ids (since 3.36): creation order, so prerendered HTML is the same in every build. */
let nextCardId = 0;

/** Whether a `route` value is a link: `''`, `null` and `undefined` are not. */
function hasRoute(route: string | readonly unknown[] | null | undefined): boolean {
  return route !== '' && route !== null && route !== undefined;
}

/**
 * Card component for content grouping and visual hierarchy.
 *
 * Use for a group of content with a header, actions or a link for the whole card; a short example note with a chip is lc-note.
 *
 * Features:
 * - Variant styles (outlined, flat, muted)
 * - Configurable padding (none, xs, sm, md, lg)
 * - Border radius options (none, sm, md, lg, xl, full)
 * - Optional title display, with an optional leading icon tile or a small
 *   picture of your own before it (`[card-header-start]`, since 4.1)
 * - Content projection for flexible body content
 * - Link mode (since 3.24): `href` or `route` make the whole card a real link,
 *   the title stays a heading
 * - Equal footer (since 3.29): `footerLayout="equal"` gives two answers of
 *   equal weight in the `[card-footer]` slot the same width
 * - Collapsible (since 3.36): `collapsible` with `[(expanded)]` turns the head
 *   into one toggle that opens and closes the body and footer
 * - Title size hook: `--lc-card-title-font-size` (default: the density's card title,
 *   16 px compact and 17 px roomy)
 * - Divider hook: `--lc-card-divider-color` (default since 4.0: none under the
 * head; `var(--lc-hairline)` brings the line back)
 * - Head distance hook (since 4.2): `--lc-card-header-gap` (default `6px`, `4px`
 *   with `headerSize="sm"`) is the distance below the head. `12px` for a head with a
 *   framed control, such as a select, that is 44 px high on a phone
 * - Subtitle size hook (since 3.53):
 *   `--lc-card-subtitle-font-size` (default `.8125rem`, 13 px);
 * `var(--lc-font-size-xs)` sets the 12 px step of the type scale
 * - Gap hook (since 4.1): `--lc-card-body-gap` (default `0`) is the distance
 *   between the parts projected into the body; `var(--lc-gap)` follows the density.
 *   Set it on the card or on any ancestor; cards inside take it too. Use it in
 *   place of a wrapper of your own around the parts: in a wrapper an `lc-table`
 *   no longer runs to the edges of the card
 * - `focusTitle()` (since 3.54): moves focus to the title's heading
 *   (`tabindex="-1"`, out of the Tab order) after an action replaced the card's
 *   content, so focus doesn't fall back to the page (WCAG 2.4.3); since 3.60: a
 *   `clickable` card that is itself the button is focused itself, also without a
 *   `title`
 * - In a component of your own around the card, add
 *   `providers: [provideSurface()]` (since 4.1, same entry), so that what a page
 *   projects through it has no second frame; see *Design Tokens/Surfaces*
 *
 * @example
 * ```html
 * <lc-card title="Card Title" variant="outlined" padding="md">
 *   <p>Card body content</p>
 * </lc-card>
 *
 * <!-- With a leading brand-tile icon in the header -->
 * <lc-card title="Repository" subtitle="Checkout &amp; profile" icon="git-branch">
 *...
 * </lc-card>
 *
 * <!-- An overview card that opens a page: heading h2 with a link inside -->
 * <lc-card title="Innenhof Ostkai" variant="outlined" [headingLevel]="2"
 *          [route]="['/projekte', 'innenhof-ostkai']" [queryParams]="{ ansicht: 'aufgaben' }">
 *...
 * </lc-card>
 *
 * <!-- Two answers of equal weight (since 3.29): primary answer first -->
 * <lc-card title="Pflegevertrag" variant="outlined" footerLayout="equal">
 *...
 *   <div card-footer>
 *     <lc-button variant="outline" size="lg" [fullWidth]="true">Stimmt</lc-button>
 *     <lc-button variant="outline" size="lg" [fullWidth]="true">Kein Vertrag</lc-button>
 *   </div>
 * </lc-card>
 * ```
 */
@Component({
  selector: 'lc-card',
  standalone: true,
  imports: [IconComponent, NgTemplateOutlet, RouterLink],
  providers: [provideSurface()],
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lc-card--footer-equal]': "footerLayout() === 'equal'",
    '[class.lc-card--footer-equal-inline]': "footerLayout() === 'equal-inline'",
    '[class.lc-card--collapsed]': 'isCollapsible() && !expanded()',
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
  viewProviders: [ɵprovideKitIcons([ICON_CHEVRON_DOWN])],
})
export class CardComponent {
  /**
   * Optional title rendered as a styled header. For complex headers (e.g. title +
   * action button), use content projection instead. Since 3.55: the host keeps no
   * `title` attribute, so a static `title="…"` shows no browser tooltip over the
   * whole component.
   * @default undefined
   */
  title = input<string | undefined>(undefined);

  /**
   * Optional subtitle rendered below the title. Its size is the public hook
   * `--lc-card-subtitle-font-size` (since 3.53, default `.8125rem`).
   * @default undefined
   */
  subtitle = input<string | undefined>(undefined);

  /**
   * Optional leading icon (Tabler icon name) rendered as a teal brand tile to
   * the left of the title. Only shown when `title` is set. For another picture
   * use the slot `[card-header-start]` (since 4.1).
   * @default undefined
   */
  icon = input<string | undefined>(undefined);

  /**
   * Visual treatment of the leading icon tile.
   * - brand: solid teal tile (`--lc-fill`) with white ink (default)
   * - subtle: tinted tile (`--lc-selected`) with `--lc-mark` ink and a `--lc-field-line` border
   * @default 'brand'
   */
  iconVariant = input<'brand' | 'subtle'>('brand');

  /**
   * Size of the leading icon tile.
   * - md: 2.25rem tile (default)
   * - sm: compact ~1.75rem chip for dense card headers
   * @default 'md'
   */
  iconSize = input<'sm' | 'md'>('md');

  /**
   * Optional badge text/count shown next to the title (e.g. item count).
   * For a richer status badge (e.g. a leading status dot), project an
   * `lc-badge` into the `card-badge` slot instead — the slot takes precedence.
   * @default undefined
   */
  badge = input<string | undefined>(undefined);

  /**
   * Tone of the badge.
   * @default 'neutral'
   */
  badgeTone = input<BadgeTone>('neutral');

  /**
   * Visual variant of the card
   * - outlined: the surface with a hairline border (`--lc-hairline`) (default)
   * - flat: no border
   * - muted: the quiet "coming soon" tile: `--lc-sunken` ground, the same
   *   hairline, secondary ink, its own icons in `--lc-ink-3`; since 4.1 an icon
   *   tile, a button or a badge in it keeps its colours. Never clickable:
   *   `clickable` is ignored; `href` and `route` are ignored too
   * @default 'outlined'
   */
  variant = input<CardVariant>('outlined');

  /**
   * Padding inside the card. Below 481 px viewport width the padding doesn't
   * grow with the text size (since 3.60.1).
   * @default 'md'
   */
  padding = input<'none' | 'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the card is clickable (hover effects, cursor pointer). Has no
   * effect on a link card (`href`/`route`).
   * @default false
   */
  clickable = input<boolean>(false);

  /**
   * Whether the card is selected (if clickable)
   * @default false
   */
  selected = input<boolean>(false);

  /**
   * Draws the border in the accent colour, for the one card of a page that asks
   * for something (since 4.1). Only the border changes: it is not `selected`, so
   * there is no tint and nothing is announced. Ignored on `variant="muted"`.
   * @default false
   */
  highlighted = input<boolean>(false);

  /**
   * Border radius size: `none`, `sm` (badge corner), `md`, `lg` and `xl` (the
   * card corner, `--lc-radius-card`; `xl` for a content card) or `full`.
   * @default 'md'
   */
  borderRadius = input<'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');

  /**
   * Heading level of the built-in `title` (`h2`–`h6`), so the card fits the
   * page's outline. Semantics only, the look stays the same.
   * @default 3
   */
  headingLevel = input<CardHeadingLevel>(3);

  /**
   * Accessible name. On a link card (`href`/`route`) it names the link
   * instead of the card; it must contain the visible title (WCAG 2.5.3) and
   * the heading reads it too, so keep it short. Without it the link is named
   * by the title, and the card's content (badge, list) is read as normal
   * content. On other cards it labels the card.
   * @default undefined
   */
  ariaLabel = input<string | undefined>(undefined);

  /**
   * URL the card links to (since 3.24). The card becomes a real link: the
   * built-in `title` is an `<a href>` inside its heading, and the link covers
   * the whole card (click, Enter, middle click, "open in new tab", "copy
   * link"). No router needed; works in prerendered HTML. Wins over `route`.
   * Ignored by `muted`. On a link card `clickable` has no effect and
   * `clicked` is not emitted.
   * @default undefined
   */
  href = input<string | undefined>(undefined);

  /**
   * In-app route the card links to through the Angular router (`RouterLink`
   * commands: `'/projekte/neu'` or `['/projekte', id]`), relative to the
   * consumer's route, rendered as a real `<a href>` like `href`. Needs the
   * app's router (`provideRouter`); without one, use `href`. `''` and `null`
   * mean no link.
   * @default undefined
   */
  route = input<string | readonly unknown[] | null | undefined>(undefined);

  /**
   * Query parameters of `route`, as `RouterLink`'s `queryParams`
   * (`{ ansicht: 'laeufe' }`). Ignored with `href` (write the query into the
   * URL).
   * @default undefined
   */
  queryParams = input<Params | null | undefined>(undefined);

  /**
   * Layout of the `[card-footer]` slot (since 3.29). `equal`: its children
   * share the row at equal width once the card is at least 480 px (30rem) wide,
   * and stack full width, 8 px apart, below that (the card's own width, at any
   * viewport; long labels wrap inside the buttons, which get the row's height).
   * For two answers of equal weight, put `<lc-button variant="outline"
   * size="lg" [fullWidth]="true">` in it, primary answer first; the card adds
   * layout only (divider and spacing as `default`) and never restyles the
   * buttons. The card becomes a size container and takes its parent's full
   * width. Keep the default `padding` (with `none` the buttons' focus ring is
   * clipped). Works in link cards (the buttons stay clickable above the link)
   * and in prerendered HTML (CSS only).
   * `equal-inline` (since 3.65): equal columns at every card width, also on a
   * phone, 8 px apart. Long labels wrap inside their button, and all buttons
   * take the row's height; the footer stacks only when a word does not fit its
   * column. One button fills the row, three share it.
   * @default 'default'
   */
  footerLayout = input<CardFooterLayout>('default');

  /**
   * The card can close (since 3.36): the head (icon, title, subtitle) becomes
   * one toggle, a button inside the title's heading with `aria-expanded` and
   * `aria-controls`, whose hit area is the whole head (at least 44 px high);
   * Enter, Space or a click open and close the body and the `[card-footer]`. A
   * chevron at the end of the head shows the state. `[card-header-action]`
   * stays a separate control beside it. Needs the built-in `title` (otherwise
   * ignored); wins over `clickable`, `href` and `route`, which are then
   * ignored; ignored on `muted`. Bind `[(expanded)]`.
   * @default false
   */
  collapsible = input<boolean>(false);

  /**
   * Open state of a `collapsible` card (since 3.36), two-way: `[(expanded)]`.
   * Open by default, so a plain `collapsible` hides nothing; set `false` for a
   * card that starts closed (also in prerendered HTML). Closed, only the head
   * shows: the body is `hidden` and the footer is not displayed.
   * @default true
   */
  readonly expanded = model<boolean>(true);

  /**
   * Where the button role of a `clickable` card with a `title` sits
   * (since 3.44). `'card'`: the card is the button (as before), so its heading
   * is lost inside `role="button"`. `'heading'`: a `<button>` inside the
   * title's heading, stretched over the card (the link card's pattern): the
   * heading stays in the page outline, the card is still one tab stop, and a
   * click anywhere, Enter or Space emit `clicked` once. `ariaLabel` then
   * names that button and must contain the title (WCAG 2.5.3). Without a title,
   * `'card'` applies.
   * @default 'card'
   */
  clickTarget = input<CardClickTarget>('card');

  /**
   * Keep the title on one line with an ellipsis (since 3.44); the full title is
   * the heading's `title` attribute. A badge beside it never shrinks. At large
   * text on a phone the badge moves under the title (since 3.60.1). From 125 %
   * text size it shows up to two lines (since 4.1).
   * @default false
   */
  truncateTitle = input<boolean>(false);

  /**
   * Spacing of the built-in head (since 3.44). `'sm'`: 4 px padding and 4 px
   * margin below the head (`md`: 6 / 6), and a collapsible head is at least 32
   * px high instead of 44 px, while its toggle's hit area stays 44 px (it
   * reaches 6 px above and 7 px below the head).
   * @default 'md'
   */
  headerSize = input<CardHeaderSize>('md');

  /**
   * Let the built-in head wrap (since 3.50): when the title would get less than
   * `--lc-card-header-title-min-width` (default `12rem`) beside
   * `[card-header-action]`, the action takes a line of its own under the title
   * at the head's full width (12 px below), so a search on a phone card never
   * covers the title. On a collapsible card the chevron follows the action onto
   * that line. Wide cards look as before. CSS only, so it holds in prerendered
   * HTML. From 125 % text size every head wraps like this where its parts don't
   * fit (since 3.60.1). Without it the action moves below the title only where
   * the title's longest word has no room beside it (since 4.1).
   * @default false
   */
  headerActionWrap = input<boolean>(false);

  /**
   * Emitted when a `clickable` card is clicked or activated with Enter or
   * Space. Not emitted on a link card (`href`/`route`): the link navigates by
   * itself (one navigation); bind the native `(click)` for analytics.
   */
  readonly clicked = output<MouseEvent>();

  /** Generated id prefix (since 3.36): creation order, so prerendered HTML is the same in every build. */
  private readonly uid = `lc-card-${nextCardId++}`;

  /** Id of the body a collapsible card's toggle controls. */
  protected readonly bodyId = `${this.uid}-body`;

  /** Id of the subtitle that describes a collapsible card's toggle. */
  protected readonly subtitleId = `${this.uid}-subtitle`;

  /**
   * Whether the card collapses (since 3.36): `collapsible` with a built-in
   * title, except for the muted tile.
   */
  protected readonly isCollapsible = computed(
    () => this.collapsible() && !!this.title() && this.variant() !== 'muted',
  );

  /**
   * How the card links (since 3.24): `href` wins over `route`; `''`/`null`
   * routes are no link, and the muted "coming soon" tile never links. A
   * collapsible card (since 3.36) never links.
   */
  protected readonly linkMode = computed<'href' | 'route' | null>(() => {
    if (this.variant() === 'muted' || this.isCollapsible()) return null;
    if (this.href()) return 'href';
    return hasRoute(this.route()) ? 'route' : null;
  });

  /**
   * Whether the card acts as a button: `clickable`, except for the muted
   * "coming soon" tile, which is never interactive, a link card, whose anchor
   * is the only interactive element, and a collapsible card (since 3.36), whose
   * toggle is.
   */
  protected isClickable = computed(
    () => this.clickable() && this.variant() !== 'muted' && !this.linkMode() && !this.isCollapsible(),
  );

  /**
   * Whether the button role sits in the heading (since 3.44): a clickable card
   * with a built-in title and `clickTarget="heading"`.
   */
  protected readonly headingTarget = computed(
    () => this.isClickable() && this.clickTarget() === 'heading' && !!this.title(),
  );

  /** The heading's `title` attribute while `truncateTitle` is on (since 3.44). */
  protected readonly headingTitle = computed(() => (this.truncateTitle() ? this.title() ?? null : null));

  /** Opens or closes a collapsible card; `expandedChange` emits the new state. */
  protected toggle(): void {
    this.expanded.set(!this.expanded());
  }

  /** The card element (since 3.54): focused by `focusTitle()` when the card is the button. */
  private readonly cardEl = viewChild.required<ElementRef<HTMLElement>>('cardEl');

  /** The rendered title heading, any level and branch (since 3.54); none without a `title`. */
  private readonly titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');

  /**
   * Moves focus to the card's title (since 3.54), e.g. after an action replaced the
   * card's content, so focus doesn't fall back to the page (WCAG 2.4.3). It gives
   * the title's heading `tabindex="-1"` first, so the heading stays out of the Tab
   * order and a screen reader reads it with its level. A link, heading-button or
   * toggle title keeps its control: the heading gets focus, nothing is activated,
   * and Tab reaches the control next. A `clickable` card that is itself the button
   * (`clickTarget="card"`) is focused itself. Call it after the new content has
   * rendered, e.g. `afterNextRender(() => this.card().focusTitle(), { injector })`
   * with `card = viewChild.required(CardComponent)`. A `clickable` card that is
   * itself the button is focused itself, also without a `title` (since 3.60).
   * Otherwise it does nothing without a `title`.
   */
  focusTitle(): void {
    // Since 3.60: the rendered role="button" card, titled or not; nothing is
    // activated (no click, no clicked).
    if (this.isClickable() && !this.headingTarget()) {
      // A focusable heading inside role="button" would be a nested control.
      this.cardEl().nativeElement.focus();
      return;
    }
    if (!this.title()) return;
    const heading = this.titleEl()?.nativeElement;
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }

  /**
   * `ariaLabel` on the card; on a link card it names the anchor instead, and
   * with `clickTarget="heading"` the heading's button (since 3.44).
   */
  protected readonly cardAriaLabel = computed(() =>
    this.linkMode() || this.headingTarget() ? undefined : this.ariaLabel(),
  );

  constructor() {
    if (isDevMode()) {
      effect(() => {
        if (!this.collapsible() || this.variant() === 'muted') return;
        if (!this.title()) {
          console.warn('[lc-card] collapsible needs the built-in title: ignored');
        } else if (this.clickable() || this.href() || hasRoute(this.route())) {
          console.warn('[lc-card] collapsible wins over clickable, href and route: they are ignored');
        }
      });
      effect(() => {
        if (!this.linkMode()) return;
        if (this.href() && hasRoute(this.route())) {
          console.warn('[lc-card] href and route are both set: href wins');
        }
        if (!this.title() && !this.ariaLabel()) {
          console.warn('[lc-card] a link card without title needs an ariaLabel to name its link');
        }
      });
    }
  }

  /**
   * Compute card CSS classes based on inputs
   */
  protected cardClasses = computed(() => {
    const classes = [
      'card',
      `card-${this.variant()}`,
      `card-padding-${this.padding()}`,
      `card-radius-${this.borderRadius()}`,
    ];

    // Since 3.44: with the button in the heading, the card looks and reacts
    // like a link card (stretched control, ring on the card, nested controls
    // lifted).
    if (this.isClickable() && !this.headingTarget()) {
      classes.push('card-clickable');
    }

    // A link card looks and reacts like a clickable one (since 3.24).
    if (this.linkMode() || this.headingTarget()) {
      classes.push('card-linked');
    }

    // Since 3.44: one-line title, dense head.
    if (this.truncateTitle()) {
      classes.push('card-truncate-title');
    }
    if (this.headerSize() === 'sm') {
      classes.push('card-header-sm');
    }

    // The muted tile is never interactive, so it is never selected either.
    if (this.selected() && this.variant() !== 'muted') {
      classes.push('card-selected');
    }

    // Since 4.1: the accent line. A quiet tile never asks for something.
    if (this.highlighted() && this.variant() !== 'muted') {
      classes.push('card-highlighted');
    }

    // A collapsible card (since 3.36), and its closed state.
    if (this.isCollapsible()) {
      classes.push('card-collapsible');
      if (!this.expanded()) classes.push('card-collapsed');
    }

    // Since 3.50: the head may wrap its action onto a line of its own.
    if (this.headerActionWrap()) {
      classes.push('card-header-wrap');
    }

    return classes.join(' ');
  });

  /**
   * Compute ARIA role based on clickable state
   */
  protected role = computed(() => (this.isClickable() && !this.headingTarget() ? 'button' : 'article'));

  /** The card itself is the tab stop only when it is the button. */
  protected readonly cardTabindex = computed(() => (this.isClickable() && !this.headingTarget() ? 0 : null));

  /**
   * Handle card click events
   */
  protected handleClick(event: MouseEvent): void {
    if (this.isClickable()) {
      this.clicked.emit(event);
    }
  }

  /**
   * Handle keyboard events for accessibility
   */
  @HostListener('keydown', ['$event'])
  protected handleKeydown(event: KeyboardEvent): void {
    // Since 3.44: the heading's native button turns Enter/Space into its own
    // click, which reaches handleClick once.
    if (this.headingTarget()) return;
    if (this.isClickable() && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      const mouseEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      });
      this.clicked.emit(mouseEvent);
    }
  }
}
