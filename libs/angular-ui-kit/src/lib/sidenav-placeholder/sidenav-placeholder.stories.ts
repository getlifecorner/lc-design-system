import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
import { IconComponent } from '../icon/icon.component';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { SidenavPlaceholderComponent } from './sidenav-placeholder.component';

/** The sample company's mark (served for the stories only), for a header without `logo="full"`. */
const SAMPLE_MARK =
  'logoEmblemSrc="/sample/mark.svg" logoDarkEmblemSrc="/sample/mark-dark.svg" logoEmblemSrcWidth="64" logoEmblemSrcHeight="64"';
/** The sample company's lockup (served for the stories only), for `logo="full"` and an expanded sidenav. */
const SAMPLE_LOGO = 'logoSrc="/sample/logo.svg" logoDarkSrc="/sample/logo-dark.svg" logoSrcWidth="485" logoSrcHeight="100"';

const items: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  { id: 'projects', icon: 'folder', label: 'Projekte', route: '/projects', displayOrder: 2 },
  { id: 'lists', icon: 'check', label: 'Listen', route: '/lists', displayOrder: 3 },
  { id: 'calendar', icon: 'calendar', label: 'Kalender', route: '/calendar', displayOrder: 4 },
  { id: 'settings', icon: 'settings', label: 'Einstellungen', route: '/settings', displayOrder: 5 },
];

const sectioned: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/', displayOrder: 1 },
  {
    id: 'costs', icon: 'banknotes', label: 'Kosten', route: '', displayOrder: 2,
    children: [
      { id: 'budget', icon: 'chart-bar', label: 'Budget', route: '/costs/budget', displayOrder: 1 },
      { id: 'invoices', icon: 'building-library', label: 'Rechnungen', route: '/costs/invoices', displayOrder: 2 },
    ],
  },
  {
    id: 'workspace', icon: '', label: 'Projektraum', route: '', displayOrder: 3, isSection: true,
    children: [
      { id: 'members', icon: 'users', label: 'Mitglieder', route: '/members', displayOrder: 1 },
      { id: 'notifications', icon: 'bell-alert', label: 'Benachrichtigungen', route: '/notifications', displayOrder: 2 },
    ],
  },
];

/** A group with a page of its own, and a section of items with and without an icon (4.1). */
const linked: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
  {
    id: 'projects', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2,
    children: [
      { id: 'morgenbucht', icon: 'sun', label: 'Morgenbucht roof garden', route: '/projects/morgenbucht', displayOrder: 1 },
      { id: 'ostkai', icon: 'building-library', label: 'Ostkai courtyard', route: '/projects/ostkai', displayOrder: 2 },
    ],
  },
  {
    id: 'office', icon: '', label: 'Office', route: '', displayOrder: 3, isSection: true,
    children: [
      { id: 'invoices', icon: 'document-text', label: 'Invoices', route: '/invoices', displayOrder: 1 },
      { id: 'contracts', icon: '', label: 'Contracts', route: '/contracts', displayOrder: 2 },
      {
        id: 'support', icon: '', label: 'Support', route: '/support', displayOrder: 3,
        children: [
          { id: 'open', icon: 'bell', label: 'Open', route: '/support/open', displayOrder: 1 },
          { id: 'solved', icon: '', label: 'Solved', route: '/support/solved', displayOrder: 2 },
        ],
      },
    ],
  },
];

/** Two sections that fold and one that doesn't (4.1). */
const foldable: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
  {
    id: 'projects', icon: '', label: 'Projects', route: '', displayOrder: 2, isSection: true, collapsible: true,
    children: [
      { id: 'morgenbucht', icon: 'sun', label: 'Morgenbucht roof garden', route: '/projects/morgenbucht', displayOrder: 1 },
      { id: 'halmgrund', icon: 'home', label: 'Halmgrund green roof', route: '/projects/halmgrund', displayOrder: 2 },
    ],
  },
  {
    id: 'office', icon: '', label: 'Office', route: '', displayOrder: 3, isSection: true, collapsible: true,
    children: [
      { id: 'invoices', icon: 'document-text', label: 'Invoices', route: '/invoices', displayOrder: 1 },
      { id: 'contracts', icon: 'clipboard', label: 'Contracts', route: '/contracts', displayOrder: 2 },
    ],
  },
  {
    id: 'account', icon: '', label: 'Account', route: '', displayOrder: 4, isSection: true,
    children: [{ id: 'settings', icon: 'settings', label: 'Settings', route: '/settings', displayOrder: 1 }],
  },
];

