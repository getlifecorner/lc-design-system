import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, inject, input, signal, type OnDestroy, type OnInit, type Signal } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { AppPageComponent } from './app-page.component';
import type { AppPageColumns, AppPageContentWidth, AppPagePaddingTop, AppPagePaddingX } from './app-page.component';
import { ToastOutletComponent } from '../toast/toast-outlet.component';
import { ToastService, type ToastOptions } from '../toast/toast.service';
import { TableComponent, type TableColumn } from '../table/table.component';
import { HeaderComponent, type HeaderLinksAlign } from '../header/header.component';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { SidenavPlaceholderComponent } from '../sidenav-placeholder/sidenav-placeholder.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { AvatarGroupComponent } from '../avatar-group/avatar-group.component';
import { ListComponent } from '../list/list.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { FooterComponent } from '../footer/footer.component';
import { StatTrendComponent } from '../stat-trend/stat-trend.component';
import { CardComponent } from '../card/card.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';
import { ButtonComponent } from '../button/button.component';
import { MenuComponent, type MenuItem } from '../menu/menu.component';
import { NextStepCardComponent } from '../next-step-card/next-step-card.component';
import { IconComponent } from '../icon/icon.component';

/** The sample company's mark (served for the stories only), for a header without `logo="full"`. */
const SAMPLE_MARK =
  'logoEmblemSrc="/sample/mark.svg" logoDarkEmblemSrc="/sample/mark-dark.svg" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64"';

const nav = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projects', displayOrder: 2 },
];

