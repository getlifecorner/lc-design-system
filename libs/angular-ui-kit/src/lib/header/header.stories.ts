import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { fn, expect, userEvent, within } from 'storybook/test';
import { HeaderComponent } from './header.component';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { ModalComponent } from '../modal/modal.component';
import { HeroComponent } from '../hero/hero.component';
import { FooterComponent } from '../footer/footer.component';

/** The sample company's mark (served for the stories only), for a header without `logo="full"`. */
const SAMPLE_MARK =
  'logoEmblemSrc="/sample/mark.svg" logoDarkEmblemSrc="/sample/mark-dark.svg" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64"';
/** The sample company's lockup (served for the stories only), for `logo="full"` and an expanded sidenav. */
const SAMPLE_LOGO = 'logoSrc="/sample/logo.svg" logoDarkSrc="/sample/logo-dark.svg" logoSrcWidth="485" logoSrcHeight="100"';

/**
 * The application header provides top-level navigation, branding, user info,
 * and quick actions. Typically placed at the very top of the page layout.
 * Supports hamburger menu, theme toggle, and user profile dropdown.
 */
const meta: Meta<HeaderComponent> = {
  title: 'Navigation/Header',
  component: HeaderComponent,
  args: {
    hamburgerClick: fn(),
    themeToggleClick: fn(),
    logoutClick: fn(),
    profileClick: fn(),
    // The sample company's mark (served for the stories only).
    logoEmblemSrc: '/sample/mark.svg',
    logoDarkEmblemSrc: '/sample/mark-dark.svg',
    logoEmblemSrcWidth: 64,
    logoEmblemSrcHeight: 64,
  },
  argTypes: {
    hamburgerClick: {
      action: 'hamburgerClick',
      description:
        'Emitted when the hamburger menu is clicked. Since 3.36: carries the hamburger\'s native `<button>`, e.g. for `lc-sidenav [returnFocusTo]="$event"`; handlers without `$event` work as before',
    },
    themeToggleClick: { action: 'themeToggleClick', description: 'Emitted when the theme toggle is clicked' },
    logoutClick: { action: 'logoutClick', description: 'Emitted when logout is clicked' },
    profileClick: { action: 'profileClick', description: 'Emitted when the profile item is clicked' },
    title: { description: 'Application or page title', table: { defaultValue: { summary: "''" } } },
    subtitle: {
      description:
        'Secondary text below the title (e.g. a team name), shown as typed: one line, cut with "…" when it does not fit; the full text is its `title` attribute and stays readable for screen readers. `--lc-header-subtitle-max-width` caps it',
      table: { defaultValue: { summary: "''" } },
    },
    variant: {
      control: 'select',
      options: ['default', 'transparent'],
      description:
        '`default`: the bar on `--lc-surface` with a bottom border. `transparent`: no background, no border — the header sits on the page; pair it with `[sticky]="false"`',
      table: { defaultValue: { summary: 'default' } },
    },
    userMenuTrigger: {
      control: 'select',
      options: ['icon', 'avatar'],
      description:
        'What the account button shows: `icon` (user icon and chevron, at least 44 px high) or `avatar` (the initials of `userName` in a 36 px round button; the avatar is decorative, the button is named `userMenuAriaLabel`, a comma and the initials, e.g. "Menü für Nora Castellan, NC")',
      table: { defaultValue: { summary: 'icon' } },
    },
    userAvatarSrc: {
      description: 'Photo for the account avatar (trigger and menu header); the initials show when empty or broken',
      table: { defaultValue: { summary: "''" } },
    },
    userAvatarColor: {
      control: 'select',
      options: ['default', 'member-1', 'member-2', 'member-3', 'member-4', 'member-5', 'member-6'],
      description: 'Colour of the account avatar: `default` or a member colour `member-1` … `member-6` (white initials)',
      table: { defaultValue: { summary: 'default' } },
    },
    userAvatarFallback: {
      control: 'inline-radio',
      options: ['initials', 'person'],
      description:
        "Since 3.15: what the account avatars (the trigger and the menu header) show without a photo and without `userName`. `'initials'`: \"?\" (as before). `'person'`: a neutral person glyph. The trigger's accessible name stays `userMenuAriaLabel`",
      table: { defaultValue: { summary: "'initials'" } },
    },
    logo: {
      control: 'text',
      description:
        'Shows the full lockup instead of the emblem: any non-empty value, e.g. `logo="full"`. The value is not loaded as an image: the lockup is the built-in one, or your `logoSrc` / `logoDarkSrc` (with `logoSrcWidth` / `logoSrcHeight`).',
      table: { defaultValue: { summary: "''" } },
    },
    logoSrcWidth: {
      control: 'number',
      description:
        'Since 3.57: intrinsic width in px of your `logoSrc` file (and `logoDarkSrc`), forwarded to `lc-logo` `srcWidth` and written as the `<img>` `width`. Set it together with `logoSrcHeight` so the box is reserved before the file loads (no layout shift); `logoSize` still sets the rendered height.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoSrcHeight: {
      control: 'number',
      description: 'Since 3.57: intrinsic height in px of your `logoSrc` file (and `logoDarkSrc`). See `logoSrcWidth`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoEmblemSrcWidth: {
      control: 'number',
      description:
        "Since 3.57: intrinsic width in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`), forwarded to `lc-logo` `emblemSrcWidth`; set it together with `logoEmblemSrcHeight`. Same rules as `logoSrcWidth`; the built-in emblem keeps the size's px square.",
      table: { defaultValue: { summary: 'undefined' } },
    },
    logoEmblemSrcHeight: {
      control: 'number',
      description: 'Since 3.57: intrinsic height in px of your `logoEmblemSrc` file (and `logoDarkEmblemSrc`). See `logoEmblemSrcWidth`.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    showLogoOnDesktop: {
      control: 'boolean',
      description:
        'Since 4.1: `false` hides the logo from 1024 px, where a full-height side navigation shows the brand (`lc-app-shell navPlacement="full-height"`); below 1024 px it stays. Hidden means `display: none`: no tab stop, not read out. The title stays. Without effect when `showLogo` is off',
      table: { defaultValue: { summary: 'true' } },
    },
    logoSize: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description:
        'Size of the brand logo. Since 4.0 it follows the header: `sm` and `md` headers show `sm` (32px), `lg` `md` (48px), `xl` `lg` (64px). Set it to override.',
      table: { defaultValue: { summary: 'follows size' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description:
        'Overall header height — useful to align the header with a sidebar brand block (`sm` 56px, `md` 64px, `lg` 80px, `xl` 112px).',
      table: { defaultValue: { summary: 'md' } },
    },
    userName: { description: 'Displayed user name (menu header; initials of the avatar trigger). Wraps in the menu, never cut', table: { defaultValue: { summary: "''" } } },
    userEmail: { description: 'User email shown in the profile dropdown. Wraps anywhere, never cut; the menu is at most `min(18rem, 100vw − 2rem)` wide', table: { defaultValue: { summary: "''" } } },
    showHamburger: { description: 'Shows a hamburger menu button (for mobile/sidebar toggle)', table: { defaultValue: { summary: 'false' } } },
    sidenavOpen: {
      control: 'boolean',
      description:
        'Open state of the sidenav the hamburger controls — reflected as `aria-expanded` on the toggle. Leave unset when the header does not know it.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    sidenavId: { description: 'DOM id of the controlled sidenav (`aria-controls` on the hamburger)', table: { defaultValue: { summary: "''" } } },
    showThemeButton: { description: 'Shows a dark/light theme toggle button', table: { defaultValue: { summary: 'false' } } },
    autoToggleTheme: {
      control: 'boolean',
      description:
        'Whether the theme button toggles the ThemeService itself before emitting `themeToggleClick`. Set to `false` when the app toggles in the handler.',
      table: { defaultValue: { summary: 'true' } },
    },
    showProfileMenuItem: { description: 'Whether to show a "Profile" item in the user menu', table: { defaultValue: { summary: 'true' } } },
    contextName: { description: 'Contextual name displayed in the header (e.g. tenant, organization, project)', table: { defaultValue: { summary: "''" } } },
    contextLabel: { description: 'Label displayed above the context name (e.g. "Tenant", "Organization", "Project")', table: { defaultValue: { summary: "''" } } },
    contextPlacement: {
      control: 'inline-radio',
      options: ['inline', 'below'],
      description:
        'Since 3.33: where the context button sits up to 640 px. `inline`: in the end group, hidden up to 640 px (as before). `below`: up to 640 px a row of its own under the title, as wide as the header and at least 44 px high; title, `end` slot and account menu stay in the first row. From 641 px both render the button inline. No second row without `contextName`',
      table: { defaultValue: { summary: 'inline' } },
    },
    contextBadge: {
      control: 'object',
      description:
        'Since 3.36: `{ label, tone? }`, the state of the context as an `lc-badge` (rounded) inside the context button after `contextName`. Its label ends the button\'s accessible name unless `contextAriaLabel` holds it; the button may grow to 340 px, a long name ends with "…" and the badge stays whole',
      table: { defaultValue: { summary: 'undefined' } },
    },
    theme: {
      control: 'select',
      options: ['auto', 'light', 'dark'],
      description: 'Theme variant — sets internal tokens (--lc-header-bg, --lc-header-fg, etc.)',
      table: { defaultValue: { summary: 'auto' } },
    },
    menuSize: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size of the profile dropdown menu',
      table: { defaultValue: { summary: 'md' } },
    },
    showUserMenu: {
      control: 'boolean',
      description: 'Render the account menu (avatar trigger with Profile / Logout)',
      table: { defaultValue: { summary: 'true' } },
    },
    brandHref: {
      description:
        'Plain URL for the brand link. When set the brand is a native `<a href>` (no router needed); empty keeps `routerLink="/"`',
      table: { defaultValue: { summary: "''" } },
    },
    brandLink: {
      control: 'boolean',
      description:
        'Since 3.45: `false` renders the logo as a plain `<span>` (named by its `alt`), not a link and not a tab stop; `brandHref` and `brandAriaLabel` are then unused',
      table: { defaultValue: { summary: 'true' } },
    },
    logoDecorative: {
      control: 'boolean',
      description:
        "Since 3.53: while `title` is shown, the logo's `alt` is empty, so the brand is read once. Ignored without a title (then `logoAlt`, else 'Logo', so the header keeps a name). In a home link the link keeps `brandAriaLabel`",
      table: { defaultValue: { summary: 'false' } },
    },
    userMenuItems: {
      control: 'object',
      description:
        'Since 3.45: caller entries (`MenuItem[]`) in the account menu between Profile and Logout; a click emits `userMenuItemClick` and closes the menu. Ids `profile` and `logout` are reserved',
      table: { defaultValue: { summary: '[]' } },
    },
    userMenuItemClick: {
      action: 'userMenuItemClick',
      description: 'Since 3.45: the clicked `userMenuItems` entry',
      table: { defaultValue: { summary: '—' } },
    },
    navItems: {
      control: 'object',
      description:
        'Main navigation `{ label, href, current? }[]` → `<nav aria-label><ul><li><a href>`; `current` sets `aria-current="page"`. Below 1024 px the nav takes a second, wrapping row',
      table: { defaultValue: { summary: '[]' } },
    },
    linksAlign: {
      control: 'inline-radio',
      options: ['start', 'end'],
      description:
        "Since 4.1: where `navItems` stand from 1024 px: after the brand, or with `'end'` at the end of the bar before the end group. The tab order stays; below 1024 px the links have a row of their own as before",
      table: { defaultValue: { summary: "'start'" } },
    },
    navAriaLabel: { description: 'Accessible name of the `<nav>`', table: { defaultValue: { summary: 'Main navigation' } } },
    titleTag: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'p', 'span', 'div'],
      description: 'Element for the title — use `span` when the page has its own `<h1>`',
      table: { defaultValue: { summary: 'h1' } },
    },
    contentWidth: {
      control: 'inline-radio',
      options: ['full', 'lg', 'xl'],
      description:
        'Since 4.0: the width of the content. `lg` and `xl` put it on the column of `lc-container` with the same size (1024 or 1280 px); the ground stays as wide as the window. `lc-hero` and `lc-footer` have the same input',
      table: { defaultValue: { summary: 'full' } },
    },
    sticky: {
      control: 'boolean',
      description: 'Keep the header at the top while scrolling',
      table: { defaultValue: { summary: 'true' } },
    },
    brandAriaLabel: { description: 'Accessible name of the brand link', table: { defaultValue: { summary: 'Go to home' } } },
    hamburgerAriaLabel: { description: 'Accessible name of the hamburger', table: { defaultValue: { summary: 'Toggle sidebar menu' } } },
    userMenuAriaLabel: {
      description:
        'Accessible name of the account menu trigger. With `userMenuTrigger="avatar"` the button is named this text, a comma and the initials it shows ("Menü für Nora Castellan, NC"), so a voice-control user can say what they see (WCAG 2.5.3). Nothing is added when `userName` gives no initials or the text already holds them as a word; a photo does not change the name',
      table: { defaultValue: { summary: 'Open user menu' } },
    },
    themeToDarkAriaLabel: { description: 'Theme button label in the light theme', table: { defaultValue: { summary: 'Switch to dark mode' } } },
    themeToLightAriaLabel: { description: 'Theme button label in the dark theme', table: { defaultValue: { summary: 'Switch to light mode' } } },
    contextAriaLabel: { description: 'Start of the context button\'s accessible name; the visible `contextLabel` and `contextName` follow it unless contained', table:{ defaultValue: { summary: 'Context info' } } },
    profileLabel: { description: 'Label of the Profile menu entry', table: { defaultValue: { summary: 'Profile' } } },
    logoutLabel: { description: 'Label of the Logout menu entry', table: { defaultValue: { summary: 'Logout' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Global application header for the app shell and for public sites.

Use navItems for a public site rendered without JavaScript; in an app the navigation is lc-sidenav and lc-bottom-nav.

**Key Features:**
- Clickable logo for home navigation
- Your own brand: \`logo="full"\` + \`logoSrc\` / \`logoDarkSrc\` with \`logoSrcWidth\` / \`logoSrcHeight\`
  (emblem: \`logoEmblemSrc…\`), both files the same ratio, so the box is reserved before they load
  (since 3.57; see *Custom Logo With Sizes*)
- Configurable brand logo size via \`logoSize\` (\`xs | sm | md | lg | xl\`);
  the header grows automatically for \`lg\` / \`xl\` so the logo isn't clipped.
  Set \`[showLogo]="false"\` when the brand lives in the sidenav (sidebar-first layout), or
  \`[showLogoOnDesktop]="false"\` (since 4.1) to keep it below 1024 px, where that sidenav is not shown.
- Overall header height via \`size\` (\`sm | md | lg | xl\`) — use this to align the header
  with a sidenav brand block (same height scale as \`lc-sidenav\` logo area).
- Optional title and subtitle display
- User profile dropdown with avatar, name, email, optional Profile link, and Logout
- Optional theme toggle button in header
- Hamburger menu toggle for the sidebar — rendered in a fixed-width slot flush
  with the header's left edge so the icon centers on the sidenav icon column
  (33px) in both the expanded and the collapsed state. The slot is constant,
  so nothing shifts when the sidenav toggles; override
  \`--lc-header-hamburger-slot\` only to match a custom \`--lc-sidenav-rail-width\`
- \`theme\` input (\`auto\` | \`light\` | \`dark\`) with internal CSS tokens
- Logo auto-adapts color to the header's theme
- OnPush change detection for performance
- Print (since 3.50): the header is not printed (\`display: none\` in \`@media print\`), like \`lc-sidenav\` and \`lc-bottom-nav\`; nothing changes on screen (see *App Shell › Print*)
- Lazy user menu (since 3.55): the user menu (\`lc-menu\` with the CDK overlay and \`lc-tooltip\`, about 28 kB gzip, see the changelog) is a separate chunk. It loads when the browser is first idle after the header renders (not while offline: then on the next \`online\` event), or at once when the trigger is used first. Until then a look-alike trigger with the same box, name and state is shown, also in prerendered HTML; its first activation opens the menu as soon as it is there and moves the focus to the first item. Tab, Shift+Tab, Escape or a press outside before then cancels it; a switch to another window doesn't. If the chunk can't load, the trigger stays with \`aria-disabled\` until the page is reloaded. See *Bundle Size › Header*.

**Public, prerendered sites** (see the *Public Site* stories):
- \`brandHref\` — the brand becomes a plain \`<a href>\`; no router and no JavaScript needed.
- \`navItems\` (\`{ label, href, current? }[]\`) — rendered as
  \`<nav aria-label="…"><ul><li><a href aria-current="page">\`; the current page is
  marked by an underline as well as by color. From 1024 px the nav sits in the bar;
  below it takes a second row and wraps, links are 44 px high. Label: \`navAriaLabel\`.
- \`linksAlign="end"\` (since 4.1) — from 1024 px the links stand at the end of the bar, one gap
  before the end group, instead of after the brand (see *Links at the End (DE)*).
- \`[slot='end']\` — content at the end of the first row, e.g. a language link
  (\`<a slot="end" lcButton variant="ghost" hreflang="en" lang="en">\`). DOM and focus
  order follow the rows (since 3.59): brand → nav → end slot from 1024 px, brand → end slot → nav
  below, where the nav is the second row (see *Tab Order on Two Rows*).
- \`showUserMenu\` (default \`true\`) hides the account menu, \`titleTag\` renders the
  title as \`h1 | h2 | h3 | p | span | div\` (default \`h1\`), \`sticky\` (default
  \`true\`) can be switched off.
- The \`ThemeService\` — which reads and writes the theme class and \`localStorage\` —
  is only created when \`showThemeButton\` is on.

**App shell (since 3.3)** (see the *App Shell* stories):
- \`variant="transparent"\` — no background and no border; use it with \`[sticky]="false"\`.
- \`userMenuTrigger="avatar"\` — the account button is the person's initials avatar
  (\`userAvatarColor\`, \`userAvatarSrc\`) in a 36 px round button; the icon trigger is
  44 px high in every density. The avatar button is named \`userMenuAriaLabel\`, a comma
  and the initials it shows ("Menü für Nora Castellan, NC", WCAG 2.5.3); see
  *Avatar Trigger Names*.
- The subtitle is one line with "…", its full text in \`title\`, shown as typed.
- The account menu is at most \`min(18rem, 100vw − 2rem)\` wide; name and email wrap.
- Since 3.34: \`focusContext()\` moves the focus to the context button after the next render, e.g. after a
  choice in the sheet it opened; it does nothing while the button is not shown (see *Focus Context*).
- Since 3.36: \`contextBadge\` shows the context's state as a badge inside the context button, part of its name (see
  *Context Badge*); \`hamburgerClick\` emits the hamburger's \`<button>\` for \`lc-sidenav [returnFocusTo]\` (see
  *Hamburger Focus Return*).

**Labels** (English defaults, one input each): \`brandAriaLabel\`, \`hamburgerAriaLabel\`,
\`userMenuAriaLabel\`, \`navAriaLabel\`, \`themeToDarkAriaLabel\`, \`themeToLightAriaLabel\`,
\`contextAriaLabel\`, \`profileLabel\`, \`logoutLabel\`.

**Theming Tokens:** \`--lc-header-bg\`, \`--lc-header-fg\`, \`--lc-header-muted-fg\`, \`--lc-header-border\`, \`--lc-header-hover-bg\`, \`--lc-header-trigger-border\`, \`--lc-header-trigger-fg\`

**Nav spacing (since 3.56):** \`--lc-header-nav-gap\` (default \`var(--lc-space-1)\`, 4 px) between the nav links,
\`--lc-header-nav-link-padding-inline\` (default \`var(--lc-space-3)\`, 12 px) inside each; links keep 44 × 44 px. With 8 px
padding a German five-link row has 53 instead of 13 px to spare at 1024 px (see *One Row at 1024 (DE)*).

**Phone end slot (since 3.56):** below 480 px a header with \`[slot='end']\` content uses 8 px gaps, and its
buttons become 44 px touch buttons (16 px label); with \`shortLabel\` (below 768 px) logo \`xs\`, "EN" and
"Frühzugang" share one row at 360 px (see *Public Site with Short Labels*). On a dark band: \`theme="dark"\` or
links on a band: the \`lc-band\` class on the ground makes them take the band's ink (see *On a Dark Band*).
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<HeaderComponent>;

export const Default: Story = {
  args: { title: 'Farnholm', subtitle: 'Design System', userName: 'Clara Bennett', userEmail: 'clara.bennett@example.com' },
};

export const WithHamburger: Story = {
  name: 'With Hamburger Menu',
  args: { title: 'Farnholm', subtitle: 'Dashboard', userName: 'Clara Bennett', userEmail: 'clara.bennett@example.com', showHamburger: true },
};

export const AboveSidenav: Story = {
  name: 'Above a Sidenav (Aligned Hamburger)',
  parameters: {
    docs: {
      description: {
        story:
          'Header spanning above a docked sidenav. The hamburger sits in a fixed slot at the header\'s left edge, centered on the sidenav icon column (33px) — the same column in both the expanded nav and the collapsed rail. Toggle it: the sidenav changes width, but the hamburger, the header content beside it and the nav icons all stay exactly where they are.',
      },
    },
  },
  decorators: [moduleMetadata({ imports: [SidenavComponent] })],
  render: () => ({
    props: {
      collapsed: true,
      items: [
        { id: '1', icon: 'chart-bar', label: 'Dashboard', route: '/dashboard', displayOrder: 1 },
        { id: '2', icon: 'home', label: 'Projects', route: '/projects', displayOrder: 2 },
        { id: '3', icon: 'bell', label: 'Benachrichtigungen', route: '/notifications', displayOrder: 3 },
        { id: '4', icon: 'currency-dollar', label: 'Kosten', route: '/costs', displayOrder: 4 },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; height: 480px; border: 1px solid var(--lc-hairline);">
        <lc-header ${SAMPLE_MARK}
          title="Farnholm"
          [showHamburger]="true"
          [sidenavOpen]="!collapsed"
          sidenavId="story-sidenav"
          userName="Clara Bennett"
          (hamburgerClick)="collapsed = !collapsed"
        ></lc-header>
        <div style="display: flex; flex: 1; min-height: 0;">
          <lc-sidenav
            id="story-sidenav"
            mode="docked"
            [open]="true"
            [collapsed]="collapsed"
            (collapsedChange)="collapsed = $event"
            [items]="items"
            activeRoute="/projects"
            width="280px"
          ></lc-sidenav>
          <div style="flex: 1; background: var(--lc-sheet);"></div>
        </div>
      </div>`,
  }),
};

export const WithThemeToggle: Story = {
  name: 'With Theme Toggle',
  args: { title: 'Farnholm', userName: 'Clara Bennett', userEmail: 'clara.bennett@example.com', showThemeButton: true },
};

/** Since 4.2: the theme button and the avatar keep 44 × 44 px each on touch. */
export const ThemeButtonAndAvatar: Story = {
  name: 'Theme Button and Avatar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'On touch and below 1024 px the theme button and the avatar beside it have a target of 44 × 44 px each (since 4.2). The boxes are 36 px with 4 px between them, so the avatar\'s target starts at its own box and reaches into the side padding of the header instead of over the button. View it at 320 and 360 px.',
      },
    },
  },
  args: { title: 'Farnholm', userName: 'Marlene Lindqvist', userEmail: 'marlene.lindqvist@example.com', userMenuTrigger: 'avatar', showThemeButton: true },
};

