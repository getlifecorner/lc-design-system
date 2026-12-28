import type { Meta, StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { ComboboxComponent } from '@lifecorner/angular-ui-kit/combobox';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { ChipComponent, type ChipVariant } from './chip.component';

/**
 * Chips are compact elements for a value the user can remove, pick or filter by.
 * They can be static labels or interactive (removable). Use them in filter bars and
 * for selected values. To enter tags, use `lc-tag-input`.
 */
const meta: Meta<ChipComponent> = {
  title: 'Data Display/Chip',
  component: ChipComponent,
  args: { tone: 'neutral', variant: 'soft' },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending'],
      description: 'What the chip means',
      table: { defaultValue: { summary: "'neutral'" } },
    },
    variant: {
      control: 'select',
      options: ['soft', 'emphasis', 'quiet'],
      description: '`soft` is the tinted chip, `emphasis` the filled one, `quiet` only a line. On a band (`lc-hero`, `class="lc-band"`) all three follow its colours',
      table: { defaultValue: { summary: "'soft'" } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Controls chip height and text size',
      table: { defaultValue: { summary: "'md'" } },
    },
    icon: { description: 'Icon name displayed before the label (from lc-icon set)', table: { defaultValue: { summary: 'undefined' } } },
    removable: { description: 'Shows a close button to allow the user to dismiss the chip', table: { defaultValue: { summary: 'false' } } },
    clickable: { description: 'Renders the chip as a button that emits clicked on activation', table: { defaultValue: { summary: 'false' } } },
    disabled: { description: 'Visually dims the chip and prevents interaction', table: { defaultValue: { summary: 'false' } } },
    wrap: {
      control: 'boolean',
      description:
        'Since 3.40: a long label wraps onto centred lines instead of running out of its container (WCAG 1.4.10). The fixed height becomes a minimum height; the icon and the remove button stay on the first line. A label that fits looks as without `wrap`. Since 4.2 a label longer than its place wraps without it too, with enlarged text (from 125 %)',
      table: { defaultValue: { summary: 'false' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Chip component for a value the user can remove, pick or filter by.

Use for a tag the reader removes, clicks or filters by; a read-only status word is \`lc-badge\`, a tag typed in a form is \`lc-tag-input\`.

**Key Features:**
- Tones (neutral, primary, success, warning, danger, info, pending); \`variant\` is the form: soft, emphasis, quiet
- Multiple size options (sm, md, lg)
- Optional leading icon
- Removable with close button and remove event
- Disabled state support
- Since 3.40: \`wrap\` for long labels; \`emphasis\` and \`quiet\` variants; an on-band palette in \`lc-hero\`; the hooks \`--lc-chip-bg\`, \`--lc-chip-fg\`, \`--lc-chip-border\` and \`--lc-chip-gap\` win from the chip or any ancestor
- Since 4.1: the hook \`--lc-chip-radius\` (\`--lc-radius-full\`; with \`wrap\` half the height of one line) sets the corners in the same way, for a chip beside buttons and fields
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<ChipComponent>;

export const Default: Story = {
  args: { size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-chip [tone]="tone" [variant]="variant" [size]="size">Design System</lc-chip>`,
  }),
};

export const WithIcon: Story = {
  args: { tone: 'primary', icon: 'tag', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-chip [tone]="tone" [variant]="variant" [icon]="icon" [size]="size">Frontend</lc-chip>`,
  }),
};

export const Removable: Story = {
  args: { tone: 'info', removable: true, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-chip [tone]="tone" [variant]="variant" [removable]="removable" [size]="size">filter: active</lc-chip>`,
  }),
};

export const Clickable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A real `<button>` with hover, active and focus states. Since 3.42: a clickable chip keeps the chip font size (`sm` 13 px, `md` 14 px, `lg` 16 px) instead of taking the parent’s 16 px.',
      },
    },
  },
  args: { clickable: true, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-chip [tone]="tone" [variant]="variant" [clickable]="clickable" [size]="size">Related item</lc-chip>`,
  }),
};

export const ClickableRemovable: Story = {
  name: 'Clickable + Removable',
  parameters: {
    docs: { description: { story: 'Two sibling buttons inside the pill — activate (clicked) and remove — so no control is nested in another and both are reachable with Tab.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <lc-chip tone="primary" [clickable]="true" [removable]="true">Item A</lc-chip>
        <lc-chip [clickable]="true" [removable]="true">Item B</lc-chip>
        <lc-chip [clickable]="true" [disabled]="true">Item C (disabled)</lc-chip>
      </div>`,
  }),
};