const members = [
  { label: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth', subtitle: 'Mitglied seit 12. Okt. 2026', avatar: 'ML', avatarColor: 'member-1' as const },
  { label: 'Ben Ito', subtitle: 'Mitglied seit 12. Okt. 2026', avatar: 'BI', avatarColor: 'member-2' as const },
];

/**
 * Story helper (since 3.28): shows `toasts` through `ToastService` when it is
 * created, the way a page calls it, and closes them when it goes.
 */
@Component({
  selector: 'lc-story-toasts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
class StoryToastsComponent implements OnInit, OnDestroy {
  readonly toasts = input<ToastOptions[]>([]);
  private readonly service = inject(ToastService);
  private shown: string[] = [];

  ngOnInit(): void {
    this.shown = this.toasts().map((toast) => this.service.show(toast));
  }

  ngOnDestroy(): void {
    for (const id of this.shown) this.service.close(id);
  }
}

const placeholder = (text: string, height = 160, fontSize = '13px', attrs = '') =>
  `<div ${attrs}style="min-height: ${height}px; box-sizing: border-box; border: 1.5px dashed var(--lc-hairline); border-radius: 12px;
              display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center;
              font-size: ${fontSize}; color: var(--lc-ink-3);">${text}</div>`;

/**
 * The overview: every slot of the shell and the page's right column. `end` is
 * the closing block for `[shell-end]` (since 4.0; empty: none), `shellAttrs` onto `lc-app-shell`, `footer` before the bar,
 * `headerAttrs` onto `lc-header` and `navAttrs` onto `lc-sidenav` (since 3.14;
 * empty: as before), `pageAttrs` onto `lc-app-page` (since 3.28; empty: as
 * before).
 */
const today = (end = '', shellAttrs = '', footer = '', headerAttrs = '', navAttrs = '', pageAttrs = '') => `
  <lc-app-shell${shellAttrs}>
    <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false"${headerAttrs} title="Produkt" titleTag="span"
               subtitle="Team Dachgärten" brandAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               userEmail="marlene.lindqvist-sonnenberger@example.com"
               userMenuAriaLabel="Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               profileLabel="Einstellungen" logoutLabel="Abmelden" menuSize="md" />
    <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                variant="transparent"${navAttrs} ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
    <lc-app-page asideLabelledBy="story-members"${pageAttrs}>
      <div>
        <p style="margin: 0 0 12px; font-size: 13px; font-weight: 600; color: var(--lc-mark);">Dienstag, 17. November</p>
        <h1 style="margin: 0; font-size: 40px; line-height: 1.05; letter-spacing: -0.035em; color: var(--lc-ink);">Guten Abend, Marlene</h1>
      </div>
      <div class="story-member-row">
        <lc-avatar-group [avatars]="memberAvatars" size="sm" [showRing]="true" overlap="4px" />
      </div>
      ${placeholder('‹Der eine nächste Schritt›', 140)}
      ${placeholder('‹Seiteninhalt›', 120)}
      <section page-aside>
        <h2 id="story-members" style="margin: 0 0 16px; font-size: 22px; color: var(--lc-ink);">Mitglieder</h2>
        <lc-list [items]="members" size="lg" [showDividers]="true" />
      </section>
    </lc-app-page>
    ${end}${footer}<lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
  </lc-app-shell>
  <style>
    @media (min-width: 1280px) { .story-member-row { display: none; } }
  </style>`;

const todayTemplate = today();

const meta: Meta<AppShellComponent> = {
  title: 'Layout/App Shell',
  component: AppShellComponent,
  decorators: [
    moduleMetadata({
      imports: [
        AppPageComponent, HeaderComponent, SidenavComponent, SidenavPlaceholderComponent, BottomNavComponent,
        AvatarGroupComponent, ListComponent, SkeletonComponent, FooterComponent,
        PageHeaderComponent, ToastOutletComponent, StoryToastsComponent, TableComponent,
      ],
    }),
  ],
  argTypes: {
    navPlacement: {
      control: 'inline-radio',
      options: ['below-header', 'full-height'],
      description:
        "Where the side navigation sits from 1024 px. `'below-header'`: the header spans the full width and the nav starts below it. `'full-height'`: the nav runs from the top to the bottom of the viewport (sticky, 100dvh), with the header beside it. Below 1024 px both render the same. The DOM and tab order don't change (header, nav, page). `'full-height'` expects a brand block at the top of the rail (`lc-sidenav brandName` or `showLogo`, with a `logoSize` that matches the header's `size`, e.g. both `md`: 64 px) and `[showLogoOnDesktop]=\"false\"` on the header, which keeps the logo below 1024 px",
      table: { defaultValue: { summary: "'below-header'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The frame of an app: header, side navigation, page, bottom bar and footer, phone first, with the **document** scrolling (no inner scroll container), so the iOS status-bar tap, address-bar collapse and pull-to-refresh keep working.
Use for the frame of an app where the document scrolls; a full-height page with a scrolling body under a pinned header is \`lc-page-layout\`. For a full-height page that scrolls inside (a chat), put an \`lc-page-layout fill="parent"\` in the page.

**\`lc-app-shell\` slots:**
| Slot | Below 1024 px | From 1024 px |
|---|---|---|
| \`[shell-header]\` | at the top; top and side safe-area insets | stays at the top, across the full width |
| \`[shell-nav]\` | hidden | a docked column, 264 px (280 from 1920; \`--lc-app-shell-nav-width\`), below the header and as high as the rest of the window, so \`[sidenav-bottom]\` sits at the lower end; on a short page it ends above the footer. Use \`lc-sidenav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"\` |
| default | the page | the page, up to the window's right edge |
| \`[shell-bottom-nav]\` | \`lc-bottom-nav\` (fixed); the shell keeps the bar's real height free at the end: 112 px + the inset, more when the bar grows with the text size (\`--lc-app-shell-bottom-clearance\`) | hidden |
| \`[shell-bottom-bar]\` (since 3.61) | a bar above the bottom nav, e.g. an \`lc-alert\` with the actions of a running task: fixed, 8 px above the shown nav (16 px above the inset without one), 16 px from the sides, on \`--lc-app-shell-bottom-bar-bg\` (\`var(--lc-surface)\`) with \`--lc-app-shell-bottom-bar-radius\` (\`var(--lc-radius-control)\`); its height + 8 px is added to the bottom clearance and toasts stay above it; focus order: the bar, then the nav. An empty element takes no space | hidden |
| \`[shell-end]\` (since 4.0) | a decorative block that closes the page, full width, as high as the rest of the window and at least as high as the bottom bar needs: the bar stands on it. The wrapper is \`aria-hidden\`: nothing focusable and no information in it; not printed | the same, below the nav |
| \`[shell-footer]\` | the last row, at the bottom of the window on a short page | the same |

Input \`navPlacement="full-height"\` (since 3.14) runs the \`[shell-nav]\` column from the top to the bottom of the viewport (sticky, \`100dvh\`) with the header beside it, from 1024 px; below 1024 px it renders like the default \`'below-header'\`. The DOM and tab order stay header → nav → page → footer, so the header's controls come before a brand at the top of the nav (banner, navigation, content). Put that brand block at the top of the rail (\`lc-sidenav brandName\` or \`showLogo\`, with a \`logoSize\` that matches the header's \`size\`, e.g. both \`md\`: 64 px) and set \`[showLogoOnDesktop]="false"\` (since 4.1) on the header: from 1024 px the brand is in the rail only, below it stays in the header (*Header Logo On Phones Only*). The nav runs the full height; the closing block and the footer belong to the content column beside it (since 4.0). An empty \`[shell-nav]\` keeps one column.

A header on phones only (since 3.65 documented): project \`lc-header\` inside an \`@if\` that is true below 1024 px. Without it the shell has no header row, so the nav and the page start at the top of the window, and the toast offsets fall back to the safe-area inset (*Header On Phones Only*).

**CSS hooks** (set them on \`lc-app-shell\` or any ancestor):
| Hook | Default | What |
|---|---|---|
| \`--lc-app-shell-nav-width\` | \`264px\` (\`280px\` from 1920) | the nav column from 1024 px; a larger text size widens it, up to 36 % of the window |
| \`--lc-app-shell-bottom-clearance\` | the bar's height + 40 px + the inset, at least \`112px\` + the inset | the space kept free for the bottom bar below 1024 px |
| \`--lc-app-shell-bg\` | \`var(--lc-sheet)\` | the page colour behind everything |
| \`--lc-app-shell-bg-image\` | \`none\` | a layer over the page colour, e.g. a tint: \`linear-gradient(to bottom, var(--lc-sheet), var(--lc-sunken))\` |

**Print** (since 3.50): the page prints as content only. \`lc-header\`, \`lc-sidenav\` and \`lc-bottom-nav\` are not printed, and in \`@media print\` the shell keeps no bottom clearance (\`--lc-app-shell-bottom-clearance\` falls back to 0), no background image (\`--lc-app-shell-bg-image\` falls back to \`none\`) and no screen height (\`min-height: 0\`); a hook an app sets still wins. On screen nothing changes (*Print* story).

**\`lc-app-page\`** — the page inside the shell: \`<main [id]="mainId">\` (default \`main\`) with the content as a column (the density's gap, \`--lc-gap\`: 14 px, roomy 20 px from 768 px), centred and at most \`contentMaxWidth\` wide (880 px; side padding \`--lc-page-padding\`: 22 px compact, 27 px roomy, 16 px below 768 px). \`[page-aside]\` is the right column: an \`<aside>\` after \`<main>\`, docked to the window's right edge from 1280 px (360 · 400 · 460 px; \`--lc-app-page-aside-width\`) with a fading tint and hairline that start behind the header (set a changed \`--lc-app-page-aside-width\` on the shell, so both parts line up), hidden below 1280 px (show a narrow equivalent inside main). It renders only with \`asideLabelledBy\` or \`asideAriaLabel\`.

Input \`asideFill\` (since 3.61, default \`false\`) keeps the named right column in view from 1280 px: it sticks below the shell's header (\`--lc-app-page-aside-top\`, default the measured header height, \`0px\` before JavaScript or outside the shell; set it for prerendered pages with a fixed header), is as high as the rest of the viewport and scrolls on its own; its last child takes the free height, so a projected \`<lc-chat page-aside>\` keeps its input at the bottom (*Aside Fill With Chat DE*). Since 3.63: under a header that scrolls away the column follows the header's visible bottom (directly below it at the top, at 0 once it is gone), and \`--lc-app-page-aside-padding-block\` sets its block padding (*Docked Agent Window DE*, *… Scrolled DE*). Name, tint and hairline stay; CSS only.

Inputs \`reserveAside\` and \`contentWidth\` (since 3.28) keep one frame on every page from 1280 px. \`reserveAside\` (default \`false\`) keeps the right column, with its width, tint and hairline, on a page that has nothing to put there: an empty \`<div aria-hidden="true">\` with no role, no name and no content, so the page's \`main\` and content sit exactly where they sit on a page with a named aside. A named aside wins. \`contentWidth="wide"\` (default \`'default'\`; type \`AppPageContentWidth\`) lays the page out like a page with a right column, leaves the column empty and untinted, and lets children marked \`[page-wide]\` (e.g. a table's wrapper) run over it, up to 928 px of content (or \`contentMaxWidth\` when it is not \`880px\`; \`none\` means the whole column). The other children, such as the page header and the next-step card, keep the standard column, so the title doesn't move between pages. With a named aside, \`'wide'\` has no effect: the content stays in the standard column and the aside keeps its content and tint. Below 1280 px both inputs change nothing.

Input \`columns\` (since 3.65; type \`AppPageColumns\`) lays the content out in columns from 1024 px, with the page gap: \`'main-side'\` (a flexible column and a side column), \`'list-detail'\` (a list and a flexible column) or \`'equal'\`. Mark each column with \`page-column\` on a plain element (\`<div page-column>\`, or a named \`<section page-column>\`); every other child, such as the page header, spans the full width. A third \`page-column\` adds a track. A tall card doesn't move the column beside it, and a long word doesn't widen a column. Below 1024 px everything stacks in DOM order with the page's gap, as if the column elements were not there. \`contentWidth="wide"\` has no effect with \`columns\` (*Columns …* stories; recipes in *Full-Height Pages*).

Inputs \`paddingX\` and \`paddingTop\` (since 3.15) line a page up with the header. \`paddingX="header"\` takes \`lc-header\`'s padding (16 px up to 768 px, 24 px above), so the content starts at the header title's x and ends at the user menu's right edge; combine it with \`contentMaxWidth="none"\` (or a page narrower than the cap), because centred content doesn't align. \`paddingTop\` sets the space above the content: \`'none'\` 0, \`'sm'\` 8 px, \`'md'\` 16 px at every width; with \`lc-page-header paddingTop="none"\` the \`h1\` sits 16 px below the header. Both default to \`'default'\` (the density's padding, as above).

**\`lc-app-page\` CSS hooks** (set them on \`lc-app-page\` or any ancestor; each wins over the inputs and holds one value at every width):
| Hook | Default | What |
|---|---|---|
| \`--lc-app-page-padding-inline\` | \`paddingX\`: \`--lc-page-padding\` (22 / 27 px; 16 px below 768 px), or the header's 16 / 24 px | the side padding of \`<main>\` |
| \`--lc-app-page-padding-top\` | \`paddingTop\`: as the sides, 4 px more on a phone, or 0 / 8 / 16 px | the space above the content |
| \`--lc-app-page-gap\` | \`--lc-gap\`: 14 px, roomy 20 px from 768 px (also between the columns) | the space between the content's children, and between the columns |
| \`--lc-app-page-side-width\` (since 3.65) | \`280px\` (320 from 1280, 344 from 1440, 396 from 1920) | the side column of \`columns\`, also the third column |
| \`--lc-app-page-list-width\` (since 3.65) | \`240px\` (272 from 1280, 304 from 1440, 360 from 1920) | the list column of \`columns="list-detail"\` |
| \`--lc-app-page-columns\` (since 3.65) | from \`columns\` | the whole track list, e.g. \`minmax(0, 1fr)\` to stack the columns up to a wider window, or \`repeat(2, minmax(0, 640px))\` |
| \`--lc-app-page-main-columns\` (since 3.65) | \`minmax(0, 1fr)\` | tracks inside the first column of \`columns="main-side"\`, e.g. \`repeat(2, minmax(0, 1fr))\` for cards side by side |
| \`--lc-app-page-aside-width\` | \`360px\` (\`400px\` from 1440, \`460px\` from 1920) | the right column |

For a value per breakpoint, set the hook inside your own media query (story *Page Padding Per Breakpoint*). A fixed 16 / 32 px does **not** line up with the header, which pads 16 / 24 px: at 1280 px the \`h1\` would start 8 px right of the header title. Use \`paddingX="header"\` for alignment and the hook for any other value.

\`\`\`css
lc-app-page { --lc-app-page-padding-inline: 16px; }
@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-inline: 32px; } }
\`\`\`

**Toasts in the shell** (since 3.28): \`lc-app-shell\` tells \`lc-toast-outlet\` where its header ends and where the shown bar starts, also when the app renders the outlet after \`</lc-app-shell>\`. The \`top-*\` stacks start below the header and the \`bottom-*\` stacks end 16 px above the floating bar (the stack's padding); from 1024 px, where the bar is hidden, above the safe-area inset. A stack taller than the space between them scrolls (200 % text). In the shell, prefer the \`bottom-*\` positions: a top toast can still cover a page title placed right under the header. Outside a shell, and in prerendered HTML, the offsets are \`0px\`, as before.

| Hook (on \`lc-toast-outlet\` or any ancestor, e.g. \`:root\`) | Default | What |
|---|---|---|
| \`--lc-toast-outlet-offset-top\` | \`0px\`; in the shell: the header's bottom edge (or \`env(safe-area-inset-top, 0px)\` without a header) | the space kept free above the \`top-*\` stacks; wins over the shell's value |
| \`--lc-toast-outlet-offset-bottom\` | \`0px\`; in the shell: the shown bar's top edge from the viewport's bottom (or \`env(safe-area-inset-bottom, 0px)\` without a bar) | the space kept free below the \`bottom-*\` stacks; wins over the shell's value |

\`loading\` marks the page as loading: \`aria-busy="true"\` on its \`<main>\` while \`true\`, no attribute while \`false\` (default). Set it while a skeleton stands in for the content. Screen readers may hold back changes inside a busy region until it clears, so a loading message that must be heard belongs outside \`<main>\` (for example a \`.sr-only\` \`role="status"\` next to the page, in the shell's default slot) or is static text such as a \`.sr-only\` line inside the page, read when reached. No visual change (since 3.5).

Needs \`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\`. Breakpoints are CSS media queries, so the layout holds before JavaScript (SSR, prerendering).
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AppShellComponent>;

/** The overview on a desktop: transparent header, side navigation on the page, centred content, the members column docked right. */
export const TodayDesktop: Story = {
  parameters: { lang: 'de' },
  name: 'Overview (desktop, right column)',
  render: (args) => ({
    props: {
      ...args,
      nav,
      members,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: todayTemplate,
  }),
};

/** The same page on a phone: no side navigation, the member row inside main, the bar's height kept free. */
export const TodayPhone: Story = {
  name: 'Overview (phone, floating bar)',
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story: 'Open the story in the canvas (mobile viewport): the layout follows the viewport, so in the docs page it renders at the page width.',
      },
    },
  },
  render: TodayDesktop.render,
};

/** A content page without a right column (Projects, Settings), the bar's height kept free. */
export const ContentPage: Story = {
  parameters: { lang: 'de' },
  name: 'Content page (no right column)',
  render: (args) => ({
    props: { ...args, nav },
    template: `
      <lc-app-shell>
        <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
                   subtitle="Kanzlei Lindenthal-Sonnenberger-Abendroth und Partner" userMenuTrigger="avatar"
                   userAvatarColor="member-2" userName="Ben Ito" userMenuAriaLabel="Menü für Ben Ito" />
        <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                    variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/projects" />
        <lc-app-page contentMaxWidth="672px">
          <h1 style="margin: 0; font-size: 32px; color: var(--lc-ink);">Projekte</h1>
          ${placeholder('‹Der eine nächste Schritt›', 140)}
          ${placeholder('‹Mitglieder, Einladung›', 480)}
        </lc-app-page>
        <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/projects" />
      </lc-app-shell>`,
  }),
};

/** Since 3.50: what the shell prints. */
export const Print: Story = {
  name: 'Print',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.50: the page prints as content only, on screen nothing changes. In `@media print` `lc-header` is not printed (`display: none`), like `lc-sidenav` and `lc-bottom-nav` already were, and `lc-app-shell` keeps no bottom clearance (`--lc-app-shell-bottom-clearance` falls back to 0, about 112 px on screen below 1024 px), no background image (`--lc-app-shell-bg-image` falls back to `none`) and no screen height (`min-height: 0`), so a monthly report fits one A4 sheet. From 1024 px (A4 landscape is about 1046 px) the shell keeps no nav column either, also with `navPlacement="full-height"`: one column, the page starts at the left edge at the full width. A hook an app sets for print still wins. Try it with the browser\'s print preview (or DevTools → Rendering → emulate CSS media type `print`). The screen view is the content page.',
      },
    },
  },
  render: ContentPage.render,
};

/** The skeleton an app shows while the overview loads, inside a busy page. */
const todayLoadingTemplate = `
  <lc-app-shell>
    <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Team Dachgärten" brandAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               userMenuAriaLabel="Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth" />
    <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
    <lc-app-page [loading]="loading">
      <p class="sr-only">Übersicht wird geladen …</p>
      <!-- The wrappers hold the widths (written when lc-skeleton applied a
           percentage twice; width="45%" on the skeleton gives the same box
           since 3.22.2). -->
      <div class="story-skeleton-heading">
        <div style="width: 45%"><lc-skeleton height="17px" borderRadius="6px" /></div>
        <div style="width: 70%"><lc-skeleton height="42px" borderRadius="8px" /></div>
        <div style="width: 50%"><lc-skeleton height="42px" borderRadius="8px" /></div>
      </div>
      <div class="story-skeleton-members">
        <span class="story-skeleton-avatars">
          <lc-skeleton variant="circle" width="34px" height="34px" />
          <lc-skeleton variant="circle" width="34px" height="34px" />
        </span>
        <div style="width: 30%"><lc-skeleton height="20px" borderRadius="6px" /></div>
      </div>
      <lc-skeleton variant="rect" height="96px" borderRadius="24px" />
      <div class="story-skeleton-tiles">
        <lc-skeleton variant="rect" height="74px" borderRadius="18px" />
        <lc-skeleton variant="rect" height="74px" borderRadius="18px" />
        <lc-skeleton variant="rect" height="74px" borderRadius="18px" />
      </div>
    </lc-app-page>
    <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
  </lc-app-shell>
  <style>
    .story-skeleton-heading { display: flex; flex-direction: column; gap: 12px; }
    .story-skeleton-members { display: flex; align-items: center; gap: 12px; min-height: 44px; }
    .story-skeleton-avatars { display: flex; }
    .story-skeleton-avatars lc-skeleton + lc-skeleton { margin-left: -4px; }
    .story-skeleton-avatars .lc-skeleton { box-shadow: 0 0 0 3px var(--lc-sheet); }
    .story-skeleton-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  </style>`;

/**
 * The overview while it loads: the page is busy (`aria-busy="true"` on `<main>`) and a
 * skeleton stands in for the content; the member row shows at every width and
 * there is no right column yet.
 */
export const TodayLoading: StoryObj<AppShellComponent & { loading: boolean }> = {
  name: 'Overview (loading, busy page)',
  args: { loading: true },
  argTypes: {
    loading: {
      control: 'boolean',
      description:
        'Marks the page as loading: `aria-busy="true"` on its `<main>` while `true`, no attribute while `false`. Set it while a skeleton stands in for the content.',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          '`lc-app-page [loading]="true"` sets `aria-busy="true"` on the page\'s `<main>`; `false` removes the attribute. Screen readers may hold back what changes inside a busy region until it clears, so the loading text here is static `.sr-only` text inside the page (read when reached). A status that must be announced belongs outside `<main>`, e.g. a `.sr-only` `role="status"` next to `lc-app-page` in the shell. Toggling `loading` changes no pixel.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav },
    template: todayLoadingTemplate,
  }),
};

/**
 * The overview with the side navigation loaded lazily (since 3.6): `@defer` around
 * `lc-sidenav` with `lc-sidenav-placeholder` as its placeholder, in a `<div
 * shell-nav>`. An app uses `on viewport` (the column is hidden below 1024 px,
 * so a phone never loads the sidenav); the story waits 1.5 s (`on timer`) so
 * both states can be seen and measured.
 */
const lazyNavTemplate = `
  <lc-app-shell [attr.lang]="lang">
    <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Team Dachgärten" brandAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1" userName="Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               userMenuAriaLabel="Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth" />
    <div shell-nav>
      @defer (on timer(1500ms)) {
        <lc-sidenav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                    variant="transparent" ariaLabel="Hauptnavigation" [items]="lazyNav" activeRoute="/" />
      } @placeholder {
        <lc-sidenav-placeholder [open]="true" width="100%" variant="transparent" [items]="lazyNav" activeRoute="/" />
      }
    </div>
    <lc-app-page>
      <div>
        <p style="margin: 0 0 12px; font-size: 13px; font-weight: 600; color: var(--lc-mark);">Dienstag, 17. November</p>
        <h1 style="margin: 0; font-size: 40px; line-height: 1.05; letter-spacing: -0.035em; color: var(--lc-ink);">Guten Abend, Marlene</h1>
      </div>
      ${placeholder('‹Der eine nächste Schritt›', 140)}
      ${placeholder('‹Seiteninhalt›', 120)}
    </lc-app-page>
    <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="lazyNav" activeRoute="/" />
  </lc-app-shell>`;

const lazyNav = (labels: { overview: string; projects: string; settings: string }) => [
  { id: 'overview', icon: 'home', label: labels.overview, route: '/', displayOrder: 1 },
  { id: 'projects', icon: 'folder', label: labels.projects, route: '/projects', displayOrder: 2 },
  { id: 'settings', icon: 'settings', label: labels.settings, route: '/settings', displayOrder: 3 },
];

const EN = { overview: 'Overview', projects: 'Projects overview', settings: 'Notification settings' };
// Since 3.62: soft hyphens at the joints of the long compounds.
const DE = { overview: 'Übersicht', projects: 'Bauprojekt\u00ADübersicht', settings: 'Benachrichtigungs\u00ADeinstellungen' };

export const LazySideNavigation: Story = {
  name: 'Lazy side navigation',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          '`<div shell-nav> @defer (on viewport) { <lc-sidenav …/> } @placeholder { <lc-sidenav-placeholder …same bindings…/> } </div>`. The placeholder has the sidenav\'s boxes, so the swap moves neither the column nor `<main>` (CLS 0). Here `on timer(1500ms)` stands in for `on viewport`. Below 1024 px the column is hidden and nothing loads.',
      },
    },
  },
  render: (args) => ({ props: { ...args, lazyNav: lazyNav(EN) }, template: lazyNavTemplate }),
};

/**
 * The same with long German labels (`lang="de"` on the shell): they are cut at the
 * rail's edge at 1024 px (no ellipsis). Long compounds carry a soft hyphen at the
 * joint; browsers hyphenate only words in their dictionary.
 */
export const LazySideNavigationGerman: Story = {
  name: 'Lazy side navigation (German)',
  render: (args) => ({ props: { ...args, lang: 'de', lazyNav: lazyNav(DE) }, template: lazyNavTemplate }),
};

/** A tint for `--lc-app-shell-bg-image` (since 3.14), from the page's ground to a deeper one. */
const tint = 'linear-gradient(to bottom, var(--lc-sheet), var(--lc-sunken))';

/** The destinations of a cost page, German. */
const workspaceNav = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  { id: 'costs', icon: 'banknotes', label: 'Kosten', route: '/kosten', displayOrder: 2 },
  { id: 'budgets', icon: 'calculator', label: 'Budgets', route: '/budgets', displayOrder: 3 },
  { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projekte', displayOrder: 4 },
  { id: 'reports', icon: 'chart-pie', label: 'Berichte', route: '/berichte', displayOrder: 5 },
  { id: 'settings', icon: 'cog-6-tooth', label: 'Einstellungen', route: '/einstellungen', displayOrder: 6 },
];

/** German words of lc-stat-trend's sentiment text. */
const statTrendDe = { up: 'gestiegen', down: 'gesunken', unchanged: 'unverändert', positive: 'günstig', negative: 'ungünstig', neutral: 'neutral' };

/** A white outlined card on the tint. */
const outlinedCard = (body: string) => `<lc-card variant="outlined" padding="md" borderRadius="md">${body}</lc-card>`;

/**
 * Sidebar-first (since 3.14): `navPlacement="full-height"` with a petrol
 * `lc-sidenav theme="dark"` (the sidenav hooks, set by the app on `.story-petrol-shell
 * lc-sidenav`), the text brand at the top, a tint on the shell and white
 * outlined cards. `bottomBar` stands before the bottom nav.
 */
const fullHeightTemplate = (bottomBar = '') => `
  <div class="story-petrol-shell" lang="de">
    <a class="skip-to-content" href="#main">Zum Inhalt springen</a>
    <lc-app-shell [navPlacement]="navPlacement" [style.--lc-app-shell-bg-image]="tint">
      <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Übersicht" titleTag="span"
                 userMenuTrigger="avatar" userAvatarColor="member-2" userName="Ben Ito" userEmail="ben.ito@example.com"
                 userMenuAriaLabel="Menü für Ben Ito" profileLabel="Einstellungen" logoutLabel="Abmelden" />
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" theme="dark"
                  brandName="Farnholm Projektraum" brandIcon="presentation-chart-line" brandAriaLabel="Farnholm Projektraum – Startseite"
                  [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen"
                  ariaLabel="Hauptnavigation" [items]="workspaceNav" activeRoute="/" />
      <lc-app-page>
        <div>
          <p style="margin: 0 0 12px; font-size: 13px; font-weight: 600; color: var(--lc-mark);">Projektsteuerung</p>
          <h1 style="margin: 0; font-size: 32px; line-height: 1.1; color: var(--lc-ink);">Oktober 2026</h1>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
          ${outlinedCard('<lc-stat-trend label="Kosten (Monat)" value="48,2 Mio. €" change="+3,1 %" tone="danger" [labels]="statTrendDe" [sparklineData]="costs" />')}
          ${outlinedCard('<lc-stat-trend label="Budgetabweichung" value="0,2 Mio. €" change="+0,4 %" [labels]="statTrendDe" [sparklineData]="variance" />')}
        </div>
        ${outlinedCard(placeholder('‹Kostenstellen›', 240))}
        ${outlinedCard(placeholder('‹Projekte mit Fristen›', 320))}
      </lc-app-page>
      ${bottomBar}<lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="workspaceBar" activeRoute="/" />
    </lc-app-shell>
  </div>
  <style>
    /* The app's petrol rail: theme-stable tokens only (the primary-100…900 scale inverts in dark). */
    .story-petrol-shell lc-sidenav {
      --lc-sidenav-bg: var(--lc-fill-active);
      --lc-sidenav-border: transparent;
      --lc-sidenav-active-bg: var(--lc-fill);
      --lc-sidenav-active-fg: var(--lc-on-fill);
      --lc-sidenav-active-icon: var(--lc-on-fill);
      --lc-sidenav-active-indicator: var(--lc-on-fill);
      --lc-sidenav-brand-tile-bg: var(--lc-on-fill);
      --lc-sidenav-brand-tile-fg: var(--lc-fill);
    }
  </style>`;

const fullHeightProps = {
  workspaceNav,
  workspaceBar: workspaceNav.slice(0, 5),
  tint,
  statTrendDe,
  costs: [44.1, 44.8, 45.2, 45.0, 45.9, 46.4, 46.1, 47.0, 47.6, 48.2],
  variance: [0.1, 0.15, 0.12, 0.18, 0.14, 0.16, 0.2, 0.17, 0.19, 0.2],
};

export const FullHeightNav: Story = {
  args: { navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'From 1024 px the petrol nav column runs from the top to the bottom of the viewport and stays there while the page scrolls; the header (`size="md"`, 64 px) sits beside it, level with the 64 px header row; the 44 px brand is centred on that line. Below 1024 px: the phone layout, unchanged (header, page, bottom bar). Tab order: skip link, header, brand, nav items, collapse button, page — the header comes first although the brand sits top left (banner, navigation, content). The rail is `theme="dark"` with the hooks `--lc-sidenav-bg: var(--lc-fill-active)`, `--lc-sidenav-border: transparent`, `--lc-sidenav-active-bg: var(--lc-fill)`, `--lc-sidenav-active-fg` / `-active-icon` / `-active-indicator: var(--lc-on-fill)` and the tile inverted (`--lc-sidenav-brand-tile-bg: var(--lc-on-fill)`, `-fg: var(--lc-fill)`); the shell has `--lc-app-shell-bg-image: linear-gradient(to bottom, var(--lc-sheet), var(--lc-sunken))`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...fullHeightProps },
    template: fullHeightTemplate(),
    moduleMetadata: { imports: [StatTrendComponent, CardComponent] },
  }),
};

/** Since 4.1: the side navigation at the right, and room for a notch on its own side. */
export const FullHeightNavRtl: Story = {
  args: { navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'Under `dir="rtl"` the nav column stands at the right and the header beside it at the left. Since 4.1 the room for a notch stays on the side of the notch: from 1024 px the nav takes the inset at the right, the header and the page the one at the left. On a phone in landscape the bar above the bottom nav (`[shell-bottom-bar]`) starts and ends behind the notch as well.',
      },
      story: { inline: false, height: '720px' },
    },
  },
  render: (args) => ({
    props: { ...args, ...fullHeightProps },
    template: `<div dir="rtl">${fullHeightTemplate(`<div shell-bottom-bar><lc-alert tone="info" title="Import läuft" message="3 von 5 Lieferscheinen gelesen." /></div>
      `)}</div>`,
    moduleMetadata: { imports: [StatTrendComponent, CardComponent] },
  }),
};

export const FullHeightNavFooter: Story = {
  args: { navPlacement: 'full-height' },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'The overview with `navPlacement="full-height"`, the right column and a footer, on the default transparent rail. The brand moves from the header to the top of the rail (`lc-sidenav brandName="Produkt"`, `logoSize="md"` like the header\'s `size="md"`: 64 px; `lc-header [showLogo]="false"`), so the first item sits at y 112 as with `\'below-header\'`. The footer and the closing block belong to the content column, beside the nav (since 4.0); from 1280 px the right column\'s tint and hairline still start behind the header.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      nav,
      members,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: today(
      '',
      ' [navPlacement]="navPlacement"',
      `<lc-footer shell-footer variant="default" [compact]="true" [showBorder]="false" copyright="© 2026 Farnholm">
      <a lcButton variant="link" size="lg" href="#privacy">Datenschutz</a>
      <a lcButton variant="link" size="lg" href="#legal">Impressum</a>
    </lc-footer>
    `,
      ' [showLogo]="false"',
      ' brandName="Produkt"',
    ),
  }),
};

/** Since 4.0: a decorative block closes the page; the bottom bar stands on it. */
export const ClosingBlock: Story = {
  name: 'Closing Block',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 4.0: `[shell-end]`, a decorative block between the page and the footer. It runs across the full width and takes the rest of the window, so a short page ends with it instead of an empty ground. Below 1024 px the bottom bar stands on it. The wrapper is `aria-hidden`: put an illustration there, never information or controls. The drawing is the app\'s own; here it is a sample.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav },
    template: `
      <lc-app-shell>
        <lc-header ${SAMPLE_MARK} shell-header [sticky]="false" title="Farnholm" titleTag="span" brandAriaLabel="Farnholm – home" [showUserMenu]="false" />
        <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" ariaLabel="Main navigation" [items]="nav" activeRoute="/" />
        <lc-app-page contentMaxWidth="672px">
          <h1 style="margin: 0;">Good evening, Marlene</h1>
          ${placeholder('‹The next step›', 140)}
        </lc-app-page>
        <svg shell-end viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" style="inline-size: 100%; block-size: 100%; min-block-size: 160px;">
          <path d="M0 120 C 200 60 380 60 600 110 S 1000 170 1200 90 V 200 H 0 Z" style="fill: var(--lc-area-1); opacity: .16" />
          <path d="M0 160 C 260 110 420 120 640 150 S 1020 190 1200 140 V 200 H 0 Z" style="fill: var(--lc-area-1); opacity: .28" />
        </svg>
        <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Main navigation" [items]="nav" activeRoute="/" />
      </lc-app-shell>`,
  }),
};

export const TintedBackground: Story = {
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          '`--lc-app-shell-bg-image: linear-gradient(to bottom, var(--lc-sheet), var(--lc-sunken))` on `lc-app-shell` (or any ancestor): a tinted page behind the header, the nav and the page. The bar keeps its clearance below 1024 px. `--lc-app-shell-bg` sets the colour under the layer (default `var(--lc-sheet)`).',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      nav,
      members,
      tint,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: today('', ' [style.--lc-app-shell-bg-image]="tint"'),
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<AppShellComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** Raises the root text size in the canvas only (`#storybook-root`), so the docs page keeps 100 %. */
const largeTextStyle = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Five destinations, German and English. */
const barItems = (labels: [string, string, string, string, string]) =>
  [
    { id: 'overview', icon: 'home', route: '/' },
    { id: 'projects', icon: 'folder', route: '/projects' },
    { id: 'documents', icon: 'document-text', route: '/documents' },
    { id: 'tasks', icon: 'check-circle', route: '/tasks' },
    { id: 'settings', icon: 'settings', route: '/settings' },
  ].map((item, i) => ({ ...item, label: labels[i], displayOrder: i + 1 }));

const barDE = barItems(['Übersicht', 'Projekte', 'Dokumente', 'Aufgaben', 'Einstellungen']);
const barEN = barItems(['Overview', 'Projects', 'Documents', 'Tasks', 'Settings']);

/**
 * The signed-in frame with a page taller than the screen; the last
 * block is `[data-story-last]`. Sizes are rem, so 200 % text grows them. `after`
 * goes after `</lc-app-shell>` (since 3.28: the toast outlet; empty: as before).
 */
const signedIn = (
  lang = 'de',
  subtitle = 'Kanzlei Lindenthal-Sonnenberger-Abendroth',
  menuLabel = 'Menü für Marlene Lindqvist',
  homeLabel = 'Farnholm – Startseite',
  heading = 'Übersicht',
  profile = 'Einstellungen',
  logout = 'Abmelden',
  after = '',
) => `
  <div lang="${lang}" [attr.data-lc-story-text]="textSize">
    <lc-app-shell>
      <lc-header ${SAMPLE_MARK} shell-header size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="Farnholm" titleTag="span"
                 subtitle="${subtitle}" brandAriaLabel="${homeLabel}" userMenuTrigger="avatar" userAvatarColor="member-1"
                 userName="Marlene Lindqvist" userMenuAriaLabel="${menuLabel}" profileLabel="${profile}" logoutLabel="${logout}" />
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" [items]="bar" activeRoute="/" />
      <lc-app-page>
        <h1 style="margin: 0; font-size: 2rem; line-height: 1.15; color: var(--lc-ink);">${heading}</h1>
        ${placeholder('‹1›', 160, '1rem')}
        ${placeholder('‹2›', 200, '1rem')}
        ${placeholder('‹3›', 200, '1rem')}
        ${placeholder('‹4›', 120, '1rem', 'data-story-last ')}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" [items]="bar" activeRoute="/" />
    </lc-app-shell>${after}
  </div>
  ${largeTextStyle}`;

/** The signed-in frame on a phone at 200 % text, German; the page ends above the bar however tall it grows. */
export const SignedInLargeText: LargeTextStory = {
  name: 'Signed in, large text (phone, German)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Header, a page taller than the screen and the floating bar with five German destinations, root text at 200 %. The header wraps (the avatar takes a second row), the bar keeps inside the screen with wrapping labels, and the shell keeps the bar\'s real height free at the end of the page (at least 112 px plus the inset, `--lc-app-shell-bottom-clearance`), so the last block ends above the bar. Scroll to the end in the canvas.',
      },
    },
  },
  render: (args) => ({ props: { ...args, bar: barDE }, template: signedIn() }),
};

/** The same in English. */
export const SignedInLargeTextEnglish: LargeTextStory = {
  name: 'Signed in, large text (phone, English)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: (args) => ({
    props: { ...args, bar: barEN },
    template: signedIn('en', 'Roof garden team', 'Menu for Marlene Lindqvist', 'Farnholm – home', 'Overview', 'Profile', 'Logout'),
  }),
};