export const FullFeatured: Story = {
  name: 'All Options Enabled',
  args: { title: 'Farnholm', subtitle: 'Project Dashboard', userName: 'Clara Bennett', userEmail: 'clara.bennett@example.com', showHamburger: true, showThemeButton: true, showProfileMenuItem: true, contextName: 'Halmgrund Housing', contextLabel: 'Tenant' },
};

export const Minimal: Story = {
  name: 'Minimal (Title Only)',
  args: { title: 'My App' },
};

export const WithLongTitle: Story = {
  name: 'Long Title & Subtitle',
  args: { title: 'Enterprise Resource Management Platform', subtitle: 'Human Resources Department', userName: 'Administrator', userEmail: 'admin@company.com' },
};

export const DarkTheme: Story = {
  name: 'Dark Theme',
  args: {
    title: 'Farnholm',
    subtitle: 'Design System',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    showThemeButton: true,
    theme: 'dark',
  },
};

export const LightThemeExplicit: Story = {
  name: 'Light Theme (Explicit)',
  args: {
    title: 'Farnholm',
    subtitle: 'Dashboard',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    theme: 'light',
  },
};

/** Since 3.44: the hooks set on an ancestor win, and the bar takes a gradient. */
export const HooksOnAnAncestor: Story = {
  name: 'Hooks On An Ancestor',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `--lc-header-bg`, `--lc-header-fg`, `--lc-header-muted-fg`, `--lc-header-trigger-fg` and `--lc-header-border` are set on a wrapper (an app shell), not on the header: they win over the variant defaults. The bar paints `background`, so `--lc-header-bg` takes a gradient (`--lc-fill-active` → `--lc-fill`; white text 9.53:1 → 6.21:1). Before 3.44 the header declared the hooks on its own element, so an ancestor value never reached it. Below: the same header without the wrapper.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <div style="--lc-header-bg: linear-gradient(90deg, var(--lc-fill-active), var(--lc-fill)); --lc-header-fg: var(--lc-on-fill); --lc-header-muted-fg: var(--lc-on-fill); --lc-header-trigger-fg: var(--lc-on-fill); --lc-header-border: transparent;">
          <lc-header ${SAMPLE_MARK} title="Farnholm" subtitle="Arbeitsbereich" [sticky]="false" userName="Marlene Lindqvist" />
        </div>
        <lc-header ${SAMPLE_MARK} title="Farnholm" subtitle="Arbeitsbereich" [sticky]="false" userName="Marlene Lindqvist" />
      </div>`,
  }),
};

/** Since 3.44: an open lc-modal veils the sticky header. */
export const UnderAModal: Story = {
  name: 'Under A Modal',
  decorators: [moduleMetadata({ imports: [ModalComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.44: the sticky header’s layer is `--lc-header-z` (default 901, was 1000): below `lc-modal` (backdrop 999, dialog 1000), the drawer (1100) and toasts (1200), above page content. The open modal’s backdrop covers the header, so the header is dimmed and not clickable while the dialog is open.',
      },
      story: { inline: false, height: '480px' },
    },
  },
  render: () => ({
    props: { open: true },
    template: `
      <div lang="de">
        <lc-header ${SAMPLE_MARK} title="Farnholm" subtitle="Arbeitsbereich" userName="Marlene Lindqvist" />
        <p style="padding: 16px; margin: 0; color: var(--lc-ink-2);">Seiteninhalt unter dem Kopf.</p>
        <lc-modal [open]="open" (openChange)="open = $event" size="md" ariaLabelledBy="under-modal-title" closeAriaLabel="Schließen">
          <div slot="header"><h2 id="under-modal-title">Fenster öffnen</h2></div>
          <div slot="body"><p style="margin: 0;">Der Kopf liegt unter dem Schleier.</p></div>
        </lc-modal>
      </div>`,
  }),
};

/** Since 3.27.1: a themed header keeps its palette inside a page of the other theme. */
export const ThemeScope: Story = {
  name: 'Theme Scope',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.1: a header with `theme="light"` and one with `theme="dark"`, each with three slot controls and the theme toggle. The header re-declares every colour token of its theme, so its slot content resolves the header palette, not the page one. In a dark page the light header now matches a light page, and in a light page the dark header a dark one (text and links at least 6.8:1, the ring at least 3:1). A root-level token override does not reach inside a themed header.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        @for (theme of themes; track theme) {
          <lc-header ${SAMPLE_MARK} title="Farnholm" [theme]="theme" [sticky]="false" [showUserMenu]="false" [showThemeButton]="true">
            <lc-button slot="end" variant="primary">Anmelden</lc-button>
            <lc-button slot="end" variant="outline">Registrieren</lc-button>
            <a slot="end" lcButton variant="link" href="#hilfe">Hilfe</a>
          </lc-header>
        }
      </div>
    `,
    props: { themes: ['light', 'dark'] },
  }),
};