/** Groups three levels deep, a group that is still loading, and a group in a section (4.1). */
const tree: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
  {
    id: 'projects', icon: 'folder', label: 'Projects', route: '', displayOrder: 2,
    children: [
      { id: 'morgenbucht', icon: 'sun', label: 'Morgenbucht roof garden', route: '/projects/morgenbucht', displayOrder: 1 },
      {
        id: 'halmgrund', icon: 'home', label: 'Halmgrund green roof', route: '', displayOrder: 2,
        children: [
          { id: 'plans', icon: 'pencil', label: 'Plans', route: '/projects/halmgrund/plans', displayOrder: 1 },
          {
            id: 'visits', icon: 'calendar', label: 'Site visits', route: '', displayOrder: 2,
            children: [
              { id: 'done', icon: 'check', label: 'Done', route: '/projects/halmgrund/visits/done', displayOrder: 1 },
              { id: 'planned', icon: 'clock', label: 'Planned', route: '/projects/halmgrund/visits/planned', displayOrder: 2 },
            ],
          },
        ],
      },
    ],
  },
  { id: 'customers', icon: 'users', label: 'Customers', route: '', displayOrder: 3, hasChildren: true, childrenLoading: true },
  { id: 'tasks', icon: 'check-circle', label: 'Tasks', route: '/tasks', displayOrder: 4 },
  {
    id: 'office', icon: '', label: 'Office', route: '', displayOrder: 5, isSection: true,
    children: [
      {
        id: 'support', icon: 'envelope', label: 'Support', route: '', displayOrder: 1,
        children: [
          { id: 'open', icon: 'bell', label: 'Open', route: '/support/open', displayOrder: 1 },
          { id: 'solved', icon: 'check', label: 'Solved', route: '/support/solved', displayOrder: 2 },
        ],
      },
      { id: 'team', icon: 'users', label: 'Team', route: '/team', displayOrder: 2 },
    ],
  },
];

type Args = SidenavPlaceholderComponent & { items: NavigationItem[] };

/** The sidenav's bindings that the placeholder takes too. */
const BINDINGS = `[items]="items" [activeRoute]="activeRoute" [collapsed]="collapsed" [open]="open"
          [width]="width" [variant]="variant" [theme]="theme" [position]="position" [showLogo]="showLogo" [logoSize]="logoSize" [itemSize]="itemSize"
          [expandedGroups]="expandedGroups" [collapsedSections]="collapsedSections" [groupLinks]="groupLinks" [reserveIcon]="reserveIcon" [railItems]="railItems" [showCollapseToggle]="showCollapseToggle"`;

const PLACEHOLDER = `<lc-sidenav-placeholder ${BINDINGS} [topHeight]="topHeight" [railTopHeight]="railTopHeight" [bottomHeight]="bottomHeight" />`;

/**
 * The sidenav it stands in for. What stands in its slots has the height the placeholder gets: with a `topHeight` a
 * search trigger in `[sidenav-top]`, with a `railTopHeight` the same as an icon button in `[sidenav-rail-top]`, with a
 * `bottomHeight` an account button in `[sidenav-bottom]` (a rail shows its avatar only).
 */
const SIDENAV = `<lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK} mode="docked" [mobileBreakpoint]="0" ${BINDINGS}>
          @if (topHeight) {
            <button sidenav-top type="button" [style.height]="topHeight"
                    style="display: flex; align-items: center; gap: 8px; width: 100%; padding: 0 12px; border: 1px solid var(--lc-field-line); border-radius: var(--lc-radius-control); background: var(--lc-field); color: var(--lc-ink-2); font: inherit; cursor: pointer;">
              <lc-icon name="search" size="sm" [decorative]="true" />Search
            </button>
          }
          @if (railTopHeight) {
            <button sidenav-rail-top type="button" aria-label="Search" [style.height]="railTopHeight"
                    style="display: grid; place-items: center; width: 44px; padding: 0; border: 1px solid var(--lc-field-line); border-radius: var(--lc-radius-control); background: var(--lc-field); color: var(--lc-ink-2); cursor: pointer;">
              <lc-icon name="search" size="sm" [decorative]="true" />
            </button>
          }
          @if (bottomHeight) {
            <button sidenav-bottom type="button" aria-label="Ravi Menon" [style.height]="bottomHeight"
                    style="display: flex; align-items: center; gap: 12px; width: 100%; padding: 0 8px; overflow: hidden; border: 0; border-radius: var(--lc-radius-control); background: none; color: var(--lc-ink); font: inherit; cursor: pointer;">
              <span aria-hidden="true" style="flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--lc-member-6); color: var(--lc-on-member);"><lc-icon name="user" size="xs" [decorative]="true" /></span>
              @if (!collapsed) {Ravi Menon}
            </button>
          }
        </lc-sidenav>`;

