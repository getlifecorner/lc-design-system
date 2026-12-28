import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { BottomNavComponent, BottomNavItem } from './bottom-nav.component';

const twoDestinations: BottomNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'home', route: '/' },
  { id: 'customers', label: 'Customers', icon: 'users', route: '/customers' },
];

const fiveDestinations: BottomNavItem[] = [
  { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
  { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects' },
  { id: 'tasks', label: 'Aufgaben', icon: 'check-circle', route: '/tasks' },
  { id: 'documents', label: 'Dokumente', icon: 'file-text', route: '/documents' },
  { id: 'customers', label: 'Kunden', icon: 'users', route: '/customers' },
];

const sixDestinations: BottomNavItem[] = [
  ...fiveDestinations.slice(0, 4),
  { id: 'calendar', label: 'Kalender', icon: 'calendar', route: '/calendar' },
  fiveDestinations[4],
];

/**
 * A 360 px phone frame (narrower viewports: the viewport's width); the bar renders
 * in flow (`fixed=false`) at its bottom. Stories using it are `layout:
 * 'fullscreen'` (since 3.63): in the padded canvas a fixed 360 px frame ran past a
 * 320–375 px viewport and cut the bar.
 */
const phoneFrame = (bar: string, padding = '0', lang = 'en', width = 360) => `
  <div lang="${lang}" style="width: min(${width}px, 100%); height: 260px; display: flex; flex-direction: column; justify-content: flex-end;
              box-sizing: border-box; padding: ${padding}; background: var(--lc-sheet); border: 1px solid var(--lc-hairline); border-radius: 12px; overflow: hidden;">
    ${bar}
  </div>`;

const meta: Meta<BottomNavComponent> = {
  title: 'Navigation/Bottom Nav',
  component: BottomNavComponent,
  args: {
    itemReselect: fn(),
    moreClick: fn(),
    fixed: false,
  },
  argTypes: {
    items: {
      description:
        'Destinations (`BottomNavItem[]`: `id`, `label`, `icon`, `route`; optional `displayOrder`, `badge { value, tone? }`). A `NavigationItem[]` fits as is.',
      table: { defaultValue: { summary: '[]' } },
    },
    activeRoute: {
      description: 'The current URL (e.g. `router.url`); the item matching its first path segment is current, `/` matches only itself',
      table: { defaultValue: { summary: "''" } },
    },
    ariaLabel: { description: 'Accessible name of the `<nav>` landmark', table: { defaultValue: { summary: 'Main navigation' } } },
    variant: {
      control: 'select',
      options: ['docked', 'floating'],
      description: '`docked` spans the bottom edge with a top border; `floating` is the inset, elevated pill (10 px from the sides and above the safe-area inset, radius 20 px)',
      table: { defaultValue: { summary: 'docked' } },
    },
    fixed: {
      control: 'boolean',
      description: 'Pin the bar to the bottom of the viewport (default `true`). Off renders it in the document flow, as in these previews.',
      table: { defaultValue: { summary: 'true' } },
    },
    maxItems: {
      control: 'number',
      description:
        'Most entries the bar shows, "More" included. With more destinations, or with `showMore`, the first `maxItems − 1` stay and the rest go behind the "More" entry',
      table: { defaultValue: { summary: '5' } },
    },
    showMore: {
      control: 'boolean',
      description:
        'Always end the bar with the "More" entry (`moreLabel`, `moreIcon`, and `moreRoute` or `moreClick`), even when every destination fits: for a bar with fixed slots, such as two destinations plus "More". "More" takes one of the `maxItems` entries, so the first `maxItems − 1` destinations stay and any others move behind it, as on overflow',
      table: { defaultValue: { summary: 'false' } },
    },
    moreLabel: {
      description: 'Label of the "More" entry (on overflow or with `showMore`)',
      table: { defaultValue: { summary: 'More' } },
    },
    moreIcon: {
      description: 'Icon of the "More" entry (on overflow or with `showMore`)',
      table: { defaultValue: { summary: 'dots' } },
    },
    moreRoute: {
      description:
        'Route of the "More" entry (on overflow or with `showMore`): a page listing the rest. Empty renders a button that emits `moreClick`',
      table: { defaultValue: { summary: "''" } },
    },
    moreBadge: {
      control: 'object',
      description:
        'Badge on the "More" entry (`BottomNavBadge`: `{ value, tone? }`, on overflow or with `showMore`), e.g. the open tasks on the pages behind it: drawn like an item badge and read after the label through `badgeAriaLabel`. The kit doesn\'t add up the hidden destinations\' badges; pass the value to show. It sits on the bar\'s last entry; values up to three characters (`\'99+\'`) fit: on the last entry a badge that would pass the entry\'s edge moves left until it ends there (since 3.33). `null` or `undefined`: no badge',
      table: { defaultValue: { summary: 'null' } },
    },
    badgeAriaLabel: {
      description:
        'Text read after a label when the item has a badge, and after the "More" label with `moreBadge`; `{value}` is replaced with the badge value',
      table: { defaultValue: { summary: '{value} new' } },
    },
    itemReselect: { action: 'itemReselect', description: 'The current item was tapped again (scroll the page to the top)' },
    moreClick: { action: 'moreClick', description: 'The "More" entry was tapped while it has no `moreRoute`' },
  },
  parameters: {
    docs: {
      description: {
        component: `
Bottom navigation bar for phones and tablets: the main destinations as links in the thumb zone. Use it below 1024 px; from 1024 px the side navigation takes over (see App Shell).
Use for the main destinations of an app on phones, in the thumb zone; the links at the end of a website are \`lc-footer\`.

**Key Features:**
- Links, not tabs: \`<nav aria-label><ul><li><a routerLink>\` with \`aria-current="page"\` on the current destination
- Items at least 64 px high and 44 px wide: a 24 px icon over a 12 px label (11 px in narrow columns) that is always visible
- A column grows with its label (since 4.2): five labels stand on one line as long as they fit the bar together; otherwise the columns are equal and a long label wraps
- The current item: a 56 × 32 px pill in \`--lc-selected\`, a heavier icon and an emphasised label (painted; underlined in forced colours) in \`--lc-on-selected\`
- Current by the first path segment (\`/projects/members\` keeps Projects current); \`/\` only matches itself
- Overflow: from \`maxItems + 1\` destinations, the first \`maxItems − 1\` and a "More" entry (\`moreRoute\` or the \`moreClick\` output)
- \`showMore\`: "More" on request, also when every destination fits (fixed slots such as two destinations plus "More"); it takes one of the \`maxItems\` entries
- \`itemReselect\` when the current item is tapped again
- \`variant="floating"\`: an inset pill, 10 px from the sides and above the safe-area inset, radius 20 px, elevated
- Fixed to the viewport with the safe-area insets, below menus and dialogs; no hover-only information; reduced motion respected
- Theming hooks: \`--lc-bottom-nav-bg\`, \`-border\`, \`-shadow\`, \`-fg\`, \`-current-bg\`, \`-current-fg\`, \`-hover-bg\`, \`-z\`, \`-radius\` (floating; default 20px)
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<BottomNavComponent>;

/** Two destinations, docked to the bottom edge. */
export const Default: Story = {
  args: { items: twoDestinations, activeRoute: '/', ariaLabel: 'Main navigation', variant: 'docked' },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [ariaLabel]="ariaLabel" [variant]="variant" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
    ),
  }),
};

/** The floating look: an inset, elevated pill on the page. */
export const Floating: Story = {
  args: { items: twoDestinations, activeRoute: '/', variant: 'floating' },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [variant]="variant" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
      '16px',
    ),
  }),
};

/** Five destinations with German labels, each on one line at 360 px. */
export const FiveDestinations: Story = {
  args: { items: fiveDestinations, activeRoute: '/tasks/board', variant: 'floating', ariaLabel: 'Hauptnavigation' },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Five destinations with German labels, each on one line at 360 px. Label budget: a column is at least 44 px wide and grows with its label (since 4.2), so five labels stand on one line as long as they fit the bar together (see *Five Labels*). Otherwise the columns are equal and a long label wraps (hyphenated by the page `lang`): every item grows from 74 to 86 px. The labels are 11 px where equal columns are under 67 px, else 12 px. A current label is as wide as before (its emphasis is painted; in forced colours it is underlined), so selecting an item never re-wraps the bar. Keep labels to one short word; give a long compound a soft hyphen at the joint (`\'Bauprojekt\\u00ADübersicht\'`).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [variant]="variant" [ariaLabel]="ariaLabel" [fixed]="fixed" />`,
      '16px',
      'de',
    ),
  }),
};

/** Since 4.2: a column grows with its label, so five German labels stand on one line in the docked bar of a 320 px phone. */
export const FiveLabelsDe: Story = {
  name: 'Five Labels on a Small Phone (DE)',
  args: {
    items: [
      { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
      { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects' },
      { id: 'documents', label: 'Dokumente', icon: 'file-text', route: '/documents' },
      { id: 'invoices', label: 'Rechnungen', icon: 'wallet', route: '/invoices' },
    ],
    activeRoute: '/documents',
    showMore: true,
    moreLabel: 'Mehr',
    variant: 'docked',
    ariaLabel: 'Hauptnavigation',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 4.2 a column grows with its label, and the shorter ones give it the room. Equal columns of this bar would be 60.8 px wide on a phone of 320 px, less than "Dokumente" (61.3 px) and "Rechnungen" (66.7 px). Together the five labels fit, so each stands on one line and the bar is 73 px high instead of 85. No column is under 44 px. The floating bar is 20 px narrower than the phone and does so from 324 px on. The numbers come with the template, so a prerendered bar has its final height.',
      },
    },
  },
  render: (args) => ({
    props: args,
    // 322 px: the frame's border is not part of the phone.
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [showMore]="showMore" [moreLabel]="moreLabel" [variant]="variant"
         [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" (moreClick)="moreClick()" />`,
      '0',
      'de',
      322,
    ),
  }),
};

/** Since 3.16: Rechnungen as the current destination; `wallet` is in the inline set, so it renders without a request. */
export const FinanceDestination: Story = {
  name: 'Finance Destination',
  args: {
    items: [
      { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
      { id: 'invoices', label: 'Rechnungen', icon: 'wallet', route: '/invoices' },
      { id: 'customers', label: 'Kunden', icon: 'users', route: '/customers' },
    ],
    activeRoute: '/invoices',
    ariaLabel: 'Hauptnavigation',
    variant: 'docked',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [ariaLabel]="ariaLabel" [variant]="variant" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
      '0',
      'de',
    ),
  }),
};

/** Six destinations: the first four stay and "Mehr" links to a page that lists the rest; a hidden destination makes "Mehr" current. */
export const OverflowMore: Story = {
  args: {
    items: sixDestinations,
    activeRoute: '/customers',
    variant: 'floating',
    moreLabel: 'Mehr',
    moreRoute: '/more',
    ariaLabel: 'Hauptnavigation',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [variant]="variant" [ariaLabel]="ariaLabel"
         [moreLabel]="moreLabel" [moreRoute]="moreRoute" [fixed]="fixed" />`,
      '16px',
      'de',
    ),
  }),
};

/**
 * `showMore` (since 3.18): two destinations plus "More" although both fit;
 * "More" is current on a sub-page of `moreRoute`.
 */
export const ShowMore: Story = {
  args: {
    items: twoDestinations,
    showMore: true,
    moreRoute: '/more',
    activeRoute: '/more/settings',
    variant: 'docked',
    ariaLabel: 'Main navigation',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [showMore]="showMore" [moreRoute]="moreRoute" [activeRoute]="activeRoute"
         [variant]="variant" [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
    ),
  }),
};

/**
 * `showMore` (since 3.18): a bar with fixed slots, two destinations plus
 * "Mehr", floating; "Mehr" is current on its own page.
 */
export const ShowMoreGerman: Story = {
  name: 'Show More (German, floating)',
  args: {
    items: [
      { id: 'overview', label: 'Übersicht', icon: 'home', route: '/uebersicht' },
      { id: 'costs', label: 'Kosten', icon: 'banknotes', route: '/kosten' },
    ],
    showMore: true,
    moreLabel: 'Mehr',
    moreRoute: '/mehr',
    activeRoute: '/mehr',
    variant: 'floating',
    ariaLabel: 'Hauptnavigation',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [showMore]="showMore" [moreLabel]="moreLabel" [moreRoute]="moreRoute"
         [activeRoute]="activeRoute" [variant]="variant" [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
      '16px',
      'de',
    ),
  }),
};

/** `showMore` with `maxItems` 3: "More" takes one of the three entries, so Projects moves behind it; without `moreRoute` "More" is a button that emits `moreClick`. */
export const ShowMoreFixedSlots: Story = {
  name: 'Show More with Fixed Slots',
  args: {
    items: [...twoDestinations, { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects' }],
    maxItems: 3,
    showMore: true,
    activeRoute: '/',
    variant: 'docked',
    ariaLabel: 'Main navigation',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [maxItems]="maxItems" [showMore]="showMore" [activeRoute]="activeRoute"
         [variant]="variant" [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" (moreClick)="moreClick($event)" />`,
    ),
  }),
};

