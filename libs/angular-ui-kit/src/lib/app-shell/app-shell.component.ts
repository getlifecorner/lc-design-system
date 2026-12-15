import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { OverlayInsetsService } from '@lifecorner/angular-ui-kit/internal/overlay';

/**
 * Private custom property the shell writes on `.lc-app-shell` in the browser:
 * the bar's content height. Its CSS fallback is 72 px (4 + 64 + 4 at 100 % text).
 */
const BAR_VAR = '--_lc-app-shell-bar';

/**
 * Private custom properties of `[shell-bottom-bar]` (3.61): its border-box
 * height, where it stands (8 px above the shown bottom nav, else 16 px above
 * the inset), and the clearance's base when no nav is shown.
 */
const BOTTOM_BAR_VAR = '--_lc-app-shell-bottom-bar';
const BOTTOM_BAR_BOTTOM_VAR = '--_lc-app-shell-bottom-bar-bottom';
const BOTTOM_BASE_VAR = '--_lc-app-shell-bottom-base';

/** The header slot's border-box height (3.61), read by `lc-app-page asideFill`. */
const HEADER_VAR = '--_lc-app-shell-header';

/** What a fixed overlay keeps free without a header or without a shown bar (AS-34). */
const TOP_INSET = 'env(safe-area-inset-top, 0px)';
const BOTTOM_INSET = 'env(safe-area-inset-bottom, 0px)';

/** The border-box height of a ResizeObserver entry, with a layout read where the browser doesn't report it. */
const borderBoxHeight = (entry: ResizeObserverEntry, target: Element) =>
  entry.borderBoxSize?.[0]?.blockSize ?? target.getBoundingClientRect().height;

/**
 * Where the side navigation sits from 1024 px: `'below-header'` (the header
 * spans the full width, the nav starts below it) or `'full-height'` (the nav
 * runs from the top to the bottom of the viewport, the header beside it).
 */
export type AppShellNavPlacement = 'below-header' | 'full-height';

