import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

/**
 * The shell's header height var (since 3.61); `lc-app-page` overrides it on its
 * host with the visible bottom (since 3.63).
 */
const HEADER_VAR = '--_lc-app-shell-header';

/**
 * Horizontal padding of `lc-app-page` (since 3.15).
 * - `default`: the page padding of the density (since 4.0, `--lc-page-padding`:
 *   22 px compact, 27 px roomy, 16 px on a phone). Without the kit's global
 *   styles 24 · 32 · 48 · 56 · 72 · 96 px from 0 · 640 · 1024 · 1280 · 1440 · 1920 px.
 * - `header`: the padding `lc-header` has in `lc-app-shell` (16 px up to
 *   768 px, 24 px above), so the content lines up with the header title and the
 *   user menu.
 */
export type AppPagePaddingX = 'default' | 'header';

/**
 * Space above `lc-app-page`'s content (since 3.15).
 * - `default`: as the sides (since 4.0), on a phone 4 px more. Without the
 *   kit's global styles 24 · 32 · 48 · 56 · 72 · 112 px by width.
 * - `none` 0, `sm` 8 px, `md` 16 px at every width.
 */
export type AppPagePaddingTop = 'default' | 'none' | 'sm' | 'md';

/**
 * Width of `lc-app-page`'s content from 1280 px (since 3.28).
 * - `default`: the content column, centred, capped at `contentMaxWidth`.
 * - `wide`: the standard column of a page with a right column, the right
 *   column left empty, and `[page-wide]` children running over it, up to
 *   928 px. Below 1280 px, and next to a named right column, as `default`.
 */
export type AppPageContentWidth = 'default' | 'wide';

/**
 * Columns of `lc-app-page` from 1024 px (since 3.65).
 * - `main-side`: a flexible column and a side column (280 · 320 · 344 · 396 px
 *   from 1024 · 1280 · 1440 · 1920 px, `--lc-app-page-side-width`).
 * - `list-detail`: a list (240 · 272 · 304 · 360 px, `--lc-app-page-list-width`)
 *   and a flexible column.
 * - `equal`: equal columns.
 */
export type AppPageColumns = 'main-side' | 'list-detail' | 'equal';