/** Badges sit on the icon; screen readers hear the label followed by `badgeAriaLabel`. */
export const WithBadges: Story = {
  args: {
    items: [
      twoDestinations[0],
      { id: 'inbox', label: 'Eingang', icon: 'inbox', route: '/inbox', badge: { value: 3, tone: 'primary' } },
      twoDestinations[1],
    ],
    activeRoute: '/',
    variant: 'floating',
    badgeAriaLabel: '{value} neu',
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [variant]="variant" [badgeAriaLabel]="badgeAriaLabel" [fixed]="fixed" />`,
      '16px',
    ),
  }),
};

/** `moreBadge` (since 3.31): overflow, a hidden destination is current, so "More" carries the badge on its pill. */
export const MoreBadge: Story = {
  name: 'More Badge',
  args: {
    items: [
      { id: 'overview', label: 'Overview', icon: 'home', route: '/' },
      { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects', badge: { value: 2, tone: 'primary' } },
      { id: 'tasks', label: 'Tasks', icon: 'check-circle', route: '/tasks' },
      { id: 'documents', label: 'Documents', icon: 'file-text', route: '/documents' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar', route: '/calendar' },
      { id: 'customers', label: 'Customers', icon: 'users', route: '/customers' },
    ],
    activeRoute: '/customers',
    moreRoute: '/more',
    moreBadge: { value: 3, tone: 'primary' },
    variant: 'docked',
    ariaLabel: 'Main navigation',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          '`moreBadge` (since 3.31): six destinations, so the first four stay and "More" takes the rest. A hidden destination (Customers) is current, so "More" is current and its badge sits on the pill. The kit does not add up the hidden badges: the app passes the value. Screen readers hear "Projects 2 new" and "More 3 new" (`badgeAriaLabel`).',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [moreRoute]="moreRoute" [moreBadge]="moreBadge"
         [variant]="variant" [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
    ),
  }),
};

/** The *More Badge* destinations: four stay, "More" takes the rest. */
const moreBadgeItems: BottomNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'home', route: '/' },
  { id: 'projects', label: 'Projects', icon: 'folder', route: '/projects', badge: { value: 2, tone: 'primary' } },
  { id: 'tasks', label: 'Tasks', icon: 'check-circle', route: '/tasks' },
  { id: 'documents', label: 'Documents', icon: 'file-text', route: '/documents' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar', route: '/calendar' },
  { id: 'customers', label: 'Customers', icon: 'users', route: '/customers' },
];

/** Since 3.33: a three-character More badge stays inside the bar. */
export const MoreBadgeThreeCharacters: Story = {
  name: 'More Badge, Three Characters',
  parameters: {
    // Fullscreen: the 360 px phone frames fill a 360 px viewport (the padded
    // canvas would push their end edge, and the badge, out of view).
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.33: "99+" on the "More" entry of a five-entry bar at 360 px, docked and floating. On the last entry a badge that would pass the entry\'s edge moves left until it ends there (at 360 px the 99+ badge ends 8 px inside the docked and 9 px inside the floating bar\'s edge); a badge that fits ("3" in *More Badge*) stays where it always sat, 6 px right of the pill centre, and badges on the other entries ("2" on Projects) never move. The value is shown as passed, never shortened. Known limit (since 3.35): "99+" (37.4 px) starts 3.2 px (docked) / 3.5 px (floating) left of the pill centre and covers two of the More glyph\'s three dots; the label and the read badge text still name the entry.',
      },
    },
  },
  render: () => ({
    props: { moreBadgeItems, ninetyNine: { value: '99+', tone: 'primary' } },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${phoneFrame(
          `<lc-bottom-nav [items]="moreBadgeItems" activeRoute="/customers" moreRoute="/more" [moreBadge]="ninetyNine"
             variant="docked" [fixed]="false" ariaLabel="Main navigation, docked" />`,
        )}
        ${phoneFrame(
          `<lc-bottom-nav [items]="moreBadgeItems" activeRoute="/customers" moreRoute="/more" [moreBadge]="ninetyNine"
             variant="floating" [fixed]="false" ariaLabel="Main navigation, floating" />`,
        )}
      </div>`,
  }),
};