/** The overview at 200 % text with five German destinations; the kept height grows with the bar. */
export const TodayLargeText: LargeTextStory = {
  name: 'Overview, large text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'The overview with the member row, five German destinations, root text at 200 %. The kept height grows with the bar, so the page above it is never covered.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      nav: barDE,
      members,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize">${today()}</div>
      ${largeTextStyle}`,
  }),
};

/** The texts of the state pages, by locale (since 3.15). */
const statePageTexts = {
  de: {
    title: 'Noch keine Rolle',
    message: 'Ihrem Konto ist noch keine Rolle zugeordnet. Bitte wenden Sie sich an die Administration.',
    signOut: 'Abmelden',
    menu: 'Benutzermenü',
  },
  en: {
    title: 'No role yet',
    message: 'Your account has no role yet. Please contact your administration.',
    signOut: 'Sign out',
    menu: 'User menu',
  },
};

/**
 * A state page without a nav column (as on "sign-in failed"): `lc-header` md
 * without a logo and a user menu without a name, and `lc-app-page` lined up
 * with the header (`paddingX`, `paddingTop`, `contentMaxWidth="none"`).
 * `body` goes into the page; `pageAttrs` onto `lc-app-page`.
 */
const statePage = (body: string, pageAttrs = '') => `
  <div [attr.lang]="locale">
    <lc-app-shell>
      <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false"
                 title="Farnholm Projektraum" titleTag="span" userMenuTrigger="avatar" userName=""
                 userAvatarFallback="person" [userMenuAriaLabel]="t.menu" [logoutLabel]="t.signOut" />
      <lc-app-page [paddingX]="paddingX" [paddingTop]="paddingTop" contentMaxWidth="none"${pageAttrs}>
        ${body}
      </lc-app-page>
    </lc-app-shell>
  </div>`;

const statePageAlignedTemplate = statePage(`
        <lc-page-header size="comfortable" [noPaddingX]="true" paddingTop="none" [title]="t.title" />
        <lc-empty-state icon="user-x" iconTone="primary" messageSize="md" [message]="t.message">
          <lc-button variant="outline" tone="primary" size="lg">
            <lc-icon slot="icon-before" name="logout" size="sm" [decorative]="true" />
            {{ t.signOut }}
          </lc-button>
        </lc-empty-state>`);

const statePageLoadingTemplate = statePage(
  `
        <lc-page-header size="comfortable" [noPaddingX]="true" paddingTop="none">
          <lc-skeleton slot="breadcrumbs" width="12rem" height="2.375rem" />
        </lc-page-header>`,
  ' [loading]="true"',
);

type StatePageStory = StoryObj<AppShellComponent & { locale: 'de' | 'en'; paddingX: AppPagePaddingX; paddingTop: AppPagePaddingTop }>;

const statePageArgTypes: StatePageStory['argTypes'] = {
  locale: {
    control: 'inline-radio',
    options: ['de', 'en'],
    description: 'Language of the story texts (`lang` on the wrapper). German is the longer one.',
    table: { defaultValue: { summary: "'de'" } },
  },
  paddingX: {
    control: 'inline-radio',
    options: ['default', 'header'],
    description:
      "`lc-app-page` side padding. `'header'`: `lc-header`'s padding (16 px up to 768 px, 24 px above), so the `h1` starts at the header title's x. `'default'`: `--lc-page-padding` (22 px, 27 px roomy; 16 px below 768 px)",
    table: { defaultValue: { summary: "'default'" } },
  },
  paddingTop: {
    control: 'inline-radio',
    options: ['default', 'none', 'sm', 'md'],
    description: "`lc-app-page` space above the content: `'none'` 0, `'sm'` 8 px, `'md'` 16 px at every width; `'default'`: as the sides, 4 px more on a phone",
    table: { defaultValue: { summary: "'default'" } },
  },
};

/**
 * A state page (since 3.15): header, `h1` and empty
 * state on one left edge, 16 px below the header.
 */
export const StatePageAligned: StatePageStory = {
  args: { locale: 'de', paddingX: 'header', paddingTop: 'md' },
  argTypes: statePageArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '`lc-app-page paddingX="header" paddingTop="md" contentMaxWidth="none"` with `lc-page-header size="comfortable" [noPaddingX]="true" paddingTop="none"`: the `h1` starts at the header title\'s x (16 px at 360, 24 px from 769 px) and 16 px below the header. The empty state has `iconTone="primary"` (a 48 px circle), `messageSize="md"` (16/24 text, 24 px before the action) and an outline button with `tone="primary"`. The header trigger has no name, so `userAvatarFallback="person"` shows a person instead of "?"; its accessible name stays `userMenuAriaLabel`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, t: statePageTexts[args.locale] },
    template: statePageAlignedTemplate,
  }),
};

/**
 * The same state page while it loads: a skeleton in the page header's
 * breadcrumbs slot starts where the `h1` will (same `paddingTop`), in a busy page.
 */
export const StatePageLoading: StatePageStory = {
  args: { locale: 'de', paddingX: 'header', paddingTop: 'md' },
  argTypes: statePageArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'The frame of *State Page Aligned* while the page loads: `lc-page-header paddingTop="none"` with an `lc-skeleton slot="breadcrumbs"` (12rem × 2.375rem, the `h1`\'s line) and no title, so the skeleton\'s top is the `h1`\'s top; `lc-app-page [loading]="true"`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, t: statePageTexts[args.locale] },
    template: statePageLoadingTemplate,
  }),
};

/**
 * A page padding per breakpoint through the documented hook: 16 px, 32 px
 * from 1024 px, set in the app's own CSS (here a `<style>` in the story).
 */
export const PagePaddingPerBreakpoint: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The app sets `--lc-app-page-padding-inline` itself, one value per media query: `lc-app-page { --lc-app-page-padding-inline: 16px }` and `@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-inline: 32px } }`. The hook wins over `paddingX` at every width. The header pads 16 / 24 px, so from 769 px the `h1` starts 8 px right of the header title; for alignment use `paddingX="header"` (*State Page Aligned*).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-app-shell class="story-page-padding">
        <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Farnholm Projektraum" titleTag="span" userMenuTrigger="avatar" userName="Nora Castellan"
                   userMenuAriaLabel="Menü für Nora Castellan" />
        <lc-app-page contentMaxWidth="none">
          <h1 style="margin: 0; font-size: 30px; line-height: 1.25; color: var(--lc-ink);">Berichte</h1>
          ${placeholder('‹Seiteninhalt: 16 px Rand, 32 px ab 1024 px›', 240)}
        </lc-app-page>
      </lc-app-shell>
      <style>
        .story-page-padding lc-app-page { --lc-app-page-padding-inline: 16px; }
        @media (min-width: 1024px) { .story-page-padding lc-app-page { --lc-app-page-padding-inline: 32px; } }
      </style>`,
  }),
};