/**
 * A page inside `lc-app-shell`: the `<main>` landmark with the page's content
 * centred at a reading width, and an optional right column docked to the
 * window's right edge.
 *
 * - `<main [id]="mainId" tabindex="-1">` holds the default slot as a column (the
 *   density's gap, `--lc-gap`: 14 px, roomy 20 px from 768 px), centred and capped
 *   at `contentMaxWidth` (880 px of content). Side padding `--lc-page-padding` (22 px
 *   compact, 27 px roomy, 16 px below 768 px).
 * - `[page-aside]` is the right column: an `<aside>` AFTER `<main>` in the DOM,
 *   shown from 1280 px at 360 px (400 from 1440, 460 from 1920; override
 *   with `--lc-app-page-aside-width`), with a tint and a hairline that fade
 *   downwards; inside `lc-app-shell` they start at the top of the window,
 *   behind a transparent header. Below 1280 px it is hidden: show the page's narrow equivalent
 *   inside main instead (e.g. a member row). It renders only with an
 *   accessible name — `asideLabelledBy` (the id of its heading) or
 *   `asideAriaLabel`.
 * - `reserveAside` keeps that column from 1280 px — width, tint and hairline —
 *   with no content and no landmark (`aria-hidden="true"`), so a page without
 *   right-column content keeps the same column as a page with one (since 3.28).
 *   A named aside wins.
 * - `contentWidth="wide"` (since 3.28) lays the page out like a page with a
 *   right column, leaves the column empty and untinted, and lets children
 *   marked `[page-wide]` (e.g. a table's wrapper) run over it, up to 928 px;
 *   the other children (the page header, the next-step card) keep the standard
 *   column, so the title doesn't move between pages. Next to a named aside, and
 *   below 1280 px, it renders like `'default'`.
 * - `asideFill` (since 3.61) keeps the named right column in view from 1280 px,
 *   below the shell header and as high as the rest of the viewport, with its
 *   own scroll; its last child takes the free height (an agent `lc-chat`).
 *   Since 3.63: under a header that scrolls away (`lc-header [sticky]="false"`,
 *   and every header inside `lc-app-shell`, whose slot scrolls), the column
 *   follows the header's visible bottom: directly below it at the top, at 0
 *   once it is gone, always reaching the viewport's bottom.
 * - `columns` (since 3.65) lays the content out in columns from 1024 px. Mark
 *   each column with `page-column` on a plain element (`<div page-column>`, or
 *   a `<section>` with its name); every other child, such as the page header,
 *   spans the full width and may stand above, between or below them. A third
 *   `page-column` adds a track. Below 1024 px everything stacks in DOM order
 *   with the page's gap, as if the column elements were not there. The gap
 *   between columns and cards is the page gap (`--lc-gap`). `contentWidth="wide"` has no effect
 *   with `columns`; `[page-aside]` and `reserveAside` stay as they are.
 * - `loading` marks the page as loading: `aria-busy="true"` on `<main>` while a
 *   skeleton stands in for the content. No visual change.
 * - `paddingX="header"` lines the content up with `lc-header` (since 3.15): its
 *   title and its user menu. Combine it with `contentMaxWidth="none"` (or a
 *   page narrower than the cap); centred content doesn't align. `paddingTop`
 *   sets the space above the content (`none`, `sm` 8 px, `md` 16 px), e.g. `md`
 *   with `lc-page-header paddingTop="none"` puts the `h1` 16 px below the
 *   header.
 *
 * CSS hooks (set them on `lc-app-page` or any ancestor; each wins over the
 * inputs and holds one value at every width):
 * - `--lc-app-page-padding-inline`: the side padding (default: `paddingX`).
 *   Per breakpoint, set it inside your own media query:
 *   `lc-app-page { --lc-app-page-padding-inline: 16px }` and
 *   `@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-inline: 32px } }`.
 * - `--lc-app-page-padding-top`: the space above the content (default: `paddingTop`).
 * - `--lc-app-page-gap`: the space between the content's children (the density's
 *   `--lc-gap`: 14 px, roomy 20 px from 768 px; also between the columns with
 *   `columns`).
 * - `--lc-app-page-aside-width`: the right column (360 px, 400 from 1440, 460 from 1920).
 * - `--lc-app-page-side-width`: the side column of `columns` (280 px, 320 from
 *   1280, 344 from 1440, 396 from 1920; since 3.65).
 * - `--lc-app-page-list-width`: the list column of `columns="list-detail"`
 *   (240 px, 272 from 1280, 304 from 1440, 360 from 1920; since 3.65).
 * - `--lc-app-page-columns`: the whole track list of `columns` (default: from
 *   its value), e.g. `minmax(0, 1fr)` to stack the columns or
 *   `repeat(2, minmax(0, 640px))` (since 3.65).
 * - `--lc-app-page-main-columns`: tracks inside the first column of
 *   `columns="main-side"` (default `minmax(0, 1fr)`), e.g.
 *   `repeat(2, minmax(0, 1fr))` for two cards side by side (since 3.65).
 * - `--lc-app-page-aside-top`: where the right column sticks with `asideFill`
 *   (default: the `lc-app-shell` header's measured height, else `0px`). Set it
 *   for a prerendered page with a fixed header (since 3.61).
 * - `--lc-app-page-aside-padding-inline`: both inline paddings of the right
 *   column from 1280 px, also with `asideFill` (default 40 px; the block
 *   padding stays). With `asideFill` the column is a scroll box that clips at
 *   its padding edge: keep at least 4 px (the kit's 2 px focus ring + 2 px
 *   offset) when a focusable element sits on the column's edge, or let that
 *   element pad itself, e.g. `0px` for a docked tool window whose head, chat
 *   and composer set their own 16 px (since 3.62).
 * - `--lc-app-page-aside-padding-block`: both block paddings of the right
 *   column from 1280 px (since 3.63; unset: `max(16px, padding-top − 32px)`
 *   above, 40 px below). A length with a unit (`0px`). With `asideFill` the
 *   column is a scroll box that clips at its padding edge, as for the inline
 *   hook: with `0px` a focus ring on its top or bottom edge needs its element's
 *   own padding (4 px). `0px` lets a docked tool window reach the viewport's
 *   bottom edge.
 *
 * @example
 * ```html
 * <lc-app-page asideLabelledBy="members-title">
 *   <lc-page-header … />
 *   <lc-next-step-card … />
 *   <section page-aside>
 *     <h2 id="members-title">Mitglieder</h2>
 *     <lc-list [items]="members" />
 *   </section>
 * </lc-app-page>
 * ```
 */