/** Since 4.1: badges from right to left, on the icon's left. */
export const BadgesRtl: Story = {
  name: 'Badges Rtl',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1 a badge under `dir="rtl"` stands on the icon\'s left, 6 px from its middle, as it stands on the right in a page that reads from left to right. "99+" on the last entry of five would pass the entry\'s edge, so it ends there and grows towards the middle. The text of a badge follows the page on every entry.',
      },
    },
  },
  render: () => ({
    props: {
      three: [
        { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
        { id: 'inbox', label: 'Eingang', icon: 'inbox', route: '/inbox', badge: { value: 3, tone: 'primary' } },
        { id: 'customers', label: 'Kunden', icon: 'users', route: '/customers' },
      ],
      six: sixDestinations.map((item) => (item.id === 'projects' ? { ...item, badge: { value: 2, tone: 'primary' } } : item)),
      ninetyNine: { value: '99+', tone: 'primary' },
    },
    template: `
      <div dir="rtl" style="display: flex; flex-direction: column; gap: 16px;">
        ${phoneFrame(
          `<lc-bottom-nav [items]="three" activeRoute="/" variant="floating" [fixed]="false" badgeAriaLabel="{value} neu" ariaLabel="Hauptnavigation, schwebend" />`,
          '16px',
          'de',
        )}
        ${phoneFrame(
          `<lc-bottom-nav [items]="six" activeRoute="/calendar" moreLabel="Mehr" moreRoute="/more" [moreBadge]="ninetyNine" badgeAriaLabel="{value} neu"
             variant="docked" [fixed]="false" ariaLabel="Hauptnavigation, angedockt" />`,
          '0',
          'de',
        )}
      </div>`,
  }),
};