// ── Since 3.28: toasts in the shell ─────────────────────────

/** The toast outlet after `</lc-app-shell>`, as an app renders it, and the toasts a page shows. */
const shellToasts = `
    <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />
    <lc-story-toasts [toasts]="storyToasts" />`;

/** The signed-in frame (German) with the outlet after the shell. */
const shellToastsTemplate = signedIn(
  'de',
  'Kanzlei Lindenthal-Sonnenberger-Abendroth',
  'Menü für Marlene Lindqvist',
  'Farnholm – Startseite',
  'Übersicht',
  'Einstellungen',
  'Abmelden',
  shellToasts,
);

/** Toasts stay (`duration: 0`) so the canvas shows them; on the docs page each story renders in its own frame. */
const toastStoryDocs = (story: string) => ({ description: { story }, story: { inline: false, height: '640px' } });

/** A top and a bottom toast in the signed-in frame on a phone, German. */
export const ToastsInTheShell: LargeTextStory = {
  name: 'Toasts in the shell (phone, German)',
  args: { textSize: '100%' },
  argTypes: { textSize: { ...textSizeArgType, table: { defaultValue: { summary: "'100%'" } } } },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: toastStoryDocs(
      '`<lc-toast-outlet>` sits after `</lc-app-shell>`, so nothing inherits; the shell measures its header and its bar in the browser and hands both edges to the outlet. The `top-center` toast starts 16 px below the header (56 px: y 72), the `bottom-center` toast ends 16 px above the floating bar (its top edge plus the safe-area inset), so neither covers the header or the bar. A title placed right under the header can still be covered by a top toast: in the shell, prefer `bottom-*`. Without a shell both offsets are `0px`, as before (*Feedback/Toast Outlet*).',
    ),
  },
  render: (args) => ({
    props: {
      ...args,
      bar: barDE,
      storyToasts: [
        { message: 'Link kopiert.', tone: 'info', position: 'top-center', duration: 0, showCloseButton: false },
        { message: 'Änderungen gespeichert.', tone: 'success', position: 'bottom-center', duration: 0, showCloseButton: false },
      ] satisfies ToastOptions[],
    },
    template: shellToastsTemplate,
  }),
};

/** At 200 % text: three bottom toasts taller than the space between header and bar; the stack scrolls. */
export const ToastsInTheShellLargeText: LargeTextStory = {
  name: 'Toasts in the shell, large text (phone, German)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: toastStoryDocs(
      'WCAG 1.4.4 and 2.4.11: root text at 200 %, three German `bottom-center` toasts (info, warning, and an error with a close button). The header and the bar grow with the text, the shell measures both, and the stack stays between them: at most the space between the offsets high, it scrolls (wheel or touch over a toast; Tab to the close button scrolls it into view). The newest toast stays at the bottom edge.',
    ),
  },
  render: (args) => ({
    props: {
      ...args,
      bar: barDE,
      storyToasts: [
        { message: 'Link kopiert.', tone: 'info', position: 'bottom-center', duration: 0, showCloseButton: false },
        {
          message: 'Die Verbindung zum Kalender ist unterbrochen. Wir versuchen es gleich noch einmal.',
          tone: 'warning',
          position: 'bottom-center',
          duration: 0,
          showCloseButton: false,
        },
        { message: 'Projekt konnte nicht geladen werden.', tone: 'danger', position: 'bottom-center', duration: 0 },
      ] satisfies ToastOptions[],
    },
    template: shellToastsTemplate,
  }),
};

// ── Since 3.28: one frame for every page ────────────

type PageWidthStory = StoryObj<AppShellComponent & { reserveAside: boolean; contentWidth: AppPageContentWidth }>;

const pageWidthArgTypes: PageWidthStory['argTypes'] = {
  reserveAside: {
    control: 'boolean',
    description:
      '`lc-app-page` keeps the right column from 1280 px (360 · 400 · 460 px, `--lc-app-page-aside-width`) with its tint and hairline but no content and no landmark (`aria-hidden="true"`, no role). A named aside (`asideLabelledBy` / `asideAriaLabel`) wins; `contentWidth="wide"` leaves the column empty and untinted. Below 1280 px nothing shows',
    table: { defaultValue: { summary: 'false' } },
  },
  contentWidth: {
    control: 'inline-radio',
    options: ['default', 'wide'],
    description:
      "`lc-app-page` from 1280 px. `'wide'`: the page keeps the standard column of a page with a right column, the column stays empty and untinted, and `[page-wide]` children run over it, up to 928 px (or `contentMaxWidth` when it is not `880px`). The other children keep the standard column. With a named aside, `'wide'` has no effect. Below 1280 px like `'default'`",
    table: { defaultValue: { summary: "'default'" } },
  },
};

/** The header and nav of *Overview (desktop, right column)*, for the pages below. */
const frameHeader = `
    <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Team Dachgärten" brandAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               userEmail="marlene.lindqvist-sonnenberger@example.com"
               userMenuAriaLabel="Menü für Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth"
               profileLabel="Einstellungen" logoutLabel="Abmelden" menuSize="md" />`;

/** The projects in the *Overview (desktop, right column)* frame, with nothing for the right column. */
const projectsTemplate = `
  <div lang="de">
    <lc-app-shell>${frameHeader}
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/projects" />
      <lc-app-page [reserveAside]="reserveAside" [contentWidth]="contentWidth">
        <h1 style="margin: 0; font-size: 32px; color: var(--lc-ink);">Projekte</h1>
        ${placeholder('‹Der eine nächste Schritt›', 140)}
        ${placeholder('‹Mitglieder, Einladung›', 480)}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/projects" />
    </lc-app-shell>
  </div>`;

