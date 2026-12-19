import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, inject, input, type OnDestroy, type OnInit } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { AppPageComponent } from './app-page.component';
import type { AppPageContentWidth, AppPagePaddingTop, AppPagePaddingX } from './app-page.component';
import { ToastOutletComponent } from '../toast/toast-outlet.component';
import { ToastService, type ToastConfig } from '../toast/toast.service';
import { TableComponent, type TableColumn } from '../table/table.component';
import { HeaderComponent } from '../header/header.component';
import { PageHeaderComponent } from '../page-header/page-header.component';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { SidenavPlaceholderComponent } from '../sidenav-placeholder/sidenav-placeholder.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { AvatarGroupComponent } from '../avatar-group/avatar-group.component';
import { ListComponent } from '../list/list.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { FooterComponent } from '../footer/footer.component';
import { CharacterComponent } from '../character/character.component';
import { StatTrendComponent } from '../stat-trend/stat-trend.component';
import { CardComponent } from '../card/card.component';
import { ChatComponent, type ChatMessage } from '../chat/chat.component';
import { ButtonComponent } from '../button/button.component';

const nav = [
  { id: 'today', icon: 'sun', label: 'Heute', route: '/', displayOrder: 1 },
  { id: 'household', icon: 'home', label: 'Haushalt', route: '/household', displayOrder: 2 },
];

const members = [
  { label: 'Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau', subtitle: 'Mitglied seit 12. Okt. 2026', avatar: 'JA', avatarColor: 'member-1' as const },
  { label: 'Tom Ek', subtitle: 'Mitglied seit 12. Okt. 2026', avatar: 'TE', avatarColor: 'member-2' as const },
];

/**
 * Story helper (3.28, AS-34): shows `toasts` through `ToastService` when it is
 * created, the way a page calls it, and closes them when it goes.
 */