/**
 * App shell: the frame around every page of an app — header, side navigation,
 * page, bottom navigation bar, footer and the horizon — laid out for phones
 * first, with the DOCUMENT scrolling (not an inner container), so the iOS
 * status-bar tap, address-bar collapse and pull-to-refresh keep working.
 *
 * Slots (content projection by attribute):
 * - `[shell-header]` — the `lc-header`; scrolls away with the page. Gets the
 *   top, left and right safe-area insets.
 * - `[shell-nav]` — the docked side navigation (`lc-sidenav mode="docked"
 *   [isOpen]="true" width="100%" [mobileBreakpoint]="0"`), shown from
 *   1024 px in a column of 240 px (248 from 1440, 280 from 1920; override
 *   with `--lc-app-shell-nav-width`) and sticky once the header has gone.
 *   An empty slot takes no column.
 * - default — the page, usually an `lc-app-page` (or a `<router-outlet>`
 *   whose pages use one). It spans to the window's right edge, so a page's
 *   right column docks there.
 * - `[shell-bottom-nav]` — the `lc-bottom-nav`, shown below 1024 px. The shell
 *   reserves its real height at the end of the page: at least 112 px (16 + 72
 *   + 24) plus the safe-area inset, more when the bar grows with the text size
 *   (measured in the browser; `--lc-app-shell-bottom-clearance` overrides it),
 *   so it never covers content. With the horizon, the bar rests on the land
 *   instead, and the land grows with a taller bar (3.10.1, AS-31).
 * - `[shell-bottom-bar]` (3.61) — a bar above `lc-bottom-nav` below 1024 px,
 *   e.g. an `lc-alert` with the actions of a running task. It stands 8 px
 *   above the shown bottom nav (16 px above the safe-area inset without one),
 *   16 px from the side edges (or the side insets), on
 *   `--lc-app-shell-bottom-bar-bg` with `--lc-app-shell-bottom-bar-radius`.
 *   The shell adds its measured height + 8 px to the bottom clearance (the
 *   hook still wins) and keeps toasts above it. Hidden from 1024 px and in
 *   print, like the bottom nav; an empty element takes no space. Focus order:
 *   the bar before the nav.
 * - `[shell-footer]` — e.g. a compact `lc-footer`; after the page, or with
 *   `horizon` in a row of its own below the horizon, painted in the land's
 *   colour (`--color-land-3`): the land grows by the footer's height, so
 *   `--lc-horizon-land` stays the land above the footer and no page overrides
 *   it (3.9, LK-12).
 * - `[shell-horizon-figure]` — Edu (or any decorative figure) on the horizon
 *   line, left of the sun: `lc-character`, `<img>`, `<picture>` or an element
 *   holding an inline `<svg>`. Projected as a direct child of `.lc-horizon`,
 *   sized and placed by the horizon (`--lc-horizon-figure-size` / `-gap`).
 *   Decorative: the horizon is `aria-hidden`, so give an `<img>` `alt=""` and
 *   nothing focusable. Shown only when `horizon` is on (3.9, AS-29).
 *
 * `horizon` closes the page with the "Weite" horizon (`.lc-horizon` from the
 * kit's styles): full-bleed, below the side navigation and the page, filling
 * the rest of the screen — on Today, the sign-in pages and the shell pages.
 *
 * `navPlacement="full-height"` (3.14) runs the nav column from the top to the
 * bottom of the viewport (sticky, 100dvh) with the header beside it, from
 * 1024 px; below 1024 px it renders like the default. The DOM and tab order
 * stay header → nav → page → footer, so in full-height the header's controls
 * come before a brand at the top of the nav (banner, then navigation, then
 * content). The land and the footer run under the nav; the footer's content
 * starts at the nav width.
 *
 * Toasts (3.28, AS-34): in the browser the shell tells `lc-toast-outlet` —
 * wherever the app puts it, also after `</lc-app-shell>` — where its header
 * ends and where the shown bar starts, so top toasts sit below the header and
 * bottom toasts 16 px above the bar (from 1024 px: above the safe-area
 * inset). `--lc-toast-outlet-offset-top` / `-bottom` override both.
 *
 * CSS hooks (set them on `lc-app-shell` or any ancestor):
 * - `--lc-app-shell-nav-width` — the nav column from 1024 px. Default
 *   `240px` (`248px` from 1440, `280px` from 1920).
 * - `--lc-app-shell-bottom-clearance` — the space kept free for the bottom
 *   bar below 1024 px. Default: the bar's height + 40 px + the inset, at
 *   least `112px` + the inset.
 * - `--lc-app-shell-bottom-bar-bg` / `--lc-app-shell-bottom-bar-radius` —
 *   the ground and corner radius under `[shell-bottom-bar]` (3.61). Default
 *   `var(--color-surface)` / `var(--border-radius-md)`.
 * - `--lc-app-shell-bg` — the page colour behind everything (the sky).
 *   Default `var(--color-background)`.
 * - `--lc-app-shell-bg-image` — a layer over the page colour. Default
 *   `var(--app-background-image, none)`. A tint, for example:
 *   `linear-gradient(to bottom, var(--color-land-1), var(--color-land-2), var(--color-land-3))`.
 *   The horizon's land still paints over it.
 *
 * Print (3.50): the page prints as content only. `lc-header`, `lc-sidenav`
 * and `lc-bottom-nav` are not printed, and in `@media print` the shell keeps
 * no bottom clearance (`--lc-app-shell-bottom-clearance` falls back to 0),
 * no sky image (`--lc-app-shell-bg-image` falls back to none) and no screen
 * height (`min-height: 0`). From 1024 px it keeps no nav column either (also
 * with `navPlacement="full-height"`): one column, the page at the full width.
 * A hook an app sets still wins in print. On screen nothing changes.
 *
 * Needs `<meta name="viewport" content="width=device-width, initial-scale=1,
 * viewport-fit=cover">` for the safe-area insets. Breakpoints are fixed
 * (1024 px side navigation, 1440 / 1920 px widths), so the layout works
 * before JavaScript runs (SSR, prerendering).
 *
 * @example
 * ```html
 * <lc-app-shell [horizon]="isToday()">
 *   <lc-header shell-header variant="transparent" [sticky]="false" … />
 *   <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
 *               variant="transparent" [items]="nav" [activeRoute]="url()" />
 *   <router-outlet />
 *   <lc-bottom-nav shell-bottom-nav variant="floating" [items]="nav" [activeRoute]="url()" />
 * </lc-app-shell>
 * ```
 */