/** The projects have no right-column content, but keep the column of the overview. */
export const ReservedRightColumn: PageWidthStory = {
  name: 'Reserved right column (desktop, Projects)',
  args: { reserveAside: true, contentWidth: 'default' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '`<lc-app-page [reserveAside]="true">` on a page with nothing for the right column. From 1280 px the column keeps its width (360 · 400 · 460 px), tint and hairline, also behind the header, so `main` and the content sit where they sit on *Overview (desktop, right column)*: content 296 / 568 px at 1280, 320 / 648 at 1440, 430 / 880 at 1920. The column is an empty `<div aria-hidden="true">`: no landmark, no role, nothing to focus. Below 1280 px nothing shows.',
      },
    },
  },
  render: (args) => ({ props: { ...args, nav }, template: projectsTemplate }),
};

/** `reserveAside` with a named aside: the named aside wins. */
export const ReservedAndNamedRightColumn: PageWidthStory = {
  name: 'Reserved and named right column',
  args: { reserveAside: true, contentWidth: 'default' },
  argTypes: pageWidthArgTypes,
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          '*Overview (desktop, right column)* with `reserveAside` as well as `asideLabelledBy`: the named aside wins. One `complementary` landmark with its members list, and the same boxes as *Overview (desktop, right column)*.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      nav,
      members,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: today('', '', '', '', '', ' [reserveAside]="reserveAside" [contentWidth]="contentWidth"'),
  }),
};

const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

/**
 * The project page's table, German; sortable headers are its keyboard stops.
 * Since 3.33: shorter headers („Projektleitung“, „Aktualisiert“), so the table
 * fits the 928 px region at 1280 to 1920 px.
 */
const budgetColumns: TableColumn[] = [
  { key: 'lead', label: 'Projektleitung', sortable: true },
  { key: 'name', label: 'Projektbezeichnung', sortable: true },
  { key: 'customer', label: 'Kundschaft', sortable: true },
  { key: 'updated', label: 'Aktualisiert', sortable: true },
  { key: 'balance', label: 'Restbudget', sortable: true, align: 'end', formatter: (value) => euro.format(value as number) },
];

const budgets = [
  { lead: 'Marlene-Wilhelmine Lindqvist-Sonnenberger-Abendroth', name: 'Dachgarten Morgenbucht', customer: 'Hotel Morgenbucht', updated: '03.11.2026', balance: 2481.37 },
  { lead: 'Aylin Demir', name: 'Innenhof Ostkai', customer: 'Kontorhaus Ostkai', updated: '03.11.2026', balance: 5120 },
  { lead: 'Jonas Weber', name: 'Lesegarten Talbrück', customer: 'Stadtbücherei Talbrück', updated: '02.11.2026', balance: 12300 },
  { lead: 'Jonas Weber', name: 'Gründach Halmgrund', customer: 'Wohnbau Halmgrund', updated: '01.11.2026', balance: -348.9 },
  { lead: 'Aylin Demir', name: 'Terrasse Rotkessel', customer: 'Rösterei Rotkessel', updated: '31.10.2026', balance: 18900 },
  { lead: 'Aylin Demir', name: 'Pflege Lesegarten', customer: 'Stadtbücherei Talbrück', updated: '30.10.2026', balance: 86.5 },
  { lead: 'Ben Ito', name: 'Beleuchtung Foyer', customer: 'Tannlicht Lichtspiele', updated: '28.10.2026', balance: 9750 },
  { lead: 'Marlene Lindqvist', name: 'Pflege Dachgarten', customer: 'Hotel Morgenbucht', updated: '27.10.2026', balance: 25000 },
];

/** The members column of the overview, for the project page with a named aside. */
const membersAside = `
        <section page-aside>
          <h2 id="story-members" style="margin: 0 0 16px; font-size: 22px; color: var(--lc-ink);">Mitglieder</h2>
          <lc-list [items]="members" size="lg" [showDividers]="true" />
        </section>`;

/**
 * The project page: page header and next step in the standard column, the table
 * in a `[page-wide]` wrapper. `asideAttrs` goes onto `lc-app-page` and `aside`
 * after the table (empty: no right column).
 */
const budgetsTemplate = (asideAttrs = '', aside = '') => `
  <div lang="de">
    <lc-app-shell>${frameHeader}
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/projects" />
      <lc-app-page [reserveAside]="reserveAside" [contentWidth]="contentWidth"${asideAttrs}>
        <lc-page-header [noPaddingX]="true" paddingTop="none" title="Projekte" subtitle="Alle Projekte des Teams" />
        ${placeholder('‹Der eine nächste Schritt›', 140)}
        <div page-wide>
          <lc-table caption="Projekte" [showCaption]="false" [columns]="budgetColumns" [data]="budgets"
                    sortedAscendingLabel="aufsteigend sortiert" sortedDescendingLabel="absteigend sortiert" />
        </div>${aside}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/projects" />
    </lc-app-shell>
  </div>`;

/** The project page, `contentWidth="wide"`: the table runs over the empty right column. */
export const WidePage: PageWidthStory = {
  name: 'Wide page (desktop, projects table, German)',
  args: { reserveAside: true, contentWidth: 'wide' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '`<lc-app-page [reserveAside]="true" contentWidth="wide">` with the table in `<div page-wide>`. From 1280 px the page header and the next-step card keep the standard column (612 px at 1280, 732 at 1440, 880 at 1920), so the title sits where it sits on every page; the table starts at the same left edge and runs over the empty, untinted right column, up to 928 px. A table wider than that scrolls in its own region (the sortable headers are its keyboard stops), never the page. Below 1280 px the page is the default one.',
      },
    },
  },
  render: (args) => ({ props: { ...args, bar: barDE, budgetColumns, budgets }, template: budgetsTemplate() }),
};

/** Next to a named aside: `wide` yields. */
export const WidePageWithRightColumn: PageWidthStory = {
  name: 'Wide page with a right column',
  args: { reserveAside: false, contentWidth: 'wide' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '`contentWidth="wide"` on a page that also names its right column (`asideLabelledBy`): `wide` has no effect. The table stays in the standard column (612 px at 1280) and scrolls inside it, and the aside keeps its members, tint and hairline. DOM and focus order stay `main`, then the aside.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, bar: barDE, budgetColumns, budgets, members },
    template: budgetsTemplate(' asideLabelledBy="story-members"', membersAside),
  }),
};

/** Ten German areas for the collapsed rail. */
const railNavDe = [
  ...workspaceNav.slice(0, 5),
  { id: 'measures', icon: 'clipboard-document-list', label: 'Maßnahmen', route: '/massnahmen', displayOrder: 6 },
  { id: 'investments', icon: 'chart-bar', label: 'Investitionen', route: '/investitionen', displayOrder: 7 },
  { id: 'support', icon: 'chat-bubble-left-right', label: 'Support', route: '/support', displayOrder: 8 },
  { id: 'users', icon: 'users', label: 'Benutzerverwaltung', route: '/benutzer', displayOrder: 9 },
  { ...workspaceNav[5], displayOrder: 10 },
];

/** Since 3.53: the collapsed rail in the shell. */
export const CollapsedRailDe: Story = {
  name: 'Collapsed Rail (DE)',
  args: { navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `lc-sidenav [collapsed]="true"` in the shell (the nav column is as wide as the rail, 66 px) with ten German areas and the brand as the rail toggle (`brandToggle`). The column scrolls (`overflow-y: auto`), which clipped the `::after` labels at the rail\'s edge, so hover and keyboard focus showed no name. The label is now a `popover` in the top layer, 8 px beside the item and centred on it, inside the viewport and above the page; the column still scrolls when the items exceed its height. The items keep their names (`aria-label`/`title`); the label is decorative (`aria-hidden`), and Escape dismisses it.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, railNavDe },
    template: `
      <div lang="de">
        <lc-app-shell [navPlacement]="navPlacement">
          <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Übersicht" titleTag="span" />
          <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" [collapsed]="true"
                      brandName="Farnholm Projektraum" brandIcon="presentation-chart-line" [brandToggle]="true"
                      collapseAriaLabel="Navigation einklappen" expandAriaLabel="Navigation ausklappen"
                      ariaLabel="Hauptnavigation" [items]="railNavDe" activeRoute="/" />
          <lc-app-page>
            <h1 style="margin: 0; font-size: 32px; line-height: 1.1; color: var(--lc-ink);">Übersicht</h1>
            ${placeholder('‹Seiteninhalt›', 480)}
          </lc-app-page>
        </lc-app-shell>
      </div>`,
  }),
};

// ── Since 3.61: the filled right column and the bottom bar ─────────

type AsideFillStory = StoryObj<AppShellComponent & { asideFill: boolean }>;

const asideChatMessages: ChatMessage[] = [
  { id: 'a1', role: 'user', content: 'Welche Monate fehlen noch?', name: 'Marlene Lindqvist', timestamp: new Date(2026, 11, 15, 9, 2) },
  { id: 'a2', role: 'agent', content: 'Für 2026 fehlen die Lieferscheine für März und Juli. Alle anderen Monate sind vollständig.', name: 'Assistent', timestamp: new Date(2026, 11, 15, 9, 2) },
];

/** Since 3.61: an agent window in the right column, beside a long page. */
export const AsideFillWithChatDe: AsideFillStory = {
  name: 'Aside Fill With Chat DE',
  args: { asideFill: true },
  argTypes: {
    asideFill: {
      control: 'boolean',
      description:
        '`lc-app-page` from 1280 px: the named right column sticks below the shell\'s header (`--lc-app-page-aside-top`, default the measured header height), is as high as the rest of the viewport and scrolls on its own; its last child takes the free height. CSS only; below 1280 px hidden as before',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `<lc-app-page asideFill asideLabelledBy="story-chat">` with `<h2 page-aside>` and `<lc-chat page-aside>` beside a 2,000 px page. From 1280 px the column sticks below the 64 px header and fills the rest of the viewport; the chat takes the free height, so its input stays at the bottom while the page scrolls. The column keeps its name, tint and hairline; the document gets no overflow rule, and the focus rings at its edge are not clipped. Below 1280 px the column is hidden as before. Turn `asideFill` off to see the 3.60.1 column, which ends with its content.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent] },
    template: `
      <div lang="de">
        <lc-app-shell>${frameHeader}
          <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="asideFill" asideLabelledBy="story-chat">
            <h1 style="margin: 0; font-size: 32px; color: var(--lc-ink);">Projektlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <h2 page-aside id="story-chat" style="margin: 0 0 16px; font-size: 22px; color: var(--lc-ink);">Support</h2>
            <lc-chat page-aside title="Support" [showHeader]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
                     attachAriaLabel="Datei anhängen" removeAttachmentAriaLabel="Entfernen:" stopAriaLabel="Antwort stoppen" streamingLabel="Antwort wird geschrieben …" sendDisabledLabel="Senden ist gerade nicht möglich" />
          </lc-app-page>
          <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
        </lc-app-shell>
      </div>`,
  }),
};

type AsidePaddingStory = StoryObj<AppShellComponent & { asidePaddingInline: string }>;

const asidePaddingArgType = {
  control: 'text',
  description:
    'Since 3.62: `--lc-app-page-aside-padding-inline` on `lc-app-page` or any ancestor sets both inline paddings of the right column from 1280 px, also with `asideFill`; the block padding has its own hook (`--lc-app-page-aside-padding-block`, since 3.63). With `asideFill` the column is a scroll box that clips at its padding edge: keep at least 4 px (the 2 px focus ring + 2 px offset) when a focusable element sits on its edge, or let that element pad itself (`0px` for a docked tool window). Story arg, set as the hook',
  table: { defaultValue: { summary: '40px' } },
} as const;

type DockedWindowStory = StoryObj<AppShellComponent & { asidePaddingInline: string; asidePaddingBlock: string }>;

const asidePaddingBlockArgType = {
  control: 'text',
  description:
    'Since 3.63: `--lc-app-page-aside-padding-block` on `lc-app-page` or any ancestor sets both block paddings of the right column from 1280 px (a length with a unit, `0px`). Unset: `max(16px, padding-top − 32px)` above and 40 px below. With `asideFill` the column is a scroll box that clips at its padding edge, so a focus ring on its top or bottom edge needs its element\'s own padding. Story arg, set as the hook',
  table: { defaultValue: { summary: 'unset' } },
} as const;

const DOCKED_DOCS =
  'The recipe for a tool window docked in the right column (since 3.62; without block padding since 3.63). `lc-app-page asideFill` with `--lc-app-page-aside-padding-inline: 0px` and `--lc-app-page-aside-padding-block: 0px`: the window stands on the column\'s edges and reaches the viewport\'s bottom edge. The head pads itself 16 px (h2 „Support“ and a ghost `sm` button „Neue Unterhaltung“) on the column\'s tint (`background: var(--lc-sunken)`), so it meets the header\'s tinted column part in one colour; `lc-chat [framed]="false"` with `--lc-chat-messages-padding-inline: 16px` and `--lc-chat-input-area-padding: 16px` stands on `--lc-surface`. From 1024 px the shell keeps its header at the top (since 4.0), so the column stands directly below it at every scroll position, with no empty band above the window. At 1280 and 1440 px the head text, the first message and the composer all start 16 px from the column\'s inner edge; the keyboard order is unchanged.';