export const WithOrgInfo: Story = {
  name: 'With Context Info (Organization)',
  args: {
    title: 'Farnholm',
    subtitle: 'Dashboard',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    contextName: 'Halmgrund Housing',
    contextLabel: 'Organization',
  },
};

export const WithTenantInfo: Story = {
  name: 'With Context Info (Tenant)',
  args: {
    title: 'Farnholm',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    contextName: 'Production',
    contextLabel: 'Tenant',
    showThemeButton: true,
  },
};

export const WithOrgNameOnly: Story = {
  name: 'Context Name Without Label',
  args: {
    title: 'Farnholm',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    contextName: 'Halmgrund Housing',
  },
};

export const LogoSizes: Story = {
  name: 'Logo Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'The brand logo size can be controlled via the `logoSize` input (`xs | sm | md | lg | xl`). The header grows automatically for `lg` and `xl` so the logo never gets clipped.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        @for (size of sizes; track size) {
          <div>
            <div style="font-size: 12px; color: var(--lc-ink-2); margin: 0 24px 4px;">logoSize="{{ size }}"</div>
            <lc-header ${SAMPLE_MARK}
              title="Farnholm"
              subtitle="Design System"
              [logoSize]="size"
              userName="Clara Bennett"
              userEmail="clara.bennett@example.com"
            ></lc-header>
          </div>
        }
      </div>`,
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] as const },
  }),
};

const publicNav = [
  { label: 'Sicherheit', href: '#sicherheit', current: true },
  { label: 'So bauen wir', href: '#so-bauen-wir' },
  { label: 'Roadmap', href: '#roadmap' },
];

export const PublicSite: Story = {
  name: 'Public Site (no router, labelled nav, end slot)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Frame of a static, prerendered website: plain home link (`brandHref`), labelled main navigation with the current page marked, a language link in `[slot=\'end\']`, no account menu, no sticky position and no `<h1>` in the header. Nothing here needs JavaScript. Resize below 1024 px to see the nav move to its own wrapping row.',
      },
    },
  },
  render: () => ({
    props: { navItems: publicNav },
    template: `
      <lc-header ${SAMPLE_MARK}
        size="sm"
        [sticky]="false"
        [showUserMenu]="false"
        brandHref="#start"
        brandAriaLabel="Produkt – Startseite"
        navAriaLabel="Hauptnavigation"
        [navItems]="navItems"
      >
        <a slot="end" lcButton variant="ghost" href="#en" hreflang="en" lang="en"
           aria-label="Open this page in English">English</a>
      </lc-header>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Hauptnavigation' });
    await expect(within(nav).getByRole('link', { name: 'Sicherheit' }).getAttribute('aria-current')).toBe('page');
    await expect(canvas.getByRole('link', { name: 'Produkt – Startseite' }).getAttribute('href')).toBe('#start');
    await expect(canvasElement.querySelector('h1')).toBeNull();
  },
};

/** `contentWidth="xl"` on the header, the hero and the footer: one column for the whole page. */
export const OnThePageColumn: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.0: `contentWidth="xl"` on `lc-header`, `lc-hero` and `lc-footer`, and `lc-container size="xl"` for the content. The logo, the title, the text and the first link stand on one line at every width, while the grounds run to the edges of the window.',
      },
    },
  },
  decorators: [moduleMetadata({ imports: [HeroComponent, FooterComponent] })],
  render: () => ({
    props: {
      navItems: [
        { label: 'Services', href: '#services' },
        { label: 'Projects', href: '#projects' },
        { label: 'Questions', href: '#questions' },
      ],
      sections: [
        { title: 'Farnholm', links: [{ label: 'Services', href: '#services' }, { label: 'Team', href: '#team' }] },
        { title: 'Workspace', links: [{ label: 'Projects', href: '#projects' }, { label: 'Tasks', href: '#tasks' }] },
      ],
    },
    template: `
      <lc-header logo="full" ${SAMPLE_LOGO} logoAlt="Farnholm" contentWidth="xl" [showUserMenu]="false" [navItems]="navItems">
        <a slot="end" lcButton size="sm" href="#workspace">Open the workspace</a>
      </lc-header>
      <lc-hero title="More green for the roof." color="aurora" [showGrid]="true" size="md" borderRadius="none" contentWidth="xl">
        <p style="margin: 0;">Farnholm plans, builds and looks after roof gardens and green courtyards.</p>
      </lc-hero>
      <lc-container size="xl" spacing="md">
        <h2 style="margin: 0 0 8px; font-size: var(--lc-font-size-xl);">Services</h2>
        <p style="margin: 0; color: var(--lc-ink-2);">Planning, green roofs, courtyards, irrigation, lighting and garden care.</p>
      </lc-container>
      <lc-footer contentWidth="xl" [sections]="sections" [headingLevel]="2" copyright="© 2026 Farnholm"></lc-footer>`,
  }),
};

export const PublicSitePhone: Story = {
  name: 'Public Site on a Phone (two rows)',
  // The breakpoint is the viewport (1024 px), so this story opens in the mobile
  // viewport; in the docs page it renders at the page width.
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Below a 1024 px viewport the navigation takes a second row under brand and language link and wraps when the labels do not fit. Open the story in the canvas (mobile viewport) to see it.',
      },
    },
  },
  render: () => ({
    props: { navItems: [...publicNav, { label: 'Neuigkeiten', href: '#neuigkeiten' }] },
    template: `
      <lc-header ${SAMPLE_MARK} size="sm" [sticky]="false" [showUserMenu]="false" brandHref="#start"
                 brandAriaLabel="Produkt – Startseite" navAriaLabel="Hauptnavigation" [navItems]="navItems">
        <a slot="end" lcButton variant="ghost" href="#en" hreflang="en" lang="en">English</a>
      </lc-header>`,
  }),
};

/** The anchor nav of a landing page, German and English. */
const onePagerNav = {
  de: [
    { label: 'Fragen', href: '#fragen' },
    { label: "So funktioniert's", href: '#so-gehts' },
    { label: 'Für wen', href: '#fuer-wen' },
    { label: 'Vertrauen', href: '#vertrauen' },
    { label: 'Start', href: '#start' },
  ],
  en: [
    { label: 'Questions', href: '#questions' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'For whom', href: '#for-whom' },
    { label: 'Trust', href: '#trust' },
    { label: 'Start', href: '#start' },
  ],
};

/** The DE and EN page texts of a landing page's header and hero. */
const onePagerPages = [
  {
    lang: 'de', other: 'en', home: 'Farnholm – Startseite', navLabel: 'Hauptnavigation', nav: onePagerNav.de,
    langLabel: 'English', langShort: 'EN', langAria: 'Open this page in English, EN', langHref: '#en',
    cta: 'Frühzugang anfragen', ctaShort: 'Frühzugang', how: "So funktioniert's",
    title: 'Mehr Grün fürs Dach.', body: 'Du siehst, was wichtig ist, und warum.',
  },
  {
    lang: 'en', other: 'de', home: 'Farnholm – home', navLabel: 'Main navigation', nav: onePagerNav.en,
    langLabel: 'Deutsch', langShort: 'DE', langAria: 'Diese Seite auf Deutsch öffnen, DE', langHref: '#de',
    cta: 'Request early access', ctaShort: 'Join early', how: 'How it works',
    title: 'More green for the roof.', body: 'You see what matters, and why.',
  },
];

/** Since 3.56: logo, language link and CTA in one row at 360 px. */
export const PublicSiteWithShortLabels: Story = {
  name: 'Public Site with Short Labels',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.56: `size="sm"`, the logo lockup at `logoSize="xs"`, five anchor links and two `a[lcButton]` `size="lg"` in `[slot=\'end\']` with `shortLabel`: German first, English below. Below 768 px they read "EN" and "Frühzugang" ("DE" and "Join early"); the names stay "Open this page in English, EN" and "Frühzugang anfragen". Below 480 px the header uses 8 px gaps and the slot\'s buttons are 44 px touch buttons with a 16 px label, so at 360 px logo, "EN" and "Frühzugang" share the first row in both densities and the nav takes the second row. From 480 px nothing changes; at 320 px or 200 % text the buttons move to a row of their own.',
      },
    },
  },
  render: () => ({
    props: { pages: onePagerPages },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        @for (page of pages; track page.lang) {
          <lc-header ${SAMPLE_LOGO} [attr.lang]="page.lang" size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false"
                     brandHref="#start" [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel" [navItems]="page.nav">
            <a slot="end" lcButton variant="ghost" size="lg" [href]="page.langHref" [attr.hreflang]="page.other" [attr.lang]="page.other"
               [shortLabel]="page.langShort" [attr.aria-label]="page.langAria">{{ page.langLabel }}</a>
            <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="page.ctaShort">{{ page.cta }}</a>
          </lc-header>
        }
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const lang = canvas.getByRole('link', { name: 'Open this page in English, EN' });
    await expect(lang.querySelector('.btn__label-short')?.textContent).toBe('EN');
    await expect(canvas.getByRole('link', { name: 'Frühzugang anfragen' }).querySelector('.btn__label-short')?.getAttribute('aria-hidden')).toBe('true');
  },
};

/** Since 3.56: the header and the hero's second action as text links on the band. */
export const OnADarkBand: Story = {
  name: 'On a Dark Band',
  decorators: [moduleMetadata({ imports: [HeroComponent] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.56: a `theme="dark"` header on the band colour (`--lc-header-bg: var(--lc-fill-active)`, `--lc-header-border: transparent`) above an `lc-hero` page band. The language link and the hero\'s second action „So funktioniert\'s →“ are `variant="ghost"`: on a dark ground white text without fill or border, a tint and an underline on hover and press, a light focus ring; beside them the primary CTA. Short labels below 768 px as in *Public Site with Short Labels*. German, then English. The header takes its text colours from `theme`, not from `--lc-header-bg`: a dark ground of your own needs `theme="dark"`. The hero\'s action row sets `--lc-button-overflow-wrap: anywhere`, so "funktioniert\'s" breaks at 320 px and 200 % text instead of running past the band.',
      },
    },
  },
  render: () => ({
    props: { pages: onePagerPages },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        @for (page of pages; track page.lang) {
          <div [attr.lang]="page.lang">
            <lc-header ${SAMPLE_LOGO} theme="dark" size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false"
                       brandHref="#start" [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel" [navItems]="page.nav"
                       style="--lc-header-bg: var(--lc-fill-active); --lc-header-border: transparent;">
              <a slot="end" lcButton variant="ghost" size="lg" [href]="page.langHref" [attr.hreflang]="page.other"
                 [attr.lang]="page.other" [shortLabel]="page.langShort" [attr.aria-label]="page.langAria">{{ page.langLabel }}</a>
              <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="page.ctaShort">{{ page.cta }}</a>
            </lc-header>
            <lc-hero color="primary" borderRadius="none" contentWidth="lg" size="md" [title]="page.title" [headingLevel]="2">
              <p style="margin: 0;">{{ page.body }}</p>
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; --lc-button-overflow-wrap: anywhere;">
                <a lcButton variant="primary" size="lg" href="#fruehzugang">{{ page.cta }}</a>
                <a lcButton variant="ghost" size="lg" href="#so-gehts">
                  {{ page.how }}
                  <lc-icon slot="icon-after" name="arrow-right" size="sm" [decorative]="true" />
                </a>
              </div>
            </lc-hero>
          </div>
        }
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The nav and the hero link to the same section; the hero's one is the button.
    const how = canvas.getAllByRole('link', { name: "So funktioniert's" });
    await expect(how.filter((link) => link.classList.contains('btn-ghost'))).toHaveLength(1);
    await expect(canvas.getByRole('link', { name: 'Open this page in English, EN' }).classList.contains('btn-ghost')).toBe(true);
  },
};

/** Since 3.56: a German row at 1024 px, without and with the nav link padding hook. */
export const OneRowAt1024De: Story = {
  name: 'One Row at 1024 (DE)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.56: `data-lc-density="roomy"`, `size="sm"`, logo `xs`, five anchors, "English" and "Frühzugang anfragen" (`lg`). A: no setting: the German row needs 931 of the 944 px that a 1024 px window leaves it (since 4.1 the sides are 40 px in `roomy`), so 13 px are free. B (German) and C (English): `--lc-header-nav-link-padding-inline: var(--lc-space-2)` (8 px instead of 12) on the header leaves 53 and 68 px free for a longer label. Each is one 56 px row, and every link keeps at least 44 × 44 px. `--lc-header-nav-gap` (default 4 px) is the other hook. View it at 1024 px.',
      },
    },
  },
  render: () => ({
    props: {
      rows: [
        { key: 'A', caption: 'A · no setting (DE)', style: '', page: onePagerPages[0] },
        { key: 'B', caption: 'B · --lc-header-nav-link-padding-inline: var(--lc-space-2) (DE)', style: '--lc-header-nav-link-padding-inline: var(--lc-space-2)', page: onePagerPages[0] },
        { key: 'C', caption: 'C · --lc-header-nav-link-padding-inline: var(--lc-space-2) (EN)', style: '--lc-header-nav-link-padding-inline: var(--lc-space-2)', page: onePagerPages[1] },
      ],
    },
    template: `
      <div data-lc-density="roomy" style="display: flex; flex-direction: column; gap: 16px; padding-top: 8px;">
        @for (row of rows; track row.key) {
          <div [attr.lang]="row.page.lang">
            <div style="font-size: 12px; color: var(--lc-ink-2); margin: 0 32px 4px;">{{ row.caption }}</div>
            <lc-header ${SAMPLE_LOGO} [attr.data-row]="row.key" [style]="row.style" size="sm" logo="Farnholm" logoSize="xs" [sticky]="false"
                       [showUserMenu]="false" brandHref="#start" [brandAriaLabel]="row.page.home" [navAriaLabel]="row.page.navLabel"
                       [navItems]="row.page.nav">
              <a slot="end" lcButton variant="ghost" size="lg" [href]="row.page.langHref" [attr.hreflang]="row.page.other"
                 [attr.lang]="row.page.other" [shortLabel]="row.page.langShort" [attr.aria-label]="row.page.langAria">{{ row.page.langLabel }}</a>
              <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="row.page.ctaShort">{{ row.page.cta }}</a>
            </lc-header>
          </div>
        }
      </div>`,
  }),
};