@Component({
  selector: 'lc-story-toasts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
class StoryToastsComponent implements OnInit, OnDestroy {
  readonly toasts = input<ToastConfig[]>([]);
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
  `<div ${attrs}style="min-height: ${height}px; box-sizing: border-box; border: 1.5px dashed var(--color-border); border-radius: 12px;
              display: flex; align-items: center; justify-content: center; padding: 16px; text-align: center;
              font-size: ${fontSize}; color: var(--color-text-tertiary);">${text}</div>`;

/**
 * Today in the "Weite" frame: every slot of the shell and the page's right
 * column. `figure` goes into the shell's figure slot (3.9; empty: as before),
 * `shellAttrs` onto `lc-app-shell`, `footer` before the bar, `headerAttrs`
 * onto `lc-header` and `navAttrs` onto `lc-sidenav` (3.14; empty: as before),
 * `pageAttrs` onto `lc-app-page` (3.28; empty: as before).
 */
const today = (figure = '', shellAttrs = '', footer = '', headerAttrs = '', navAttrs = '', pageAttrs = '') => `
  <lc-app-shell [horizon]="horizon"${shellAttrs}>
    <lc-header shell-header variant="transparent" [sticky]="false"${headerAttrs} title="Produkt" titleTag="span"
               subtitle="Unser Haushalt" homeAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               userEmail="johanna.apfelbaum-kieselbacher@example.org"
               userMenuAriaLabel="Menü für Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               profileLabel="Einstellungen" logoutLabel="Abmelden" menuSize="md" />
    <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                variant="transparent"${navAttrs} ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
    <lc-app-page asideLabelledby="story-members"${pageAttrs}>
      <div>
        <p style="margin: 0 0 12px; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--color-overline, var(--color-link));">Donnerstag, 15. Oktober</p>
        <h1 style="margin: 0; font-size: 40px; line-height: 1.05; letter-spacing: -0.035em; color: var(--color-text-primary);">Guten Abend, Johanna</h1>
      </div>
      <div class="story-member-row">
        <lc-avatar-group [avatars]="memberAvatars" size="sm" [ring]="true" overlap="4px" />
      </div>
      ${placeholder('‹Der eine nächste Schritt›', 140)}
      ${placeholder('‹Seiteninhalt›', 120)}
      <section page-aside>
        <h2 id="story-members" style="margin: 0 0 16px; font-size: 22px; color: var(--color-text-primary);">Mitglieder</h2>
        <lc-list [items]="members" size="lg" [showDividers]="true" />
      </section>
    </lc-app-page>
    ${figure}${footer}<lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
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
        AvatarGroupComponent, ListComponent, SkeletonComponent, FooterComponent, CharacterComponent,
        PageHeaderComponent, ToastOutletComponent, StoryToastsComponent, TableComponent,
      ],
    }),
  ],
  argTypes: {
    horizon: {
      control: 'boolean',
      description:
        'Close the page with the "Weite" horizon (`.lc-horizon`): full width below the side navigation and the page, filling the rest of the screen; the footer (in a row of its own, which adds to the land) and the floating bar rest on its land, and `[shell-horizon-figure]` stands on its line',
      table: { defaultValue: { summary: 'false' } },
    },
    navPlacement: {
      control: 'inline-radio',
      options: ['below-header', 'full-height'],
      description:
        "Where the side navigation sits from 1024 px. `'below-header'`: the header spans the full width and the nav starts below it. `'full-height'`: the nav runs from the top to the bottom of the viewport (sticky, 100dvh), with the header beside it. Below 1024 px both render the same. The DOM and tab order don't change (header, nav, page). `'full-height'` expects a brand block at the top of the rail (`lc-sidenav brandName` or `showLogo`, with a `logoSize` that matches the header's `size`, e.g. both `md`: 64 px) and the header's `showLogo` off",
      table: { defaultValue: { summary: "'below-header'" } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The frame of an app: header, side navigation, page, bottom bar, footer and the horizon, phone first, with the **document** scrolling (no inner scroll container), so the iOS status-bar tap, address-bar collapse and pull-to-refresh keep working. For a full-height page that scrolls inside (a chat), put an \`lc-page-layout fill="parent"\` in the page.

**\`lc-app-shell\` slots:**
| Slot | Below 1024 px | From 1024 px |
|---|---|---|
| \`[shell-header]\` | in the flow, scrolls away; top and side safe-area insets | the same, across the full width |
| \`[shell-nav]\` | hidden | a docked column, 240 px (248 from 1440, 280 from 1920; \`--lc-app-shell-nav-width\`), sticky once the header is gone. Use \`lc-sidenav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"\` |
| default | the page | the page, up to the window's right edge |
| \`[shell-bottom-nav]\` | \`lc-bottom-nav\` (fixed); the shell keeps the bar's real height free at the end: 112 px + the inset, more when the bar grows with the text size (\`--lc-app-shell-bottom-clearance\`) | hidden |
| \`[shell-bottom-bar]\` (3.61) | a bar above the bottom nav, e.g. an \`lc-alert\` with the actions of a running task: fixed, 8 px above the shown nav (16 px above the inset without one), 16 px from the sides, on \`--lc-app-shell-bottom-bar-bg\` (\`var(--color-surface)\`) with \`--lc-app-shell-bottom-bar-radius\` (\`var(--border-radius-md)\`); its height + 8 px is added to the bottom clearance and toasts stay above it; focus order: the bar, then the nav. An empty element takes no space | hidden |
| \`[shell-footer]\` | after the page; with \`horizon\` in a row of its own below it, in the land's colour (\`--color-land-3\`), so the land grows by the footer's height (3.9) | the same |
| \`[shell-horizon-figure]\` | with \`horizon\`: Edu (\`lc-character\`, \`<img alt="">\`, \`<picture>\` or an inline \`<svg>\`) on the line, left of the sun, as a direct child of \`.lc-horizon\`; 64 px (3.9) | 96 px, 128 px from 1920 px |

Input \`navPlacement="full-height"\` (3.14) runs the \`[shell-nav]\` column from the top to the bottom of the viewport (sticky, \`100dvh\`) with the header beside it, from 1024 px; below 1024 px it renders like the default \`'below-header'\`. The DOM and tab order stay header → nav → page → footer, so the header's controls come before a brand at the top of the nav (banner, navigation, content). Put that brand block at the top of the rail (\`lc-sidenav brandName\` or \`showLogo\`, with a \`logoSize\` that matches the header's \`size\`, e.g. both \`md\`: 64 px) and turn the header's \`showLogo\` off. The land and the footer run under the nav; the footer's content starts at the nav width. An empty \`[shell-nav]\` keeps one column.

**CSS hooks** (set them on \`lc-app-shell\` or any ancestor):
| Hook | Default | What |
|---|---|---|
| \`--lc-app-shell-nav-width\` | \`240px\` (\`248px\` from 1440, \`280px\` from 1920) | the nav column from 1024 px |
| \`--lc-app-shell-bottom-clearance\` | the bar's height + 40 px + the inset, at least \`112px\` + the inset | the space kept free for the bottom bar below 1024 px |
| \`--lc-app-shell-bg\` | \`var(--color-background)\` | the page colour behind everything (the sky) |
| \`--lc-app-shell-bg-image\` | \`var(--app-background-image, none)\` | a layer over the page colour, e.g. a tint: \`linear-gradient(to bottom, var(--color-land-1), var(--color-land-2), var(--color-land-3))\`. The horizon's land still paints over it |

**Print** (3.50): the page prints as content only. \`lc-header\`, \`lc-sidenav\` and \`lc-bottom-nav\` are not printed, and in \`@media print\` the shell keeps no bottom clearance (\`--lc-app-shell-bottom-clearance\` falls back to 0), no sky image (\`--lc-app-shell-bg-image\` falls back to \`none\`) and no screen height (\`min-height: 0\`); a hook an app sets still wins. On screen nothing changes (*Print* story).

Input \`horizon\` closes the page with the horizon block (\`.lc-horizon\`, from the kit's styles). Its land is 112 px on a phone (more under a bar taller than 72 px, by the difference: 3.10.1, AS-31) and 72 · 80 · 96 · 128 px from 1024 · 1280 · 1440 · 1920 px (3.9, LK-12; \`--lc-horizon-land\`). With a \`[shell-footer]\` the footer's height is added below that, so a page with a footer needs no override: \`--lc-horizon-land\` is the land above the footer. The horizon is \`aria-hidden\` (decoration): a figure in it gets \`alt=""\` and nothing focusable; the footer is outside it and stays reachable.

**\`lc-app-page\`** — the page inside the shell: \`<main [id]="mainId">\` (default \`main\`) with the content as a column (24 px apart, 40 px from 1024 px), centred and at most \`contentMaxWidth\` wide (880 px; side padding 24 · 32 · 48 · 56 · 72 · 96 px). \`[page-aside]\` is the right column: an \`<aside>\` after \`<main>\`, docked to the window's right edge from 1280 px (360 · 400 · 460 px; \`--lc-app-page-aside-width\`) with a fading tint and hairline that start behind the header (set a changed \`--lc-app-page-aside-width\` on the shell, so both parts line up), hidden below 1280 px (show a narrow equivalent inside main). It renders only with \`asideLabelledby\` or \`asideAriaLabel\`.

Input \`asideFill\` (3.61, default \`false\`) keeps the named right column in view from 1280 px: it sticks below the shell's header (\`--lc-app-page-aside-top\`, default the measured header height, \`0px\` before JavaScript or outside the shell; set it for prerendered pages with a fixed header), is as high as the rest of the viewport and scrolls on its own; its last child takes the free height, so a projected \`<lc-chat page-aside>\` keeps its input at the bottom (*Aside Fill With Chat DE*). 3.63: under a header that scrolls away the column follows the header's visible bottom (directly below it at the top, at 0 once it is gone), and \`--lc-app-page-aside-padding-block\` sets its block padding (*Docked Agent Window DE*, *… Scrolled DE*). Name, tint and hairline stay; CSS only.

Inputs \`reserveAside\` and \`contentWidth\` (3.28) keep one frame on every page from 1280 px. \`reserveAside\` (default \`false\`) keeps the right column, with its width, tint and hairline, on a page that has nothing to put there: an empty \`<div aria-hidden="true">\` with no role, no name and no content, so the page's \`main\` and content sit exactly where they sit on a page with a named aside (AS-35). A named aside wins. \`contentWidth="wide"\` (default \`'default'\`; type \`AppPageContentWidth\`) lays the page out like a page with a right column, leaves the column empty and untinted, and lets children marked \`[page-wide]\` (e.g. a table's wrapper) run over it, up to 928 px of content (or \`contentMaxWidth\` when it is not \`880px\`; \`none\` means the whole column). The other children, such as the page header and the next-step card, keep the standard column, so the title doesn't move between pages (AS-36). With a named aside, \`'wide'\` has no effect: the content stays in the standard column and the aside keeps its content and tint. Below 1280 px both inputs change nothing.

Inputs \`paddingX\` and \`paddingTop\` (3.15) line a page up with the header. \`paddingX="header"\` takes \`lc-header\`'s padding (16 px up to 768 px, 24 px above), so the content starts at the header title's x and ends at the user menu's right edge; combine it with \`contentMaxWidth="none"\` (or a page narrower than the cap), because centred content doesn't align. \`paddingTop\` sets the space above the content: \`'none'\` 0, \`'sm'\` 8 px, \`'md'\` 16 px at every width; with \`lc-page-header paddingTop="none"\` the \`h1\` sits 16 px below the header. Both default to \`'default'\` (the steps above).

**\`lc-app-page\` CSS hooks** (set them on \`lc-app-page\` or any ancestor; each wins over the inputs and holds one value at every width):
| Hook | Default | What |
|---|---|---|
| \`--lc-app-page-padding-x\` | \`paddingX\`: 24 · 32 · 48 · 56 · 72 · 96 px, or the header's 16 / 24 px | the side padding of \`<main>\` |
| \`--lc-app-page-padding-top\` | \`paddingTop\`: 24 · 32 · 48 · 56 · 72 · 112 px, or 0 / 8 / 16 px | the space above the content |
| \`--lc-app-page-gap\` | \`24px\` (\`40px\` from 1024) | the space between the content's children |
| \`--lc-app-page-aside-width\` | \`360px\` (\`400px\` from 1440, \`460px\` from 1920) | the right column |

For a value per breakpoint, set the hook inside your own media query (story *Page Padding Per Breakpoint*). A fixed 16 / 32 px does **not** line up with the header, which pads 16 / 24 px: at 1280 px the \`h1\` would start 8 px right of the header title. Use \`paddingX="header"\` for alignment and the hook for any other value.

\`\`\`css
lc-app-page { --lc-app-page-padding-x: 16px; }
@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-x: 32px; } }
\`\`\`

**Toasts in the shell** (3.28, AS-34): \`lc-app-shell\` tells \`lc-toast-outlet\` where its header ends and where the shown bar starts, also when the app renders the outlet after \`</lc-app-shell>\`. The \`top-*\` stacks start below the header and the \`bottom-*\` stacks end 16 px above the floating bar (the stack's padding); from 1024 px, where the bar is hidden, above the safe-area inset. A stack taller than the space between them scrolls (200 % text). In the shell, prefer the \`bottom-*\` positions: a top toast can still cover a page title placed right under the header. Outside a shell, and in prerendered HTML, the offsets are \`0px\`, as before.

| Hook (on \`lc-toast-outlet\` or any ancestor, e.g. \`:root\`) | Default | What |
|---|---|---|
| \`--lc-toast-outlet-offset-top\` | \`0px\`; in the shell: the header's bottom edge (or \`env(safe-area-inset-top, 0px)\` without a header) | the space kept free above the \`top-*\` stacks; wins over the shell's value |
| \`--lc-toast-outlet-offset-bottom\` | \`0px\`; in the shell: the shown bar's top edge from the viewport's bottom (or \`env(safe-area-inset-bottom, 0px)\` without a bar) | the space kept free below the \`bottom-*\` stacks; wins over the shell's value |

\`busy\` marks the page as loading: \`aria-busy="true"\` on its \`<main>\` while \`true\`, no attribute while \`false\` (default). Set it while a skeleton stands in for the content. Screen readers may hold back changes inside a busy region until it clears, so a loading message that must be heard belongs outside \`<main>\` (for example a \`.sr-only\` \`role="status"\` next to the page, in the shell's default slot) or is static text such as a \`.sr-only\` line inside the page, read when reached. No visual change (3.5, AS-12).

Needs \`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\`. Breakpoints are CSS media queries, so the layout holds before JavaScript (SSR, prerendering).
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<AppShellComponent>;

/** Today on a desktop: transparent header, side navigation on the page, centred content, the members column docked right, the horizon. */
export const TodayDesktop: Story = {
  name: 'Today (desktop, right column, horizon)',
  args: { horizon: true },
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

/** The same page on a phone: no side navigation, the member row inside main, the floating bar resting on the horizon's land. */
export const TodayPhone: Story = {
  name: 'Today (phone, floating bar)',
  args: { horizon: true },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: 'Open the story in the canvas (mobile viewport): the layout follows the viewport, so in the docs page it renders at the page width.',
      },
    },
  },
  render: TodayDesktop.render,
};

/** A content page without the horizon and without a right column (Household, Settings): plain sky, the bar's height kept free. */
export const ContentPage: Story = {
  name: 'Content page (no horizon, no right column)',
  args: { horizon: false },
  render: (args) => ({
    props: { ...args, nav },
    template: `
      <lc-app-shell [horizon]="horizon">
        <lc-header shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
                   subtitle="Familie Apfelbaum-Kieselbacher-Morgentau und Freunde" userMenuTrigger="avatar"
                   userAvatarColor="member-2" userName="Tom Ek" userMenuAriaLabel="Menü für Tom Ek" />
        <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                    variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/household" />
        <lc-app-page contentMaxWidth="672px">
          <h1 style="margin: 0; font-size: 32px; color: var(--color-text-primary);">Haushalt</h1>
          ${placeholder('‹Der eine nächste Schritt›', 140)}
          ${placeholder('‹Mitglieder, Einladung›', 480)}
        </lc-app-page>
        <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/household" />
      </lc-app-shell>`,
  }),
};

/** 3.50 (request 071, finance-intelligence app-shell row 1): what the shell prints. */
export const Print: Story = {
  name: 'Print',
  args: { horizon: false },
  parameters: {
    docs: {
      description: {
        story:
          '3.50 (finance-intelligence app-shell-2026-11-20 row 1): the page prints as content only, on screen nothing changes. In `@media print` `lc-header` is not printed (`display: none`), like `lc-sidenav` and `lc-bottom-nav` already were, and `lc-app-shell` keeps no bottom clearance (`--lc-app-shell-bottom-clearance` falls back to 0, about 112 px on screen below 1024 px), no sky image (`--lc-app-shell-bg-image` falls back to `none`) and no screen height (`min-height: 0`), so a monthly report fits one A4 sheet. From 1024 px (A4 landscape is about 1046 px) the shell keeps no nav column either, also with `navPlacement="full-height"`: one column, the page starts at the left edge at the full width. A hook an app sets for print still wins. Try it with the browser\'s print preview (or DevTools → Rendering → emulate CSS media type `print`). The screen view is the content page.',
      },
    },
  },
  render: ContentPage.render,
};

/** The skeleton life-os shows while Today loads (board t08), inside a busy page. */
const todayLoadingTemplate = `
  <lc-app-shell [horizon]="horizon">
    <lc-header shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Unser Haushalt" homeAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               userMenuAriaLabel="Menü für Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau" />
    <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
    <lc-app-page [busy]="busy">
      <p class="sr-only">Heute wird geladen …</p>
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
    .story-skeleton-avatars .lc-skeleton { box-shadow: 0 0 0 3px var(--color-background); }
    .story-skeleton-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  </style>`;

/**
 * Today while it loads: the page is busy (`aria-busy="true"` on `<main>`) and a
 * skeleton stands in for the content; the member row shows at every width and
 * there is no right column yet.
 */
export const TodayLoading: StoryObj<AppShellComponent & { busy: boolean }> = {
  name: 'Today (loading, busy page)',
  args: { horizon: true, busy: true },
  argTypes: {
    busy: {
      control: 'boolean',
      description:
        'Marks the page as loading: `aria-busy="true"` on its `<main>` while `true`, no attribute while `false`. Set it while a skeleton stands in for the content.',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          '`lc-app-page [busy]="true"` sets `aria-busy="true"` on the page\'s `<main>`; `false` removes the attribute. Screen readers may hold back what changes inside a busy region until it clears, so the loading text here is static `.sr-only` text inside the page (read when reached). A status that must be announced belongs outside `<main>`, e.g. a `.sr-only` `role="status"` next to `lc-app-page` in the shell. Toggling `busy` changes no pixel.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav },
    template: todayLoadingTemplate,
  }),
};

/**
 * Today with the side navigation loaded lazily (3.6, AS-18): `@defer` around
 * `lc-sidenav` with `lc-sidenav-placeholder` as its placeholder, in a
 * `<div shell-nav>`. An app uses `on viewport` (the column is hidden below
 * 1024 px, so a phone never loads the sidenav); the story waits 1.5 s
 * (`on timer`) so both states can be seen and measured.
 */
const lazyNavTemplate = `
  <lc-app-shell [horizon]="horizon" [attr.lang]="lang">
    <lc-header shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Unser Haushalt" homeAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1" userName="Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               userMenuAriaLabel="Menü für Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau" />
    <div shell-nav>
      @defer (on timer(1500ms)) {
        <lc-sidenav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                    variant="transparent" ariaLabel="Hauptnavigation" [items]="lazyNav" activeRoute="/" />
      } @placeholder {
        <lc-sidenav-placeholder [isOpen]="true" width="100%" variant="transparent" [items]="lazyNav" activeRoute="/" />
      }
    </div>
    <lc-app-page>
      <div>
        <p style="margin: 0 0 12px; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--color-overline, var(--color-link));">Donnerstag, 15. Oktober</p>
        <h1 style="margin: 0; font-size: 40px; line-height: 1.05; letter-spacing: -0.035em; color: var(--color-text-primary);">Guten Abend, Johanna</h1>
      </div>
      ${placeholder('‹Der eine nächste Schritt›', 140)}
      ${placeholder('‹Seiteninhalt›', 120)}
    </lc-app-page>
    <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="lazyNav" activeRoute="/" />
  </lc-app-shell>`;

const lazyNav = (labels: { today: string; household: string; settings: string }) => [
  { id: 'today', icon: 'sun', label: labels.today, route: '/', displayOrder: 1 },
  { id: 'household', icon: 'home', label: labels.household, route: '/household', displayOrder: 2 },
  { id: 'settings', icon: 'settings', label: labels.settings, route: '/settings', displayOrder: 3 },
];

const EN = { today: 'Today', household: 'Household overview', settings: 'Notification settings' };
// 3.62 (086 §11): soft hyphens at the joints of the long compounds.
const DE = { today: 'Heute', household: 'Haushalts\u00ADübersicht', settings: 'Benachrichtigungs\u00ADeinstellungen' };

export const LazySideNavigation: Story = {
  name: 'Lazy side navigation',
  args: { horizon: true },
  parameters: {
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
 * The same with long German labels (`lang="de"` on the shell): they end with an
 * ellipsis at 1024 px, as before (AC-11). Long compounds carry a soft hyphen at
 * the joint; browsers hyphenate only words in their dictionary.
 */
export const LazySideNavigationGerman: Story = {
  name: 'Lazy side navigation (German)',
  args: { horizon: true },
  render: (args) => ({ props: { ...args, lang: 'de', lazyNav: lazyNav(DE) }, template: lazyNavTemplate }),
};

/**
 * 3.9 (LK-12, AS-29): a public sign-in page with the horizon, Edu on its line
 * and the compact footer in its own row below the land: the land grows by the
 * footer's height, with no `--lc-horizon-land` override. The figure's file
 * follows the toolbar theme.
 */
export const FooterOnTheHorizon: Story = {
  name: 'Footer on the horizon (3.9)',
  args: { horizon: true },
  parameters: {
    docs: {
      description: {
        story:
          'No side navigation and no bottom bar (a public frame). `<img shell-horizon-figure alt="">` stands on the line; `lc-footer shell-footer [compact]="true"` takes the last row, painted in `--color-land-3`, so the land reads as the horizon\'s 112 · 72 · 80 px (360 · 1024 · 1280) plus the footer. At 360 px the footer wraps to two rows and the land grows with it.',
      },
    },
  },
  render: (args, { globals }) => ({
    props: { ...args, figureSrc: `/assets/character/hello-${globals['theme'] === 'light' ? 'light' : 'dark'}.svg` },
    template: `
      <lc-app-shell [horizon]="horizon">
        <lc-header shell-header variant="transparent" [sticky]="false" title="LifeCorner" titleTag="span"
                   homeAriaLabel="LifeCorner – home" [showUserMenu]="false" />
        <lc-app-page contentMaxWidth="400px">
          <h1 class="lc-auth-title" style="margin: 0;">Sign in</h1>
          ${placeholder('‹Sign-in form›', 160)}
        </lc-app-page>
        <img shell-horizon-figure [src]="figureSrc" alt="" width="64" height="64" />
        <lc-footer shell-footer variant="default" [compact]="true" [showBorder]="false" copyright="© 2026 LifeCorner">
          <a lcButton variant="link" size="lg" href="#privacy">Privacy policy</a>
          <a lcButton variant="link" size="lg" href="#legal">Legal notice</a>
        </lc-footer>
      </lc-app-shell>`,
  }),
};

/**
 * 3.9 (AS-29): Today with Edu (`comforts`) on the shell's horizon and no
 * footer: the land keeps its default height.
 */
export const FigureOnTheHorizon: Story = {
  name: 'Figure on the horizon (3.9)',
  args: { horizon: true },
  parameters: {
    docs: {
      description: {
        story:
          '`<lc-character shell-horizon-figure pose="comforts" />` in the shell: projected as a direct child of `.lc-horizon`, sized by the horizon (64 px, 96 px from 1024 px, 128 px from 1920 px) and placed left of the sun with his feet on the line. Without a footer the land is the default (112 · 72 · 80 px at 360 · 1024 · 1280).',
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
    template: today('<lc-character shell-horizon-figure pose="comforts" />\n    '),
  }),
};

/** The documented tint of `--lc-app-shell-bg-image` (3.14): the land's colours, top to bottom. */
const landTint = 'linear-gradient(to bottom, var(--color-land-1), var(--color-land-2), var(--color-land-3))';

/** Finance Intelligence's destinations (request 019), German. */
const fiNav = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  { id: 'costs', icon: 'banknotes', label: 'Kosten', route: '/kosten', displayOrder: 2 },
  { id: 'budgets', icon: 'calculator', label: 'Budgets', route: '/budgets', displayOrder: 3 },
  { id: 'contracts', icon: 'document-text', label: 'Verträge', route: '/vertraege', displayOrder: 4 },
  { id: 'reports', icon: 'chart-pie', label: 'Berichte', route: '/berichte', displayOrder: 5 },
  { id: 'settings', icon: 'cog-6-tooth', label: 'Einstellungen', route: '/einstellungen', displayOrder: 6 },
];

/** German words of lc-stat-trend's sentiment text. */
const statTrendDe = { up: 'gestiegen', down: 'gesunken', unchanged: 'unverändert', positive: 'günstig', negative: 'ungünstig', neutral: 'neutral' };

/** A white elevated card on the tint. */
const fiCard = (body: string) => `<lc-card variant="elevated" padding="md" borderRadius="md">${body}</lc-card>`;

/**
 * Sidebar-first (3.14, request 019): `navPlacement="full-height"` with a petrol
 * `lc-sidenav theme="dark"` (the sidenav hooks, set by the app on
 * `.fi-shell lc-sidenav`), the text brand at the top, the land tint on the
 * shell and white elevated cards.
 */
const fullHeightTemplate = `
  <div class="fi-shell" lang="de">
    <a class="skip-to-content" href="#main">Zum Inhalt springen</a>
    <lc-app-shell [horizon]="horizon" [navPlacement]="navPlacement" [style.--lc-app-shell-bg-image]="landTint">
      <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Übersicht" titleTag="span"
                 userMenuTrigger="avatar" userAvatarColor="member-2" userName="Tom Ek" userEmail="tom.ek@example.org"
                 userMenuAriaLabel="Menü für Tom Ek" profileLabel="Einstellungen" logoutLabel="Abmelden" />
      <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0" theme="dark"
                  brandName="Finance Intelligence" brandIcon="presentation-chart-line" brandAriaLabel="Finance Intelligence – Startseite"
                  [showCollapseToggle]="true" collapseAriaLabel="Navigation nach links einklappen" expandAriaLabel="Navigation ausklappen"
                  ariaLabel="Hauptnavigation" [items]="fiNav" activeRoute="/" />
      <lc-app-page>
        <div>
          <p style="margin: 0 0 12px; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--color-overline, var(--color-link));">IT-Finanzcontrolling</p>
          <h1 style="margin: 0; font-size: 32px; line-height: 1.1; color: var(--color-text-primary);">Oktober 2026</h1>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
          ${fiCard('<lc-stat-trend label="Kosten (Monat)" value="48,2 Mio. €" change="+3,1 %" sentiment="negative" [labels]="statTrendDe" [sparklineData]="costs" />')}
          ${fiCard('<lc-stat-trend label="Budgetabweichung" value="0,2 Mio. €" change="+0,4 %" sentiment="neutral" [labels]="statTrendDe" [sparklineData]="variance" />')}
        </div>
        ${fiCard(placeholder('‹Kostenstellen›', 240))}
        ${fiCard(placeholder('‹Verträge mit Fristen›', 320))}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="fiBar" activeRoute="/" />
    </lc-app-shell>
  </div>
  <style>
    /* The app's petrol rail: theme-stable tokens only (the primary-100…900 scale inverts in dark). */
    .fi-shell lc-sidenav {
      --lc-sidenav-bg: var(--color-primary-fill-active);
      --lc-sidenav-border: transparent;
      --lc-sidenav-active-bg: var(--color-primary-fill);
      --lc-sidenav-active-fg: var(--color-on-primary);
      --lc-sidenav-active-icon: var(--color-on-primary);
      --lc-sidenav-active-indicator: var(--color-on-primary);
      --lc-sidenav-brand-tile-bg: var(--color-on-primary);
      --lc-sidenav-brand-tile-fg: var(--color-primary-fill);
    }
  </style>`;

export const FullHeightNav: Story = {
  args: { horizon: false, navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'From 1024 px the petrol nav column runs from the top to the bottom of the viewport and stays there while the page scrolls; the header (`size="md"`, 64 px) sits beside it, level with the 64 px brand block. Below 1024 px: the phone layout, unchanged (header, page, bottom bar). Tab order: skip link, header, brand, nav items, collapse button, page — the header comes first although the brand sits top left (banner, navigation, content). The rail is `theme="dark"` with the hooks `--lc-sidenav-bg: var(--color-primary-fill-active)`, `--lc-sidenav-border: transparent`, `--lc-sidenav-active-bg: var(--color-primary-fill)`, `--lc-sidenav-active-fg` / `-active-icon` / `-active-indicator: var(--color-on-primary)` and the tile inverted (`--lc-sidenav-brand-tile-bg: var(--color-on-primary)`, `-fg: var(--color-primary-fill)`); the shell has `--lc-app-shell-bg-image: linear-gradient(to bottom, var(--color-land-1), var(--color-land-2), var(--color-land-3))`.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      fiNav,
      fiBar: fiNav.slice(0, 5),
      landTint,
      statTrendDe,
      costs: [44.1, 44.8, 45.2, 45.0, 45.9, 46.4, 46.1, 47.0, 47.6, 48.2],
      variance: [0.1, 0.15, 0.12, 0.18, 0.14, 0.16, 0.2, 0.17, 0.19, 0.2],
    },
    template: fullHeightTemplate,
    moduleMetadata: { imports: [StatTrendComponent, CardComponent] },
  }),
};

export const FullHeightNavHorizon: Story = {
  args: { horizon: true, navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          'Today with `navPlacement="full-height"`, the horizon, the right column and a footer, on the default transparent rail. The brand moves from the header to the top of the rail (`lc-sidenav brandName="Produkt"`, `logoSize="md"` like the header\'s `size="md"`: 64 px; `lc-header [showLogo]="false"`), so the first item sits at y 112 as with `\'below-header\'`. The land runs under the nav across the full width; the footer takes its row below the land, its content starting at the nav width; from 1280 px the right column\'s tint and hairline still start behind the header.',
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
      `<lc-footer shell-footer variant="default" [compact]="true" [showBorder]="false" copyright="© 2026 LifeCorner">
      <a lcButton variant="link" size="lg" href="#privacy">Datenschutz</a>
      <a lcButton variant="link" size="lg" href="#legal">Impressum</a>
    </lc-footer>
    `,
      ' [showLogo]="false"',
      ' brandName="Produkt" brandAriaLabel="Produkt – Startseite"',
    ),
  }),
};