/** Since 3.62: the docked agent window at scroll 0. */
export const DockedAgentWindowDe: DockedWindowStory = {
  name: 'Docked Agent Window DE',
  args: { asidePaddingInline: '0px', asidePaddingBlock: '0px' },
  argTypes: { asidePaddingInline: asidePaddingArgType, asidePaddingBlock: asidePaddingBlockArgType },
  parameters: {
    controls: { include: ['asidePaddingInline', 'asidePaddingBlock'] },
    docs: { description: { story: DOCKED_DOCS + ' This story shows scroll 0; *Docked Agent Window Scrolled DE* shows scroll 600.' } },
  },
  // The docked agent window (since 3.62; since 3.63 with block padding 0, the head on
  // the column's tint).
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
    template: `
      <div lang="de">
        <lc-app-shell>${frameHeader}
          <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="true" asideLabelledBy="story-agent-window"
                       [style.--lc-app-page-aside-padding-inline]="asidePaddingInline"
                       [style.--lc-app-page-aside-padding-block]="asidePaddingBlock">
            <h1 style="margin: 0; font-size: 32px; color: var(--lc-ink);">Projektlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <div page-aside class="story-agent-head" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 16px 16px 8px; background: var(--lc-sunken);">
              <h2 id="story-agent-window" style="margin: 0; min-width: 0; font-size: 22px; color: var(--lc-ink);">Support</h2>
              <lc-button variant="ghost" size="sm">Neue Unterhaltung</lc-button>
            </div>
            <lc-chat page-aside title="Support" [showHeader]="false" [framed]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
                     attachAriaLabel="Datei anhängen" removeAttachmentAriaLabel="Entfernen:" stopAriaLabel="Antwort stoppen" streamingLabel="Antwort wird geschrieben …" sendDisabledLabel="Senden ist gerade nicht möglich"
                     style="--lc-chat-messages-padding-inline: 16px; --lc-chat-input-area-padding: 16px;" />
          </lc-app-page>
          <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
        </lc-app-shell>
      </div>`,
  }),
};

/** Since 3.63: the same window after the page scrolled 600 px. */
export const DockedAgentWindowScrolledDe: DockedWindowStory = {
  name: 'Docked Agent Window Scrolled DE',
  args: { asidePaddingInline: '0px', asidePaddingBlock: '0px' },
  argTypes: { asidePaddingInline: asidePaddingArgType, asidePaddingBlock: asidePaddingBlockArgType },
  parameters: {
    controls: { include: ['asidePaddingInline', 'asidePaddingBlock'] },
    docs: {
      description: {
        story:
          DOCKED_DOCS +
          ' This story scrolls the page to 600 px (from 1280 px): the header stays at the top, and the column sticks below it, reaching the bottom edge of the viewport.',
      },
    },
  },
  render: DockedAgentWindowDe.render,
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const doc = canvasElement.ownerDocument;
    (doc.scrollingElement ?? doc.documentElement).scrollTop = 600;
    await new Promise((resolve) => setTimeout(resolve, 200));
  },
};

/** Since 3.62: the right column's inline padding through the hook. */
export const AsidePaddingDe: AsidePaddingStory = {
  name: 'Aside Padding DE',
  args: { asidePaddingInline: '16px' },
  argTypes: { asidePaddingInline: asidePaddingArgType },
  parameters: {
    controls: { include: ['asidePaddingInline'] },
    docs: {
      description: {
        story:
          'Since 3.62: `--lc-app-page-aside-padding-inline: 16px` on `lc-app-page` with `asideFill`. Both inline paddings of the column are 16 px at 1280, 1440 and 1920 px; the block padding is as before. The full-width button „Neue Frage stellen“ sits on both inline edges of the content; its focus ring (2 px + 2 px offset) ends 12 px inside the scroll box, so it is not clipped, also in forced colours. Unset, the column keeps 40 px; below 1280 px it is hidden as before.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
    template: `
      <div lang="de">
        <lc-app-shell>${frameHeader}
          <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="true" asideLabelledBy="story-tools" [style.--lc-app-page-aside-padding-inline]="asidePaddingInline">
            <h1 style="margin: 0; font-size: 32px; color: var(--lc-ink);">Projektlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <h2 page-aside id="story-tools" style="margin: 0 0 16px; font-size: 22px; color: var(--lc-ink);">Werkzeuge</h2>
            <div page-aside style="margin: 0 0 16px;"><lc-button variant="primary" [fullWidth]="true" class="story-aside-edge-button">Neue Frage stellen</lc-button></div>
            <lc-chat page-aside title="Support" [showHeader]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
                     attachAriaLabel="Datei anhängen" removeAttachmentAriaLabel="Entfernen:" stopAriaLabel="Antwort stoppen" streamingLabel="Antwort wird geschrieben …" sendDisabledLabel="Senden ist gerade nicht möglich" />
          </lc-app-page>
          <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
        </lc-app-shell>
      </div>`,
  }),
};

/** Since 3.61: shows a toast on click, as a page would after an action. */
@Component({
  selector: 'lc-story-toast-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="btn btn-secondary btn-sm" (click)="show()">Hinweis zeigen</button>`,
})
class StoryToastButtonComponent {
  private readonly service = inject(ToastService);

  protected show(): void {
    this.service.show({ message: 'Lieferschein gespeichert.', tone: 'success', position: 'bottom-center', duration: 4000 });
  }
}

/** The frame of the bottom bar stories; `withNav` adds the floating bottom nav. */
const bottomBarTemplate = (withNav: boolean) => `
  <div lang="de">
    <lc-app-shell>
      <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Lieferscheine" titleTag="span" />
      <lc-app-page>
        <h1 style="margin: 0; font-size: 30px; line-height: 1.25; color: var(--lc-ink);">Import</h1>
        <lc-story-toast-button />
        ${placeholder('‹Seiteninhalt›', 900)}
        <p style="margin: 0; color: var(--lc-ink-2);">Letzte Zeile der Seite: bleibt über der Leiste lesbar.</p>
      </lc-app-page>
      <div shell-bottom-bar>
        <lc-alert tone="info" title="Import läuft" message="3 von 5 Lieferscheinen gelesen.">
          <lc-button slot="action" variant="outline" size="lg">Anzeigen</lc-button>
          <lc-button slot="action" variant="ghost" size="lg">Abbrechen</lc-button>
        </lc-alert>
      </div>${withNav ? `
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/" />` : ''}
    </lc-app-shell>
    <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />
  </div>`;

/** Since 3.61: a running import above the bottom nav on a phone. */
export const BottomBarDe: Story = {
  name: 'Bottom Bar DE',
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: `<div shell-bottom-bar>` with an `lc-alert` and its actions „Anzeigen“ and „Abbrechen“ stands 8 px above the floating bottom nav below 1024 px, 16 px from the sides, on `--lc-app-shell-bottom-bar-bg` with `--lc-app-shell-bottom-bar-radius`. The shell adds its measured height + 8 px to the bottom clearance, so the page\'s last line stays readable, and toasts („Hinweis zeigen“) end above the bar. Focus order: page, bar, nav. Hidden from 1024 px and in print; an empty element takes no space.',
      },
      story: { inline: false, height: '720px' },
    },
  },
  render: (args) => ({
    props: { ...args, bar: barDE },
    moduleMetadata: { imports: [StoryToastButtonComponent] },
    template: bottomBarTemplate(true),
  }),
};

/** Since 3.61: the bar without a bottom nav. */
export const BottomBarWithoutNavDe: Story = {
  name: 'Bottom Bar Without Nav DE',
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.61: the same bar on a page without a bottom nav: it stands 16 px above the safe-area inset, and the clearance is its height + 40 px + the inset.',
      },
      story: { inline: false, height: '720px' },
    },
  },
  render: (args) => ({
    props: { ...args },
    moduleMetadata: { imports: [StoryToastButtonComponent] },
    template: bottomBarTemplate(false),
  }),
};

// ── Since 3.65: the head of a desktop page (header, band, account menu) and page columns ──

/** The window is narrower than 1024 px, as a signal for `@if` in a template. */
const phoneWindow = (): Signal<boolean> => {
  const query = window.matchMedia('(max-width: 1023.98px)');
  const phone = signal(query.matches);
  query.addEventListener('change', (event) => phone.set(event.matches));
  return phone.asReadonly();
};

/** The nav width and side padding an app sets for its desktop pages (hooks only). */
const desktopHooks = `
    @media (min-width: 1024px) { .story-desktop lc-app-shell { --lc-app-shell-nav-width: 208px; --lc-app-page-padding-inline: 24px; --lc-app-page-padding-top: 24px; } }
    @media (min-width: 1280px) { .story-desktop lc-app-shell { --lc-app-shell-nav-width: 224px; --lc-app-page-padding-inline: 32px; } }
    @media (min-width: 1440px) { .story-desktop lc-app-shell { --lc-app-shell-nav-width: 240px; --lc-app-page-padding-inline: 40px; } }
    @media (min-width: 1680px) { .story-desktop lc-app-shell { --lc-app-shell-nav-width: 264px; --lc-app-page-padding-inline: 56px; } }`;

/**
 * A page without a header from 1024 px: `lc-header` on phones only, the nav at
 * full height with the brand. `shellAttrs` go onto `lc-app-shell`, `navSlot`
 * into `lc-sidenav`, `extra` before the bottom bar, `css` into the page's styles.
 */
const phoneHeaderShell = (page: string, { shellAttrs = '', navSlot = '', extra = '', css = '', wrapper = '', active = '/' } = {}) => `
  <div class="${wrapper}" lang="de">
    <lc-app-shell [navPlacement]="navPlacement"${shellAttrs}>
      @if (phone()) {
        <lc-header ${SAMPLE_MARK} shell-header size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="Farnholm" titleTag="span"
                   brandAriaLabel="Farnholm – Startseite" userMenuTrigger="avatar" userAvatarColor="member-1" userName="Marlene Lindqvist"
                   userMenuAriaLabel="Menü für Marlene Lindqvist" profileLabel="Einstellungen" logoutLabel="Abmelden" />
      }
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" variant="transparent"
                  brandName="Farnholm" brandLetter="F"
                  ariaLabel="Hauptnavigation" [items]="workspaceNav" activeRoute="${active}">${navSlot}</lc-sidenav>
      ${page}
      ${extra}<lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="workspaceBar" activeRoute="${active}" />
    </lc-app-shell>
  </div>${css ? `\n  <style>${css}\n  </style>` : ''}`;

const phoneHeaderProps = () => ({ phone: phoneWindow(), workspaceNav, workspaceBar: workspaceNav.slice(0, 5) });

/** Since 3.65 documented: no header row from 1024 px. */
export const HeaderOnPhonesOnly: Story = {
  name: 'Header On Phones Only',
  args: { navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'A header on phones only: `lc-header shell-header` stands in an `@if` that is true below 1024 px (here a signal from `matchMedia(\'(max-width: 1023.98px)\')`). From 1024 px nothing is projected, so the shell has no header row: the nav and the page start at the top of the window, and the toast offsets fall back to the safe-area inset. The brand is in the rail. Below 1024 px the header is there as always. In prerendered HTML the signal decides which form is in the page; start with the phone form when phones matter most.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...phoneHeaderProps() },
    template: phoneHeaderShell(`
      <lc-app-page paddingTop="md">
        <lc-page-header title="Übersicht" subtitle="Dienstag, 17. November" size="title-compact" [noPaddingX]="true" paddingTop="none" />
        ${placeholder('‹1›', 240)}
        ${placeholder('‹2›', 480)}
      </lc-app-page>`),
  }),
};

/** A full-height shell with the brand in the rail; the header keeps its logo below 1024 px. `headerAttrs` go onto `lc-header`. */
const railBrandShell = (headerAttrs = '') => `
  <div lang="de">
    <lc-app-shell [navPlacement]="navPlacement">
      <lc-header ${SAMPLE_MARK} shell-header variant="transparent" [sticky]="false" [showLogoOnDesktop]="false" title="Projektraum" titleTag="span"
                 subtitle="Team Dachgärten" brandAriaLabel="Farnholm – Startseite"${headerAttrs}
                 userMenuTrigger="avatar" userAvatarColor="member-1" userName="Marlene Lindqvist"
                 userMenuAriaLabel="Menü für Marlene Lindqvist" profileLabel="Einstellungen" logoutLabel="Abmelden" />
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" variant="transparent"
                  brandName="Farnholm" brandLetter="F"
                  ariaLabel="Hauptnavigation" [items]="workspaceNav" activeRoute="/" />
      <lc-app-page paddingTop="md">
        <lc-page-header title="Übersicht" subtitle="Dienstag, 17. November" size="title-compact" [noPaddingX]="true" paddingTop="none" />
        ${placeholder('‹1›', 240)}
        ${placeholder('‹2›', 480)}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="workspaceBar" activeRoute="/" />
    </lc-app-shell>
  </div>`;

/** Since 4.1: from 1024 px the brand stands in the rail only, on a phone in the header. */
export const HeaderLogoOnPhonesOnly: Story = {
  name: 'Header Logo On Phones Only',
  args: { navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `lc-header [showLogoOnDesktop]="false"` with `navPlacement="full-height"`. From 1024 px the rail shows the brand, and the header has no logo and no tab stop for it: its title starts at the header\'s padding. Below 1024 px, where the rail is not shown, the logo stands in the header as always. CSS only, so both forms hold in prerendered HTML and no `@if` on the width of the window is needed. To leave out the whole header row instead, see *Header On Phones Only*.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, workspaceNav, workspaceBar: workspaceNav.slice(0, 5) },
    template: railBrandShell(),
  }),
};

/** The links of the company's website, German. */
const websiteLinks = [
  { label: 'Fragen', href: '#fragen' },
  { label: "So funktioniert's", href: '#so-gehts' },
  { label: 'Für wen', href: '#fuer-wen' },
  { label: 'Vertrauen', href: '#vertrauen' },
  { label: 'Start', href: '#start' },
];