type LinksAtTheEndStory = StoryObj<HeaderComponent & { density: 'compact' | 'roomy' }>;

/** A landing page's header with five links, a language link and a call to action; `attrs` go onto the wrapper. */
const linksAtTheEnd = (attrs: string) => `
  <div ${attrs} [attr.data-lc-density]="density">
    <lc-header ${SAMPLE_LOGO} size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false" brandHref="#start"
               [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel" [navItems]="page.nav" [linksAlign]="linksAlign">
      <a slot="end" lcButton variant="ghost" size="lg" [href]="page.langHref" [attr.hreflang]="page.other" [attr.lang]="page.other"
         [shortLabel]="page.langShort" [attr.aria-label]="page.langAria">{{ page.langLabel }}</a>
      <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="page.ctaShort">{{ page.cta }}</a>
    </lc-header>
  </div>`;

const linksAtTheEndArgTypes: LinksAtTheEndStory['argTypes'] = {
  density: {
    control: 'inline-radio',
    options: ['compact', 'roomy'],
    description: '`data-lc-density` on the wrapper: the gap before the end group is 14 or 20 px. Story only, not a component input',
    table: { defaultValue: { summary: "'roomy'" } },
  },
};

/** Since 4.1: the links stand before the end group, the brand alone at the start. */
export const LinksAtTheEndDe: LinksAtTheEndStory = {
  name: 'Links at the End (DE)',
  args: { linksAlign: 'end', density: 'roomy' },
  argTypes: linksAtTheEndArgTypes,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `linksAlign="end"` puts the links at the end of the bar from 1024 px, one gap before the end group (20 px `roomy`, 14 px `compact`), and the brand stands alone at the start. It is CSS only: the tab order stays brand, links, end group, and the positions hold before JavaScript runs. When the links and the end group need more than one row (a larger text size), the rows are those of `\'start\'`. Below 1024 px the links have a row of their own, as before. Without `navItems` it changes nothing.',
      },
    },
  },
  render: (args) => ({ props: { ...args, page: onePagerPages[0] }, template: linksAtTheEnd('lang="de"') }),
};