/**
 * Placeholder and sidenav, side by side, with the same bindings; each in a
 * 480 px tall block column (like the app shell's: a percentage `width`
 * resolves against it).
 */
const pair = (column = 'auto', height = '480px') => `
  <div style="display: flex; gap: 32px; align-items: flex-start; flex-wrap: wrap;">
    <figure style="margin: 0;">
      <div class="story-column" style="height: ${height}; width: ${column};">
        ${PLACEHOLDER}
      </div>
      <figcaption style="font-size: 12px; color: var(--lc-ink-3); margin-top: 8px;">lc-sidenav-placeholder</figcaption>
    </figure>
    <figure style="margin: 0;">
      <div class="story-column" style="height: ${height}; width: ${column};">
        ${SIDENAV}
      </div>
      <figcaption style="font-size: 12px; color: var(--lc-ink-3); margin-top: 8px;">lc-sidenav</figcaption>
    </figure>
  </div>`;

const meta: Meta<Args> = {
  title: 'Navigation/Sidenav Placeholder',
  component: SidenavPlaceholderComponent,
  decorators: [moduleMetadata({ imports: [SidenavComponent, IconComponent] })],
  args: {
    items,
    activeRoute: '/',
    collapsed: false,
    open: true,
    width: '320px',
    variant: 'default',
    theme: 'auto',
    position: 'left',
    showLogo: false,
    logoSize: 'md',
    itemSize: 'md',
    topHeight: '',
    expandedGroups: [],
    collapsedSections: [],
    groupLinks: false,
    reserveIcon: false,
    railItems: null,
    railTopHeight: '',
    bottomHeight: '',
    showCollapseToggle: false,
  },
  argTypes: {
    items: {
      control: 'object',
      description: 'Navigation items, the same value as on `lc-sidenav`: they give the number of rows, the sections and the groups that start expanded',
      table: { defaultValue: { summary: '[]' } },
    },
    activeRoute: {
      control: 'text',
      description: 'The current route, as on `lc-sidenav`: it decides which group starts expanded (when empty, the router URL does)',
      table: { defaultValue: { summary: "''" } },
    },
    collapsed: {
      control: 'boolean',
      description: 'The 66 px icon rail. One-way here (a `model` on `lc-sidenav`)',
      table: { defaultValue: { summary: 'false' } },
    },
    open: {
      control: 'boolean',
      description: 'Whether the docked rail is open; a closed one is 0 px wide',
      table: { defaultValue: { summary: 'false' } },
    },
    width: {
      control: 'text',
      description: 'Width of the rail (CSS value), as on `lc-sidenav`',
      table: { defaultValue: { summary: "'320px'" } },
    },
    variant: {
      control: 'select',
      options: ['default', 'transparent'],
      description: 'Surface, as on `lc-sidenav`: `default` (the rail) or `transparent` (the side navigation on the page, 48 px pills)',
      table: { defaultValue: { summary: 'default' } },
    },
    theme: {
      control: 'select',
      options: ['auto', 'light', 'dark'],
      description: 'Theme, as on `lc-sidenav`',
      table: { defaultValue: { summary: 'auto' } },
    },
    position: {
      control: 'select',
      options: ['left', 'right'],
      description: 'Position, as on `lc-sidenav`',
      table: { defaultValue: { summary: 'left' } },
    },
    showLogo: {
      control: 'boolean',
      description: 'Reserves the logo block, as `showLogo` on `lc-sidenav`',
      table: { defaultValue: { summary: 'false' } },
    },
    logoSize: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Height of the logo block (56 · 56 · 64 · 80 · 112 px), as on `lc-sidenav`',
      table: { defaultValue: { summary: 'md' } },
    },
    itemSize: {
      control: 'select',
      options: ['md', 'sm'],
      description:
        "Height of the rows, as on `lc-sidenav` (since 3.65): `'sm'` draws 36 px rows from 1024 px window width with a mouse or trackpad. Give both the same value, else the rail shifts when it loads",
      table: { defaultValue: { summary: 'md' } },
    },
    topHeight: {
      control: 'text',
      description:
        "Since 4.1: height of what stands in `[sidenav-top]` of `lc-sidenav`, e.g. `'40px'` or `'2.5rem'`: draws a shape of that height above the rows. Empty: no room. Follows `--lc-sidenav-top`; not shown on the collapsed rail",
      table: { defaultValue: { summary: "''" } },
    },
    expandedGroups: {
      control: 'object',
      description:
        'Since 4.1: ids of the open groups, at any depth, as on `lc-sidenav`; the groups around the current item are open anyway. One-way here (a `model` on `lc-sidenav`)',
      table: { defaultValue: { summary: '[]' } },
    },
    collapsedSections: {
      control: 'object',
      description:
        'Since 4.1: ids of the folded sections, as on `lc-sidenav`: their items are left out. The section with the current item stays open, and the rail ignores folding. One-way here (a `model` on `lc-sidenav`)',
      table: { defaultValue: { summary: '[]' } },
    },
    groupLinks: {
      control: 'boolean',
      description: 'Since 4.1: set it as on `lc-sidenav`: the same groups then stand open, also a group whose own page is current',
      table: { defaultValue: { summary: 'false' } },
    },
    reserveIcon: {
      control: 'boolean',
      description:
        'Since 4.1: items of a section without an `icon` keep the icon column, as on `lc-sidenav`. Inside a group the column is kept when another item of the group has an icon. Not on the collapsed rail',
      table: { defaultValue: { summary: 'false' } },
    },
    railItems: {
      control: 'object',
      description:
        'Since 4.2: what the collapsed rail draws instead of `items`, as on `lc-sidenav`: one icon per entry. Not used while expanded. `null`: the rail draws `items`',
      table: { defaultValue: { summary: 'null' } },
    },
    railTopHeight: {
      control: 'text',
      description:
        "Since 4.2: height of what stands in `[sidenav-rail-top]` of `lc-sidenav`, e.g. `'44px'`: draws a shape of that height, 44 px wide, above the icons of the collapsed rail. Empty: no room. Not shown while expanded",
      table: { defaultValue: { summary: "''" } },
    },
    bottomHeight: {
      control: 'text',
      description:
        "Since 4.2: height of what stands at the bottom edge of `lc-sidenav`, e.g. `'44px'` for an account button: `[sidenav-bottom]`, on the collapsed rail `[sidenav-rail-bottom]` where the app fills it. Empty: no room",
      table: { defaultValue: { summary: "''" } },
    },
    showCollapseToggle: {
      control: 'boolean',
      description:
        'Since 4.3: keeps the row of the collapse button at the bottom of the rail, as `showCollapseToggle` on `lc-sidenav`. Give both the same value',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
\`lc-sidenav-placeholder\` is a stand-in for a docked \`lc-sidenav\`, shown while it loads (since 3.6). It is an inert skeleton
of the rail with exactly the sidenav's boxes — the same container, width, logo block, rows, sections and
expanded groups, from the same classes and the same box rules — so swapping it for the sidenav moves
nothing (CLS 0). Give it the sidenav's bindings, since 4.1 also \`expandedGroups\`, \`collapsedSections\`, \`groupLinks\`
and \`reserveIcon\` where the app sets them. Content in \`[sidenav-top]\` needs its height in \`topHeight\` (since 4.1).

Use it as the \`@placeholder\` of a \`@defer (on viewport)\` block. In the app shell the navigation column is
hidden below 1024 px, so on a phone the trigger never fires and the sidenav's JavaScript never loads:

\`\`\`html
<div shell-nav>
  @defer (on viewport) {
    <lc-sidenav mode="docked" [open]="true" width="100%" [mobileBreakpoint]="0"
                variant="transparent" ariaLabel="Hauptnavigation" [items]="nav" [activeRoute]="url()" />
  } @placeholder {
    <lc-sidenav-placeholder [open]="true" width="100%" variant="transparent" [items]="nav" [activeRoute]="url()" />
  }
</div>
\`\`\`

- Import \`SidenavComponent\` only from \`@lifecorner/angular-ui-kit/sidenav\` and use it only inside the
  \`@defer\` block; any other use in the same component makes Angular load it eagerly.
- Outside the app shell, hide the placeholder's container below your breakpoint, or the trigger fires on
  phones too (correct, but it saves nothing).
- With a percentage \`width\` (\`100%\`), put the block in a container of definite width, as the app shell's
  column is. In a shrink-to-fit container (a flex-row item, an inline block) the sidenav's width follows its
  labels, which the placeholder cannot know.
- The section titles are 64 px bars: their line is the same height, the bar is not as wide as the text.
- Since 4.2: from 125 % text on \`lc-sidenav\` shows every name whole, on as many lines as it needs. The placeholder keeps
  their room: the names, hints, counts, arrows and actions of \`items\` take part, out of sight and as no text of its own.
  Put both into one element with the \`lang\` of the names. It doesn't know what is no part of \`items\`: a label from
  \`lcSidenavLabel\`, a \`childrenLoadingLabel\` of two lines, and \`brandName\` (its logo block has the height of a logo).
- \`topHeight\` is the height of everything in \`[sidenav-top]\`: \`40px\` for a search field of that height, for two of
  them also the 8 px between (\`88px\`). A length in \`rem\` grows with the text.
- Since 4.2: give \`railItems\` the same value; \`railTopHeight\` and \`bottomHeight\` are the heights of those slots.
- Since 4.3: \`showCollapseToggle\`, the same value as on \`lc-sidenav\`, keeps the row of the collapse button.
- Accessibility: \`aria-hidden="true"\` and \`inert\` — no landmark, no tab stop, nothing announced, so focus is
  never inside it when it is swapped. The landmark, \`aria-current\` and the tab order arrive with \`lc-sidenav\`.
  Static: no shimmer, nothing for reduced motion to stop.
- CSS hook: \`--lc-sidenav-placeholder-fill\` (default \`color-mix(in srgb, var(--lc-sidenav-fg) 16%, transparent)\`),
  \`GrayText\` in forced colours. The \`--lc-sidenav-*\` colour hooks apply as on \`lc-sidenav\`: set them on the element or
  any ancestor (since 3.15), e.g. one rule on an ancestor of both; a value on the element wins, and both win over \`theme\`.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<Args>;

/** The placeholder next to the sidenav it stands in for, with the same arguments: the same boxes. */
export const NextToTheSidenav: Story = {
  parameters: { lang: 'de' },
  name: 'Next to the sidenav',
  render: (args) => ({ props: args, template: pair() }),
};

/** The app shell's look: `variant="transparent"`, `width="100%"` in a 240 px column. */
export const Transparent: Story = {
  parameters: { lang: 'de' },
  name: 'Transparent',
  args: { variant: 'transparent', width: '100%' },
  render: (args) => ({ props: args, template: pair('240px') }),
};

/** The 66 px icon rail, side by side. */
export const Collapsed: Story = {
  name: 'Collapsed',
  args: { collapsed: true },
  render: (args) => ({ props: args, template: pair() }),
};

/** A section, a group expanded by `activeRoute` and the logo block. */
export const SectionsGroupsAndLogo: Story = {
  parameters: { lang: 'de' },
  name: 'Sections, groups and logo',
  args: { items: sectioned, activeRoute: '/costs/invoices', showLogo: true },
  render: (args) => ({ props: args, template: pair() }),
};

/**
 * One placeholder and one sidenav with a `theme`, in 150 px columns (a
 * pair fits 360 px); `elementStyle` goes onto both elements (an override
 * on the element).
 */
const hookPair = (theme: string, caption: string, elementStyle = '') => `
  <figure style="margin: 0;">
    <div style="display: flex; gap: 12px;">
      <div style="height: 320px; width: 150px;">
        <lc-sidenav-placeholder [items]="items" activeRoute="/" [open]="true" width="100%" theme="${theme}"${elementStyle} />
      </div>
      <div style="height: 320px; width: 150px;">
        <lc-sidenav mode="docked" [mobileBreakpoint]="0" [items]="items" activeRoute="/" [open]="true" width="100%" theme="${theme}"${elementStyle} />
      </div>
    </div>
    <figcaption style="font-size: 12px; color: var(--lc-ink-3); margin-top: 8px;">${caption}</figcaption>
  </figure>`;

/**
 * Since 3.15: the nine colour hooks set once on an ancestor reach the placeholder
 * and the sidenav, whatever their `theme`.
 */
export const HooksOnAnAncestor: Story = {
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'One wrapper sets all nine colour hooks: `--lc-sidenav-bg: var(--lc-fill-active)`, `--lc-sidenav-hover-bg: var(--lc-fill-hover)`, `--lc-sidenav-active-bg: var(--lc-fill)`, `--lc-sidenav-fg`, `-fg-active`, `-section-fg`, `-active-fg` and `-active-icon: var(--lc-on-fill)`, `--lc-sidenav-border: transparent`. A coloured ground also needs `--lc-sidenav-focus-ring: var(--lc-on-fill)`, which only the sidenav reads. Placeholder (left) and sidenav (right) with `theme` `dark`, `light` and `auto` all take them (white on `--lc-fill-active`, 9.35:1). The last pair is `dark` with `--lc-sidenav-bg: var(--lc-fill)` on the elements themselves: a value on the element wins over the ancestor, and both win over `theme`.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="--lc-sidenav-bg: var(--lc-fill-active); --lc-sidenav-hover-bg: var(--lc-fill-hover);
                  --lc-sidenav-active-bg: var(--lc-fill); --lc-sidenav-fg: var(--lc-on-fill);
                  --lc-sidenav-strong-fg: var(--lc-on-fill); --lc-sidenav-section-fg: var(--lc-on-fill);
                  --lc-sidenav-active-fg: var(--lc-on-fill); --lc-sidenav-active-icon: var(--lc-on-fill);
                  --lc-sidenav-border: transparent; --lc-sidenav-focus-ring: var(--lc-on-fill);
                  display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start;">
        ${hookPair('dark', 'theme="dark", hooks on the ancestor')}
        ${hookPair('light', 'theme="light", hooks on the ancestor')}
        ${hookPair('auto', 'theme="auto", hooks on the ancestor')}
        ${hookPair('dark', 'theme="dark", --lc-sidenav-bg on the element', ' style="--lc-sidenav-bg: var(--lc-fill)"')}
      </div>`,
  }),
};

