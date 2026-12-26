import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent, type IconTileAccent } from '@lifecorner/angular-ui-kit/icon-tile';

/**
 * Visual size of the page header.
 * - `compact`     — dense data-tool pages and section headings (18 px)
 * - `secondary` — a second title under the page's main one, e.g. the other
 *                   language of a bilingual page (20 px, `--lc-font-size-xl`; the
 *                   `compact` spacing; since 3.9)
 * - `default`     — standard app pages: the page title on the responsive title
 *                   scale (`--lc-title`: 23 px compact; roomy 27 px below 768 px, 32 px above)
 * - `comfortable` — landing-page hero feel (30 px)
 * - `title-compact` — the look of `title` with 32 px at every window width
 *                   (since 3.65)
 * - `display`     — the display greeting: 40 px on phones, 52 / 56 / 60 / 72 px
 *                   from 1024 / 1280 / 1440 / 1920 px (`--lc-display`)
 * - `auth`        — the sign-in and registration `<h1>`: 30 px, 34 px from
 *                   1024 px (`--lc-auth-title`)
 */
export type PageHeaderSize = 'compact' | 'secondary' | 'default' | 'comfortable' | 'title-compact' | 'display' | 'auth';

/**
 * Space above the page header's content (since 3.15).
 * - `default` — the size's block padding (the density's card padding: 17 px,
 *               roomy 22 px from 768 px; `comfortable` 40, `compact` and
 *               `secondary` 12)
 * - `none` 0 · `sm` 8 px · `md` 16 px
 */
export type PageHeaderPaddingTop = 'default' | 'none' | 'sm' | 'md';

/**
 * Page header — top-of-page title block with optional subtitle,
 * breadcrumbs, badge, description and an actions area.
 *
 * Use for the title block of an app page; the start band of a website is lc-hero.
 *
 * Density-aware, slot-based, no Tailwind. Drop it at the top of any route
 * to get consistent rhythm between title, metadata and content below.
 *
 * Slots:
 *  - `[slot="breadcrumbs"]`   — rendered above the title (e.g. `<lc-breadcrumbs>`)
 *  - `[slot="title-suffix"]`  — inline beside the title, after the optional `badge`
 *                               (for one or more status chips/badges); rendered
 *                               inside the heading, so it is part of its name
 *  - `[slot="title-aside"]` — beside the heading and outside it (since 3.44):
 *                               status chips and live regions (`role="status"`)
 *                               that must not join the heading's accessible name.
 *                               Hidden when empty.
 *                               `--lc-page-header-title-aside-below: 1` puts it on
 *                               its own line under the title row, so the actions
 *                               keep the title's line (visual order title → actions
 *                               → aside; keep it free of focusable content)
 *  - `[slot="actions"]`       — right-aligned actions (buttons, menus)
 *  - `[slot="meta"]`          — secondary metadata under the title row (chips, tags)
 *  - default                  — short header-internal description text
 *
 * `overline` renders a short label (a date, a section) **above** the
 * title but **after** it in the DOM, so a screen reader that lands on the
 * heading reads the title first and the overline next.
 *
 * CSS hooks (since 3.44): `--lc-page-header-overline-fg` (default
 * `--lc-mark`), `--lc-page-header-title-font-size` (default: the size's
 * value; for `default` the density's page title, 23 px compact, roomy 27 px below 768 px and 32 px above),
 * `--lc-page-header-title-aside-below` (`0`|`1`, default `0`). Since 4.0:
 * `--lc-page-header-padding-block` and `--lc-page-header-padding-inline`
 * (default: the size's value, at the sides behind `--lc-content-padding-inline`, the
 * edge of `lc-container` and `lc-header`; `0` inside `lc-app-page`, whose padding and
 * gap already place the header).
 *
 * `focusTitle()` (since 3.60) moves focus to the title's heading
 * (`tabindex="-1"`, out of the Tab order) after an action replaced the page's
 * state (WCAG 2.4.3).
 *
 * Full-blown navigation primitives like `lc-tabs` — which render both the tab
 * strip **and** their panel content — belong **below** the page header, never
 * inside it. The header stays focused on page identity.
 *
 * @example
 * ```html
 * <lc-page-header
 *   title="Reports"
 *   subtitle="Compare period-over-period metrics"
 *   [showDivider]="true"
 * >
 *   <lc-breadcrumbs slot="breadcrumbs" [items]="crumbs" />
 *   <lc-chip slot="title-suffix" size="sm">Beta</lc-chip>
 *   <lc-chip slot="title-suffix" size="sm" tone="success">Ready</lc-chip>
 *   <lc-button slot="actions" variant="primary">New report</lc-button>
 *   <lc-chip slot="meta">12 active</lc-chip>
 * </lc-page-header>
 * ```
 */
@Component({
  selector: 'lc-page-header',
  standalone: true,
  imports: [IconComponent, IconTileComponent, NgTemplateOutlet],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'hostClasses()',
    '[attr.aria-busy]': 'titleLoading() && !title() ? "true" : null',
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
})
export class PageHeaderComponent {
  /**
   * Main heading text. Since 3.55: the host keeps no `title` attribute, so a
   * static `title="…"` shows no browser tooltip over the whole component.
   * @default undefined
   */
  title = input<string | undefined>(undefined);
  /**
   * While the title is not known yet (since 4.0): a placeholder stands in the title row
   * in the height of the title, so the icon, the title aside and the actions stand where
   * they will later and nothing moves when the title comes. No heading is rendered
   * meanwhile, and the header is `aria-busy` until then.
   * @default false
   */
  titleLoading = input<boolean>(false);

