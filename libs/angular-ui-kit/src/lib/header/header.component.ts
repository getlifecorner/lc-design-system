import {
  AfterRenderRef,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  input,
  output,
  signal,
  computed,
  inject,
  untracked,
  viewChild,
  afterRenderEffect,
  ChangeDetectionStrategy,
  ViewEncapsulation,
} from '@angular/core';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { LogoComponent } from '@lifecorner/angular-ui-kit/logo';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_BARS_3, ICON_CHEVRON_DOWN, ICON_LOGOUT, ICON_MOON, ICON_SUN, ICON_USER } from '@lifecorner/angular-ui-kit/icons';
import { AvatarColor, AvatarComponent, AvatarFallback, avatarInitials } from '@lifecorner/angular-ui-kit/avatar';
// Since 3.55: MenuComponent is used only in `imports` and inside the user
// menu's `@defer` block, so the compiler loads it with a dynamic import (with
// the CDK overlay and lc-tooltip). Keep the type import separate and add no
// other value use of MenuComponent, or it becomes static again
// (header.lazy-menu.spec.ts and check-entries.mjs fail).
import { MenuComponent } from '@lifecorner/angular-ui-kit/menu';
import type { MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { ThemeService } from '@lifecorner/angular-ui-kit/theme';
import { BadgeComponent, type BadgeTone } from '@lifecorner/angular-ui-kit/badge';
import { containsWords, labelWords, nameWithText } from '@lifecorner/angular-ui-kit/internal/a11y';
import { toIntrinsicSize } from '@lifecorner/angular-ui-kit/internal/image';

/** A link in the header's main navigation (`navItems`). */
export interface HeaderNavItem {
  /** Visible link text. */
  label: string;
  /** Plain URL — rendered as a native `href`, no router involved. */
  href: string;
  /** Marks the page the visitor is on (`aria-current="page"` + underline). */
  current?: boolean;
}

/** Element used for the header title (`titleTag`). */
export type HeaderTitleTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

/** Where the `navItems` stand from 1024 px (since 4.1): after the brand (`start`) or before the end group (`end`). */
export type HeaderLinksAlign = 'start' | 'end';

/** Width of `lc-header`'s content (since 4.0): the header's own, or the column of `lc-container` with this size. */
export type HeaderContentWidth = 'full' | 'lg' | 'xl';

/**
 * Surface of the header: `default` is the bar on `--lc-surface` with a
 * bottom border; `transparent` has no background and no border, for a header
 * that sits on the page.
 */
export type HeaderVariant = 'default' | 'transparent';

/**
 * What the account-menu button shows: `icon` (a user icon and a chevron) or
 * `avatar` (the person's initials avatar, `userName`, `userAvatarSrc`,
 * `userAvatarColor`, in a 36 px round button).
 */
export type HeaderUserMenuTrigger = 'icon' | 'avatar';

/**
 * Where the context button sits up to 640 px (since 3.33): `inline` in the end
 * group, hidden up to 640 px (as before), or `below`, a row of its own under
 * the title. From 641 px both render it inline.
 */
export type HeaderContextPlacement = 'inline' | 'below';

/**
 * The brand logo's size for each header size (since 4.0): the logo is sized by the
 * bar, so a 56 or 64 px bar carries a 32 px logo and an 80 px bar a 48 px one.
 */
const HEADER_LOGO_SIZE: Readonly<Record<'sm' | 'md' | 'lg' | 'xl', 'sm' | 'md' | 'lg'>> = {
  sm: 'sm',
  md: 'sm',
  lg: 'md',
  xl: 'lg',
};

/**
 * State of the header's context (since 3.36, `contextBadge`): an `lc-badge`
 * (rounded) inside the context button after `contextName`, e.g. `{ label:
 * 'Freigegeben', tone: 'success' }`. Keep the label to one or two words.
 */
export interface HeaderContextBadge {
  /** Visible badge text; it ends the button's accessible name. */
  label: string;
  /** Tone of the badge. @default 'neutral' */
  tone?: BadgeTone;
}

/**
 * Global application header for the app shell and for public sites.
 *
 * Use navItems for a public site rendered without JavaScript; in an app the navigation is lc-sidenav and lc-bottom-nav.
 *
 * Features:
 * - Clickable logo for home navigation
 * - Your own brand: `logo="full"` + `logoSrc` / `logoDarkSrc` with
 *   `logoSrcWidth` / `logoSrcHeight` (emblem: `logoEmblemSrc…`), both files the
 *   same ratio, so the box is reserved before they load (since 3.57)
 * - Optional title and subtitle display
 * - User profile dropdown with avatar, name, email, optional Profile link, and Logout
 * - Optional theme toggle button in header. By default the button toggles the
 *   `ThemeService` itself and additionally emits `themeToggleClick`, so the
 *   handler must NOT toggle again (that would undo the switch). To own the
 *   toggling in the app, set `[autoToggleTheme]="false"` and toggle in the
 *   handler.
 * - Hamburger menu toggle for mobile sidebar; bind `sidenavOpen` (and
 *   `sidenavId`) so the toggle exposes `aria-expanded` / `aria-controls`.
 * - OnPush change detection for performance
 *
 * Public, prerendered sites (no router, no JavaScript needed):
 * - `brandHref` makes the brand a plain link (instead of `routerLink="/"`).
 * - `navItems` render a labelled main navigation (`<nav aria-label><ul>` with
 *   `aria-current="page"` on the current item); below 1024 px it moves to a
 *   second row and wraps. `linksAlign="end"` (since 4.1) puts it at the end of
 *   the bar, before the end group.
 * - `[slot='end']` takes content at the end of the first row (e.g. a language
 *   link); `[slot='middle']` (since 3.45) takes content between the brand (and
 *   nav) and the end group, on the brand's row, e.g. a search trigger;
 *   `showUserMenu` hides the account menu, `titleTag` picks the title element
 *   (the page keeps its own `<h1>`), `sticky` can be switched off.
 * - `[slot='row']` (since 4.0) takes a row of its own under the first one, e.g.
 *   the open pages of an app on a phone.
 * - The sides (since 4.1) are the edge of `lc-container`: 17 px, 24 px from
 *   640 px and 32 px from 1024 px (roomy 30 px from 768 px, 40 px from
 *   1024 px), so the logo stands over the page's text and the footer's first
 *   link. `--lc-content-padding-inline` on an ancestor moves all of them,
 *   `--lc-header-padding-inline` only the header; the hamburger stays on the
 *   side navigation's icons. In `lc-app-shell` the header stands on the edge of
 *   the app's page.
 * - The end content (slot, theme button, context, account menu) is one group:
 *   when it doesn't fit beside the logo and the title's longest word (200 %
 *   text on a phone), it takes the end of a second row instead of covering the
 *   brand or widening the page (since 3.10.1). The subtitle ends with "…".
 * - Phone end slot (since 3.56): below a 480 px viewport a header with
 *   `[slot='end']` content narrows its row gaps to 8 px, and `lc-button` and
 *   `a[lcButton]` in the slot become 44 px touch buttons (16 px label, padding
 *   10 / 12, at least 44 × 44; not `link`, `iconOnly`, `inline` or the row
 *   shape). With `shortLabel` on both buttons (e.g. "EN" and "Frühzugang",
 *   shown below 768 px), logo `xs` and the two buttons share one row at 360 px
 *   in both densities; the header padding stays. At 320 px or 200 % text the end group
 *   still takes a second row. From 480 px nothing changes.
 * - Nav spacing hooks (since 3.56): `--lc-header-nav-gap` (default
 *   `var(--lc-space-1)`, 4 px) between the nav links and
 *   `--lc-header-nav-link-padding-inline` (default `var(--lc-space-3)`, 12 px) inside
 *   each, set on `lc-header` or an ancestor. With
 *   `--lc-header-nav-link-padding-inline: var(--lc-space-2)` a German row (logo xs,
 *   five links, "English" and "Frühzugang anfragen" lg, `roomy`) needs 891
 *   instead of 931 of the 944 px it has in a 1024 px window. Every link keeps
 *   at least 44 × 44 px; below 1024 px the nav row's offset follows the
 *   padding, so the first label still lines up with the brand.
 * - On a dark ground: `theme="dark"`, or the class `lc-band` for a band in the
 *   brand colour; links and buttons in it take the band's colours.
 * App shell (since 3.3):
 * - `variant="transparent"`: no background and no border, the header sits on
 *   the page (pair it with `[sticky]="false"`, a header without a surface
 *   cannot stay over scrolling text).
 * - `[showLogoOnDesktop]="false"` (since 4.1): no logo from 1024 px, where a
 *   full-height side navigation shows the brand; below 1024 px it stays.
 * - `userMenuTrigger="avatar"`: the account button is the person's initials
 *   avatar (`userAvatarColor` for the member colour, `userAvatarSrc` for a
 *   photo, `userAvatarFallback="person"` for a person symbol while there is
 *   no name) in a 36 px round button; the icon trigger is 44 px high in every
 *   density.
 * - The subtitle (e.g. a team name) stays on one line and ends with "…";
 *   the full text is its `title` and stays in the accessible text. It is shown
 *   as typed (no uppercase).
 * - The account menu is at most `min(18rem, 100vw − 2rem)` wide; the name and
 *   email in its header wrap instead of being cut.
 * - `contextPlacement="below"` (since 3.33): up to 640 px the context button
 *   (`contextName`) takes a full-width row of its own under the title instead
 *   of being hidden; from 641 px it sits in the end group as before. Since 3.59
 *   the button is rendered twice (the row copy after the end group) and CSS
 *   shows one, so the focus follows the rows (WCAG 2.4.3).
 * - `focusContext()` (since 3.34): moves the focus to the context button after
 *   the next render, e.g. after a choice in the sheet it opened (WCAG 2.4.3).
 * - `contextBadge` (since 3.36): the context's state as a badge inside the
 *   context button, part of its accessible name; `hamburgerClick` emits the
 *   hamburger's `<button>`, e.g. for `lc-sidenav [returnFocusTo]`.
 * - Every built-in label is an input (`brandAriaLabel`, `hamburgerAriaLabel`,
 *   `userMenuAriaLabel`, `navAriaLabel`, `profileLabel`, `logoutLabel`,
 *   `themeToDarkAriaLabel`, `themeToLightAriaLabel`, `contextAriaLabel`);
 *   the defaults stay English.
 * - The `ThemeService` (which persists to localStorage) is only created when
 *   the theme button is shown.
 * - Print (since 3.50): the header is not printed (`display: none` in `@media
 *   print`), like `lc-sidenav` and `lc-bottom-nav`; on screen nothing changes.
 * - Lazy user menu (since 3.55): the user menu (`lc-menu` with the CDK overlay
 *   and `lc-tooltip`, about 28 kB gzip, see the changelog) is a separate chunk.
 *   It loads when the browser is first idle after the header renders (not while
 *   offline: then on the next `online` event), or at once when the trigger is
 *   used first. Until then a look-alike trigger with the same box, name and
 *   state is shown, also in prerendered HTML; its first activation opens the
 *   menu as soon as it is there and moves the focus to the first item. Tab,
 *   Shift+Tab, Escape or a press outside before then cancels it; a switch to
 *   another window doesn't. If the chunk can't load, the trigger stays with
 *   `aria-disabled` until the page is reloaded.
 *
 * @example
 * ```html
 * <lc-header
 *   logo="full"
 *   [title]="'Farnholm'"
 *   [subtitle]="'User Profile'"
 *   [userName]="'Marlene Lindqvist'"
 *   [userEmail]="'marlene.lindqvist@example.com'"
 *   [showHamburger]="true"
 *   [sidenavOpen]="sidenavOpen"
 *   sidenavId="app-sidenav"
 *   [showThemeButton]="true"
 *   [showProfileMenuItem]="true"
 *   (hamburgerClick)="toggleSidebar()"
 *   (themeToggleClick)="trackThemeToggle()"
 *   (profileClick)="navigateToProfile()"
 *   (logoutClick)="handleLogout()"
 * />
 *
 * <!-- Your own lockup, light and dark (same ratio): the box is reserved before the files load -->
 * <lc-header
 *   logo="full"
 *   logoSrc="/assets/farnholm-logo.svg"
 *   logoDarkSrc="/assets/farnholm-logo-dark.svg"
 *   logoSrcWidth="400"
 *   logoSrcHeight="80"
 *   logoAlt="Farnholm"
 * />
 *
 * <!-- App-controlled theme: the header only reports the click -->
 * <lc-header
 *   [showThemeButton]="true"
 *   [autoToggleTheme]="false"
 *   (themeToggleClick)="toggleTheme()"
 * />
 *
 * <!-- Public site: plain links, labelled nav, language link at the end -->
 * <lc-header
 *   size="sm"
 *   [sticky]="false"
 *   [showUserMenu]="false"
 *   brandHref="/de/"
 *   brandAriaLabel="Produkt – Startseite"
 *   navAriaLabel="Hauptnavigation"
 *   [navItems]="[
 *     { label: 'Sicherheit', href: '/de/sicherheit', current: true },
 *     { label: 'Roadmap', href: '/de/roadmap' }
 *   ]"
 * >
 *   <a slot="end" lcButton variant="ghost" href="/en/security" hreflang="en" lang="en">English</a>
 * </lc-header>
 * ```
 */
@Component({
  selector: 'lc-header',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    RouterModule,
    ButtonComponent,
    LogoComponent,
    IconComponent,
    AvatarComponent,
    MenuComponent,
    BadgeComponent,
  ],
  // Its own glyphs, and the profile menu's (lc-menu renders them in this view).
  viewProviders: [ɵprovideKitIcons([ICON_BARS_3, ICON_SUN, ICON_MOON, ICON_USER, ICON_CHEVRON_DOWN, ICON_LOGOUT])],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lc-header-host',
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a browser tooltip over the whole component.
    '[attr.title]': 'null',
  },
})
export class HeaderComponent {
  /**
   * Colour theme of the bar: `dark` on a dark ground, `light` on a light one, `auto` as the page or the frame.
   * @default 'auto'
   */
  readonly theme = input<'light' | 'dark' | 'auto'>('auto');
  /**
   * Shows the full lockup instead of the emblem: any non-empty value, e.g.
   * `logo="full"`. The value is not loaded as an image: the lockup is the
   * built-in one (`lc-logo`), or your `logoSrc` / `logoDarkSrc` (with
   * `logoSrcWidth` / `logoSrcHeight`).
   * @default ''
   */
  readonly logo = input('');
  /**
   * Render the brand block. On its own this shows the emblem; with `logo` set
   * it shows the full lockup. (It used to additionally require `logo` or
   * `title`, so `showLogo` alone rendered an empty 0px-wide brand area with no
   * error — an app could end up with no branding at all and no clue why.)
   *
   * @default true
   */
  readonly showLogo = input(true);
  /**
   * `false` hides the logo from 1024 px, where a full-height side navigation shows the
   * brand (`lc-app-shell navPlacement="full-height"`); below 1024 px it stays (since 4.1).
   * Hidden means `display: none`: no tab stop, not read out. The title stays.
   * Without effect when `showLogo` is off.
   * @default true
   */
  readonly showLogoOnDesktop = input(true);
  /**
   * Custom URL for the full brand logo (forwarded to inner `<lc-logo>`).
   * @default ''
   */
  readonly logoSrc = input('');
  /**
   * Custom URL for the emblem-only brand logo.
   * @default ''
   */
  readonly logoEmblemSrc = input('');
  /**
   * Optional dark-theme URL for the full brand logo.
   * @default ''
   */
  readonly logoDarkSrc = input('');
  /**
   * Optional dark-theme URL for the emblem-only brand logo.
   * @default ''
   */
  readonly logoDarkEmblemSrc = input('');
  /**
   * Intrinsic width in px of your `logoSrc` file (and `logoDarkSrc`), forwarded
   * to `<lc-logo>` `srcWidth` and written as the `<img>` `width`. Set it
   * together with `logoSrcHeight` so the box is reserved before the file loads
   * (no layout shift); `logoSize` still sets the rendered height. The dark file
   * must have the same ratio. For an SVG without `width`/`height`, give its
   * `viewBox` size. Without both values no size attributes are written; the
   * built-in lockup always carries its own 485 × 100 (since 3.57).
   * @default undefined
   */
  readonly logoSrcWidth = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });
  /**
   * Intrinsic height in px of your `logoSrc` file (and `logoDarkSrc`). See
   * `logoSrcWidth`.
   * @default undefined
   */
  readonly logoSrcHeight = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });
  /**
   * Intrinsic width in px of your `logoEmblemSrc` file (and
   * `logoDarkEmblemSrc`), forwarded to `<lc-logo>` `emblemSrcWidth`; set it
   * together with `logoEmblemSrcHeight`. Same rules as `logoSrcWidth`; the
   * built-in emblem keeps the size's px square (since 3.57).
   * @default undefined
   */
  readonly logoEmblemSrcWidth = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });
  /**
   * Intrinsic height in px of your `logoEmblemSrc` file (and
   * `logoDarkEmblemSrc`). See `logoEmblemSrcWidth`.
   * @default undefined
   */
  readonly logoEmblemSrcHeight = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: toIntrinsicSize,
  });
  /**
   * Alt text for the brand logo (forwarded to inner `<lc-logo>`).
   * @default ''
   */
  readonly logoAlt = input('');
  /**
   * While `title` is shown, the logo's `alt` is empty, so the brand is read
   * once (since 3.53). Ignored without a title (then `logoAlt`, else `'Logo'`,
   * so the header keeps a name). In a home link the link keeps `brandAriaLabel`.
   * @default false
   */
  readonly logoDecorative = input(false);
  /** The logo's `alt`: empty while decorative beside a title, else as before (`logoAlt || title || 'Logo'`). */
  protected readonly logoAltText = computed(() =>
    this.logoDecorative() && this.title() ? '' : this.logoAlt() || this.title() || 'Logo',
  );
  /**
   * Size of the brand logo (forwarded to inner `<lc-logo>`). Since 4.0 the bar sets it:
   * `sm` and `md` headers show `sm` (32 px), `lg` `md` (48 px), `xl` `lg` (64 px).
   * @default follows `size`
   */
  readonly logoSize = input<'xs' | 'sm' | 'md' | 'lg' | 'xl' | undefined>(undefined);
  /** The logo size in use: `logoSize`, or the one the header's `size` gives. */
  protected readonly brandLogoSize = computed(() => this.logoSize() ?? HEADER_LOGO_SIZE[this.size()]);
  /**
   * Overall header height. Useful to align the header with a sidebar brand block.
   * Maps to the same `min-height` scale the sidenav logo area uses:
   * `sm` 56px · `md` 64px (default) · `lg` 80px · `xl` 112px.
   *
   * @default 'md'
   */
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  /**
   * Title beside the logo (`titleTag` element). Since 3.55: the host keeps no
   * `title` attribute, so a static `title="…"` shows no browser tooltip over
   * the whole component.
   * @default ''
   */
  readonly title = input('');
  /**
   * Surface: `default` (the bar on `--lc-surface` with a bottom border) or
   * `transparent` (no background, no border — the header sits on the page).
   *
   * @default 'default'
   */
  readonly variant = input<HeaderVariant>('default');
  /**
   * Element for the title. `h1` keeps the app-shell behaviour; on a site whose
   * pages carry their own `<h1>`, use `span` (or `p`/`div`).
   *
   * @default 'h1'
   */
  readonly titleTag = input<HeaderTitleTag>('h1');
  /**
   * Second line under the title (e.g. the team name). One line, cut
   * with "…" when it does not fit; the full text is its `title` attribute.
   * Shown as typed.
   *
   * @default ''
   */
  readonly subtitle = input('');
  /**
   * E-mail of the signed-in person, shown in the account menu; empty: none.
   * @default ''
   */
  readonly userEmail = input('');
  /**
   * Name of the signed-in person, shown in the account menu and on the account button; empty: none.
   * @default ''
   */
  readonly userName = input('');
  /**
   * What the account-menu button shows: `icon` (user icon and chevron) or
   * `avatar` (the initials of `userName` in a 36 px round button; the button
   * is named `userMenuAriaLabel`, a comma and the initials).
   * @default 'icon'
   */
  readonly userMenuTrigger = input<HeaderUserMenuTrigger>('icon');
  /**
   * Photo for the account avatar (trigger and menu header); initials when empty or broken.
   * @default ''
   */
  readonly userAvatarSrc = input('');
  /**
   * Colour of the account avatar's initials: `default` or a member colour `member-1` … `member-6`.
   * @default 'default'
   */
  readonly userAvatarColor = input<AvatarColor>('default');
  /**
   * Passed to the trigger avatar and the menu avatar as `fallback`
   * (since 3.15): `person` shows a person symbol on a neutral disc instead of
   * "?" while `userName` is empty.
   * @default 'initials'
   */
  readonly userAvatarFallback = input<AvatarFallback>('initials');
  /**
   * Shows the menu button that opens the side navigation (phones and narrow windows).
   * @default false
   */
  readonly showHamburger = input(false);
  /**
   * Open state of the sidenav the hamburger controls. When bound, the toggle
   * announces it via `aria-expanded`; leave `undefined` when the header does
   * not know (the attribute is then omitted rather than lying).
   *
   * @default undefined
   */
  readonly sidenavOpen = input<boolean | undefined>(undefined);
  /**
   * DOM id of the sidenav the hamburger controls (`aria-controls`).
   * @default ''
   */
  readonly sidenavId = input('');
  /**
   * Shows the theme button (light and dark).
   * @default false
   */
  readonly showThemeButton = input(false);
  /**
   * Whether the theme button toggles the `ThemeService` itself before emitting
   * `themeToggleClick`. Set to `false` when the app owns the theme switch and
   * toggles in the `(themeToggleClick)` handler — otherwise both would toggle
   * and the click would be a no-op.
   *
   * @default true
   */
  readonly autoToggleTheme = input(true);
  /**
   * Name of the current context (a workspace or project), shown next to the title; empty: none.
   * @default ''
   */
  readonly contextName = input('');
  /**
   * Label before the context name, e.g. `Workspace`; empty: none.
   * @default ''
   */
  readonly contextLabel = input('');
  /**
   * Where the context button sits up to 640 px (since 3.33). `'inline'`: in the
   * end group, hidden up to 640 px (as before). `'below'`: up to 640 px a row
   * of its own under the title, as wide as the header and at least 44 px high;
   * title, `end` slot and account menu stay in the first row. From 641 px both
   * render the button inline. No second row without `contextName`.
   * @default 'inline'
   */
  readonly contextPlacement = input<HeaderContextPlacement>('inline');
  /**
   * State of the context (since 3.36): an `lc-badge` (rounded) inside the
   * context button after `contextName`, e.g. `{ label: 'Freigegeben', tone:
   * 'success' }`, wherever the button shows (`inline` and `below`, every size).
   * Its label ends the button's accessible name („Monatsstand wählen,
   * Monatsstand Oktober 2026 · Fassung 1, Freigegeben“, WCAG 2.5.3) unless
   * `contextAriaLabel` already holds it. With a badge the button may grow to
   * 340 px (220 without); a long name ends with "…" and the badge stays whole.
   * Keep the label to one or two words. Target size, focus ring, `contextClick`
   * and `focusContext()` don't change.
   * @default undefined
   */
  readonly contextBadge = input<HeaderContextBadge | undefined>(undefined);
  /**
   * Size of the account menu: `sm`, `md` or `lg`, as on `lc-menu`.
   * @default 'md'
   */
  readonly menuSize = input<'sm' | 'md' | 'lg'>('md');
  /**
   * Shows the profile entry in the account menu.
   * @default true
   */
  readonly showProfileMenuItem = input(true);
  /**
   * Render the account menu (avatar trigger with Profile/Logout). Since 3.55:
   * the menu itself (`lc-menu`, the CDK overlay, `lc-tooltip`) is a lazy chunk
   * that loads when the browser is first idle or at the first use of the
   * trigger; until then a look-alike trigger stands in (see the class notes).
   * @default true
   */
  readonly showUserMenu = input(true);
  /**
   * Plain URL for the brand link. When set, the brand is a native
   * `<a href>` — no router needed (static or prerendered sites). Empty keeps
   * `routerLink="/"`.
   *
   * @default ''
   */
  readonly brandHref = input('');
  /**
   * Whether the brand (logo) is a link home (since 3.45). `false`: the logo is
   * a plain `<span>`, named by its `alt` (`logoAlt`, else the title), and not a
   * tab stop; `brandHref` and `brandAriaLabel` are unused.
   * @default true
   */
  readonly brandLink = input(true);
  /**
   * Caller entries in the account menu (since 3.45), between Profile and
   * Logout. Plain items (`lc-menu` `MenuItem`: label, icon, `href`,
   * `dividerAfter`, …); a click emits `userMenuItemClick` and closes the menu.
   * The ids `profile` and `logout` are reserved for the header's own entries.
   * Since 3.55: the menu renders from a lazy chunk (see `showUserMenu`); the
   * items are read when it opens.
   * @default []
   */
  readonly userMenuItems = input<readonly MenuItem[]>([]);
  /**
   * Main navigation links, rendered as `<nav><ul><li><a href>` with
   * `aria-current="page"` on the current one. On screens below 1024 px the
   * navigation takes a second row and wraps.
   *
   * @default []
   */
  readonly navItems = input<readonly HeaderNavItem[]>([]);
  /**
   * Where `navItems` stand from 1024 px (since 4.1): after the brand, or with `end` at
   * the end of the bar before the end group. The tab order stays; below 1024 px the
   * links have a row of their own as before. With no end group the text of the last link
   * ends on the edge of the header (since 4.2).
   * @default 'start'
   */
  readonly linksAlign = input<HeaderLinksAlign>('start');
  /**
   * Width of the content (since 4.0). `lg` and `xl` put the logo, the links and the
   * end group on the column of `lc-container` with the same size, for a website whose
   * pages stand in one; the ground stays as wide as the window. `lc-hero` and
   * `lc-footer` have the same input.
   * @default 'full'
   */
  readonly contentWidth = input<HeaderContentWidth>('full');
  /**
   * Keep the header at the top while scrolling (`position: sticky`).
   * @default true
   */
  readonly sticky = input(true);

  // Labels (defaults are English; translate them in the app).
  /**
   * Accessible name of the brand link.
   * @default 'Go to home'
   */
  readonly brandAriaLabel = input('Go to home');
  /**
   * Accessible name of the hamburger button.
   * @default 'Toggle sidebar menu'
   */
  readonly hamburgerAriaLabel = input('Toggle sidebar menu');
  /**
   * Accessible name of the account menu trigger. With `userMenuTrigger="avatar"`
   * the button is named this text, a comma and the initials it shows
   * (`Menü für Nora Castellan, NC`), so a voice-control user can say what they
   * see (WCAG 2.5.3). Nothing is added when `userName` gives no initials, or
   * when the text already contains them as a word. The name is the same with a
   * photo.
   * @default 'Open user menu'
   */
  readonly userMenuAriaLabel = input('Open user menu');
  /**
   * Accessible name of the `<nav>` around `navItems`.
   * @default 'Main navigation'
   */
  readonly navAriaLabel = input('Main navigation');
  /**
   * Label of the theme button while the light theme is active.
   * @default 'Switch to dark mode'
   */
  readonly themeToDarkAriaLabel = input('Switch to dark mode');
  /**
   * Label of the theme button while the dark theme is active.
   * @default 'Switch to light mode'
   */
  readonly themeToLightAriaLabel = input('Switch to light mode');
  /**
   * Start of the context button's accessible name. The visible `contextLabel`
   * and `contextName` follow it (WCAG 2.5.3 Label in Name), unless the label
   * already contains them: `Context info, Farnholm Projektraum`.
   * @default 'Context info'
   */
  readonly contextAriaLabel = input('Context info');
  /**
   * Label of the Profile entry in the account menu.
   * @default 'Profile'
   */
  readonly profileLabel = input('Profile');
  /**
   * Label of the Logout entry in the account menu.
   * @default 'Logout'
   */
  readonly logoutLabel = input('Logout');

  /**
   * Emitted when the hamburger is clicked. Since 3.36 it carries the
   * hamburger's native `<button>`, the element that has the focus, so a page
   * can hand it to `lc-sidenav`: `(hamburgerClick)="trigger = $event; open = true"`
   * with `[returnFocusTo]="trigger"`. Handlers without `$event` work as before.
   */
  readonly hamburgerClick = output<HTMLElement>();
  readonly themeToggleClick = output<void>();
  readonly logoutClick = output<void>();
  readonly profileClick = output<void>();
  readonly contextClick = output<void>();
  /** A `userMenuItems` entry was clicked (since 3.45); the menu closes. */
  readonly userMenuItemClick = output<MenuItem>();

  private readonly injector = inject(Injector);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private themeServiceInstance: ThemeService | null = null;

  /**
   * Resolved on first use, i.e. only when the theme button is shown: creating
   * the ThemeService reads and writes the theme class and localStorage, which a
   * site without a theme switch must not do.
   */
  protected get themeService(): ThemeService {
    return (this.themeServiceInstance ??= this.injector.get(ThemeService));
  }

  private readonly hamburger = viewChild('hamburger', { read: ElementRef<HTMLElement> });

  /** The context button (`contextName`), while it is rendered. */
  private readonly contextButton = viewChild<ElementRef<HTMLButtonElement>>('contextButton');

  /** The row copy of the context button (`contextPlacement="below"`, since 3.59), while it is rendered. */
  private readonly contextButtonRow = viewChild<ElementRef<HTMLButtonElement>>('contextButtonRow');

  /** The `focusContext()` hook waiting for the next render. */
  private pendingContextFocus?: AfterRenderRef;

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Since 3.55: the user menu's `@defer` condition. Set in the browser's first
   * idle callback after the header rendered (not while offline: then on the
   * next `online` event, since a load that fails marks the block failed for the
   * session), or by the first `toggleDropdown()`.
   */
  protected readonly userMenuWanted = signal(false);

  /**
   * Since 3.55: true from the first render pass in which the real trigger
   * (inside `lc-menu`) exists; gates `lc-menu`'s `open` by one pass, so the
   * first open takes the same path as a click on the loaded menu.
   */
  protected readonly menuReady = signal(false);

  /** The trigger inside `lc-menu`, once the deferred block rendered. */
  private readonly userMenuButton = viewChild<ElementRef<HTMLButtonElement>>('userMenuButton');

  /** The look-alike trigger (`@placeholder` or `@error`), while it is rendered. */
  private readonly userMenuLookAlike = viewChild<ElementRef<HTMLButtonElement>>('userMenuLookAlike');

  /** The look-alike that has the focus (cleared when the focus moves on). */
  private focusedLookAlike: HTMLElement | null = null;

  constructor() {
    // Since 3.55: load the user menu when the browser is first idle.
    afterNextRender(() => this.wantUserMenuWhenIdle());

    // Since 3.55: after each render, hand the focus from a look-alike that was
    // removed to its successor (the real trigger, or the `@error` look-alike),
    // then mark the menu ready; `@error` cancels a pending open.
    afterRenderEffect(() => {
      const trigger = this.userMenuButton()?.nativeElement ?? null;
      const lookAlike = this.userMenuLookAlike()?.nativeElement ?? null;
      untracked(() => {
        const successor = trigger ?? lookAlike;
        const lost = this.focusedLookAlike;
        if (lost && lost !== successor && !lost.isConnected) {
          this.focusedLookAlike = null;
          const active = this.document.activeElement;
          if (successor && (!active || active === this.document.body)) successor.focus({ preventScroll: true });
        }
        if (lookAlike?.getAttribute('aria-disabled') === 'true' && this.dropdownOpen()) this.closeDropdown();
        this.menuReady.set(!!trigger);
      });
    });

    // Since 3.55: while an open waits for the chunk, a press outside the
    // look-alike, Tab, Shift+Tab or Escape anywhere in the document cancels it
    // (the listeners exist only while pending). Tab is not prevented and moves
    // on as usual. Tab counts with Shift and Alt (macOS Option+Tab moves the
    // focus in Safari and Chrome); Ctrl/Cmd+Tab move no focus and keep the
    // open, and a window switch (Alt+Tab on Windows/Linux, Cmd+Tab) never
    // reaches the page.
    effect((onCleanup) => {
      if (!this.dropdownOpen() || this.menuReady()) return;
      const doc = this.document;
      const cancelOnPress = (event: Event): void => {
        const lookAlike = this.userMenuLookAlike()?.nativeElement;
        if (lookAlike && event.target instanceof Node && lookAlike.contains(event.target)) return;
        this.closeDropdown();
      };
      const cancelOnKey = (event: KeyboardEvent): void => {
        const tab = event.key === 'Tab' && !event.ctrlKey && !event.metaKey;
        if (tab || event.key === 'Escape') this.closeDropdown();
      };
      doc.addEventListener('pointerdown', cancelOnPress, true);
      doc.addEventListener('keydown', cancelOnKey, true);
      onCleanup(() => {
        doc.removeEventListener('pointerdown', cancelOnPress, true);
        doc.removeEventListener('keydown', cancelOnKey, true);
      });
    });

    // The hamburger is an <lc-button>; the ARIA state belongs on its native
    // <button> (the element that has the button role), not on the custom
    // element host — so it is reflected after render rather than bound in the
    // template.
    afterRenderEffect(() => {
      const button = this.hamburger()?.nativeElement.querySelector('button');
      if (!button) return;
      const open = this.sidenavOpen();
      const controls = this.sidenavId();
      if (open === undefined) {
        button.removeAttribute('aria-expanded');
      } else {
        button.setAttribute('aria-expanded', String(open));
      }
      if (controls) {
        button.setAttribute('aria-controls', controls);
      } else {
        button.removeAttribute('aria-controls');
      }
    });
  }

  /**
   * Name of the avatar trigger (WCAG 2.5.3 Label in Name): `userMenuAriaLabel`,
   * a comma and the initials the avatar shows, so the visible text is a word of
   * the name. Built from the same function as the avatar's initials and
   * independent of the photo, so the prerendered name and the page's agree.
   * Nothing is added for the `?` placeholder or when the label already holds
   * the initials as a word (parentheticals dropped, as axe-core 4.14 does); an
   * empty label becomes the initials alone.
   */
  protected readonly avatarTriggerAriaLabel = computed(() => {
    const initials = avatarInitials(this.userName());
    const label = this.userMenuAriaLabel();
    if (!/[\p{L}\p{N}]/u.test(initials)) return label;
    // toLowerCase, not toLocaleLowerCase: server and browser must agree.
    const words = label
      .replace(/\([^()]*\)/g, ' ')
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u);
    if (words.includes(initials.toLowerCase())) return label;
    if (label.trim() === '') return initials;
    return `${label}, ${initials}`;
  });

  /**
   * Name of the context button (WCAG 2.5.3 Label in Name): `contextAriaLabel`,
   * a comma and the visible `contextLabel` and `contextName`, so a
   * voice-control user can say what they see.
   */
  protected readonly contextButtonAriaLabel = computed(() => {
    const name = nameWithText(this.contextAriaLabel(), [this.contextLabel(), this.contextName()].filter(Boolean).join(' '));
    // Since 3.36: the badge's word ends the name, unless the name already holds it.
    const badge = this.contextBadge()?.label.replace(/\s+/g, ' ').trim() ?? '';
    if (!badge || containsWords(labelWords(name), labelWords(badge))) return name;
    return name ? `${name}, ${badge}` : badge;
  });

  /** `contextPlacement="below"` with a context button to place (since 3.33). */
  protected readonly contextBelow = computed(() => this.contextPlacement() === 'below' && !!this.contextName());

  /**
   * Get menu items for profile dropdown
   */
  protected readonly menuItems = computed<MenuItem[]>(() => {
    const items: MenuItem[] = [];

    // Add profile link if enabled
    if (this.showProfileMenuItem()) {
      items.push({
        id: 'profile',
        label: this.profileLabel(),
        icon: 'user',
        dividerAfter: true,
      });
    }

    // Since 3.45: the caller's entries between Profile and Logout.
    items.push(...this.userMenuItems());

    // Add logout
    items.push({
      id: 'logout',
      label: this.logoutLabel(),
      icon: 'arrow-right-start-on-rectangle',
      tone: 'danger',
    });

    return items;
  });

  /**
   * Dropdown open state (using Angular signals)
   */
  private readonly dropdownOpen = signal<boolean>(false);

  /**
   * Get dropdown open state
   */
  isDropdownOpen(): boolean {
    return this.dropdownOpen();
  }

  /**
   * Toggle profile dropdown visibility. Since 3.55: also loads the lazy user
   * menu at once if it isn't there yet; the menu opens as soon as it is.
   */
  toggleDropdown(): void {
    this.dropdownOpen.set(!this.dropdownOpen());
    this.userMenuWanted.set(true);
  }

  /** Since 3.55: sets `userMenuWanted` in the first idle callback (`setTimeout(0)` without one). */
  private wantUserMenuWhenIdle(): void {
    const win = this.document.defaultView;
    if (!win) return;
    let idle: number | undefined;
    const online = (): void => this.userMenuWanted.set(true);
    const want = (): void => {
      idle = undefined;
      // A load that fails marks the block failed until a reload: wait for the network.
      if (win.navigator.onLine === false) win.addEventListener('online', online, { once: true });
      else this.userMenuWanted.set(true);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (typeof win.requestIdleCallback === 'function') {
      idle = win.requestIdleCallback(want);
    } else {
      timer = setTimeout(want, 0);
    }
    this.destroyRef.onDestroy(() => {
      if (idle !== undefined) win.cancelIdleCallback(idle);
      clearTimeout(timer);
      win.removeEventListener('online', online);
    });
  }

  /** Since 3.55: the look-alike trigger was activated (click, Enter, Space, tap). */
  protected onLookAlikeClick(unavailable: boolean): void {
    if (unavailable) return;
    this.toggleDropdown();
  }

  /** Since 3.55: remembers the focused look-alike, so the focus can follow the swap. */
  protected onLookAlikeFocus(event: FocusEvent): void {
    this.focusedLookAlike = event.target as HTMLElement;
  }

  /**
   * Since 3.55: the focus left the look-alike. To another element: forget it
   * and cancel a pending open. To nowhere: forget it only if the look-alike is
   * still in the page and not focused (a click on the page, not its removal by
   * the swap or a switch to another window).
   */
  protected onLookAlikeFocusOut(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (event.relatedTarget instanceof Element) {
      if (this.focusedLookAlike === target) this.focusedLookAlike = null;
      if (!this.menuReady()) this.closeDropdown();
      return;
    }
    queueMicrotask(() => {
      if (this.focusedLookAlike === target && target.isConnected && this.document.activeElement !== target) {
        this.focusedLookAlike = null;
      }
    });
  }

  /**
   * Close profile dropdown
   */
  closeDropdown(): void {
    this.dropdownOpen.set(false);
  }

  /**
   * Moves the focus to the visible context button after the next render
   * (since 3.34), so a `contextName` set just before is already in its name. Call
   * it right after the choice, or when the sheet that changes the context closes.
   * Does nothing while the button isn't shown (no `contextName`, or up to 640 px
   * with `contextPlacement="inline"`). A second call before that render replaces
   * the first.
   */
  focusContext(): void {
    this.pendingContextFocus?.destroy();
    this.pendingContextFocus = afterNextRender(
      () => {
        this.pendingContextFocus = undefined;
        // Since 3.59: with `contextPlacement="below"` the button exists twice
        // and CSS hides one. The inline copy first; if it didn't take the focus
        // (hidden up to 640 px), the row copy.
        const inline = this.contextButton()?.nativeElement;
        inline?.focus();
        if (inline?.matches(':focus')) return;
        this.contextButtonRow()?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * Handle hamburger click: emits the hamburger's native `<button>`
   * (since 3.36). Called without a rendered hamburger, it emits the header's
   * host element.
   */
  onHamburgerClick(): void {
    const host = this.hamburger()?.nativeElement;
    this.hamburgerClick.emit(host?.querySelector('button') ?? host ?? this.hostElement.nativeElement);
  }

  /**
   * Handle theme button click (separate button, not in menu). Toggles the
   * theme unless the app opted out via `autoToggleTheme`, then emits.
   */
  onThemeButtonClick(): void {
    if (this.autoToggleTheme()) {
      this.themeService.toggleTheme();
    }
    this.themeToggleClick.emit();
  }

  /**
   * Handle logout click
   */
  onLogoutClick(): void {
    this.logoutClick.emit();
    this.closeDropdown();
  }

  /**
   * Handle profile click
   */
  onProfileClick(): void {
    this.profileClick.emit();
    this.closeDropdown();
  }

  /**
   * Handle menu item click
   */
  onMenuItemClick(item: MenuItem): void {
    if (item.id === 'logout') {
      this.onLogoutClick();
    } else if (item.id === 'profile') {
      this.onProfileClick();
    } else {
      this.userMenuItemClick.emit(item);
      this.closeDropdown();
    }
  }
}