/** `moreBadge` with `showMore` (since 3.31): two destinations plus "Mehr", which is read as "Mehr 1 offen". */
export const MoreBadgeGerman: Story = {
  name: 'More Badge (German, floating)',
  args: {
    items: [
      { id: 'overview', label: 'Übersicht', icon: 'home', route: '/uebersicht' },
      { id: 'costs', label: 'Kosten', icon: 'banknotes', route: '/kosten' },
    ],
    showMore: true,
    moreLabel: 'Mehr',
    moreRoute: '/mehr',
    activeRoute: '/kosten',
    moreBadge: { value: 1, tone: 'warning' },
    badgeAriaLabel: '{value} offen',
    variant: 'floating',
    ariaLabel: 'Hauptnavigation',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          '`moreBadge` with `showMore` (since 3.31): a bar with two destinations plus "Mehr", which carries the open assignments behind it. With `badgeAriaLabel="{value} offen"` screen readers hear "Mehr 1 offen".',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: phoneFrame(
      `<lc-bottom-nav [items]="items" [showMore]="showMore" [moreLabel]="moreLabel" [moreRoute]="moreRoute"
         [activeRoute]="activeRoute" [moreBadge]="moreBadge" [badgeAriaLabel]="badgeAriaLabel" [variant]="variant"
         [ariaLabel]="ariaLabel" [fixed]="fixed" (itemReselect)="itemReselect($event)" />`,
      '16px',
      'de',
    ),
  }),
};