/** Since 3.65: the 36 px rows of `itemSize="sm"`, expanded and collapsed. */
export const ItemSizeSm: Story = {
  name: 'Item Size Sm',
  args: { items: sectioned, activeRoute: '/costs/invoices', itemSize: 'sm', width: '240px' },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.65: `itemSize="sm"` on both. From 1024 px window width with a mouse or trackpad the rows are 36 px high and the headings closer, in the placeholder as in `lc-sidenav`, so the swap moves nothing. Below, the collapsed rail.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `${pair()}
      <div style="height: 32px;"></div>${pair().replace(/\[collapsed\]="collapsed"/g, '[collapsed]="true"')}`,
  }),
};

/** Since 4.1: `groupLinks` and `reserveIcon` as on the sidenav. */
export const GroupLinksAndReservedIcons: Story = {
  name: 'Group links and reserved icons',
  args: { items: linked, activeRoute: '/projects', groupLinks: true, reserveIcon: true, expandedGroups: ['support'], width: '280px' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: with `groupLinks` the page of a group can be the current one („Projects“), and the group then stands open in both. With `reserveIcon` the labels of a section start on one line in both: „Contracts“ and „Support“ have no icon, nor has „Solved“ inside the group.',
      },
    },
  },
  render: (args) => ({ props: args, template: pair('auto', '520px') }),
};