@Component({
  selector: 'lc-app-page',
  standalone: true,
  templateUrl: './app-page.component.html',
  styleUrl: './app-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppPageComponent {
  /**
   * Id of the `<main>` element (the skip link's target). Since 3.64 the
   * `<main>` is focusable for focus after a route change (`tabindex="-1"`,
   * not in the tab order, no focus ring): `document.getElementById(id).focus()`.
   * @default 'main'
   */
  readonly mainId = input('main');

  /**
   * Widest the page content gets (CSS length; `none` for no cap). The default
   * keeps lines readable on wide screens: the page gains air, not line length.
   *
   * @default '880px'
   */
  readonly contentMaxWidth = input('880px');

  /**
   * Id of the heading that names the right column (`aria-labelledby`).
   * @default ''
   */
  readonly asideLabelledBy = input('');

  /**
   * Accessible name of the right column when it has no visible heading.
   * @default ''
   */
  readonly asideAriaLabel = input('');

  /**
   * Marks the page as loading: `aria-busy="true"` on its `<main>` while
   * `true`, no attribute while `false`. Set it while a skeleton stands in for
   * the content. Screen readers may hold back changes inside a busy region
   * until it clears, so a loading message that must be heard belongs outside
   * `<main>` (for example a `.sr-only` `role="status"` next to the page) or is
   * static text. No visual change.
   * @default false
   */
  readonly loading = input(false);

  /**
   * Horizontal page padding. `'default'`: `--lc-page-padding` of the density
   * (22 px, 27 px roomy; 16 px below 768 px). `'header'`: the padding `lc-header` has
   * in `lc-app-shell` (16 px up to 768 px, 24 px above; roomy 16 and 30),
   * so the content lines up with the header title and the user menu. Combine
   * it with `contentMaxWidth="none"` (or a page narrower than the cap).
   * `--lc-app-page-padding-inline` wins over both.
   * @default 'default'
   */
  readonly paddingX = input<AppPagePaddingX>('default');

  /**
   * Space above the page content. `'default'`: as the sides
   * (`--lc-page-padding`), 4 px more on a phone. `'none'` 0, `'sm'` 8 px,
   * `'md'` 16 px at every width.
   * `--lc-app-page-padding-top` wins.
   * @default 'default'
   */
  readonly paddingTop = input<AppPagePaddingTop>('default');

  /**
   * Keeps the right column from 1280 px (360 · 400 · 460 px,
   * `--lc-app-page-aside-width`) with its tint and hairline but no content
   * and no landmark (`aria-hidden="true"`, no role), so pages without
   * right-column content share one column with pages that have one. A named
   * aside (`asideLabelledBy` / `asideAriaLabel`) wins; `contentWidth="wide"`
   * leaves the column empty and untinted. Below 1280 px nothing shows.
   * @default false
   */
  readonly reserveAside = input(false);

  /**
   * `'wide'`, from 1280 px: the page keeps the standard column of a page with
   * a right column, the column stays empty and untinted, and `[page-wide]`
   * children run over it, up to 928 px (or `contentMaxWidth` when it is not
   * `880px`; `none` means the whole column). The other children keep the
   * standard column. With a named aside, `'wide'` has no effect. Below
   * 1280 px `'wide'` renders like `'default'`.
   * @default 'default'
   */
  readonly contentWidth = input<AppPageContentWidth>('default');

  /**
   * Columns of the page from 1024 px window width (since 3.65). Mark the
   * columns with `page-column` on a plain element (`<div page-column>`); every
   * other child spans the full width. `'main-side'`: a flexible column and a
   * side column; `'list-detail'`: a list and a flexible column; `'equal'`:
   * equal columns. A third `page-column` adds a track. Below 1024 px everything
   * stacks in DOM order. `contentMaxWidth` still limits the whole page.
   * @default undefined
   */
  readonly columns = input<AppPageColumns | undefined>(undefined);

  /**
   * From 1280 px: the named right column stays in view while the page scrolls.
   * It sticks below the shell's header (`--lc-app-page-aside-top`, default: the
   * measured `lc-app-shell` header height, `0px` before JavaScript or outside
   * the shell), is as high as the rest of the viewport and scrolls on its own;
   * its last child takes the free height, e.g. an `lc-chat` projected as
   * `<lc-chat page-aside …>` after an `<h2 page-aside>`, so the chat's input
   * stays at the bottom. Name, tint and hairline stay. Below 1280 px the column
   * is hidden as before. Since 3.63: when the shell's header scrolls away, the
   * column follows its visible bottom (`max(0, header bottom)`), so no empty
   * band stays above it; the page writes that value on its host while it
   * scrolls (browser only, from 1280 px, not when `--lc-app-page-aside-top` is
   * set). Before JavaScript the column starts in flow directly below the
   * header.
   * @default false
   */
  readonly asideFill = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** True after the first render in the browser (never on the server). */
  private readonly rendered = signal(false);

  /** The column follows the header's visible bottom (since 3.63): a named aside with `asideFill`, in the browser. */
  private readonly followsHeader = computed(() => this.rendered() && this.asideFill() && this.hasAside());

  constructor() {
    afterNextRender(() => this.rendered.set(true));
    effect((onCleanup) => {
      if (!this.followsHeader()) return;
      onCleanup(untracked(() => this.followHeader()));
    });
  }

  /**
   * Writes the shell header's visible bottom (`max(0, bottom)`) on the host as
   * `--_lc-app-shell-header` while the window scrolls or resizes, once per
   * frame and only when it moved by 0.5 px or more (since 3.63). Only inside
   * `lc-app-shell` with a header, from 1280 px, and when
   * `--lc-app-page-aside-top` is unset; removed again below 1280 px, for an
   * empty header and on cleanup. Returns the cleanup.
   */
  private followHeader(): () => void {
    const host = this.host.nativeElement;
    const win = host.ownerDocument.defaultView;
    const slot = host.closest('.lc-app-shell')?.querySelector<HTMLElement>(':scope > .lc-app-shell__header');
    if (!win || !slot || typeof win.matchMedia !== 'function') return () => undefined;
    if (win.getComputedStyle(host).getPropertyValue('--lc-app-page-aside-top').trim()) return () => undefined;
    const wide = win.matchMedia('(min-width: 1280px)');
    let frame = 0;
    let written: number | null = null;
    const clear = () => {
      if (written === null) return;
      host.style.removeProperty(HEADER_VAR);
      written = null;
    };
    const update = () => {
      frame = 0;
      const box = slot.getBoundingClientRect();
      if (!wide.matches || box.height === 0) return clear();
      const visible = Math.max(0, box.bottom);
      if (written !== null && Math.abs(visible - written) < 0.5) return;
      host.style.setProperty(HEADER_VAR, `${visible}px`);
      written = visible;
    };
    const schedule = () => {
      if (!frame) frame = win.requestAnimationFrame(update);
    };
    win.addEventListener('scroll', schedule, { passive: true });
    win.addEventListener('resize', schedule, { passive: true });
    update();
    return () => {
      win.removeEventListener('scroll', schedule);
      win.removeEventListener('resize', schedule);
      if (frame) win.cancelAnimationFrame(frame);
      clear();
    };
  }

  /** The right column renders only when it has an accessible name. */
  protected readonly hasAside = computed(() => !!(this.asideLabelledBy() || this.asideAriaLabel()));

  /** `contentWidth="wide"` takes effect only without a named aside, which it yields to, and without `columns`. */
  protected readonly wide = computed(() => this.contentWidth() === 'wide' && !this.hasAside() && !this.columns());

  /** The empty, unnamed column (`reserveAside`), unless a named aside or `wide` takes the space. */
  protected readonly reserved = computed(() => this.reserveAside() && !this.hasAside() && !this.wide());

  /**
   * The cap of `[page-wide]` children: `null` keeps the CSS's 928 px (also
   * for the default `contentMaxWidth`), `none` means the whole column.
   */
  protected readonly wideMax = computed(() => {
    if (!this.wide()) return null;
    const max = this.contentMaxWidth();
    if (max === '880px') return null;
    return max === 'none' ? '100vw' : max;
  });

  protected readonly pageClasses = computed(() => {
    const classes = ['lc-app-page'];
    if (this.hasAside() || this.reserveAside() || this.wide()) classes.push('lc-app-page--aside');
    if (this.wide()) classes.push('lc-app-page--wide');
    if (this.asideFill() && this.hasAside()) classes.push('lc-app-page--aside-fill');
    if (this.columns()) classes.push('lc-app-page--columns', `lc-app-page--columns-${this.columns()}`);
    if (this.paddingX() === 'header') classes.push('lc-app-page--pad-x-header');
    if (this.paddingTop() !== 'default') classes.push(`lc-app-page--pad-top-${this.paddingTop()}`);
    return classes.join(' ');
  });
}
