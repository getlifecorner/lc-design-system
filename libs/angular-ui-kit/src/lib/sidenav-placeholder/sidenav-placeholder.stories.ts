import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { NavigationItem } from '@lifecorner/angular-ui-kit/models';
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

type Args = SidenavPlaceholderComponent & { items: NavigationItem[] };

/**
 * Placeholder and sidenav, side by side, with the same bindings; each in a
 * 480 px tall block column (like the app shell's: a percentage `width`
 * resolves against it).
 */
const pair = (column = 'auto') => `
  <div style="display: flex; gap: 32px; align-items: flex-start; flex-wrap: wrap;">
    <figure style="margin: 0;">
      <div class="story-column" style="height: 480px; width: ${column};">
        <lc-sidenav-placeholder [items]="items" [activeRoute]="activeRoute" [collapsed]="collapsed" [open]="open"
          [width]="width" [variant]="variant" [theme]="theme" [position]="position" [showLogo]="showLogo" [logoSize]="logoSize" [itemSize]="itemSize" />
      </div>
      <figcaption style="font-size: 12px; color: var(--lc-ink-3); margin-top: 8px;">lc-sidenav-placeholder</figcaption>
    </figure>
    <figure style="margin: 0;">
      <div class="story-column" style="height: 480px; width: ${column};">
        <lc-sidenav ${SAMPLE_LOGO} ${SAMPLE_MARK} mode="docked" [mobileBreakpoint]="0" [items]="items" [activeRoute]="activeRoute" [collapsed]="collapsed" [open]="open"
          [width]="width" [variant]="variant" [theme]="theme" [position]="position" [showLogo]="showLogo" [logoSize]="logoSize" [itemSize]="itemSize" />
      </div>
      <figcaption style="font-size: 12px; color: var(--lc-ink-3); margin-top: 8px;">lc-sidenav</figcaption>
    </figure>
  </div>`;

const meta: Meta<Args> = {
  title: 'Navigation/Sidenav Placeholder',
  component: SidenavPlaceholderComponent,
  decorators: [moduleMetadata({ imports: [SidenavComponent] })],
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
  },
  parameters: {
    docs: {
      description: {
        component: `
\`lc-sidenav-placeholder\` is a stand-in for a docked \`lc-sidenav\`, shown while it loads (since 3.6). It is an inert skeleton
of the rail with exactly the sidenav's boxes — the same container, width, logo block, rows, sections and
expanded groups, from the same classes and the same box rules — so swapping it for the sidenav moves
nothing (CLS 0). Give it the sidenav's bindings.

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