/** Since 4.1: the heading of a foldable section, and a folded one. */
export const FoldableSections: Story = {
  name: 'Foldable sections',
  args: { items: foldable, activeRoute: '/overview', collapsedSections: ['office'], width: '280px' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: a section with `collapsible: true` has the heading of `lc-sidenav`, a row of its own: a bar, and a square for the chevron at the end. „Office“ is folded by `collapsedSections`, so its items are left out; „Account“ cannot fold. The section with the current item stays open, and the collapsed rail shows every item.',
      },
    },
  },
  render: (args) => ({ props: args, template: pair() }),
};

type DensityArgs = Args & { density: 'compact' | 'roomy' };

/** Since 4.1: open groups at any depth. */
export const OpenGroups: StoryObj<DensityArgs> = {
  name: 'Open groups',
  args: {
    items: tree, activeRoute: '/overview', expandedGroups: ['projects', 'halmgrund', 'visits', 'customers', 'support'], width: '280px', density: 'compact',
  },
  argTypes: {
    density: {
      control: 'inline-radio',
      options: ['compact', 'roomy'],
      description: '`data-lc-density` around both. Story only, not a component input',
      table: { defaultValue: { summary: 'compact' } },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `expandedGroups` takes the ids that `lc-sidenav` gets, e.g. the ones an app keeps from the last visit. „Projects“, „Halmgrund green roof“ and „Site visits“ stand open inside each other, „Customers“ is open and still loading, „Support“ stands in a section. The groups around the current item are added on their own. Every row has the top and the height it has in `lc-sidenav`, with `itemSize="sm"`, `variant="transparent"`, on the collapsed rail and in both densities.',
      },
    },
  },
  render: (args) => ({ props: args, template: `<div [attr.data-lc-density]="density">${pair('auto', '780px')}</div>` }),
};