  /**
   * Optional leading icon (Tabler icon name) rendered as a brand tile to the
   * left of the title block, mirroring `lc-card`'s header icon. Purely additive.
   *
   * @default undefined
   */
  icon = input<string | undefined>(undefined);

  /**
   * Visual treatment of the leading icon tile.
   * - brand: solid brand tile (`--lc-fill`) with white ink (default)
   * - subtle: tinted tile (`--lc-selected`) with `--lc-mark` ink
   * @default 'brand'
   */
  iconVariant = input<'brand' | 'subtle'>('brand');

  /**
   * The colour of an area on the icon tile (since 4.0), like `iconAccent` of a row in
   * `lc-list`: the project or the part of the app that the page belongs to. It wins
   * over `iconVariant`.
   * @default undefined
   */
  readonly iconAccent = input<IconTileAccent | undefined>(undefined);

  /**
   * Size of the leading icon tile: `md` (40 px, default) or `sm` (32 px).
   * @default 'md'
   */
  iconSize = input<'sm' | 'md'>('md');

  /**
   * Short supporting line below the title.
   * @default undefined
   */
  subtitle = input<string | undefined>(undefined);

  /**
   * Short label shown above the title (e.g. the date on a daily view, a
   * section name): semibold in `--lc-mark`; 13 px at every width. Rendered right after the heading in the
   * DOM, so the heading is read first.
   *
   * @default undefined
   */
  overline = input<string | undefined>(undefined);

  /**
   * Heading level for the title — affects semantics, not size.
   * @default 1
   */
  headingLevel = input<1 | 2 | 3>(1);

  /**
   * Visual size of the page header.
   * - `compact`     — dense data-tool pages and section headings (18 px)
   * - `secondary`   — a second title under the main one, e.g. the other
   *                   language of a bilingual page (20 px, compact spacing)
   * - `default`     — standard app pages: the title on the responsive title scale
   *                   (`--lc-title`), with its line height and tracking
   * - `comfortable` — landing-page hero feel (30 px)
   * - `title-compact` — the title at 32 px at every window width (since 3.65),
   *                   for dense app pages
   * - `display`     — the display greeting, 40–72 px, weight 700
   * - `auth`        — the sign-in and registration `<h1>`, 30 / 34 px
   * @default 'default'
   */
  size = input<PageHeaderSize>('default');

  /**
   * Whether to render a divider line below the header.
   * @default false
   */
  showDivider = input<boolean>(false);

  /**
   * Optional badge text next to the title (e.g. `Beta`).
   * @default undefined
   */
  badge = input<string | undefined>(undefined);

  /**
   * Remove the header's own horizontal padding so its content sits flush with
   * the container edge. Use when the header is already inside a padded wrapper
   * (e.g. `<lc-container>`) and you'd otherwise get a double inset. The divider,
   * when shown, always spans the full width regardless of this setting.
   * @default false
   */
  noPaddingX = input<boolean>(false);

  /**
   * Space above the header content. `'default'`: the size's block padding
   * (the density's card padding: 17 px, roomy 22 px from 768 px; comfortable 40, compact/secondary 12). `'none'` 0, `'sm'` 8 px,
   * `'md'` 16 px. The bottom padding is unchanged. Use `'none'` with
   * `lc-app-page` `paddingTop="md"` to put the `h1` 16 px below `lc-header`.
   * @default 'default'
   */
  paddingTop = input<PageHeaderPaddingTop>('default');

  /**
   * Classes of the heading: the global type-scale class (`lc-display`,
   * `lc-auth-title`) joins the component class for those sizes.
   */
  protected titleClasses = computed(() => {
    const scale: Partial<Record<PageHeaderSize, string>> = {
      display: 'lc-display',
      auth: 'lc-auth-title',
    };
    return ['lc-page-header__title', scale[this.size()]].filter(Boolean).join(' ');
  });

  /** The rendered title heading, any level (since 3.60); none without a `title`. */
  private readonly titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');

  /**
   * Moves focus to the title's heading (since 3.60), e.g. after „Erneut versuchen“
   * replaced a page's state (WCAG 2.4.3). The heading gets `tabindex="-1"` first:
   * no Tab stop, and a screen reader reads it with its level (1, 2 or 3). Call it
   * after the new content has rendered: `afterNextRender(() =>
   * this.header().focusTitle(), { injector })` with `header =
   * viewChild.required(PageHeaderComponent)`. Does nothing without a `title`.
   */
  focusTitle(): void {
    const heading = this.titleEl()?.nativeElement;
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }

  protected hostClasses = computed(() =>
    [
      'lc-page-header',
      `lc-page-header--size-${this.size()}`,
      this.showDivider() ? 'lc-page-header--divided' : null,
      this.overline() ? 'lc-page-header--has-overline' : null,
      this.noPaddingX() ? 'lc-page-header--flush-x' : null,
      this.paddingTop() !== 'default' ? `lc-page-header--pad-top-${this.paddingTop()}` : null,
    ]
      .filter(Boolean)
      .join(' '),
  );
}