/** Since 4.2: without an end group the text of the last link ends on the edge of the header. */
export const LinksAtTheEndAlone: Story = {
  name: 'Links at the End Alone',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`linksAlign="end"` with nothing after the links: from 1024 px the text of the last link ends on the edge of the header (since 4.2), as the brand starts on it. The padding of the link reaches into the side padding, and its focus ring stays inside the window. Second row: the same under `dir="rtl"`.',
      },
    },
  },
  render: () => ({
    props: { page: onePagerPages[1] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        @for (dir of ['ltr', 'rtl']; track dir) {
          <div [attr.dir]="dir">
            <lc-header ${SAMPLE_LOGO} size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false" brandHref="#start"
                       [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel + ' ' + dir" [navItems]="page.nav" linksAlign="end" />
          </div>
        }
      </div>`,
  }),
};

/** Since 4.1: the same under `dir="rtl"`. */
export const LinksAtTheEndRtl: LinksAtTheEndStory = {
  name: 'Links at the End RTL',
  args: { linksAlign: 'end', density: 'roomy' },
  argTypes: linksAtTheEndArgTypes,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.1: `linksAlign="end"` under `dir="rtl"`, mirrored: the brand stands at the right, the links before the end group at the left, at the same distances.',
      },
    },
  },
  render: (args) => ({ props: { ...args, page: onePagerPages[0] }, template: linksAtTheEnd('dir="rtl" lang="de"') }),
};

export const TranslatedLabels: Story = {
  name: 'Translated Labels',
  parameters: {
    docs: {
      description: {
        story: 'Every built-in label is an input; the defaults stay English.',
      },
    },
  },
  args: {
    title: 'Farnholm',
    titleTag: 'span',
    userName: 'Clara Bennett',
    userEmail: 'clara.bennett@example.com',
    showHamburger: true,
    showThemeButton: true,
    brandAriaLabel: 'Zur Startseite',
    hamburgerAriaLabel: 'Seitenleiste ein- oder ausblenden',
    userMenuAriaLabel: 'Benutzermenü öffnen',
    themeToDarkAriaLabel: 'Zum dunklen Design wechseln',
    themeToLightAriaLabel: 'Zum hellen Design wechseln',
    profileLabel: 'Profil',
    logoutLabel: 'Abmelden',
  },
};

/** The app frame on a phone: transparent header, long customer name, the user's initials avatar. */
export const AppShellPhone: Story = {
  name: 'App Shell on a Phone (transparent, avatar)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'The header on the page: no surface, no border, not sticky. The long subtitle ends with "…" (hover shows it in full); the account button is the initials avatar in the member colour, named "Menü für …, ML" (the initials it shows). Open the menu: the 51-character name and the 42-character email wrap in a menu that stays inside the 360 px screen.',
      },
    },
  },
  args: {
    title: 'Produkt',
    titleTag: 'span',
    subtitle: 'Kanzlei Lindenthal-Sonnenberger-Abendroth',
    size: 'sm',
    logoSize: 'sm',
    variant: 'transparent',
    sticky: false,
    userMenuTrigger: 'avatar',
    userAvatarColor: 'member-1',
    userName: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
    userEmail: 'marlene.lindqvist-sonnenberger@example.com',
    userMenuAriaLabel: 'Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
    menuSize: 'md',
    profileLabel: 'Einstellungen',
    logoutLabel: 'Abmelden',
    brandAriaLabel: 'Produkt – Startseite',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="width: 360px; max-width: calc(100% - 2px); height: 420px; background: var(--lc-sheet); border: 1px solid var(--lc-hairline); border-radius: 12px;">
        <lc-header ${SAMPLE_MARK}
          [title]="title" [titleTag]="titleTag" [subtitle]="subtitle" [size]="size" [logoSize]="logoSize"
          [variant]="variant" [sticky]="sticky" [userMenuTrigger]="userMenuTrigger" [userAvatarColor]="userAvatarColor"
          [userName]="userName" [userEmail]="userEmail" [userMenuAriaLabel]="userMenuAriaLabel" [menuSize]="menuSize"
          [profileLabel]="profileLabel" [logoutLabel]="logoutLabel" [brandAriaLabel]="brandAriaLabel"
          (profileClick)="profileClick()" (logoutClick)="logoutClick()" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /^Menü für/ });
    await userEvent.click(trigger);
    // Since 3.55: the menu is a lazy chunk; a click before it loaded opens it when it is there
    await expect(await canvas.findByRole('menu')).toBeTruthy();
    const name = canvasElement.querySelector('.lc-header__menu-user-name') as HTMLElement;
    await expect(name.textContent?.trim()).toBe('Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth');
  },
};

/**
 * Since 3.33: the context button in a row of its own under the title up to 640
 * px.
 */
export const ContextBelow: Story = {
  name: 'Context Below',
  args: { contextClick: fn() },
  argTypes: { contextClick: { action: 'contextClick', description: 'Emitted when the context button is clicked' } },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.33: `contextPlacement="below"`. Up to 640 px the context button is not hidden but takes a row of its own under the title, as wide as the header less 4 px at each edge (its text lines up with the title, as the nav row does) and at least 44 px high: „Monatsstand“ over „September 2026 · Fassung 1“, named „Monatsstand wählen, Monatsstand September 2026 · Fassung 1“, emitting `contextClick`. Title and account menu stay in the first row; the DOM and focus order are unchanged (one button). A long name ends with "…" (its full text is the `title`), as inline. From 641 px both headers render exactly as `inline`: the button sits in the end group. Without `contextName` there is no second row. First a compact header (`size="sm"`, transparent, no logo, avatar), then the default bar with a 60-character name.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; padding-bottom: 24px; background: var(--lc-sheet);">
        <lc-header lang="de" size="sm" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Farnholm Projektraum" titleTag="span" contextPlacement="below"
                   contextLabel="Monatsstand" contextName="September 2026 · Fassung 1" contextAriaLabel="Monatsstand wählen"
                   userMenuTrigger="avatar" userAvatarFallback="person" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="contextClick()" />
        <lc-header ${SAMPLE_MARK} [sticky]="false" title="Farnholm" titleTag="span" contextPlacement="below"
                   contextLabel="Tenant" contextName="Halmgrund Housing North · Shared Services Centre, Year 2026"
                   userName="Clara Bennett" userEmail="clara.bennett@example.com" (contextClick)="contextClick()" />
      </div>`,
  }),
};

/**
 * Since 3.36: the state of the chosen snapshot as a badge inside the context
 * button.
 */
export const ContextBadge: Story = {
  name: 'Context Badge',
  args: { contextClick: fn() },
  argTypes: { contextClick: { action: 'contextClick', description: 'Emitted when the context button is clicked' } },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['contextClick'] },
    docs: {
      description: {
        story:
          'Since 3.36: `contextBadge` puts the state of the context into the context button, as a rounded `lc-badge` after `contextName`. Its word ends the button\'s accessible name: „Monatsstand wählen, Monatsstand Oktober 2026 · Fassung 1, Freigegeben“, so the visible text is part of the name (WCAG 2.5.3). One button, one tab stop, at least 44 px; `contextClick` and `focusContext()` as before. With a badge the button may grow to 340 px; a long name ends with "…" (full text in its `title`) and the badge stays whole. First a compact header (`contextPlacement="below"`, `success`), then the default bar (`inline`, shown from 641 px, `default`), then a long German name (`below`, `warning`).',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      released: { label: 'Freigegeben', tone: 'success' },
      replaced: { label: 'Ersetzt' },
      draft: { label: 'Entwurf', tone: 'warning' },
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; padding-bottom: 24px; background: var(--lc-sheet);">
        <lc-header size="sm" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Farnholm Projektraum" titleTag="span" contextPlacement="below"
                   contextLabel="Monatsstand" contextName="Oktober 2026 · Fassung 1" contextAriaLabel="Monatsstand wählen"
                   [contextBadge]="released"
                   userMenuTrigger="avatar" userAvatarFallback="person" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="contextClick()" />
        <lc-header ${SAMPLE_MARK} [sticky]="false" title="Farnholm Projektraum" titleTag="span"
                   contextLabel="Monatsstand" contextName="September 2026 · Fassung 1" contextAriaLabel="Monatsstand wählen"
                   [contextBadge]="replaced"
                   userName="Nora Castellan" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="contextClick()" />
        <lc-header size="sm" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Farnholm Projektraum" titleTag="span" contextPlacement="below"
                   contextLabel="Monatsstand" contextName="Oktober 2026 · Fassung 2 · Kostenstellenrechnung Verwaltung" contextAriaLabel="Monatsstand wählen"
                   [contextBadge]="draft"
                   userMenuTrigger="avatar" userAvatarFallback="person" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="contextClick()" />
      </div>`,
  }),
};

/**
 * Since 3.36: `hamburgerClick` carries the hamburger's `<button>`, so the
 * drawer hands the focus back to it.
 */
export const HamburgerFocusReturn: Story = {
  name: 'Hamburger Focus Return',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.36: `hamburgerClick` emits the hamburger\'s native `<button>`, the element that has the focus. The page passes it to `lc-sidenav` as `returnFocusTo`: `(hamburgerClick)="navTrigger = $event; navOpen = true"` and `[returnFocusTo]="navTrigger"`. After „Navigation schließen“, Escape or the backdrop the focus is on the hamburger again, also in WebKit, where a tap doesn\'t focus a button. Handlers without `$event` work as before.',
      },
      source: {
        code: `<lc-header title="Farnholm Projektraum" [showHamburger]="true" hamburgerAriaLabel="Navigation öffnen"
           [sidenavOpen]="navOpen" sidenavId="app-nav"
           (hamburgerClick)="navTrigger = $event; navOpen = true" />
<lc-sidenav id="app-nav" mode="drawer" [open]="navOpen" [items]="items"
            closeAriaLabel="Navigation schließen"
            [returnFocusTo]="navTrigger" (closed)="navOpen = false" />`,
        language: 'html',
      },
      story: { inline: false, height: '480px' },
    },
  },
  decorators: [moduleMetadata({ imports: [SidenavComponent] })],
  render: () => ({
    props: {
      navOpen: false,
      navTrigger: null,
      items: [
        { id: 'overview', icon: 'chart-bar', label: 'Übersicht', route: '/uebersicht', displayOrder: 1 },
        { id: 'month', icon: 'calendar', label: 'Monatsstand', route: '/monatsstand', displayOrder: 2 },
        { id: 'documents', icon: 'folder', label: 'Dokumente', route: '/dokumente', displayOrder: 3 },
      ],
    },
    template: `
      <div lang="de" style="min-height: 100vh; background: var(--lc-sheet);">
        <lc-header ${SAMPLE_MARK} [sticky]="false" title="Farnholm Projektraum" titleTag="span" [showUserMenu]="false"
                   [showHamburger]="true" hamburgerAriaLabel="Navigation öffnen"
                   [sidenavOpen]="navOpen" sidenavId="story-drawer-nav"
                   (hamburgerClick)="navTrigger = $event; navOpen = true" />
        <lc-sidenav id="story-drawer-nav" mode="drawer" [open]="navOpen" [items]="items" activeRoute="/monatsstand"
                    ariaLabel="Hauptnavigation" closeAriaLabel="Navigation schließen"
                    [returnFocusTo]="navTrigger" (closed)="navOpen = false" />
      </div>`,
  }),
};

/**
 * The rows of the sheet „Monatsstand wählen“ (as the list's *Current Choice*
 * story): the row of `month` is `selected` and marked „Gewählt“.
 */
const snapshotChoicesFor = (month: string) =>
  [
    { id: '2026-09-1', label: 'September 2026 · Fassung 1' },
    { id: '2026-08-2', label: 'August 2026 · Fassung 2' },
    { id: '2026-07-1', label: 'Juli 2026 · Fassung 1' },
  ].map((row) => (row.label === month ? { ...row, selected: true, badge: 'Gewählt', badgeTone: 'primary' as const } : row));

/**
 * Since 3.34: after a choice in the sheet the context button opened, the focus
 * goes back to it, with the new name.
 */
export const FocusContext: Story = {
  name: 'Focus Context (since 3.34)',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.34: the context button opens the sheet „Monatsstand wählen“. A row sets the header\'s `contextName` and calls `focusContext()`; closing the sheet with Schließen, Escape or the backdrop calls it too. After the next render the focus is on the context button, and its name already holds the new `contextName`. First a compact header (`contextPlacement="below"`, the button shown at every width), then the default bar (`inline`, the button shown from 641 px; up to 640 px it is hidden and `focusContext()` does nothing).',
      },
    },
  },
  render: () => ({
    props: {
      month: 'September 2026 · Fassung 1',
      sheetOpen: false,
      opener: null,
      snapshotChoices: snapshotChoicesFor('September 2026 · Fassung 1'),
      snapshotChoicesFor,
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; padding-bottom: 24px; background: var(--lc-sheet);">
        <lc-header #h1 size="sm" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Farnholm Projektraum" titleTag="span" contextPlacement="below"
                   contextLabel="Monatsstand" [contextName]="month" contextAriaLabel="Monatsstand wählen"
                   userMenuTrigger="avatar" userAvatarFallback="person" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="opener = h1; sheetOpen = true" />
        <lc-header ${SAMPLE_MARK} #h2 [sticky]="false" title="Farnholm Projektraum" titleTag="span"
                   contextLabel="Monatsstand" [contextName]="month" contextAriaLabel="Monatsstand wählen"
                   userName="Nora Castellan" userMenuAriaLabel="Menü für Nora Castellan"
                   profileLabel="Einstellungen" logoutLabel="Abmelden" (contextClick)="opener = h2; sheetOpen = true" />
      </div>
      <lc-modal lang="de" [open]="sheetOpen" (openChange)="sheetOpen = $event; $event ? null : opener.focusContext()"
                placement="auto" ariaLabelledBy="focus-context-sheet-title" closeAriaLabel="Schließen">
        <div slot="header"><h2 id="focus-context-sheet-title">Monatsstand wählen</h2></div>
        <div slot="body">
          <lc-list [items]="snapshotChoices" [clickable]="true" [showDividers]="true"
                   (itemClick)="month = $event.label; snapshotChoices = snapshotChoicesFor($event.label); sheetOpen = false; opener.focusContext()" />
        </div>
      </lc-modal>`,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<HeaderComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/**
 * Raises the root text size in the canvas only (`#storybook-root`), so the docs
 * page keeps 100 %. The frame is fluid: the screenshot width is the viewport.
 */
const largeText = (content = '', lang = 'en') => `
  <div lang="${lang}" [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding-bottom: 1rem;">
    ${content}
  </div>
  <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** The signed-in header on a phone at 200 % text: brand on the first row, the avatar at the end of the second. */
export const SignedInLargeText: LargeTextStory = {
  name: 'Signed In at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The header of a signed-in user (`size="sm"`, transparent, avatar trigger) with the root text at 200 %. When brand and account button do not fit side by side, the header wraps: the brand keeps the first row and the avatar goes to the end of a second row, so the two never overlap and nothing scrolls sideways. At 100 % (`textSize`) it is one 56 px row, as before. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: largeText(`
      <lc-header ${SAMPLE_MARK} size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="Farnholm" titleTag="span"
                 subtitle="Roof garden team" userMenuTrigger="avatar" userAvatarColor="member-1"
                 userName="Clara Bennett" userEmail="clara.bennett@example.com" userMenuAriaLabel="Menu for Clara Bennett" />`),
  }),
};

/** The same in German, with a long customer name: the subtitle ends with "…", the brand stays whole. */
export const SignedInLargeTextGerman: LargeTextStory = {
  name: 'Signed In at 200 % Text, German (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'In German: the customer name is longer than the row, so it ends with "…" (its full text is the `title` attribute); the wordmark is never cut or covered. The avatar sits at the end of the second row.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: largeText(
      `
      <lc-header ${SAMPLE_MARK} size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="Farnholm" titleTag="span"
                 subtitle="Kanzlei Lindenthal-Sonnenberger-Abendroth" brandAriaLabel="Farnholm – Startseite"
                 userMenuTrigger="avatar" userAvatarColor="member-1" userName="Marlene Lindqvist"
                 userEmail="marlene.lindqvist@example.com" userMenuAriaLabel="Menü für Marlene Lindqvist"
                 profileLabel="Einstellungen" logoutLabel="Abmelden" />`,
      'de',
    ),
  }),
};

/** The signed-out bar at 200 % text: the language link goes to the end of the second row. */
export const SignedOutLargeText: LargeTextStory = {
  name: 'Signed Out at 200 % Text (phone, language link)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          "No account menu, a large ghost link in `[slot='end']`. At 200 % text the link does not fit next to the brand, so it takes the end of a second row (no row gap) instead of running past the screen edge.",
      },
    },
  },
  render: (args) => ({
    props: args,
    template: largeText(`
      <lc-header ${SAMPLE_MARK} size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="Farnholm" titleTag="span"
                 [showUserMenu]="false" brandHref="#start" brandAriaLabel="Farnholm – home">
        <a slot="end" lcButton variant="ghost" size="lg" href="#de" hreflang="de" lang="de">Deutsch</a>
      </lc-header>`),
  }),
};

/** The same header from 1024 px: `size="md"`, the subtitle has room. */
export const AppShellDesktop: Story = {
  parameters: { lang: 'de' },
  name: 'App Shell on Desktop (transparent, avatar)',
  args: {
    title: 'Produkt',
    titleTag: 'span',
    subtitle: 'Team Dachgärten',
    size: 'md',
    variant: 'transparent',
    sticky: false,
    userMenuTrigger: 'avatar',
    userAvatarColor: 'member-2',
    userName: 'Ben Ito',
    userEmail: 'ben.ito@example.com',
    userMenuAriaLabel: 'Menü für Ben Ito',
    menuSize: 'md',
    profileLabel: 'Einstellungen',
    logoutLabel: 'Abmelden',
  },
};

/** One row of *Avatar Trigger Names*: the case, the inputs and the name the button gets. */
interface AvatarTriggerNameRow {
  caption: string;
  lang: 'en' | 'de';
  userName: string;
  userMenuAriaLabel: string;
  userAvatarSrc: string;
}

const avatarTriggerNameRows: readonly AvatarTriggerNameRow[] = [
  { caption: 'EN — named "Menu for Nora Castellan, NC"', lang: 'en', userName: 'Nora Castellan', userMenuAriaLabel: 'Menu for Nora Castellan', userAvatarSrc: '' },
  { caption: 'DE — named "Menü für Nora Castellan, NC"', lang: 'de', userName: 'Nora Castellan', userMenuAriaLabel: 'Menü für Nora Castellan', userAvatarSrc: '' },
  {
    caption: 'DE, long name — named "Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth, ML"',
    lang: 'de',
    userName: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
    userMenuAriaLabel: 'Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth',
    userAvatarSrc: '',
  },
  { caption: 'One word — named "Menü für Marlene, M"', lang: 'de', userName: 'Marlene', userMenuAriaLabel: 'Menü für Marlene', userAvatarSrc: '' },
  { caption: 'No name (shows "?") — named "Benutzermenü öffnen", nothing added', lang: 'de', userName: '', userMenuAriaLabel: 'Benutzermenü öffnen', userAvatarSrc: '' },
  { caption: 'Photo — named "Menü für Ben Ito, BI"', lang: 'de', userName: 'Ben Ito', userMenuAriaLabel: 'Menü für Ben Ito', userAvatarSrc: '/sample/portrait.svg' },
  { caption: 'Broken photo, initials — named "Menü für Ben Ito, BI"', lang: 'de', userName: 'Ben Ito', userMenuAriaLabel: 'Menü für Ben Ito', userAvatarSrc: '/assets/no-such-photo.jpg' },
];

/** The avatar trigger's accessible name holds the initials it shows (WCAG 2.5.3 Label in Name). */
export const AvatarTriggerNames: Story = {
  name: 'Avatar Trigger Names',
  parameters: {
    docs: {
      description: {
        story:
          'WCAG 2.5.3 Label in Name: the avatar button is named `userMenuAriaLabel`, a comma and the initials it shows, so a voice-control user can say "NC" and a screen reader announces the name once ("Menü für Nora Castellan, NC"). Nothing is added for the "?" of a missing name, or when the label already holds the initials as a word. The photo does not change the name: the server cannot know whether it loads, and a broken photo shows the same initials again. The caption above each header gives the case and the name.',
      },
    },
  },
  render: () => ({
    props: { rows: avatarTriggerNameRows },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; background: var(--lc-sheet);">
        @for (row of rows; track row.caption) {
          <div>
            <div style="font-size: 12px; color: var(--lc-ink-2); margin: 0 24px 4px;">{{ row.caption }}</div>
            <lc-header ${SAMPLE_MARK}
              [attr.lang]="row.lang"
              variant="transparent"
              size="sm"
              [sticky]="false"
              userMenuTrigger="avatar"
              userAvatarColor="member-1"
              [userName]="row.userName"
              [userMenuAriaLabel]="row.userMenuAriaLabel"
              [userAvatarSrc]="row.userAvatarSrc"
            ></lc-header>
          </div>
        }
      </div>`,
  }),
};