/** All that takes room beside a name, in German: a hint, counts, actions, arrows, headings, three levels. */
const largeText: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Übersicht', route: '/uebersicht', displayOrder: 1, badge: { value: 4 } },
  {
    id: 'invoices', icon: 'document-text', label: 'Rechnungen und Gutschriften', route: '/rechnungen', displayOrder: 2,
    action: { icon: 'plus', ariaLabel: 'Rechnung anlegen' },
    children: [
      {
        id: 'incoming', icon: 'bell', label: 'Rechnungseingangsprüfung', route: '/rechnungen/eingang', displayOrder: 1,
        badge: { value: 12, tone: 'warning', ariaLabel: '12 Rechnungen zu prüfen' },
      },
      {
        id: 'approval', icon: 'check-circle', label: 'Freigabe', route: '', displayOrder: 2,
        children: [{ id: 'site', icon: 'clock', label: 'Bauleitung Halmgrund', route: '/rechnungen/freigabe/bauleitung', displayOrder: 1 }],
      },
    ],
  },
  { id: 'cost-centres', icon: 'chart-bar', label: 'Kostenstellen', route: '/kostenstellen', hint: 'Desktop-App', displayOrder: 3 },
  {
    id: 'staff', icon: '', label: 'Personalverwaltung', route: '', displayOrder: 4, isSection: true, collapsible: true,
    children: [
      { id: 'team', icon: 'users', label: 'Projektteam', route: '/personal/team', displayOrder: 1, action: { icon: 'plus', ariaLabel: 'Person hinzufügen' } },
      { id: 'former', icon: 'archive-box', label: 'Ausgeschiedene Mitarbeitende', route: '/personal/archiv', displayOrder: 2, muted: true },
    ],
  },
  {
    id: 'documents', icon: '', label: 'Baustellenunterlagen', route: '', displayOrder: 5, isSection: true, action: { icon: 'plus', ariaLabel: 'Unterlage hinzufügen' },
    children: [{ id: 'plans', icon: 'folder', label: 'Pläne', route: '/unterlagen/plaene', displayOrder: 1 }],
  },
];