export const TintedBackground: Story = {
  args: { horizon: true },
  parameters: {
    docs: {
      description: {
        story:
          '`--lc-app-shell-bg-image: linear-gradient(to bottom, var(--color-land-1), var(--color-land-2), var(--color-land-3))` on `lc-app-shell` (or any ancestor): a tinted page behind the header, the nav and the page. The horizon\'s land still paints over it, and the bar keeps its clearance below 1024 px. `--lc-app-shell-bg` sets the colour under the layer (default `var(--color-background)`).',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      nav,
      members,
      landTint,
      memberAvatars: members.map((m) => ({ name: m.label, color: m.avatarColor })),
    },
    template: today('', ' [style.--lc-app-shell-bg-image]="landTint"'),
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

/** The five destinations of life-os (AS-31), German and English. */
const barItems = (labels: [string, string, string, string, string]) =>
  [
    { id: 'today', icon: 'sun', route: '/' },
    { id: 'household', icon: 'home', route: '/household' },
    { id: 'documents', icon: 'folder', route: '/documents' },
    { id: 'finances', icon: 'wallet', route: '/finances' },
    { id: 'settings', icon: 'settings', route: '/settings' },
  ].map((item, i) => ({ ...item, label: labels[i], displayOrder: i + 1 }));

const barDE = barItems(['Heute', 'Haushalt', 'Dokumente', 'Finanzen', 'Einstellungen']);
const barEN = barItems(['Today', 'Household', 'Documents', 'Finances', 'Settings']);

/**
 * The signed-in frame of life-os (AS-31) with a page taller than the screen;
 * the last block is `[data-story-last]`. Sizes are rem, so 200 % text grows them.
 * `after` goes after `</lc-app-shell>` (3.28: the toast outlet, as in life-os;
 * empty: as before).
 */
const signedIn = (
  lang = 'de',
  subtitle = 'Familie Apfelbaum-Kieselbacher-Morgentau',
  menuLabel = 'Menü für Johanna Apfelbaum',
  homeLabel = 'LifeCorner – Startseite',
  heading = 'Heute',
  profile = 'Einstellungen',
  logout = 'Abmelden',
  after = '',
) => `
  <div lang="${lang}" [attr.data-lc-story-text]="textSize">
    <lc-app-shell [horizon]="horizon">
      <lc-header shell-header size="sm" logoSize="sm" variant="transparent" [sticky]="false" title="LifeCorner" titleTag="span"
                 subtitle="${subtitle}" homeAriaLabel="${homeLabel}" userMenuTrigger="avatar" userAvatarColor="member-1"
                 userName="Johanna Apfelbaum" userMenuAriaLabel="${menuLabel}" profileLabel="${profile}" logoutLabel="${logout}" />
      <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" [items]="bar" activeRoute="/" />
      <lc-app-page>
        <h1 style="margin: 0; font-size: 2rem; line-height: 1.15; color: var(--color-text-primary);">${heading}</h1>
        ${placeholder('‹1›', 160, '1rem')}
        ${placeholder('‹2›', 200, '1rem')}
        ${placeholder('‹3›', 200, '1rem')}
        ${placeholder('‹4›', 120, '1rem', 'data-story-last ')}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" [items]="bar" activeRoute="/" />
    </lc-app-shell>${after}
  </div>
  ${largeTextStyle}`;

/** AS-31: the signed-in frame on a phone at 200 % text, German; the page ends above the bar however tall it grows. */
export const SignedInLargeText: LargeTextStory = {
  name: 'Signed in, large text (phone, German)',
  args: { horizon: false, textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'AS-31: header, a page taller than the screen and the floating bar with five German destinations, root text at 200 %. The header wraps (the avatar takes a second row), the bar keeps inside the screen with wrapping labels, and the shell keeps the bar\'s real height free at the end of the page (at least 112 px plus the inset, `--lc-app-shell-bottom-clearance`), so the last block ends above the bar. Scroll to the end in the canvas.',
      },
    },
  },
  render: (args) => ({ props: { ...args, bar: barDE }, template: signedIn() }),
};

/** The same in English. */
export const SignedInLargeTextEnglish: LargeTextStory = {
  name: 'Signed in, large text (phone, English)',
  args: { horizon: false, textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: (args) => ({
    props: { ...args, bar: barEN },
    template: signedIn('en', 'The Miller household', 'Menu for Johanna Apfelbaum', 'LifeCorner – home', 'Today', 'Profile', 'Logout'),
  }),
};

/** AS-31 with the horizon: Today at 200 % text with five German destinations; the land grows with the bar. */
export const TodayLargeText: LargeTextStory = {
  name: 'Today, large text (phone, horizon)',
  args: { horizon: true, textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Today with the horizon and the member row, five German destinations, root text at 200 %. The bar rests on the land; when it grows taller than at 100 % (72 px), the land grows by the difference, so the page above it is never covered.',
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

/** The texts of the state pages, by locale (3.15, finance-intelligence app-shell-prove). */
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
                 title="Finance Intelligence" titleTag="span" userMenuTrigger="avatar" userName=""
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
  ' [busy]="true"',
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
      "`lc-app-page` side padding. `'header'`: `lc-header`'s padding (16 px up to 768 px, 24 px above), so the `h1` starts at the header title's x. `'default'`: 24 · 32 · 48 · 56 · 72 · 96 px by width",
    table: { defaultValue: { summary: "'default'" } },
  },
  paddingTop: {
    control: 'inline-radio',
    options: ['default', 'none', 'sm', 'md'],
    description: "`lc-app-page` space above the content: `'none'` 0, `'sm'` 8 px, `'md'` 16 px at every width; `'default'`: 24 · 32 · 48 · 56 · 72 · 112 px by width",
    table: { defaultValue: { summary: "'default'" } },
  },
};

/**
 * The state page of finance-intelligence (3.15, app-shell-prove 1–6): header,
 * `h1` and empty state on one left edge, 16 px below the header.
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
          'The frame of *State Page Aligned* while the page loads: `lc-page-header paddingTop="none"` with an `lc-skeleton slot="breadcrumbs"` (12rem × 2.375rem, the `h1`\'s line) and no title, so the skeleton\'s top is the `h1`\'s top; `lc-app-page [busy]="true"`.',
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
          'The app sets `--lc-app-page-padding-x` itself, one value per media query: `lc-app-page { --lc-app-page-padding-x: 16px }` and `@media (min-width: 1024px) { lc-app-page { --lc-app-page-padding-x: 32px } }`. The hook wins over `paddingX` at every width. The header pads 16 / 24 px, so from 769 px the `h1` starts 8 px right of the header title; for alignment use `paddingX="header"` (*State Page Aligned*).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-app-shell class="story-page-padding">
        <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false"
                   title="Finance Intelligence" titleTag="span" userMenuTrigger="avatar" userName="Rita Berger"
                   userMenuAriaLabel="Menü für Rita Berger" />
        <lc-app-page contentMaxWidth="none">
          <h1 style="margin: 0; font-size: 30px; line-height: 1.25; color: var(--color-text-primary);">Berichte</h1>
          ${placeholder('‹Seiteninhalt: 16 px Rand, 32 px ab 1024 px›', 240)}
        </lc-app-page>
      </lc-app-shell>
      <style>
        .story-page-padding lc-app-page { --lc-app-page-padding-x: 16px; }
        @media (min-width: 1024px) { .story-page-padding lc-app-page { --lc-app-page-padding-x: 32px; } }
      </style>`,
  }),
};

// ── 3.28 (request 045): toasts in the shell (AS-34) ─────────────────────────

/** The toast outlet after `</lc-app-shell>`, as life-os renders it, and the toasts a page shows. */
const shellToasts = `
    <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />
    <lc-story-toasts [toasts]="storyToasts" />`;

/** The signed-in frame (German) with the outlet after the shell. */
const shellToastsTemplate = signedIn(
  'de',
  'Familie Apfelbaum-Kieselbacher-Morgentau',
  'Menü für Johanna Apfelbaum',
  'LifeCorner – Startseite',
  'Heute',
  'Einstellungen',
  'Abmelden',
  shellToasts,
);

/** Toasts stay (`duration: 0`) so the canvas shows them; on the docs page each story renders in its own frame. */
const toastStoryDocs = (story: string) => ({ description: { story }, story: { inline: false, height: '640px' } });

/** AS-34: a top and a bottom toast in the signed-in frame on a phone, German. */
export const ToastsInTheShell: LargeTextStory = {
  name: 'Toasts in the shell (phone, German)',
  args: { horizon: false, textSize: '100%' },
  argTypes: { textSize: { ...textSizeArgType, table: { defaultValue: { summary: "'100%'" } } } },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: toastStoryDocs(
      'AS-34: `<lc-toast-outlet>` sits after `</lc-app-shell>` (as in life-os), so nothing inherits; the shell measures its header and its bar in the browser and hands both edges to the outlet. The `top-center` toast starts 16 px below the header (56 px: y 72), the `bottom-center` toast ends 16 px above the floating bar (its top edge plus the safe-area inset), so neither covers the header or the bar. A title placed right under the header can still be covered by a top toast: in the shell, prefer `bottom-*`. Without a shell both offsets are `0px`, as before (*Feedback/Toast Outlet*).',
    ),
  },
  render: (args) => ({
    props: {
      ...args,
      bar: barDE,
      storyToasts: [
        { message: 'Link kopiert.', variant: 'info', position: 'top-center', duration: 0, showCloseButton: false },
        { message: 'Änderungen gespeichert.', variant: 'success', position: 'bottom-center', duration: 0, showCloseButton: false },
      ] satisfies ToastConfig[],
    },
    template: shellToastsTemplate,
  }),
};

/** AS-34 at 200 % text: three bottom toasts taller than the space between header and bar; the stack scrolls. */
export const ToastsInTheShellLargeText: LargeTextStory = {
  name: 'Toasts in the shell, large text (phone, German)',
  args: { horizon: false, textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: toastStoryDocs(
      'AS-34, WCAG 1.4.4 and 2.4.11: root text at 200 %, three German `bottom-center` toasts (info, warning, and an error with a close button). The header and the bar grow with the text, the shell measures both, and the stack stays between them: at most the space between the offsets high, it scrolls (wheel or touch over a toast; Tab to the close button scrolls it into view). The newest toast stays at the bottom edge.',
    ),
  },
  render: (args) => ({
    props: {
      ...args,
      bar: barDE,
      storyToasts: [
        { message: 'Link kopiert.', variant: 'info', position: 'bottom-center', duration: 0, showCloseButton: false },
        {
          message: 'Die Verbindung zur Bank ist unterbrochen. Wir versuchen es gleich noch einmal.',
          variant: 'warning',
          position: 'bottom-center',
          duration: 0,
          showCloseButton: false,
        },
        { message: 'Konto konnte nicht geladen werden.', variant: 'error', position: 'bottom-center', duration: 0 },
      ] satisfies ToastConfig[],
    },
    template: shellToastsTemplate,
  }),
};

// ── 3.28 (request 045): one frame for every page (AS-35, AS-36) ────────────

type PageWidthStory = StoryObj<AppShellComponent & { reserveAside: boolean; contentWidth: AppPageContentWidth }>;

const pageWidthArgTypes: PageWidthStory['argTypes'] = {
  reserveAside: {
    control: 'boolean',
    description:
      '`lc-app-page` keeps the right column from 1280 px (360 · 400 · 460 px, `--lc-app-page-aside-width`) with its tint and hairline but no content and no landmark (`aria-hidden="true"`, no role). A named aside (`asideLabelledby` / `asideAriaLabel`) wins; `contentWidth="wide"` leaves the column empty and untinted. Below 1280 px nothing shows',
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

/** The header and nav of *Today (desktop)*, for the pages below. */
const frameHeader = `
    <lc-header shell-header variant="transparent" [sticky]="false" title="Produkt" titleTag="span"
               subtitle="Unser Haushalt" homeAriaLabel="Produkt – Startseite"
               userMenuTrigger="avatar" userAvatarColor="member-1"
               userName="Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               userEmail="johanna.apfelbaum-kieselbacher@example.org"
               userMenuAriaLabel="Menü für Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau"
               profileLabel="Einstellungen" logoutLabel="Abmelden" menuSize="md" />`;

/** Household in the *Today (desktop)* frame, with nothing for the right column. */
const householdTemplate = `
  <div lang="de">
    <lc-app-shell [horizon]="horizon">${frameHeader}
      <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/household" />
      <lc-app-page [reserveAside]="reserveAside" [contentWidth]="contentWidth">
        <h1 style="margin: 0; font-size: 32px; color: var(--color-text-primary);">Haushalt</h1>
        ${placeholder('‹Der eine nächste Schritt›', 140)}
        ${placeholder('‹Mitglieder, Einladung›', 480)}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/household" />
    </lc-app-shell>
  </div>`;

/** AS-35: Household has no right-column content, but keeps the column of Today. */
export const ReservedRightColumn: PageWidthStory = {
  name: 'Reserved right column (desktop, Household)',
  args: { horizon: false, reserveAside: true, contentWidth: 'default' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'AS-35: `<lc-app-page [reserveAside]="true">` on a page with nothing for the right column. From 1280 px the column keeps its width (360 · 400 · 460 px), tint and hairline, also behind the header, so `main` and the content sit where they sit on *Today (desktop)*: content 296 / 568 px at 1280, 320 / 648 at 1440, 430 / 880 at 1920. The column is an empty `<div aria-hidden="true">`: no landmark, no role, nothing to focus. Below 1280 px nothing shows.',
      },
    },
  },
  render: (args) => ({ props: { ...args, nav }, template: householdTemplate }),
};

/** AS-35: `reserveAside` with a named aside: the named aside wins. */
export const ReservedAndNamedRightColumn: PageWidthStory = {
  name: 'Reserved and named right column',
  args: { horizon: true, reserveAside: true, contentWidth: 'default' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '*Today (desktop)* with `reserveAside` as well as `asideLabelledby`: the named aside wins. One `complementary` landmark with its members list, and the same boxes as *Today (desktop)*.',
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
 * The account page's table (AS-36), German; sortable headers are its keyboard
 * stops. 3.33 (request 052, 045-n1): shorter headers („Kontoinhaber/in“,
 * „Aktualisiert“), so the table fits the 928 px region at 1280 to 1920 px.
 */
const accountColumns: TableColumn[] = [
  { key: 'holder', label: 'Kontoinhaber/in', sortable: true },
  { key: 'name', label: 'Kontobezeichnung', sortable: true },
  { key: 'bank', label: 'Kreditinstitut', sortable: true },
  { key: 'updated', label: 'Aktualisiert', sortable: true },
  { key: 'balance', label: 'Kontostand', sortable: true, align: 'end', formatter: (value) => euro.format(value as number) },
];

const accounts = [
  { holder: 'Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau', name: 'Girokonto', bank: 'Sparkasse Rhein-Neckar-Nord', updated: '03.11.2026', balance: 2481.37 },
  { holder: 'Tom Ek', name: 'Gemeinschaftskonto', bank: 'Volksbank Kraichgau', updated: '03.11.2026', balance: 5120 },
  { holder: 'Johanna Apfelbaum', name: 'Tagesgeld', bank: 'DKB', updated: '02.11.2026', balance: 12300 },
  { holder: 'Tom Ek', name: 'Kreditkarte', bank: 'Hanseatic Bank', updated: '01.11.2026', balance: -348.9 },
  { holder: 'Johanna Apfelbaum', name: 'Depot', bank: 'comdirect', updated: '31.10.2026', balance: 18904.12 },
  { holder: 'Mila Ek', name: 'Taschengeldkonto', bank: 'Sparkasse Rhein-Neckar-Nord', updated: '30.10.2026', balance: 86.5 },
  { holder: 'Tom Ek', name: 'Bausparvertrag', bank: 'Schwäbisch Hall', updated: '28.10.2026', balance: 9750 },
  { holder: 'Johanna Apfelbaum', name: 'Festgeld', bank: 'ING', updated: '27.10.2026', balance: 25000 },
];

/** The members column of Today, for the account page with a named aside. */
const membersAside = `
        <section page-aside>
          <h2 id="story-members" style="margin: 0 0 16px; font-size: 22px; color: var(--color-text-primary);">Mitglieder</h2>
          <lc-list [items]="members" size="lg" [showDividers]="true" />
        </section>`;

/**
 * The account page (AS-36): page header and next step in the standard
 * column, the table in a `[page-wide]` wrapper. `asideAttrs` goes onto
 * `lc-app-page` and `aside` after the table (empty: no right column).
 */
const accountsTemplate = (asideAttrs = '', aside = '') => `
  <div lang="de">
    <lc-app-shell [horizon]="horizon">${frameHeader}
      <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                  variant="transparent" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/finances" />
      <lc-app-page [reserveAside]="reserveAside" [contentWidth]="contentWidth"${asideAttrs}>
        <lc-page-header [noPaddingX]="true" paddingTop="none" title="Konten" subtitle="Alle Konten des Haushalts" />
        ${placeholder('‹Der eine nächste Schritt›', 140)}
        <div page-wide>
          <lc-table caption="Konten" [showCaption]="false" [columns]="accountColumns" [data]="accounts"
                    sortedAscendingLabel="aufsteigend sortiert" sortedDescendingLabel="absteigend sortiert" />
        </div>${aside}
      </lc-app-page>
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/finances" />
    </lc-app-shell>
  </div>`;

/** AS-36: the account page, `contentWidth="wide"`: the table runs over the empty right column. */
export const WidePage: PageWidthStory = {
  name: 'Wide page (desktop, accounts table, German)',
  args: { horizon: false, reserveAside: true, contentWidth: 'wide' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          'AS-36: `<lc-app-page [reserveAside]="true" contentWidth="wide">` with the table in `<div page-wide>`. From 1280 px the page header and the next-step card keep the standard column (568 px at 1280, 648 at 1440, 880 at 1920), so the title sits where it sits on every page; the table starts at the same left edge and runs over the empty, untinted right column, up to 928 px. A table wider than that scrolls in its own region (the sortable headers are its keyboard stops), never the page. Below 1280 px the page is the default one.',
      },
    },
  },
  render: (args) => ({ props: { ...args, bar: barDE, accountColumns, accounts }, template: accountsTemplate() }),
};

/** AS-36 next to a named aside: `wide` yields. */
export const WidePageWithRightColumn: PageWidthStory = {
  name: 'Wide page with a right column',
  args: { horizon: false, reserveAside: false, contentWidth: 'wide' },
  argTypes: pageWidthArgTypes,
  parameters: {
    docs: {
      description: {
        story:
          '`contentWidth="wide"` on a page that also names its right column (`asideLabelledby`): `wide` has no effect. The table stays in the standard column (568 px at 1280) and scrolls inside it, and the aside keeps its members, tint and hairline. DOM and focus order stay `main`, then the aside.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, bar: barDE, accountColumns, accounts, members },
    template: accountsTemplate(' asideLabelledby="story-members"', membersAside),
  }),
};

/** Ten German areas for the collapsed rail (request 074, app-shell-prove row 1). */
const railNavDe = [
  ...fiNav.slice(0, 5),
  { id: 'measures', icon: 'clipboard-document-list', label: 'Maßnahmen', route: '/massnahmen', displayOrder: 6 },
  { id: 'investments', icon: 'chart-bar', label: 'Investitionen', route: '/investitionen', displayOrder: 7 },
  { id: 'questions', icon: 'chat-bubble-left-right', label: 'Fragen', route: '/fragen', displayOrder: 8 },
  { id: 'users', icon: 'users', label: 'Benutzerverwaltung', route: '/benutzer', displayOrder: 9 },
  { ...fiNav[5], displayOrder: 10 },
];

/** 3.53 (request 074, finance-intelligence app-shell-prove-2026-11-29 row 1): the collapsed rail in the shell. */
export const CollapsedRailDe: Story = {
  name: 'Collapsed Rail (DE)',
  args: { horizon: false, navPlacement: 'full-height' },
  parameters: {
    docs: {
      description: {
        story:
          '3.53 (request 074, finance-intelligence app-shell-prove-2026-11-29 row 1): `lc-sidenav [collapsed]="true"` in a 56 px nav column (`--lc-app-shell-nav-width: 56px`) with ten German areas and the brand as the rail toggle (`brandToggle`). The column scrolls (`overflow-y: auto`), which clipped the `::after` labels at the rail\'s edge, so hover and keyboard focus showed no name. The label is now a `popover` in the top layer, 8 px beside the item and centred on it, inside the viewport and above the page; the column still scrolls when the items exceed its height. The items keep their names (`aria-label`/`title`); the label is decorative (`aria-hidden`), and Escape dismisses it.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, railNavDe },
    template: `
      <div lang="de">
        <lc-app-shell [horizon]="horizon" [navPlacement]="navPlacement" style="--lc-app-shell-nav-width: 56px;">
          <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Übersicht" titleTag="span" />
          <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0" [collapsed]="true"
                      brandName="Finance Intelligence" brandIcon="presentation-chart-line" [brandToggle]="true"
                      collapseAriaLabel="Navigation einklappen" expandAriaLabel="Navigation ausklappen"
                      ariaLabel="Hauptnavigation" [items]="railNavDe" activeRoute="/" />
          <lc-app-page>
            <h1 style="margin: 0; font-size: 32px; line-height: 1.1; color: var(--color-text-primary);">Übersicht</h1>
            ${placeholder('‹Seiteninhalt›', 480)}
          </lc-app-page>
        </lc-app-shell>
      </div>`,
  }),
};

// ── 3.61 (request 085): the filled right column and the bottom bar ─────────

type AsideFillStory = StoryObj<AppShellComponent & { asideFill: boolean }>;

const asideChatMessages: ChatMessage[] = [
  { id: 'a1', role: 'user', content: 'Welche Monate fehlen noch?', name: 'Jana Berger', timestamp: new Date(2026, 11, 15, 9, 2) },
  { id: 'a2', role: 'agent', content: 'Für 2026 fehlen die Auszüge für März und Juli. Alle anderen Monate sind vollständig.', name: 'Assistent', timestamp: new Date(2026, 11, 15, 9, 2) },
];

/** 3.61 (request 085, fragen-2026-12-15 row 1): an agent window in the right column, beside a long page. */
export const AsideFillWithChatDe: AsideFillStory = {
  name: 'Aside Fill With Chat DE',
  args: { horizon: false, asideFill: true },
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
          '3.61 (request 085, fragen-2026-12-15 row 1, AC-8, AC-9): `<lc-app-page asideFill asideLabelledby="story-chat">` with `<h2 page-aside>` and `<lc-chat page-aside>` beside a 2,000 px page. From 1280 px the column sticks below the 64 px header and fills the rest of the viewport; the chat takes the free height, so its input stays at the bottom while the page scrolls. The column keeps its name, tint and hairline; the document gets no overflow rule, and the focus rings at its edge are not clipped. Below 1280 px the column is hidden as before. Turn `asideFill` off to see the 3.60.1 column, which ends with its content.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent] },
    template: `
      <div lang="de">
        <lc-app-shell [horizon]="horizon">${frameHeader}
          <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="asideFill" asideLabelledby="story-chat">
            <h1 style="margin: 0; font-size: 32px; color: var(--color-text-primary);">Datenlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <h2 page-aside id="story-chat" style="margin: 0 0 16px; font-size: 22px; color: var(--color-text-primary);">Fragen</h2>
            <lc-chat page-aside title="Fragen" [showHeader]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf" />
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
    '3.62 (fragen row 13): `--lc-app-page-aside-padding-inline` on `lc-app-page` or any ancestor sets both inline paddings of the right column from 1280 px, also with `asideFill`; the block padding has its own hook (`--lc-app-page-aside-padding-block`, 3.63). With `asideFill` the column is a scroll box that clips at its padding edge: keep at least 4 px (the 2 px focus ring + 2 px offset) when a focusable element sits on its edge, or let that element pad itself (`0px` for a docked tool window). Story arg, set as the hook',
  table: { defaultValue: { summary: '40px' } },
} as const;

type DockedWindowStory = StoryObj<AppShellComponent & { asidePaddingInline: string; asidePaddingBlock: string }>;

const asidePaddingBlockArgType = {
  control: 'text',
  description:
    '3.63 (fragen row 16): `--lc-app-page-aside-padding-block` on `lc-app-page` or any ancestor sets both block paddings of the right column from 1280 px (a length with a unit, `0px`). Unset: `max(16px, padding-top − 32px)` above and 40 px below. With `asideFill` the column is a scroll box that clips at its padding edge, so a focus ring on its top or bottom edge needs its element\'s own padding. Story arg, set as the hook',
  table: { defaultValue: { summary: 'unset' } },
} as const;

const DOCKED_DOCS =
  'The recipe for a tool window docked in the right column (3.62, request 086, finance-intelligence fragen rows 11 and 13; 3.63, request 087, rows 16 and 19). `lc-app-page asideFill` with `--lc-app-page-aside-padding-inline: 0px` and `--lc-app-page-aside-padding-block: 0px`: the window stands on the column\'s edges and reaches the viewport\'s bottom edge. The head pads itself 16 px (h2 „Fragen“ and a ghost `sm` button „Neue Unterhaltung“) on the column\'s tint (`background: var(--color-background-low)`), so it meets the header\'s tinted column part in one colour; `lc-chat [bordered]="false"` with `--lc-chat-messages-pad-inline: 16px` and `--lc-chat-input-area-pad: 16px` stands on `--color-surface`. The header scrolls away (`[sticky]="false"`, and inside the shell its slot scrolls): the column follows its visible bottom, directly below it at the top and at 0 once it is gone, with no empty band above the window. At 1280 and 1440 px the head text, the first message and the composer all start 16 px from the column\'s inner edge; the keyboard order is unchanged.';

/** 3.62 (request 086, fragen rows 11 and 13), 3.63 (request 087, rows 16 and 19): the docked agent window at scroll 0. */
export const DockedAgentWindowDe: DockedWindowStory = {
  name: 'Docked Agent Window DE',
  args: { horizon: false, asidePaddingInline: '0px', asidePaddingBlock: '0px' },
  argTypes: { asidePaddingInline: asidePaddingArgType, asidePaddingBlock: asidePaddingBlockArgType },
  parameters: {
    controls: { include: ['asidePaddingInline', 'asidePaddingBlock'] },
    docs: { description: { story: DOCKED_DOCS + ' This story shows scroll 0; *Docked Agent Window Scrolled DE* shows scroll 600.' } },
  },
  // The docked agent window (3.62 recipe; 3.63: block padding 0, the head on the column's tint).
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
    template: `
      <div lang="de">
        <lc-app-shell [horizon]="horizon">${frameHeader}
          <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="true" asideLabelledby="story-agent-window"
                       [style.--lc-app-page-aside-padding-inline]="asidePaddingInline"
                       [style.--lc-app-page-aside-padding-block]="asidePaddingBlock">
            <h1 style="margin: 0; font-size: 32px; color: var(--color-text-primary);">Datenlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <div page-aside class="story-agent-head" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 16px 16px 8px; background: var(--color-background-low);">
              <h2 id="story-agent-window" style="margin: 0; min-width: 0; font-size: 22px; color: var(--color-text-primary);">Fragen</h2>
              <lc-button variant="ghost" size="sm">Neue Unterhaltung</lc-button>
            </div>
            <lc-chat page-aside title="Fragen" [showHeader]="false" [bordered]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf"
                     style="--lc-chat-messages-pad-inline: 16px; --lc-chat-input-area-pad: 16px;" />
          </lc-app-page>
          <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
        </lc-app-shell>
      </div>`,
  }),
};

/** 3.63 (request 087, fragen row 19): the same window after the page scrolled 600 px. */
export const DockedAgentWindowScrolledDe: DockedWindowStory = {
  name: 'Docked Agent Window Scrolled DE',
  args: { horizon: false, asidePaddingInline: '0px', asidePaddingBlock: '0px' },
  argTypes: { asidePaddingInline: asidePaddingArgType, asidePaddingBlock: asidePaddingBlockArgType },
  parameters: {
    controls: { include: ['asidePaddingInline', 'asidePaddingBlock'] },
    docs: {
      description: {
        story:
          DOCKED_DOCS +
          ' This story scrolls the page to 600 px (from 1280 px): the header is gone and the column starts at the viewport\'s top, still reaching its bottom edge (3.62 left a 64 px empty band above it).',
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

/** 3.62 (request 086, fragen row 13): the right column's inline padding through the hook. */
export const AsidePaddingDe: AsidePaddingStory = {
  name: 'Aside Padding DE',
  args: { horizon: false, asidePaddingInline: '16px' },
  argTypes: { asidePaddingInline: asidePaddingArgType },
  parameters: {
    controls: { include: ['asidePaddingInline'] },
    docs: {
      description: {
        story:
          '3.62 (request 086, finance-intelligence fragen row 13, AC-15, AC-16): `--lc-app-page-aside-padding-inline: 16px` on `lc-app-page` with `asideFill`. Both inline paddings of the column are 16 px at 1280, 1440 and 1920 px; the block padding is as before. The full-width button „Neue Frage stellen“ sits on both inline edges of the content; its focus ring (2 px + 2 px offset) ends 12 px inside the scroll box, so it is not clipped, also in forced colours. Unset, the column keeps 40 px; below 1280 px it is hidden as before.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, nav, messages: asideChatMessages },
    moduleMetadata: { imports: [ChatComponent, ButtonComponent] },
    template: `
      <div lang="de">
        <lc-app-shell [horizon]="horizon">${frameHeader}
          <lc-sidenav shell-nav mode="docked" [isOpen]="true" width="100%" [mobileBreakpoint]="0"
                      variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
          <lc-app-page [asideFill]="true" asideLabelledby="story-tools" [style.--lc-app-page-aside-padding-inline]="asidePaddingInline">
            <h1 style="margin: 0; font-size: 32px; color: var(--color-text-primary);">Datenlandkarte</h1>
            ${placeholder('‹Seiteninhalt, 2.000 px hoch›', 2000)}
            <h2 page-aside id="story-tools" style="margin: 0 0 16px; font-size: 22px; color: var(--color-text-primary);">Werkzeuge</h2>
            <div page-aside style="margin: 0 0 16px;"><lc-button variant="primary" [fullWidth]="true" class="story-aside-edge-button">Neue Frage stellen</lc-button></div>
            <lc-chat page-aside title="Fragen" [showHeader]="false" [messages]="messages" placeholder="Frage eingeben …"
                     inputLabel="Frage" sendAriaLabel="Senden" regionLabel="Nachrichtenverlauf" />
          </lc-app-page>
          <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="nav" activeRoute="/" />
        </lc-app-shell>
      </div>`,
  }),
};

/** 3.61: shows a toast on click, as a page would after an action. */
@Component({
  selector: 'lc-story-toast-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="btn btn-secondary btn-sm" (click)="show()">Hinweis zeigen</button>`,
})
class StoryToastButtonComponent {
  private readonly service = inject(ToastService);

  protected show(): void {
    this.service.show({ message: 'Auszug gespeichert.', variant: 'success', position: 'bottom-center', duration: 4000 });
  }
}

/** The frame of the bottom bar stories; `withNav` adds the floating bottom nav. */
const bottomBarTemplate = (withNav: boolean) => `
  <div lang="de">
    <lc-app-shell>
      <lc-header shell-header size="md" variant="transparent" [sticky]="false" [showLogo]="false" title="Kontoauszüge" titleTag="span" />
      <lc-app-page>
        <h1 style="margin: 0; font-size: 30px; line-height: 1.25; color: var(--color-text-primary);">Import</h1>
        <lc-story-toast-button />
        ${placeholder('‹Seiteninhalt›', 900)}
        <p style="margin: 0; color: var(--color-text-secondary);">Letzte Zeile der Seite: bleibt über der Leiste lesbar.</p>
      </lc-app-page>
      <div shell-bottom-bar>
        <lc-alert variant="info" title="Import läuft" message="3 von 5 Auszügen gelesen.">
          <lc-button slot="action" variant="outline" size="lg">Anzeigen</lc-button>
          <lc-button slot="action" variant="ghost" size="lg">Abbrechen</lc-button>
        </lc-alert>
      </div>${withNav ? `
      <lc-bottom-nav shell-bottom-nav variant="floating" ariaLabel="Hauptnavigation" [items]="bar" activeRoute="/" />` : ''}
    </lc-app-shell>
    <lc-toast-outlet closeAriaLabel="Benachrichtigung schließen" />
  </div>`;

/** 3.61 (request 085, ST-6): a running import above the bottom nav on a phone. */
export const BottomBarDe: Story = {
  name: 'Bottom Bar DE',
  args: { horizon: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          '3.61 (request 085, statement import ST-6, AC-10, AC-11): `<div shell-bottom-bar>` with an `lc-alert` and its actions „Anzeigen“ and „Abbrechen“ stands 8 px above the floating bottom nav below 1024 px, 16 px from the sides, on `--lc-app-shell-bottom-bar-bg` with `--lc-app-shell-bottom-bar-radius`. The shell adds its measured height + 8 px to the bottom clearance, so the page\'s last line stays readable, and toasts („Hinweis zeigen“) end above the bar. Focus order: page, bar, nav. Hidden from 1024 px and in print; an empty element takes no space.',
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

/** 3.61 (ST-6): the bar without a bottom nav. */
export const BottomBarWithoutNavDe: Story = {
  name: 'Bottom Bar Without Nav DE',
  args: { horizon: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          '3.61 (request 085, ST-6, AC-10): the same bar on a page without a bottom nav: it stands 16 px above the safe-area inset, and the clearance is its height + 40 px + the inset.',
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