export const Disabled: Story = {
  args: { tone: 'primary', disabled: true, size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-chip [tone]="tone" [variant]="variant" [disabled]="disabled" [size]="size">Archived</lc-chip>`,
  }),
};

export const AllVariants: Story = {
  name: 'All Color Variants',
  render: () => ({
    template: `
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
        <lc-chip>Default</lc-chip>
        <lc-chip tone="primary">Primary</lc-chip>
        <lc-chip tone="success">Success</lc-chip>
        <lc-chip tone="warning">Warning</lc-chip>
        <lc-chip tone="danger">Danger</lc-chip>
        <lc-chip tone="info">Info</lc-chip>
      </div>`,
  }),
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
        <lc-chip tone="primary" size="sm">Small</lc-chip>
        <lc-chip tone="primary" size="md">Medium</lc-chip>
        <lc-chip tone="primary" size="lg">Large</lc-chip>
      </div>`,
  }),
};

export const StatusLabels: Story = {
  name: 'Status Labels (Use Case)',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 400px;">
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--lc-hairline);">
          <span>Deploy to staging</span>
          <lc-chip tone="success" size="sm">Completed</lc-chip>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--lc-hairline);">
          <span>Code review</span>
          <lc-chip tone="warning" size="sm">In Progress</lc-chip>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--lc-hairline);">
          <span>Database migration</span>
          <lc-chip tone="danger" size="sm">Failed</lc-chip>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0;">
          <span>Unit tests</span>
          <lc-chip tone="info" size="sm">Pending</lc-chip>
        </div>
      </div>`,
  }),
};

export const FilterBar: Story = {
  name: 'Active Filters (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 500px;">
        <div style="font-size: 13px; color: var(--lc-ink-2); margin-bottom: 8px;">Active filters:</div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <lc-chip tone="primary" icon="user" [removable]="true">Assigned to me</lc-chip>
          <lc-chip [removable]="true">Priority: High</lc-chip>
          <lc-chip tone="success" [removable]="true">Status: Open</lc-chip>
          <lc-chip tone="info" icon="calendar" [removable]="true">Due this week</lc-chip>
        </div>
      </div>`,
  }),
};