/** Since 4.1: the header's links at its end, beside a full-height rail. */
export const HeaderLinksAtTheEnd: StoryObj<AppShellComponent & { linksAlign: HeaderLinksAlign }> = {
  name: 'Header Links At The End',
  args: { navPlacement: 'full-height', linksAlign: 'end' },
  argTypes: {
    linksAlign: {
      control: 'inline-radio',
      options: ['start', 'end'],
      description: "Input of `lc-header`: from 1024 px its links stand after the title, or with `'end'` before the end group",
      table: { defaultValue: { summary: "'start'" } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: a header with links beside a full-height rail, with `linksAlign="end"` and `[showLogoOnDesktop]="false"`. The five website links stand one gap before the 36 px account button, in one 64 px row, also at 1024 px, where the header is 760 px wide beside the rail. An end group wider than 126 px would push the links onto a second row there, as with `linksAlign="start"`. The two navigations have names of their own (`navAriaLabel="Website"`). Below 1024 px the links have a row of their own under the brand.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, workspaceNav, workspaceBar: workspaceNav.slice(0, 5), websiteLinks },
    template: railBrandShell(' [linksAlign]="linksAlign" [navItems]="websiteLinks" navAriaLabel="Website"'),
  }),
};

const ACCOUNT_MENU_DE: MenuItem[] = [
  { id: 'profile', label: 'Mein Profil', icon: 'user' },
  { id: 'settings', label: 'Einstellungen', icon: 'cog-6-tooth', dividerAfter: true },
  { id: 'logout', label: 'Abmelden', icon: 'arrow-right-on-rectangle' },
];

/** Since 3.65: the account menu at the bottom of the rail. */
export const AccountMenuInTheRailDe: StoryObj<AppShellComponent & { menuOpen: boolean }> = {
  name: 'Account Menu In The Rail De',
  args: { navPlacement: 'full-height', menuOpen: false },
  argTypes: {
    menuOpen: {
      control: 'boolean',
      description: "Story control: the menu's `open`; the account button toggles it",
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `lc-sidenav`\'s `[sidenav-bottom]` slot with the account button, at the bottom edge of the full-height rail. It opens an `lc-menu position="top-left"` upwards. Give the menu the button as its `[anchor]`: it then opens in an overlay under `<body>`; without an anchor the panel would be cut off at the rail\'s edge. Escape and a choice close it, and the focus returns to the button. Below 1024 px the header\'s user menu has the same entries.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...phoneHeaderProps(), accountMenu: ACCOUNT_MENU_DE },
    moduleMetadata: { imports: [MenuComponent, IconComponent] },
    template: phoneHeaderShell(
      `
      <lc-app-page paddingTop="md">
        <lc-page-header title="Übersicht" subtitle="Dienstag, 17. November" size="title-compact" [noPaddingX]="true" paddingTop="none" />
        ${placeholder('‹1›', 240)}
        ${placeholder('‹2›', 480)}
      </lc-app-page>`,
      {
        navSlot: `
        <button sidenav-bottom #account type="button" class="story-account" aria-haspopup="menu" [attr.aria-expanded]="menuOpen"
                aria-label="Konto von Marlene Lindqvist" (click)="menuOpen = !menuOpen">
          <span class="story-account__avatar" data-initials="ML" aria-hidden="true"></span>
          <span class="story-account__name">Marlene Lindqvist</span>
          <lc-icon name="chevron-down" size="sm" [decorative]="true" />
        </button>
      `,
        extra: `<lc-menu [items]="accountMenu" [open]="menuOpen" [anchor]="account" position="top-left" ariaLabel="Konto" (closed)="menuOpen = false" />
      `,
        css: `
    .story-account { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 8px; border: 0; border-radius: var(--lc-radius-control); background: none; color: var(--lc-ink); font: inherit; font-size: var(--lc-font-size-sm); text-align: start; cursor: pointer; }
    .story-account:hover { background: var(--lc-hover); }
    .story-account:focus-visible { outline: 2px solid var(--lc-focus); outline-offset: 2px; }
    .story-account__avatar { flex: none; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; background: var(--lc-member-1); color: var(--lc-on-member); font-size: 11px; font-weight: 600; }
    .story-account__avatar::before { content: attr(data-initials); }
    .story-account__name { flex: 1; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`,
      },
    ),
  }),
};

type ColumnsStory = StoryObj<AppShellComponent & { columns: AppPageColumns }>;

const columnsArgTypes: ColumnsStory['argTypes'] = {
  columns: {
    control: 'inline-radio',
    options: ['main-side', 'list-detail', 'equal'],
    description:
      "`lc-app-page` input since 3.65: columns from 1024 px, for the children marked `page-column`. `'main-side'`: a flexible column and a side column; `'list-detail'`: a list and a flexible column; `'equal'`: equal columns. A third `page-column` adds a track",
    table: { defaultValue: { summary: 'undefined' } },
  },
};

const titledCard = (title: string, body: string) => `<lc-card title="${title}" [headingLevel]="2" variant="outlined">${body}</lc-card>`;

const columnsPage = (title: string, subtitle: string, body: string, css = '') =>
  phoneHeaderShell(
    `
      <lc-app-page [columns]="columns" contentMaxWidth="none">
        <lc-page-header title="${title}" subtitle="${subtitle}" size="title-compact" [noPaddingX]="true" paddingTop="none" />
        ${body}
      </lc-app-page>`,
    { css: desktopHooks + css, wrapper: 'story-desktop' },
  );

const projectRows = [
  { label: 'Dachgarten Morgenbucht', subtitle: 'Hotel Morgenbucht · fällig 18.12.2026' },
  { label: 'Innenhof Ostkai', subtitle: 'Kontorhaus Ostkai · fällig 31.03.2027' },
  { label: 'Gründach Halmgrund', subtitle: 'Wohnbau Halmgrund · fällig 11.12.2026' },
  { label: 'Terrasse Rotkessel', subtitle: 'Rösterei Rotkessel · fällig 15.04.2027' },
];

const taskRows = [
  { label: 'Hochbeete bestellen', subtitle: 'Ben Ito · In Arbeit' },
  { label: 'Beleuchtung auswählen', subtitle: 'Ben Ito · Offen' },
  { label: 'Pflanzplan abstimmen', subtitle: 'Aylin Demir · Erledigt' },
];

const columnsProps = () => ({
  ...phoneHeaderProps(),
  projectRows,
  taskRows,
  teamRows: [
    { label: 'Ben Ito', subtitle: 'Projektleiter' },
    { label: 'Aylin Demir', subtitle: 'Landschaftsarchitektin' },
    { label: 'Emil Sandoval', subtitle: 'Bewässerungstechniker' },
  ],
  budgetColumns: [
    // Sortable: the headers are the keyboard stops while the table scrolls.
    { key: 'name', label: 'Kostenstelle', sortable: true },
    { key: 'spent', label: 'Verbraucht', align: 'end' },
  ] as TableColumn[],
  budgetRows: [
    { name: '4711 Gartenpflege', spent: '12.480,00 €' },
    { name: '4712 Planung', spent: '18.720,00 €' },
    { name: 'Dachbegrünungskategorienverwaltungseinstellungen', spent: '1.240,50 €' },
  ],
});

/** Since 3.65: a flexible column and a side column. */
export const ColumnsMainSideDe: ColumnsStory = {
  name: 'Columns Main Side De',
  args: { navPlacement: 'full-height', columns: 'main-side' },
  argTypes: columnsArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `columns="main-side"`. The page header and the next-step card span the full width; two `<div page-column>` follow. With the app\'s hooks for the nav width (208 · 224 · 240 · 264 px) and the side padding (24 · 32 · 40 · 56 px) and `contentMaxWidth="none"` the columns are 474 + 280 px at 1024, 658 + 320 at 1280 and 762 + 344 at 1440 px. The tall card on the left doesn\'t move the cards on the right. The long word in the table breaks or scrolls inside its card. Below 1024 px everything stacks in DOM order with the page gap.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...columnsProps() },
    moduleMetadata: { imports: [CardComponent, NextStepCardComponent] },
    template: columnsPage(
      'Übersicht',
      'Dienstag, 17. November',
      `<lc-next-step-card layout="row" variant="soft" tone="primary" icon="clipboard-document-check" [headingLevel]="2" actionSize="lg"
                           title="3 Lieferscheine prüfen" message="Sie sind gestern von zwei Lieferanten gekommen." primaryLabel="Jetzt prüfen" />
        <div page-column>
          ${titledCard('Laufende Projekte', '<lc-list [items]="projectRows" [showDividers]="true" />' + placeholder('‹Eine hohe Karte›', 280))}
          ${titledCard('Kostenstellen', '<lc-table [columns]="budgetColumns" [data]="budgetRows" caption="Kostenstellen" [showCaption]="false" />')}
        </div>
        <div page-column>
          ${titledCard('Aufgaben', '<lc-list [items]="taskRows" [showDividers]="true" />')}
          ${titledCard('Team', '<lc-list [items]="teamRows" />')}
        </div>`,
    ),
  }),
};

/** Since 3.65: a list and a flexible column. */
export const ColumnsListDetailDe: ColumnsStory = {
  name: 'Columns List Detail De',
  args: { navPlacement: 'full-height', columns: 'list-detail' },
  argTypes: columnsArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `columns="list-detail"`. The list is 240 · 272 · 304 · 360 px wide from 1024 · 1280 · 1440 · 1920 px (`--lc-app-page-list-width`), the detail takes the rest: 706 px at 1280, 802 px at 1440. The columns are `<section page-column>` with their names, so they stay landmarks. A table in the detail doesn\'t widen the page: it scrolls in its own region.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...columnsProps() },
    moduleMetadata: { imports: [CardComponent] },
    template: columnsPage(
      'Kosten',
      'Monatsstand Oktober 2026',
      `<section page-column aria-label="Projekte">
          ${titledCard('Projekte', '<lc-list [items]="projectRows" [showDividers]="true" />')}
        </section>
        <section page-column aria-label="Dachgarten Morgenbucht">
          ${titledCard('Dachgarten Morgenbucht', '<lc-table [columns]="budgetColumns" [data]="budgetRows" caption="Kostenstellen" [showCaption]="false" />')}
          ${titledCard('Aufgaben', '<lc-list [items]="taskRows" [showDividers]="true" />')}
        </section>`,
    ),
  }),
};

/** Since 3.65: a third column, the detail beside the list and the table. */
export const ColumnsDetailOpenDe: ColumnsStory = {
  name: 'Columns Detail Open De',
  args: { navPlacement: 'full-height', columns: 'list-detail' },
  argTypes: columnsArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: a third `page-column` adds a track. `columns="list-detail"` with a detail open and `--lc-app-page-side-width` at 288 px (320 px from 1440): 272 · 404 · 288 px at 1280 and 304 · 468 · 320 px at 1440. At 1024 px the app stacks the columns with `--lc-app-page-columns: minmax(0, 1fr)`. No grid CSS in the app.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...columnsProps() },
    moduleMetadata: { imports: [CardComponent] },
    template: columnsPage(
      'Kosten',
      'Monatsstand Oktober 2026',
      `<section page-column aria-label="Projekte">
          ${titledCard('Projekte', '<lc-list [items]="projectRows" [showDividers]="true" />')}
        </section>
        <section page-column aria-label="Dachgarten Morgenbucht">
          ${titledCard('Dachgarten Morgenbucht', '<lc-table [columns]="budgetColumns" [data]="budgetRows" caption="Kostenstellen" [showCaption]="false" />')}
        </section>
        <section page-column aria-label="4712 Planung">
          ${titledCard('4712 Planung', '<lc-list [items]="taskRows" [showDividers]="true" />')}
        </section>`,
      `
    @media (min-width: 1024px) and (max-width: 1279.98px) { .story-desktop lc-app-page { --lc-app-page-columns: minmax(0, 1fr); } }
    @media (min-width: 1280px) { .story-desktop lc-app-page { --lc-app-page-side-width: 288px; } }
    @media (min-width: 1440px) { .story-desktop lc-app-page { --lc-app-page-side-width: 320px; } }`,
    ),
  }),
};

/** Since 3.65: equal columns. */
export const ColumnsEqualDe: ColumnsStory = {
  name: 'Columns Equal De',
  args: { navPlacement: 'full-height', columns: 'equal' },
  argTypes: columnsArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `columns="equal"`, for settings: 377 + 377 px at 1024, 489 + 489 px at 1280, 553 + 553 px at 1440. Here from 1680 px `--lc-app-page-columns: repeat(2, minmax(0, 640px))` stops the cards at 640 px. A child after the columns spans the full width again.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...columnsProps() },
    moduleMetadata: { imports: [CardComponent] },
    template: columnsPage(
      'Einstellungen',
      'Farnholm Projektraum',
      `<div page-column>
          ${titledCard('Team', '<lc-list [items]="teamRows" [showDividers]="true" />')}
          ${titledCard('Projektteammitgliederverwaltung', placeholder('‹Rollen›', 120))}
        </div>
        <div page-column>
          ${titledCard('Benachrichtigungen', placeholder('‹Schalter›', 320))}
        </div>
        ${placeholder('‹Volle Breite unter den Spalten›', 80)}`,
      `
    @media (min-width: 1680px) { .story-desktop lc-app-page { --lc-app-page-columns: repeat(2, minmax(0, 640px)); } }`,
    ),
  }),
};