/** Root text size of a large-text story: `200%` is a browser or a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

/** Since 4.2 (WCAG 1.4.4): at enlarged text the docked rail shows every name whole, and the placeholder keeps their room. */
export const LargeTextDe: StoryObj<Args & { textSize: StoryTextSize }> = {
  name: 'At 200 % Text (German)',
  args: {
    items: largeText, activeRoute: '/rechnungen/eingang', groupLinks: true, expandedGroups: ['invoices', 'approval'], width: '264px', textSize: '200%',
  },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a browser's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'200%'" } },
    },
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 4.2: from 125 % text size (a 20 px root) the docked rail shows every name whole, on as many lines as it needs, with a hyphen where the language of the page has one (`lang`). A rail with a `width` in px does not grow with the text and cut most names to a few letters. A `hint` stands on the line under its name, and from the third level on the names get no further indent. The placeholder keeps the same room, so nothing moves when the sidenav comes. At 100 % (`textSize`) nothing changes: one line, "…" and the tooltip.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize">${pair('auto', 'auto')}</div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Since 4.1: the room of `[sidenav-top]`. */
export const TopSlot: Story = {
  name: 'Top slot',
  args: { items: linked, activeRoute: '/overview', topHeight: '40px', width: '240px' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.1: `topHeight="40px"` for a search field of 40 px in `[sidenav-top]`: the first row starts where it starts in `lc-sidenav`. The second pair stands in an element with `--lc-sidenav-top: 12px`, the room above the slot, and follows it. On the collapsed rail the slot is hidden in both.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 32px;">
        ${pair('auto', '360px')}
        <div style="--lc-sidenav-top: 12px;">${pair('auto', '360px')}</div>
      </div>`,
  }),
};

/** The entries of a rail of its own (4.2). */
const railEntries: NavigationItem[] = [
  { id: 'overview', icon: 'home', label: 'Overview', route: '/overview', displayOrder: 1 },
  { id: 'projects', icon: 'folder', label: 'Projects', route: '/projects', displayOrder: 2 },
  { id: 'calendar', icon: 'calendar', label: 'Calendar', route: '/calendar', displayOrder: 3 },
  { id: 'invoices', icon: 'wallet', label: 'Invoices', route: '/invoices', displayOrder: 4 },
];

/** Since 4.2: `railItems`, the room of `[sidenav-rail-top]` and of the slot at the bottom edge. */
export const RailWithItsOwnItems: Story = {
  name: 'Rail with its own items',
  args: { items: linked, railItems: railEntries, activeRoute: '/overview', collapsed: true, railTopHeight: '44px', bottomHeight: '44px' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.2: the collapsed rail with entries of its own. `railItems` has the value it has on `lc-sidenav`, so the placeholder draws the same four icons and not those of `items`; `railTopHeight="44px"` keeps the room of the icon button in `[sidenav-rail-top]` (52 px with the 8 px above it), `bottomHeight="44px"` that of the account button at the bottom edge. Without the first two the icons moved when the navigation came. Expanded, both draw `items`, and the slot at the top of the rail goes.',
      },
    },
  },
  render: (args) => ({ props: args, template: pair() }),
};

const area = (id: string, icon: string, label: string, displayOrder: number): NavigationItem => ({ id, icon, label, route: `/${id}`, displayOrder });

/** The sample company's 14 areas: more than the rail of the story is high. */
const areas: NavigationItem[] = [
  { id: 'planung', icon: '', label: 'Planung', route: '', displayOrder: 1, isSection: true, children: [area('projekte', 'folder', 'Projekte', 1), area('aufgaben', 'check-circle', 'Aufgaben', 2), area('kalender', 'calendar', 'Kalender', 3)] },
  { id: 'verwaltung', icon: '', label: 'Verwaltung', route: '', displayOrder: 2, isSection: true, children: [area('rechnungen', 'wallet', 'Rechnungen', 1), area('kostenstellen', 'chart-bar', 'Kostenstellen', 2), area('vertraege', 'document-text', 'Verträge', 3)] },
  { id: 'personal', icon: '', label: 'Personal', route: '', displayOrder: 3, isSection: true, children: [area('team', 'users', 'Team', 1), area('stundenzettel', 'clock', 'Stundenzettel', 2), area('abwesenheiten', 'sun', 'Abwesenheiten', 3)] },
  { id: 'einkauf', icon: '', label: 'Einkauf', route: '', displayOrder: 4, isSection: true, children: [area('bestellungen', 'clipboard', 'Bestellungen', 1), area('lieferanten', 'building-library', 'Lieferanten', 2), area('lagerbestand', 'archive-box', 'Lagerbestand', 3)] },
  { id: 'system', icon: '', label: 'System', route: '', displayOrder: 5, isSection: true, children: [area('benachrichtigungen', 'bell', 'Benachrichtigungen', 1), area('einstellungen', 'settings', 'Einstellungen', 2)] },
];

/** Since 4.2: the room of `[sidenav-bottom]`; the rows scroll above it. */
export const BottomSlot: Story = {
  name: 'Bottom slot',
  args: { items: areas, activeRoute: '/projekte', bottomHeight: '44px', width: '280px' },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 4.2: `bottomHeight="44px"` for an account button of 44 px in `[sidenav-bottom]`. The slot stands at the bottom edge with a line above it, 61 px high in all, and the 14 areas scroll above it, in the placeholder as in `lc-sidenav`: without its room the last rows would lose their place when the navigation comes.',
      },
    },
  },
  render: (args) => ({ props: args, template: pair() }),
};

/** Since 4.1: the placeholder becomes the sidenav after 1.5 s, and nothing moves. */
/** Expanded and as the 66 px rail, each beside the sidenav it stands in for. */
export const CollapseToggle: Story = {
  name: 'Collapse toggle',
  args: { items: tree, activeRoute: '/overview', expandedGroups: ['projects'], showCollapseToggle: true, bottomHeight: '44px', width: '260px' },
  parameters: {
    docs: {
      description: {
        story:
          '`showCollapseToggle` (since 4.3), the same value as on `lc-sidenav`: the placeholder keeps the row of the collapse button, 61 px high above what stands at the bottom edge, with a shape for its icon. Without it the rows can move when the sidenav comes. Above expanded, below as the 66 px rail; each time the placeholder is on the left.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, folded: true },
    template: `
      <div style="display: grid; gap: 24px;">
        ${pair('auto', '560px')}
        ${pair('auto', '560px').replaceAll('[collapsed]="collapsed"', '[collapsed]="folded"')}
      </div>`,
  }),
};

export const Swap: Story = {
  name: 'Swap',
  args: {
    items: tree, activeRoute: '/overview', expandedGroups: ['projects', 'halmgrund', 'visits', 'customers', 'support'], topHeight: '40px', width: '280px',
  },
  parameters: {
    docs: {
      description: {
        story:
          '`@defer { <lc-sidenav …/> } @placeholder { <lc-sidenav-placeholder …same bindings… topHeight="40px" /> }` with open groups and a search field in `[sidenav-top]`. The search field and every row keep their place and their height when the sidenav comes (since 4.1). Here `on timer(1500ms)` stands in for `on viewport`, so both states can be seen; reload the story to see it again.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="story-column" style="height: 780px;">
        @defer (on timer(1500ms)) {
        ${SIDENAV}
        } @placeholder {
        ${PLACEHOLDER}
        }
      </div>`,
  }),
};