@Component({
  selector: 'lc-app-shell',
  standalone: true,
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  /**
   * Close the page with the horizon (`.lc-horizon`): full width, below the
   * side navigation and the page, filling the rest of the screen; the footer
   * (in a row of its own, which adds to the land) and the floating bar rest
   * on its land, and `[shell-horizon-figure]` stands on its line.
   * @default false
   */
  readonly horizon = input(false);

  /**
   * Where the side navigation sits from 1024 px. `'below-header'`: the header
   * spans the full width and the nav starts below it. `'full-height'`: the nav
   * runs from the top to the bottom of the viewport, with the header beside
   * it. Below 1024 px both render the same. The DOM and tab order don't change
   * (header, nav, page). CSS only, so it holds before JavaScript runs.
   * `'full-height'` expects a brand block at the top of the rail
   * (`lc-sidenav brandName` or `showLogo`, with a `logoSize` that matches the
   * header's `size`, e.g. both `md`: 64 px) and the header's `showLogo` off.
   * @default 'below-header'
   */
  readonly navPlacement = input<AppShellNavPlacement>('below-header');

  protected readonly shellClasses = computed(() => {
    const classes = ['lc-app-shell'];
    if (this.horizon()) classes.push('lc-app-shell--horizon');
    if (this.navPlacement() === 'full-height') classes.push('lc-app-shell--nav-full-height');
    return classes.join(' ');
  });

  private readonly shell = viewChild.required<ElementRef<HTMLElement>>('shell');
  private readonly headerSlot = viewChild.required<ElementRef<HTMLElement>>('headerSlot');
  private readonly barSlot = viewChild.required<ElementRef<HTMLElement>>('barSlot');

  constructor() {
    const destroyRef = inject(DestroyRef);
    const insets = inject(OverlayInsetsService);
    // Browser only (afterNextRender never runs on the server): follow the
    // bar's content height, so the clearance and the land grow with a bar
    // that grows with the text size (AS-31). Without ResizeObserver, and
    // before this runs, the CSS fallback (72 px → 112 px clearance) holds.
    // The same measurements tell a fixed overlay (lc-toast-outlet, AS-34)
    // what to keep free: the header's bottom edge and the bar's top edge.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const shell = this.shell().nativeElement;
      const header = this.headerSlot().nativeElement;
      const slot = this.barSlot().nativeElement;
      // Until a box is measured (a hidden bar or an empty header reports
      // nothing): the safe-area insets.
      insets.top.set(TOP_INSET);
      insets.bottom.set(BOTTOM_INSET);
      let bar: Element | null = null;
      // [shell-bottom-bar] (3.61) and the measured edges it stands on.
      let extra: Element | null = null;
      let extraHeight = 0;
      // The shown bar's top edge from the viewport's bottom; null while none is shown.
      let navTop: number | null = null;
      const setVar = (name: string, value: string | null) => {
        if (value !== null) shell.style.setProperty(name, value);
        else if (shell.style.getPropertyValue(name)) shell.style.removeProperty(name);
      };
      // Where a bottom toast ends, and where [shell-bottom-bar] stands.
      const publish = () => {
        if (extra && extraHeight > 0) {
          setVar(BOTTOM_BAR_VAR, `${extraHeight}px`);
          setVar(BOTTOM_BAR_BOTTOM_VAR, navTop !== null ? `${navTop + 8}px` : `calc(16px + ${BOTTOM_INSET})`);
          setVar(BOTTOM_BASE_VAR, navTop !== null ? null : `calc(32px + ${BOTTOM_INSET})`);
          // Its top edge, from the same values that place it (085 F-2): a
          // computed `bottom` read here can still be the previous one.
          insets.bottom.set(navTop !== null ? `${navTop + 8 + extraHeight}px` : `calc(${16 + extraHeight}px + ${BOTTOM_INSET})`);
        } else {
          for (const name of [BOTTOM_BAR_VAR, BOTTOM_BAR_BOTTOM_VAR, BOTTOM_BASE_VAR]) setVar(name, null);
          insets.bottom.set(navTop !== null ? `${navTop}px` : BOTTOM_INSET);
        }
      };
      const clear = () => {
        shell.style.removeProperty(BAR_VAR);
        navTop = null;
        publish();
      };
      const sizes = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        const height = entry.contentBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        // 0 when the bar is hidden (from 1024 px).
        if (height > 0 && bar) {
          shell.style.setProperty(BAR_VAR, `${height}px`);
          // Its top edge from the viewport's bottom: its own `bottom` (16 px
          // plus the inset when floating) plus its border box.
          const bottom = parseFloat(getComputedStyle(bar).bottom);
          navTop = (Number.isFinite(bottom) ? bottom : 0) + borderBoxHeight(entry, bar);
          publish();
        } else clear();
      });
      // The header wrapper carries the top inset (its padding), so its border
      // box ends at the header's bottom edge; 0 when the slot is empty.
      const headerSizes = new ResizeObserver((entries) => {
        const height = borderBoxHeight(entries[entries.length - 1], header);
        insets.top.set(height > 0 ? `${height}px` : TOP_INSET);
        setVar(HEADER_VAR, height > 0 ? `${height}px` : null);
      });
      headerSizes.observe(header);
      // [shell-bottom-bar]'s border box (0 when hidden, from 1024 px, or empty).
      const extraSizes = new ResizeObserver((entries) => {
        extraHeight = extra ? borderBoxHeight(entries[entries.length - 1], extra) : 0;
        publish();
      });
      // The bar may come later (`@if (items())` around it) or go again.
      const pick = () => {
        const children = Array.from(slot.children);
        const nextExtra = children.find((child) => child.hasAttribute('shell-bottom-bar')) ?? null;
        if (nextExtra !== extra) {
          if (extra) extraSizes.unobserve(extra);
          extra = nextExtra;
          extraHeight = 0;
          if (extra) extraSizes.observe(extra);
          else publish();
        }
        const next = slot.querySelector('.lc-bottom-nav') ?? children.find((child) => !child.hasAttribute('shell-bottom-bar')) ?? null;
        if (next === bar) return;
        if (bar) sizes.unobserve(bar);
        bar = next;
        if (bar) sizes.observe(bar);
        else clear();
      };
      pick();
      const changes = typeof MutationObserver === 'undefined' ? null : new MutationObserver(pick);
      changes?.observe(slot, { childList: true, subtree: true });
      destroyRef.onDestroy(() => {
        sizes.disconnect();
        headerSizes.disconnect();
        extraSizes.disconnect();
        changes?.disconnect();
        insets.top.set(null);
        insets.bottom.set(null);
      });
    });
  }
}