/** Since 3.15: a signed-in user without a profile name. */
export const AvatarPersonFallback: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`userName=""` with an email and `userAvatarFallback="person"`: the trigger and the open menu show a person instead of "?", neutral although `userAvatarColor="member-2"` is set. The trigger is named `userMenuAriaLabel` ("Benutzermenü"), nothing added; the menu lists the email.',
      },
    },
  },
  args: {
    title: 'Farnholm Projektraum',
    titleTag: 'span',
    size: 'md',
    showLogo: false,
    variant: 'transparent',
    sticky: false,
    userMenuTrigger: 'avatar',
    userAvatarColor: 'member-2',
    userAvatarFallback: 'person',
    userName: '',
    userEmail: 'r.berger@example.com',
    userMenuAriaLabel: 'Benutzermenü',
    menuSize: 'md',
    profileLabel: 'Profil',
    logoutLabel: 'Abmelden',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="max-width: 640px; height: 320px; background: var(--lc-sheet); border: 1px solid var(--lc-hairline); border-radius: 12px;">
        <lc-header ${SAMPLE_MARK}
          [title]="title" [titleTag]="titleTag" [size]="size" [showLogo]="showLogo" [variant]="variant" [sticky]="sticky"
          [userMenuTrigger]="userMenuTrigger" [userAvatarColor]="userAvatarColor" [userAvatarFallback]="userAvatarFallback"
          [userName]="userName" [userEmail]="userEmail" [userMenuAriaLabel]="userMenuAriaLabel" [menuSize]="menuSize"
          [profileLabel]="profileLabel" [logoutLabel]="logoutLabel" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Benutzermenü' }));
    // Since 3.55: the menu is a lazy chunk; a click before it loaded opens it when it is there
    await expect(await canvas.findByRole('menu')).toBeTruthy();
    await expect(canvasElement.querySelectorAll('.lc-avatar--person').length).toBe(2);
  },
};