export const TagInput: Story = {
  name: 'Tag Input (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 400px;">
        <label style="display: block; font-size: 14px; font-weight: 500; margin-bottom: 6px;">Tags</label>
        <div style="border: 1px solid var(--lc-hairline); border-radius: 6px; padding: 8px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
          <lc-chip size="sm" [removable]="true">Angular</lc-chip>
          <lc-chip size="sm" [removable]="true">TypeScript</lc-chip>
          <lc-chip size="sm" [removable]="true">Storybook</lc-chip>
          <span style="font-size: 13px; color: var(--lc-ink-3); padding: 2px 4px;">Add tag...</span>
        </div>
        <div style="font-size: 12px; color: var(--lc-ink-2); margin-top: 4px;">Press Enter to add a tag</div>
      </div>`,
  }),
};

/** One 10rem (160 px) column of wrapping chips in one size and language. */
const wrapColumn = (lang: string, size: string, long: string, short: string, remove: string) => `
  <div lang="${lang}" style="width: 10rem; max-width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 8px;">
    <div style="font: 11px monospace; color: var(--lc-ink-3);">${size} · ${lang}</div>
    <lc-chip tone="info" size="${size}" icon="heart" [wrap]="true">${long}</lc-chip>
    <lc-chip tone="info" size="${size}" [removable]="true" removeAriaLabel="${remove}" [wrap]="true">${long}</lc-chip>
    <lc-chip tone="info" size="${size}" icon="heart" [clickable]="true" [wrap]="true">${long}</lc-chip>
    <lc-chip tone="info" size="${size}" icon="heart" [clickable]="true" [removable]="true" removeAriaLabel="${remove}" [wrap]="true">${long}</lc-chip>
    <lc-chip tone="info" size="${size}" icon="heart" [wrap]="true">${short}</lc-chip>
  </div>`;

/**
 * Since 3.40: `wrap` in 160 px columns, the chip driven by the controls first,
 * then every size and shell in English and German.
 */
export const Wrap: Story = {
  name: 'Wrap (long label)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.40: `[wrap]="true"` (or the bare attribute `wrap`) lets a long label wrap onto centred lines instead of running out of its container, as `lc-badge` `wrap`. The fixed height becomes a minimum height (28 / 32 / 40 px), lines are 1.25 high, and the chip is never wider than its container; long German compounds hyphenate. The icon and the × stay on the first line, the pill radius stays the one-line radius. A label that fits (the last chip of each column) looks exactly as without `wrap`. Each column is 10rem (160 px): static with icon, removable, clickable, clickable + removable.',
      },
    },
  },
  args: { tone: 'primary', size: 'md', icon: 'heart', wrap: true },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div lang="en" style="width: 10rem; max-width: 100%;">
          <lc-chip [tone]="tone" [variant]="variant" [size]="size" [icon]="icon" [wrap]="wrap">Irrigation, lighting, planting</lc-chip>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 24px 32px; align-items: flex-start;">
          ${['sm', 'md', 'lg'].map((size) => wrapColumn('en', size, 'Irrigation, lighting, planting', 'Customers', 'Remove')).join('')}
          ${['sm', 'md', 'lg'].map((size) => wrapColumn('de', size, 'Bewässerung, Licht, Bepflanzung', 'Kunden', 'Entfernen')).join('')}
        </div>
      </div>`,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<ChipComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** The areas of a website, one language. */
const AREAS = {
  de: ['Angebote und Pflegeverträge', 'Baustellenbudget', 'Kalender und Erinnerungen', 'Ziele und große Pläne', 'Bewässerung, Licht, Bepflanzung', 'Wichtige Kontakte'],
  en: ['Proposals and contracts', 'Site budget', 'Calendar and reminders', 'Goals and big plans', 'Irrigation, lighting, planting', 'Key contacts'],
};

const largeTextColumn = (lang: 'de' | 'en', remove: string) => `
  <div lang="${lang}" style="display: flex; flex-direction: column; align-items: center; gap: 12px;">
    <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 100%;">
      ${AREAS[lang].map((label) => `<lc-chip tone="primary" size="sm" icon="heart" [wrap]="true">${label}</lc-chip>`).join('')}
    </div>
    <lc-chip tone="info" size="md" [removable]="true" removeAriaLabel="${remove}" [wrap]="true">${AREAS[lang][0]}</lc-chip>
    <lc-chip size="lg" icon="heart" [clickable]="true" [wrap]="true">${AREAS[lang][4]}</lc-chip>
  </div>`;

/**
 * On a phone at 200 % text: the area chips of a website wrap inside a 288 px column at 320 px. The root text size is raised
 * in the canvas only (`#storybook-root`), so the docs page keeps 100 %.
 */
export const WrapLargeText: LargeTextStory = {
  name: 'Wrap at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: textSizeArgType },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Since 3.40: the area chips of a website (sm, with icon, `wrap`) and an md removable and lg clickable chip, with the root text at 200 % in a centred column, German then English. No chip runs out of the 288 px column at 320 px (WCAG 1.4.10); "Angebote und Pflegeverträge" wraps onto centred lines with the icon on the first. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px 16px; display: flex; flex-direction: column; gap: 32px;">
        ${largeTextColumn('de', 'Entfernen')}
        ${largeTextColumn('en', 'Remove')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** One row: static, clickable, removable, disabled. */
const variantRow = (variant: ChipVariant, label: string) => `
  <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
    <span style="width: 5rem; font: 12px monospace; color: var(--lc-ink-2);">${variant}</span>
    <lc-chip variant="${variant}" icon="heart">${label}</lc-chip>
    <lc-chip variant="${variant}" icon="heart" [clickable]="true">${label}</lc-chip>
    <lc-chip variant="${variant}" [removable]="true">${label}</lc-chip>
    <lc-chip variant="${variant}" [clickable]="true" [removable]="true">${label}</lc-chip>
    <lc-chip variant="${variant}" [clickable]="true" [disabled]="true">${label}</lc-chip>
  </div>`;

/**
 * Since 3.40: the two new variants off the band, in every state.
 */
export const EmphasisAndQuiet: Story = {
  name: 'Emphasis and Quiet',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.40: `variant="emphasis"` is a solid primary fill with white ink (at least 4.5:1 in both themes) for the areas that come next; `variant="quiet"` is transparent with a thin border and secondary ink (at least 4.5:1 in both themes on the page) for the ones further away. A clickable or removable quiet chip draws its boundary in the field border (at least 3:1 in both themes, WCAG 1.4.11) and fills on hover. Rows: static with icon, clickable, removable, clickable + removable, disabled.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${variantRow('emphasis', 'Courtyard budget')}
        ${variantRow('quiet', 'Shopping')}
        ${variantRow('soft', 'Accounts')}
      </div>`,
  }),
};

/** The chips of one band: emphasis, soft neutral, primary, success, quiet, quiet clickable. */
const bandChips = `
  <div style="display: flex; flex-wrap: wrap; gap: 6px;">
    <lc-chip variant="emphasis" size="sm" icon="heart">Emphasis</lc-chip>
    <lc-chip size="sm">Default</lc-chip>
    <lc-chip tone="primary" size="sm">Primary</lc-chip>
    <lc-chip tone="success" size="sm">Success</lc-chip>
    <lc-chip variant="quiet" size="sm">Quiet</lc-chip>
    <lc-chip variant="quiet" size="sm" [clickable]="true">Quiet clickable</lc-chip>
  </div>`;

const BANDS = [
  ...['primary', 'neutral', 'success', 'info', 'warning'].map((color) => ({ name: color, color, accent: 0 })),
  ...[1, 2, 3, 4, 5, 6].map((accent) => ({ name: `accent-${accent}`, color: 'primary', accent })),
];

const bandHeroes = (variant: string) =>
  BANDS.map(
    (band) => `<lc-hero color="${band.color}" [accent]="${band.accent}" variant="${variant}" size="sm" title="${band.name}" [headingLevel]="2">${bandChips}</lc-hero>`,
  ).join('');

/**
 * Since 3.40: chips on all eleven hero bands. The palette follows the band; it is
 * the same in both themes.
 */
export const OnHeroBands: Story = {
  name: 'On Hero Bands',
  parameters: {
    docs: {
      description: {
        story:
          "Since 3.40: in `lc-hero` a chip takes an on-band palette, the same in the light and the dark theme. `emphasis` is white with the band's dark colour as text (12.23:1 or more); the toned `soft` chips take the band's tone pairs; `quiet` is transparent with a light ink (6.77:1 or more on every band) and a light border, a clickable one the field border and a light fill on hover. The focus ring is white. No hook or class is needed.",
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent] },
    template: `<div style="display: flex; flex-direction: column; gap: 12px;">${bandHeroes('default')}</div>`,
  }),
};

/** Since 3.40: on the pastel bands of `variant="light"` the band's ink is neutral 800. */
export const OnLightHero: Story = {
  name: 'On Light Hero',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.40: on a light hero (`variant="light"`) the chips take the light palette, also on a dark page: `quiet` reads 5.76:1 or more on every pastel band, `emphasis` is the primary fill with white ink (6.21:1).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent] },
    template: `<div style="display: flex; flex-direction: column; gap: 12px;">${bandHeroes('light')}</div>`,
  }),
};

/**
 * Since 3.40: the hooks set on an ancestor win over the variant and over the
 * on-band palette, for a whole group of chips.
 */
export const HooksOnAnAncestor: Story = {
  name: 'Hooks on an Ancestor',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.40: `--lc-chip-bg`, `--lc-chip-fg`, `--lc-chip-border` and `--lc-chip-gap` set on a wrapper reach every chip inside, and they win over the variant colours, also over the on-band palette in `lc-hero` (the variants now keep their colours in private properties and only read the hooks). Here the wrapper sets an opaque surface fill with the info ink and border; each row holds an emphasis, a default and a quiet chip. Theme tokens in a hook on an ancestor resolve in the page theme, also inside `lc-hero`: pick an opaque pair, as here (chip text 6.41:1 light, 6.24:1 dark, off the band and on it). Before 3.40 a chip declared the hooks itself, so only a value on the chip took effect. Since 3.42: a hovered clickable quiet chip keeps the `--lc-chip-bg` fill too, in and outside `lc-hero`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [HeroComponent] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="--lc-chip-bg: var(--lc-surface); --lc-chip-fg: var(--lc-tone-info); --lc-chip-border: var(--lc-tone-info); --lc-chip-gap: 0.5rem; display: flex; flex-wrap: wrap; gap: 8px;">
          <lc-chip variant="emphasis" icon="heart">Emphasis</lc-chip>
          <lc-chip icon="heart">Default</lc-chip>
          <lc-chip variant="quiet" icon="heart" [clickable]="true">Quiet</lc-chip>
        </div>
        <lc-hero size="sm" title="Hooks in a hero" [headingLevel]="2">
          <div style="--lc-chip-bg: var(--lc-surface); --lc-chip-fg: var(--lc-tone-info); --lc-chip-border: var(--lc-tone-info); --lc-chip-gap: 0.5rem; display: flex; flex-wrap: wrap; gap: 8px;">
            <lc-chip variant="emphasis" icon="heart">Emphasis</lc-chip>
            <lc-chip icon="heart">Default</lc-chip>
            <lc-chip variant="quiet" icon="heart" [clickable]="true">Quiet</lc-chip>
          </div>
        </lc-hero>
      </div>`,
  }),
};

/** Since 4.1: chips beside a select and a button, one that wraps, and those of a combobox. */
const besideControls = (t: {
  status: string;
  pick: string;
  remove: string;
  open: string;
  due: string;
  person: string;
  areas: string;
  projects: string;
  find: string;
  reset: string;
}) => `
  <div style="--lc-chip-radius: var(--lc-radius-control); display: grid; gap: 24px; max-inline-size: 44rem;">
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
      <lc-select style="inline-size: min(11rem, 100%);" ariaLabel="${t.status}" [options]="states" value="open" [clearable]="false" placeholder="${t.pick}" />
      <lc-chip size="lg" tone="primary" [removable]="true" removeAriaLabel="${t.remove}">${t.open}</lc-chip>
      <lc-chip size="lg" icon="calendar" [clickable]="true" [removable]="true" removeAriaLabel="${t.remove}">${t.due}</lc-chip>
      <lc-chip size="lg" variant="quiet" icon="user" [clickable]="true">${t.person}</lc-chip>
      <lc-button variant="outline">${t.reset}</lc-button>
    </div>
    <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px;">
      ${['sm', 'md', 'lg'].map((size) => `<lc-chip style="max-inline-size: min(9.5rem, 100%);" size="${size}" icon="heart" [clickable]="true" [wrap]="true">${t.areas}</lc-chip>`).join('')}
    </div>
    <lc-combobox style="max-inline-size: 28rem;" label="${t.projects}" [multiple]="true" [options]="projects" [value]="chosen" placeholder="${t.find}" />
  </div>`;

/**
 * Since 4.1: `--lc-chip-radius` on the block around them gives chips the corners of the
 * controls beside them.
 */
export const BesideControls: Story = {
  name: 'Beside Controls',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `--lc-chip-radius` sets the corners of a chip, on the chip itself or on any ancestor. Here `--lc-chip-radius: var(--lc-radius-control)` stands on the whole block, so the chips have the corners of the select and the button in their row. The focus ring follows them, also around the part of a chip that opens something; the ring of the × stays round. With `wrap` the corners are the same on one line and on three, and the chips in `lc-combobox` follow too. Without the hook a chip is a pill as before.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, ComboboxComponent, SelectComponent] },
    props: {
      states: [
        { value: 'open', label: 'In progress' },
        { value: 'done', label: 'Completed' },
      ],
      projects: [
        { value: 'morgenbucht', label: 'Morgenbucht roof garden' },
        { value: 'ostkai', label: 'Ostkai courtyard' },
        { value: 'talbrueck', label: 'Talbrück reading garden' },
      ],
      chosen: ['morgenbucht', 'ostkai'],
    },
    template: besideControls({
      status: 'Status',
      pick: 'Any status',
      remove: 'Remove filter',
      open: 'Ostkai',
      due: 'Today',
      person: 'Ben Ito',
      areas: 'Irrigation, lighting, planting',
      projects: 'Projects',
      find: 'Find a project',
      reset: 'Reset',
    }),
  }),
};

export const BesideControlsDe: Story = {
  name: 'Beside Controls DE',
  parameters: { lang: 'de', controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [ButtonComponent, ComboboxComponent, SelectComponent] },
    props: {
      states: [
        { value: 'open', label: 'In Umsetzung' },
        { value: 'done', label: 'Abgeschlossen' },
      ],
      projects: [
        { value: 'morgenbucht', label: 'Dachgarten Morgenbucht' },
        { value: 'ostkai', label: 'Innenhof Ostkai' },
        { value: 'talbrueck', label: 'Lesegarten Talbrück' },
      ],
      chosen: ['morgenbucht', 'ostkai'],
    },
    template: besideControls({
      status: 'Status',
      pick: 'Alle Status',
      remove: 'Filter entfernen',
      open: 'Ostkai',
      due: 'Heute',
      person: 'Ben Ito',
      areas: 'Wasser, Licht, Pflanzen',
      projects: 'Projekte',
      find: 'Projekt suchen',
      reset: 'Zurücksetzen',
    }),
  }),
};