/** A bar with two destinations: Kosten with a badge, "Mehr" with `moreBadge`. */
const barItems: BottomNavItem[] = [
  { id: 'overview', label: 'Übersicht', icon: 'home', route: '/uebersicht' },
  { id: 'costs', label: 'Kosten', icon: 'banknotes', route: '/kosten', badge: { value: 2, tone: 'primary' } },
];
const barItemsCostsCurrent: BottomNavItem[] = [
  barItems[0],
  { ...barItems[1], badge: { value: 4, tone: 'success' } },
];

/** Since 3.32: a badge on the current pill reads like a badge on the bar. */
export const CurrentPillBadges: Story = {
  name: 'Badges on the Current Pill',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.32 (WCAG 1.4.3): a badge on the current pill has the bar colour under its own translucent fill, so it reads exactly like a badge on the bar. Every tone keeps at least 4.5:1 there in both themes. Badges off the current pill (Kosten in the first two bars, Mehr in the third) keep their colours. The backdrop reads `--lc-bottom-nav-bg` when the app sets it.',
      },
    },
  },
  render: () => ({
    props: { barItems, barItemsCostsCurrent, openAssignments: { value: 1, tone: 'warning' }, offenLabel: '{value} offen' },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 360px;">
        <lc-bottom-nav [items]="barItems" [showMore]="true" moreLabel="Mehr" moreRoute="/mehr" activeRoute="/mehr/stammdaten"
          [moreBadge]="openAssignments" [badgeAriaLabel]="offenLabel" variant="floating" [fixed]="false" ariaLabel="Hauptnavigation, schwebend" />
        <lc-bottom-nav [items]="barItems" [showMore]="true" moreLabel="Mehr" moreRoute="/mehr" activeRoute="/mehr/stammdaten"
          [moreBadge]="openAssignments" [badgeAriaLabel]="offenLabel" variant="docked" [fixed]="false" ariaLabel="Hauptnavigation, angedockt" />
        <lc-bottom-nav [items]="barItemsCostsCurrent" [showMore]="true" moreLabel="Mehr" moreRoute="/mehr" activeRoute="/kosten"
          [moreBadge]="openAssignments" [badgeAriaLabel]="offenLabel" variant="floating" [fixed]="false" ariaLabel="Hauptnavigation, Kosten aktuell" />
      </div>`,
  }),
};

/** Fixed to the viewport (`fixed=true`, the default in apps): open the story on its own to see it at the bottom. */
export const FixedToViewport: Story = {
  args: { items: twoDestinations, activeRoute: '/', variant: 'floating', fixed: true },
  parameters: { docs: { disable: true }, layout: 'fullscreen' },
};

/** Five German destinations, one with a long label. */
const germanDestinations: BottomNavItem[] = [
  { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
  { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects' },
  { id: 'documents', label: 'Dokumente', icon: 'file-text', route: '/documents' },
  { id: 'tasks', label: 'Aufgaben', icon: 'check-circle', route: '/tasks' },
  { id: 'settings', label: 'Einstellungen', icon: 'settings', route: '/settings' },
];

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<BottomNavComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** Raises the root text size in the canvas only (`#storybook-root`), so the docs page keeps 100 %. */
const largeTextStyle = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** The floating bar fixed to a phone screen at 200 % text, German labels. */
export const FloatingLargeText: LargeTextStory = {
  name: 'Floating at 200 % Text (German, fixed)',
  args: { items: germanDestinations, activeRoute: '/', variant: 'floating', fixed: true, ariaLabel: 'Hauptnavigation', textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    docs: { disable: true },
    layout: 'fullscreen',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize"
           style="min-height: 100vh; box-sizing: border-box; padding: 1rem; background: var(--lc-sheet); color: var(--lc-ink);">
        <h1 style="margin: 0 0 0.5rem; font-size: 1.5rem; line-height: 1.25;">Übersicht</h1>
        <p style="margin: 0; font-size: 1rem; line-height: 1.5;">Jede Spalte ist so breit, wie ihre Beschriftung es braucht. Passen nicht alle in die Leiste, brechen sie um, statt über den Rand zu laufen.</p>
        <lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [variant]="variant" [fixed]="fixed" [ariaLabel]="ariaLabel" />
      </div>
      ${largeTextStyle}`,
  }),
};

/** A long label stands on one line beside short ones (since 4.1), also at 320 px (since 4.2). */
export const LongLabelDe: Story = {
  name: 'Long Label Beside Short Ones (DE, fixed)',
  args: {
    items: [
      { id: 'overview', label: 'Übersicht', icon: 'home', route: '/' },
      { id: 'tasks', label: 'Aufgaben', icon: 'check-circle', route: '/tasks' },
      { id: 'projects', label: 'Projekte', icon: 'folder', route: '/projects' },
      { id: 'invoices', label: 'Rechnungen', icon: 'wallet', route: '/invoices' },
    ],
    activeRoute: '/invoices',
    showMore: true,
    moreLabel: 'Mehr',
    variant: 'floating',
    fixed: true,
    ariaLabel: 'Hauptnavigation',
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A long label stands on one line beside short ones. "Rechnungen" is 66.7 px wide at 11 px; five equal columns are 64.4 px wide on a phone of 360 px and 56.4 px at 320 px. Since 4.2 its column grows and the four others share the rest, so the bar is 74 px high instead of 86 from 320 px on (since 4.1 the label could reach 4 px past its column, which was enough from 360 px on). The numbers come with the template, so a prerendered bar has its final height.',
      },
      story: { inline: false, height: '260px' },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="min-height: 100vh; box-sizing: border-box; padding: 1rem; background: var(--lc-sheet); color: var(--lc-ink);">
        <h1 style="margin: 0 0 0.5rem; font-size: 1.5rem; line-height: 1.25;">Rechnungen</h1>
        <p style="margin: 0; font-size: 1rem; line-height: 1.5;">Vier Rechnungen sind offen, eine davon seit dem 2. November.</p>
        <lc-bottom-nav [items]="items" [activeRoute]="activeRoute" [showMore]="showMore" [moreLabel]="moreLabel" [variant]="variant" [fixed]="fixed"
                       [ariaLabel]="ariaLabel" (itemReselect)="itemReselect($event)" (moreClick)="moreClick()" />
      </div>`,
  }),
};

/** Docked and floating bars with 3, 4 and 5 German destinations at 200 % text, in the flow. */
export const ItemCountsLargeText: LargeTextStory = {
  name: 'Item Counts at 200 % Text (German, docked and floating)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Three, four and five destinations, docked (full width) and floating (10 px from the sides), with the root text at 200 %. A column grows with its label as long as all labels fit the bar together. Otherwise the items share the width equally, and a label that does not fit wraps and hyphenates (`lang="de"`) instead of widening the bar. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      three: germanDestinations.slice(0, 3),
      four: germanDestinations.slice(0, 4),
      five: germanDestinations,
    },
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize"
           style="display: flex; flex-direction: column; gap: 1.5rem; padding: 1rem 0; background: var(--lc-sheet);">
        <lc-bottom-nav variant="docked" [fixed]="false" [items]="three" activeRoute="/" ariaLabel="Drei Ziele, angedockt" />
        <lc-bottom-nav variant="docked" [fixed]="false" [items]="four" activeRoute="/" ariaLabel="Vier Ziele, angedockt" />
        <lc-bottom-nav variant="docked" [fixed]="false" [items]="five" activeRoute="/" ariaLabel="Fünf Ziele, angedockt" />
        <div style="display: flex; flex-direction: column; gap: 1.5rem; padding: 0 16px;">
          <lc-bottom-nav variant="floating" [fixed]="false" [items]="three" activeRoute="/" ariaLabel="Drei Ziele, schwebend" />
          <lc-bottom-nav variant="floating" [fixed]="false" [items]="four" activeRoute="/" ariaLabel="Vier Ziele, schwebend" />
          <lc-bottom-nav variant="floating" [fixed]="false" [items]="five" activeRoute="/" ariaLabel="Fünf Ziele, schwebend" />
        </div>
      </div>
      ${largeTextStyle}`,
  }),
};