/**
 * Since 3.45: a search trigger in `[slot='middle']`, two caller entries in the
 * account menu (open), and below a header whose brand is not a link
 * (`brandLink=false`).
 */
export const MiddleSlotAndMenuEntries: Story = {
  name: 'Middle Slot And Menu Entries',
  parameters: {
    docs: {
      description: {
        story:
          'The middle slot sits on the brand’s row after the nav (DOM and focus order brand → nav → middle → end from 1024 px; below, where the nav is the second row, brand → middle → end → nav since 3.59) and shrinks before the end group wraps. `userMenuItems` appear between Profil and Abmelden as plain `menuitem`s; their clicks go to `userMenuItemClick`. The second header’s logo is a `<span>` named by its `alt`, not a tab stop.',
      },
    },
    controls: { include: ['title', 'userName', 'userEmail', 'userMenuItems', 'brandLink', 'userMenuItemClick'] },
  },
  args: {
    title: 'Produkt',
    userName: 'Marlene Lindqvist',
    userEmail: 'm.lindqvist@example.com',
    brandLink: true,
    userMenuItemClick: fn(),
    userMenuItems: [
      { id: 'settings', label: 'Einstellungen', icon: 'cog-6-tooth' },
      { id: 'help', label: 'Hilfe und Kontakt', icon: 'information-circle', dividerAfter: true },
    ],
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="display: grid; gap: 340px; height: 520px; align-content: start;">
        <lc-header ${SAMPLE_MARK}
          [title]="title" titleTag="span" [sticky]="false" [userName]="userName" [userEmail]="userEmail" brandAriaLabel="Zur Startseite"
          userMenuTrigger="avatar" userMenuAriaLabel="Menü für Marlene Lindqvist"
          profileLabel="Profil" logoutLabel="Abmelden" [brandLink]="brandLink" [userMenuItems]="userMenuItems"
          (userMenuItemClick)="userMenuItemClick($event)">
          <lc-button slot="middle" variant="outline">Suchen <kbd style="margin-inline-start: 4px; font: inherit; font-size: 12px; font-weight: 400; color: var(--lc-ink-3);">⌘K</kbd></lc-button>
        </lc-header>
        <lc-header ${SAMPLE_MARK} title="Produkt" titleTag="span" [sticky]="false" [brandLink]="false" logoAlt="Produkt" [showUserMenu]="false" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Menü für Marlene Lindqvist/ }));
    // The menu opens in an overlay, outside the story's canvas element.
    // lc-menu loads on the first click, so its items come a moment later.
    await expect(await within(document.body).findByRole('menuitem', { name: 'Einstellungen' })).toBeTruthy();
  },
};