/** Since 3.65: cards side by side in the first column, and three tracks on a wide window. */
export const ColumnsMainColumnsDe: ColumnsStory = {
  name: 'Columns Main Columns De',
  args: { navPlacement: 'full-height', columns: 'main-side' },
  argTypes: columnsArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: `--lc-app-page-main-columns: repeat(2, minmax(0, 1fr))` from 1680 px puts the cards of the first column side by side: with `--lc-app-page-side-width: 396px` that is 1fr · 1fr · 396 px, three tracks from two columns, and the DOM order stays the phone order. Below 1680 px the cards stand under each other. For a card that changes its place between two widths, move it in the template, not with `order`.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...columnsProps() },
    moduleMetadata: { imports: [CardComponent] },
    template: columnsPage(
      'Übersicht',
      'Dienstag, 17. November',
      `<div page-column>
          ${titledCard('Laufende Projekte', '<lc-list [items]="projectRows" [showDividers]="true" />')}
          ${titledCard('Kostenstellen', '<lc-table [columns]="budgetColumns" [data]="budgetRows" caption="Kostenstellen" [showCaption]="false" />')}
        </div>
        <div page-column>
          ${titledCard('Aufgaben', '<lc-list [items]="taskRows" [showDividers]="true" />')}
          ${titledCard('Team', '<lc-list [items]="teamRows" />')}
        </div>`,
      `
    @media (min-width: 1680px) { .story-desktop lc-app-page { --lc-app-page-side-width: 396px; --lc-app-page-main-columns: repeat(2, minmax(0, 1fr)); } }`,
    ),
  }),
};

// ── Since 3.65: a workspace menu that fits a 900 px high window ──────────────

/** 14 areas under five headings, in the display order of the sample page. */
const workspaceSections = (sections: { id: string; label: string; areas: [string, string, string][] }[]) =>
  sections.map(({ id, label, areas }, i) => ({
    id,
    label,
    icon: '',
    route: '',
    displayOrder: i + 1,
    isSection: true,
    children: areas.map(([route, icon, area], j) => ({ id: route, label: area, icon, route: `/${route}`, displayOrder: j + 1 })),
  }));

const WORKSPACE_MENU = workspaceSections([
  { id: 'planning', label: 'Planning', areas: [['projects', 'folder', 'Projects'], ['tasks', 'check-circle', 'Tasks'], ['calendar', 'calendar', 'Calendar']] },
  { id: 'admin', label: 'Administration', areas: [['invoices', 'wallet', 'Invoices'], ['cost-centres', 'chart-bar', 'Cost centres'], ['contracts', 'file-text', 'Contracts']] },
  { id: 'people', label: 'People', areas: [['team', 'users', 'Team'], ['timesheets', 'clock', 'Timesheets'], ['absences', 'sun', 'Absences']] },
  { id: 'purchasing', label: 'Purchasing', areas: [['orders', 'shopping-bag', 'Orders'], ['suppliers', 'link', 'Suppliers'], ['stock', 'clipboard', 'Stock']] },
  { id: 'system', label: 'System', areas: [['notifications', 'bell', 'Notifications'], ['settings', 'settings', 'Settings']] },
]);

const WORKSPACE_MENU_DE = workspaceSections([
  { id: 'planning', label: 'Planung', areas: [['projects', 'folder', 'Projekte'], ['tasks', 'check-circle', 'Aufgaben'], ['calendar', 'calendar', 'Kalender']] },
  { id: 'admin', label: 'Verwaltung', areas: [['invoices', 'wallet', 'Rechnungen'], ['cost-centres', 'chart-bar', 'Kostenstellen'], ['contracts', 'file-text', 'Verträge']] },
  { id: 'people', label: 'Personal', areas: [['team', 'users', 'Team'], ['timesheets', 'clock', 'Stundenzettel'], ['absences', 'sun', 'Abwesenheiten']] },
  { id: 'purchasing', label: 'Einkauf', areas: [['orders', 'shopping-bag', 'Bestellungen'], ['suppliers', 'link', 'Lieferanten'], ['stock', 'clipboard', 'Lagerbestand']] },
  { id: 'system', label: 'System', areas: [['notifications', 'bell', 'Benachrichtigungen'], ['settings', 'settings', 'Einstellungen']] },
]);

const ACCOUNT_MENU_EN: MenuItem[] = [
  { id: 'profile', label: 'My profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'cog-6-tooth', dividerAfter: true },
  { id: 'logout', label: 'Sign out', icon: 'arrow-right-on-rectangle' },
];

const accountCss = `
    .story-account { display: flex; align-items: center; gap: 12px; inline-size: 100%; min-block-size: 44px; padding: 8px; border: 0; border-radius: var(--lc-radius-control); background: none; color: inherit; font: inherit; font-size: var(--lc-font-size-sm); text-align: start; cursor: pointer; }
    .story-account:hover { background: var(--lc-hover); }
    .story-account:focus-visible { outline: 2px solid var(--lc-focus); outline-offset: 2px; }
    .story-account__avatar { flex: none; display: grid; place-items: center; inline-size: 28px; block-size: 28px; border-radius: 50%; background: var(--lc-member-1); color: var(--lc-on-member); font-size: 11px; font-weight: 600; }
    .story-account__avatar::before { content: attr(data-initials); }
    .story-account__name { flex: 1; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`;

const workspaceTemplate = (de: boolean) => `
  <div lang="${de ? 'de' : 'en'}">
    <lc-app-shell [navPlacement]="navPlacement">
      <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" itemSize="sm" [(collapsed)]="collapsed"
                  brandName="Farnholm" brandLetter="F" [showCollapseToggle]="true"
                  collapseAriaLabel="${de ? 'Navigation einklappen' : 'Collapse navigation'}" expandAriaLabel="${de ? 'Navigation ausklappen' : 'Expand navigation'}"
                  ariaLabel="${de ? 'Hauptnavigation' : 'Main navigation'}" [items]="areas" activeRoute="/projects">
        <button sidenav-bottom #account type="button" class="story-account" aria-haspopup="menu" [attr.aria-expanded]="menuOpen"
                aria-label="${de ? 'Konto von Marlene Lindqvist' : 'Account of Marlene Lindqvist'}" (click)="menuOpen = !menuOpen">
          <span class="story-account__avatar" data-initials="ML" aria-hidden="true"></span>
          <span class="story-account__name">Marlene Lindqvist</span>
          <lc-icon name="chevron-down" size="sm" [decorative]="true" />
        </button>
      </lc-sidenav>
      <lc-app-page paddingTop="md">
        <lc-page-header title="${de ? 'Projekte' : 'Projects'}" subtitle="${de ? 'Dienstag, 17. November' : 'Tuesday, 17 November'}" size="title-compact" [noPaddingX]="true" paddingTop="none" />
        ${placeholder('‹1›', 240)}
        ${placeholder('‹2›', 360)}
      </lc-app-page>
      <lc-menu [items]="accountMenu" [open]="menuOpen" [anchor]="account" position="top-left" ariaLabel="${de ? 'Konto' : 'Account'}" (closed)="menuOpen = false" />
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="${de ? 'Hauptnavigation' : 'Main navigation'}" [items]="bar" activeRoute="/projects" />
    </lc-app-shell>
  </div>
  <style>${accountCss}
  </style>`;

type WorkspaceMenuStory = StoryObj<AppShellComponent & { menuOpen: boolean; collapsed: boolean }>;

const workspaceArgTypes: WorkspaceMenuStory['argTypes'] = {
  menuOpen: {
    control: 'boolean',
    description: "Story control: the menu's `open`; the account button toggles it",
    table: { defaultValue: { summary: 'false' } },
  },
  collapsed: {
    control: 'boolean',
    description: "Story control: `collapsed` of `lc-sidenav`, the shell's nav column then is 66 px wide; the collapse button toggles it",
    table: { defaultValue: { summary: 'false' } },
  },
};

/** Since 3.65: 14 areas, five headings, the collapse button and the account button without scrolling at 1440 × 900. */
export const WorkspaceMenu: WorkspaceMenuStory = {
  name: 'Workspace Menu',
  args: { navPlacement: 'full-height', menuOpen: false, collapsed: false },
  argTypes: workspaceArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: a full-height rail with 14 areas under five headings, `itemSize="sm"`, the collapse button and an account button in `[sidenav-bottom]`. In a 1440 × 900 window with a mouse the whole menu is visible without scrolling: brand 64 px, items 708, the row of the collapse button 53, slot 61, with 14 px to spare; the last item ends at 764 px and the slot starts at 839. With the 44 px rows it would take 956 px for the items alone. A 15th area, a sixth heading or `[sidenav-top]` content scrolls there, above the slot. On a touch screen the rows stay 44 px and the items scroll. The account button opens an `lc-menu position="top-left"` with `[anchor]`. The tab order is brand, items, collapse button, account.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, areas: WORKSPACE_MENU, bar: WORKSPACE_MENU.flatMap((s) => s.children).slice(0, 5), accountMenu: ACCOUNT_MENU_EN },
    moduleMetadata: { imports: [MenuComponent, IconComponent] },
    template: workspaceTemplate(false),
  }),
};

/** Since 3.65: the same menu on the collapsed rail, German. */
export const WorkspaceMenuCollapsedDe: WorkspaceMenuStory = {
  name: 'Workspace Menu Collapsed De',
  args: { navPlacement: 'full-height', menuOpen: false, collapsed: true },
  argTypes: workspaceArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.65: the same menu on the 66 px rail: 36 px icon rows, the collapse button, and the account button at the bottom edge, where only its avatar shows. Its menu opens upwards beside the rail. The names of the icons show on hover and focus.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, areas: WORKSPACE_MENU_DE, bar: WORKSPACE_MENU_DE.flatMap((s) => s.children).slice(0, 5), accountMenu: ACCOUNT_MENU_DE },
    moduleMetadata: { imports: [MenuComponent, IconComponent] },
    template: workspaceTemplate(true),
  }),
};

// ── Since 4.1: a side navigation taller than the window beside a short page ──

/** 17 areas under six headings: taller than a window of 900 px. */
const LONG_MENU = [
  ...WORKSPACE_MENU,
  {
    id: 'sites', label: 'Building sites', icon: '', route: '', displayOrder: 6, isSection: true,
    children: [['visits', 'map-pin', 'Site visits'], ['deliveries', 'truck', 'Deliveries'], ['photos', 'photo', 'Photos']]
      .map(([route, icon, label], i) => ({ id: route, label, icon, route: `/${route}`, displayOrder: i + 1 })),
  },
];

const workspaceFooter = [
  { title: 'Workspace', links: [{ label: 'Handbook', href: '#handbook' }, { label: 'Keyboard shortcuts', href: '#shortcuts' }, { label: 'What is new', href: '#new' }] },
  { title: 'Help', links: [{ label: 'Questions and answers', href: '#answers' }, { label: 'Contact support', href: '#support' }, { label: 'System status', href: '#status' }] },
  { title: 'Legal', links: [{ label: 'Privacy', href: '#privacy' }, { label: 'Imprint', href: '#imprint' }, { label: 'Terms', href: '#terms' }] },
];

/** Since 4.1: the nav column keeps the height of the window beside a footer; without one the page doesn't scroll. */
export const LongNavWithFooter: StoryObj<AppShellComponent & { footer: boolean }> = {
  name: 'Long Nav With Footer',
  args: { footer: true },
  argTypes: {
    footer: { control: 'boolean', description: 'Story control: `lc-footer` in `[shell-footer]`', table: { defaultValue: { summary: 'true' } } },
  },
  parameters: {
    docs: {
      description: {
        story:
          'A side navigation in its default place, taller than a window of 900 px (17 areas under six headings), beside a short page. Since 4.1 the nav column is at most as high as the window below the header, and only the navigation scrolls in it; before, it made the page higher too. The footer belongs to the content column, beside the nav: the page scrolls as far as the footer needs, and the navigation keeps its place and its height. Without the footer (`footer`) the page is as high as the window and doesn\'t scroll. The column shows from 1024 px window width; below that the bottom bar takes its place.',
      },
    },
  },
  render: ({ footer }) => ({
    props: { areas: LONG_MENU, bar: LONG_MENU.flatMap((s) => s.children).slice(0, 5), workspaceFooter },
    template: `
      <lc-app-shell>
        <lc-header shell-header ${SAMPLE_MARK} [sticky]="false" title="Farnholm Workspace" titleTag="span" brandAriaLabel="Farnholm Workspace – home" [showUserMenu]="false" />
        <lc-sidenav shell-nav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0" ariaLabel="Main navigation" [items]="areas" activeRoute="/projects" />
        <lc-app-page paddingX="header" contentMaxWidth="none">
          <h1 style="margin: 0; color: var(--lc-ink);">Projects</h1>
          <p style="margin: 0; color: var(--lc-ink-2);">Three projects are running, two site visits are planned for this week.</p>
        </lc-app-page>
        ${footer ? '<lc-footer shell-footer [sections]="workspaceFooter" copyright="© 2026 Farnholm" />' : ''}
        <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Main navigation" [items]="bar" activeRoute="/projects" />
      </lc-app-shell>`,
  }),
};