/** Since 3.53: a decorative logo beside the title. */
export const DecorativeLogoDe: Story = {
  name: 'Decorative Logo (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.53: the brand is not a link (`brandLink=false`) and the title „Farnholm Projektraum“ is shown. Without `logoDecorative` the logo\'s `alt` falls back to the title, so a screen reader reads „Farnholm Projektraum“ twice (first header). With `[logoDecorative]="true"` the logo gets `alt=""` and the name is read once, from the title (second header). Without a title the input is ignored and the logo keeps its name (`logoAlt`, else „Logo“). No pixel change.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: grid; gap: 24px;">
        <lc-header ${SAMPLE_MARK} title="Farnholm Projektraum" titleTag="span" [sticky]="false" [brandLink]="false" [showUserMenu]="false" />
        <lc-header ${SAMPLE_MARK} title="Farnholm Projektraum" titleTag="span" [sticky]="false" [brandLink]="false" [showUserMenu]="false" [logoDecorative]="true" />
      </div>`,
  }),
};

/** Since 3.57: your own logo files with their intrinsic size. */
export const CustomLogoWithSizes: Story = {
  name: 'Custom Logo With Sizes',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.57: your own light and dark files with their intrinsic size, so the browser reserves the logo box before they load (no layout shift; without the pair the logo is 0 px wide until the file arrives and the title or nav jumps). A: `logo="full"`, `logoSize="xs"`, `logoSrc` / `logoDarkSrc` (a 4.85:1 lockup) with `logoSrcWidth="485"` and `logoSrcHeight="100"`: 116 × 24 px from the first paint, the end slot on the same row at 360 px. B: the emblem, `logoEmblemSrc` / `logoDarkEmblemSrc` with `logoEmblemSrcWidth="64"` and `logoEmblemSrcHeight="64"`: 32 × 32, the title beside it. The files swap with the theme; both of a pair must have the same ratio. `logo` is only a flag: its value is never loaded.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px;">
        <lc-header size="sm" logo="full" logoSize="xs" ${SAMPLE_LOGO}
                   logoAlt="Farnholm" brandHref="#" brandAriaLabel="Farnholm – home" [sticky]="false" [showUserMenu]="false">
          <a slot="end" lcButton size="lg" href="#early-access">Request early access</a>
        </lc-header>
        <lc-header title="Farnholm" subtitle="Project book" [logoDecorative]="true" ${SAMPLE_MARK}
                   userName="Clara Bennett" userEmail="clara.bennett@example.com" [sticky]="false" />
      </div>`,
  }),
};

/**
 * Since 3.59 (WCAG 2.4.3): the tab order follows the rows when the nav takes a
 * row of its own.
 */
export const TabOrderOnTwoRows: Story = {
  name: 'Tab Order on Two Rows',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.59 (WCAG 2.4.3): below 1024 px the nav is the second row, under the brand and the end group. The header renders the nav twice, once after the brand (shown from 1024 px) and once after the end group (shown below), and CSS shows one, so the tab and reading order follow the rows: logo, end slot, nav links below 1024 px; logo, nav, end slot from 1024 px (as before). The hidden copy is `display: none`: out of the tab order and the accessibility tree, one nav landmark at a time. First a header with nav and end slot (language link and CTA), then one with `[slot=middle]` (on the first row, before the end group below 1024 px), then `contextPlacement="below"` with a nav: up to 640 px the context row comes before the nav row, as in the DOM. German. Tab through at 360, 768 and 1280 px.',
      },
    },
  },
  render: () => ({
    props: { page: onePagerPages[0] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px; padding-bottom: 24px; background: var(--lc-sheet);">
        <lc-header ${SAMPLE_LOGO} size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false"
                   brandHref="#start" [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel" [navItems]="page.nav">
          <a slot="end" lcButton variant="ghost" size="lg" [href]="page.langHref" [attr.hreflang]="page.other" [attr.lang]="page.other"
             [shortLabel]="page.langShort" [attr.aria-label]="page.langAria">{{ page.langLabel }}</a>
          <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="page.ctaShort">{{ page.cta }}</a>
        </lc-header>
        <lc-header ${SAMPLE_LOGO} size="sm" logo="Farnholm" logoSize="xs" [sticky]="false" [showUserMenu]="false"
                   brandHref="#start" [brandAriaLabel]="page.home" [navAriaLabel]="page.navLabel" [navItems]="page.nav">
          <a slot="middle" lcButton variant="ghost" size="lg" href="#suche">Suche</a>
          <a slot="end" lcButton variant="primary" size="lg" href="#fruehzugang" [shortLabel]="page.ctaShort">{{ page.cta }}</a>
        </lc-header>
        <lc-header ${SAMPLE_MARK} size="sm" [sticky]="false" title="Farnholm" titleTag="span" contextPlacement="below"
                   contextLabel="Projektraum" contextName="Team Dachgärten" contextAriaLabel="Projektraum wählen"
                   [navItems]="page.nav" [navAriaLabel]="page.navLabel"
                   userName="Nora Castellan" userMenuAriaLabel="Menü für Nora Castellan" profileLabel="Einstellungen" logoutLabel="Abmelden" />
      </div>`,
  }),
};

/** Since 4.0: `[slot='row']`, a second row under the header. */
export const SecondRow: Story = {
  name: 'Second Row',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: content with `slot="row"` takes a row of its own under the first one, for example the open pages on a phone. It is last in the DOM, so the focus order follows the rows. A header without a logo and a title leaves the room of the brand to the middle slot.',
      },
    },
  },
  render: () => ({
    template: `
      <lc-header title="Workspace" [sticky]="false" [showUserMenu]="false">
        <lc-button slot="end" size="sm" variant="outline">New ticket</lc-button>
        <nav slot="row" aria-label="Open pages" style="display: flex; gap: 16px;">
          <a href="#support" aria-current="page" style="display: inline-flex; align-items: center; min-height: 44px;">Support tickets</a>
          <a href="#2041" style="display: inline-flex; align-items: center; min-width: 44px; min-height: 44px;">#2041</a>
        </nav>
      </lc-header>`,
  }),
};
