import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { BadgeComponent } from './badge.component';
import { IconComponent } from '../icon/icon.component';

const meta: Meta<BadgeComponent> = {
  title: 'Data Display/Badge',
  component: BadgeComponent,
  parameters: {
    docs: {
      description: {
        component: `
The Badge component displays a short, fixed fact or state on something: a status, a count or a category. It is not interactive.
Use it for statuses, counts, notifications, and metadata. For a value the user can remove, pick or filter by, use \`lc-chip\`.

Use for a read-only status word or count. A tag the reader removes or clicks is \`lc-chip\`; a state without words is \`lc-status-dot\`.

**Key Features:**
- 7 tones: neutral, primary, success, warning, danger, info, pending
- 4 sizes (xs, sm, md, lg)
- Rounded pill mode
- Optional wrapping for long, sentence-like labels (\`wrap\`, since 3.11)
- Content projection: since 3.49 the projected content sits in one inline label (\`.lc-badge__label\`),
  so mixed content keeps its spaces; a projected \`lc-icon\` stays before the label (see *Mixed Label*)
- A width cap with an ellipsis and a \`title\` (\`maxWidth\`, since 3.49, see *Max Width*)

**Contrast:** the ink of every tone reaches 4.5:1 on its own ground in both themes, on the
page and on a card. The contrast is checked centrally (\`role-contrast.spec.ts\`).
Apps can still restyle a badge through \`--lc-badge-bg\`,
\`--lc-badge-fg\` and \`--lc-badge-border\`; since 3.42 they win when set on the badge, the
\`lc-badge\` host, any ancestor or \`:root\` (see *Hooks on an Ancestor*).
        `,
      },
    },
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending'],
      description: 'What the badge means: the tone colours the ground, the border and the label',
      table: { defaultValue: { summary: 'neutral' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the badge: `xs` 18 px, `sm` 20 px, `md` 22 px or `lg` 28 px. The text grows with it',
      table: { defaultValue: { summary: 'md' } },
    },
    rounded: {
      control: 'boolean',
      description: 'Pill-shaped badge',
      table: { defaultValue: { summary: 'false' } },
    },
    dot: {
      control: 'boolean',
      description: 'Show a leading status dot in the label colour',
      table: { defaultValue: { summary: 'false' } },
    },
    wrap: {
      control: 'boolean',
      description: 'Wrap a long label onto centred lines (min-height instead of height; with rounded, a fixed radius)',
      table: { defaultValue: { summary: 'false' } },
    },
    icon: {
      control: 'text',
      description:
        'Since 3.44: a leading decorative `lc-icon` (1em square, label ink) after the dot. The gap is `--lc-badge-gap` (default `0.4em` with an icon, `0` without), settable on the badge or any ancestor.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    maxWidth: {
      control: 'text',
      description:
        'Since 3.49: caps the badge (any CSS length, `16rem`, `22ch`): the label is cut on one line with an ellipsis, dot and icon stay, and the badge\'s `title` is the whole label text (not when the host has its own `title`); the text stays in the DOM. Ignored with `wrap`. Empty: no cap.',
      table: { defaultValue: { summary: "''" } },
    },
  },
};

export default meta;
type Story = StoryObj<BadgeComponent>;

export const Default: Story = {
  args: { tone: 'neutral', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [size]="size">Draft</lc-badge>`,
  }),
};

export const Primary: Story = {
  args: { tone: 'primary', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [size]="size">New</lc-badge>`,
  }),
};

export const Success: Story = {
  args: { tone: 'success', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [size]="size">Active</lc-badge>`,
  }),
};

export const Warning: Story = {
  args: { tone: 'warning', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [size]="size">Needs review</lc-badge>`,
  }),
};

export const DangerBadge: Story = {
  name: 'Danger',
  args: { tone: 'danger', size: 'md' },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [size]="size">Failed</lc-badge>`,
  }),
};

export const Pill: Story = {
  parameters: {
    docs: { description: { story: 'Rounded pill badges work well for counts and notification indicators.' } },
  },
  args: { tone: 'primary', rounded: true },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [rounded]="rounded">12</lc-badge>`,
  }),
};

export const WithDot: Story = {
  name: 'With status dot',
  parameters: {
    docs: { description: { story: 'Set `[dot]` to prefix the label with a small dot in the label colour: a scannable "● label" status pattern.' } },
  },
  args: { tone: 'success', rounded: true, dot: true },
  render: (args) => ({
    props: args,
    template: `<lc-badge [tone]="tone" [rounded]="rounded" [dot]="dot">Ready</lc-badge>`,
  }),
};

export const StatusDots: Story = {
  name: 'Status dots (all tones)',
  parameters: {
    docs: { description: { story: 'The dot takes the label colour of each tone, so it stays consistent across the whole scale.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
        <lc-badge tone="neutral" [rounded]="true" [dot]="true">Idle</lc-badge>
        <lc-badge tone="primary" [rounded]="true" [dot]="true">Assigned</lc-badge>
        <lc-badge tone="info" [rounded]="true" [dot]="true">In progress</lc-badge>
        <lc-badge tone="pending" [rounded]="true" [dot]="true">Queued</lc-badge>
        <lc-badge tone="warning" [rounded]="true" [dot]="true">Needs review</lc-badge>
        <lc-badge tone="success" [rounded]="true" [dot]="true">Complete</lc-badge>
        <lc-badge tone="danger" [rounded]="true" [dot]="true">Blocked</lc-badge>
      </div>`,
  }),
};

export const AllVariants: Story = {
  parameters: {
    docs: { description: { story: 'All tones and sizes at a glance. Use the tone for what a status means, so the colour stays consistent.' } },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <p style="margin: 0 0 8px; font-weight: 600; font-size: 14px; color: var(--lc-ink-2);">Status Badges</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <lc-badge tone="neutral">Draft</lc-badge>
            <lc-badge tone="primary">In Review</lc-badge>
            <lc-badge tone="info">In Progress</lc-badge>
            <lc-badge tone="pending">Queued</lc-badge>
            <lc-badge tone="warning">Pending</lc-badge>
            <lc-badge tone="success">Published</lc-badge>
            <lc-badge tone="danger">Rejected</lc-badge>
          </div>
        </div>
        <div>
          <p style="margin: 0 0 8px; font-weight: 600; font-size: 14px; color: var(--lc-ink-2);">Pill Badges (counts)</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <lc-badge tone="primary" [rounded]="true">3</lc-badge>
            <lc-badge tone="danger" [rounded]="true">99+</lc-badge>
            <lc-badge tone="success" [rounded]="true">✓</lc-badge>
          </div>
        </div>
        <div>
          <p style="margin: 0 0 8px; font-weight: 600; font-size: 14px; color: var(--lc-ink-2);">Sizes</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <lc-badge tone="primary" size="xs">XS</lc-badge>
            <lc-badge tone="primary" size="sm">Small</lc-badge>
            <lc-badge tone="primary" size="md">Medium</lc-badge>
            <lc-badge tone="primary" size="lg">Large</lc-badge>
          </div>
        </div>
      </div>`,
  }),
};

/** Since 3.42: the colour hooks win from the host, an ancestor or `:root`, as on lc-chip. */
export const HooksOnAnAncestor: Story = {
  name: 'Hooks on an Ancestor',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.42: `--lc-badge-bg`, `--lc-badge-fg` and `--lc-badge-border` set on a wrapper reach every badge inside and win over all seven tones (the tones keep their colours in private properties and only read the hooks). Row 2: the same pair on one `lc-badge` host only; its neighbour keeps its tone.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="--lc-badge-bg: var(--lc-surface); --lc-badge-fg: var(--lc-tone-info); --lc-badge-border: var(--lc-tone-info); display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <lc-badge tone="neutral">Default</lc-badge>
          <lc-badge tone="primary">Primary</lc-badge>
          <lc-badge tone="info">Info</lc-badge>
          <lc-badge tone="warning">Warning</lc-badge>
          <lc-badge tone="success">Success</lc-badge>
          <lc-badge tone="danger">Danger</lc-badge>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <lc-badge tone="warning" style="--lc-badge-bg: var(--lc-surface); --lc-badge-fg: var(--lc-tone-info); --lc-badge-border: var(--lc-tone-info);">Hook on the host</lc-badge>
          <lc-badge tone="warning">Tone</lc-badge>
        </div>
      </div>`,
  }),
};

export const WithIcon: Story = {
  name: 'With Icon',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.44: `icon` draws a decorative `lc-icon` 1em square in the label colour, 0.4em from the label. Row 1: the four sizes. Row 2: with `dot` (dot, icon, label, one gap each) and with `wrap` (the icon stays on the first line). Row 3: `--lc-badge-gap: 2px` on a wrapper reaches every badge inside, as `--lc-chip-gap` does. German labels.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 320px;">
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <lc-badge size="xs" tone="primary" icon="pencil">Entwurf</lc-badge>
          <lc-badge size="sm" tone="primary" icon="pencil">Entwurf</lc-badge>
          <lc-badge size="md" tone="primary" icon="pencil">Entwurf</lc-badge>
          <lc-badge size="lg" tone="primary" icon="pencil">Entwurf</lc-badge>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: flex-start;">
          <lc-badge tone="success" icon="check" [dot]="true" [rounded]="true">Freigegeben</lc-badge>
          <lc-badge tone="warning" icon="clock" [wrap]="true">Wartet auf die Freigabe durch die Kundschaft</lc-badge>
        </div>
        <div style="--lc-badge-gap: 2px; display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <lc-badge tone="info" icon="pencil">Gap 2 px</lc-badge>
          <lc-badge tone="neutral" icon="clock">Geändert</lc-badge>
        </div>
      </div>`,
  }),
};

export const InContext: Story = {
  parameters: {
    docs: { description: { story: 'Badges used in navigation items and list contexts.' } },
  },
  render: () => ({
    template: `
      <div style="max-width: 280px; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card); overflow: hidden;">
        <div style="padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--lc-hairline);">
          <span style="font-size: 14px;">Inbox</span>
          <lc-badge tone="primary" [rounded]="true">24</lc-badge>
        </div>
        <div style="padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--lc-hairline);">
          <span style="font-size: 14px;">Tasks</span>
          <lc-badge tone="warning" [rounded]="true">5</lc-badge>
        </div>
        <div style="padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--lc-hairline);">
          <span style="font-size: 14px;">Notifications</span>
          <lc-badge tone="danger" [rounded]="true">3</lc-badge>
        </div>
        <div style="padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 14px;">Archive</span>
          <lc-badge tone="neutral">128</lc-badge>
        </div>
      </div>`,
  }),
};

/**
 * Since 3.11: `wrap` lets a sentence-like label wrap onto centred lines. At 100 % text in
 * 12rem boxes: the badge driven by the controls, then the German label at
 * every size, wrapped and rounded.
 */
export const Wrap: Story = {
  name: 'Wrap (long label)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.11: `[wrap]="true"` lets a long label wrap onto centred lines instead of running out of its container. The fixed height becomes a minimum height, lines are 1.25 high, and the badge is never wider than its container. With `rounded`, the corners keep the one-line pill radius (half the one-line height), so a second line is not clipped by half-circle ends. A label that fits looks exactly like a badge without `wrap`. Each box is 12rem wide. Use it for status sentences, not for counts.',
      },
    },
  },
  args: { tone: 'info', size: 'md', rounded: true, dot: false, wrap: true },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px;">
        <div lang="en" style="width: 12rem;">
          <lc-badge [tone]="tone" [size]="size" [rounded]="rounded" [dot]="dot" [wrap]="wrap">Early access, by invitation only</lc-badge>
        </div>
        <div lang="de" style="width: 12rem;">
          <lc-badge tone="info" size="xs" [rounded]="true" [wrap]="true">Frühzugang nur auf Einladung</lc-badge>
        </div>
        <div lang="de" style="width: 12rem;">
          <lc-badge tone="info" size="sm" [rounded]="true" [wrap]="true">Frühzugang nur auf Einladung</lc-badge>
        </div>
        <div lang="de" style="width: 12rem;">
          <lc-badge tone="info" size="md" [rounded]="true" [wrap]="true">Frühzugang nur auf Einladung</lc-badge>
        </div>
        <div lang="de" style="width: 12rem;">
          <lc-badge tone="info" size="lg" [rounded]="true" [wrap]="true">Frühzugang nur auf Einladung</lc-badge>
        </div>
      </div>`,
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';
type LargeTextStory = StoryObj<BadgeComponent & { textSize: StoryTextSize }>;

const textSizeArgType = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

/** One language block of the large-text story: a centred column like a title. */
const wrapColumn = (lang = 'en', label = '', short = '', dotLabel = '') => `
  <div lang="${lang}" style="display: flex; flex-direction: column; align-items: center; gap: var(--lc-space-2); text-align: center;">
    <lc-badge tone="info" size="md" [rounded]="true" [wrap]="true">${label}</lc-badge>
    <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;">
      <lc-badge tone="info" size="md" [rounded]="true">${short}</lc-badge>
      <lc-badge tone="info" size="md" [rounded]="true" [wrap]="true">${short}</lc-badge>
    </div>
    <lc-badge tone="warning" size="md" [dot]="true" [wrap]="true">${dotLabel}</lc-badge>
  </div>`;

/**
 * On a phone at 200 % text, a status badge of a landing page wraps inside a
 * 288 px column at 320 px. The root text size is raised in the canvas only
 * (`#storybook-root`), so the docs page keeps 100 %.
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
          'A centred column like a title, with the root text at 200 %. "Frühzugang nur auf Einladung" wraps onto two or three centred lines and stays inside the 288 px column at 320 px; with `rounded` its radius is 22 px, not a half circle. The short label with and without `wrap` side by side look the same. The dot badge keeps its dot on the first line. German, then English. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div [attr.data-lc-story-text]="textSize" style="background: var(--lc-sheet); padding: 16px 16px; display: flex; flex-direction: column; gap: 32px;">
        ${wrapColumn('de', 'Frühzugang nur auf Einladung', 'Frühzugang', 'Wartet auf die Freigabe durch die Kundschaft')}
        ${wrapColumn('en', 'Early access, by invitation only', 'Early access', 'Waiting for the customer to approve')}
      </div>
      <style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`,
  }),
};

/** Since 3.49: mixed content keeps its spaces; a projected icon keeps its slot. */
export const MixedLabel: Story = {
  name: 'Mixed Label',
  decorators: [moduleMetadata({ imports: [IconComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The projected content sits in one inline label (`.lc-badge__label`), so „Ortstermin läuft in **Projekt Hof Nord**“ keeps the space between its runs (without the label, each run would be a flex item with no gap). Second row: an `lc-icon` projected before a word (also as the single root of an `@if`) keeps its own flex slot before the label; prefer `icon`. Badges with text only, `icon`, `dot`, `wrap` or counts render at the same size.',
      },
    },
  },
  render: () => ({
    props: { seal: 'check' },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px;">
        <lc-badge tone="info" size="md" [rounded]="true" [dot]="true">Ortstermin läuft in <strong>Projekt Hof Nord</strong></lc-badge>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <lc-badge tone="success" [rounded]="true">
            @if (seal) {
              <lc-icon [name]="seal" size="xs" [decorative]="true" style="margin-inline-end: var(--lc-space-1);" />
            }
            <span>Geladen</span>
          </lc-badge>
          <lc-badge tone="warning" [rounded]="true"><lc-icon name="clock" size="xs" [decorative]="true" style="margin-inline-end: var(--lc-space-1);" /><span>Entwurf</span></lc-badge>
        </div>
      </div>`,
  }),
};

/** A long, user-typed name: a project's quarter-end planning. */
const LONG_NAME = 'Projekt Hof Nord: Quartalsabschluss Kostenstellenplanung';

/** Since 3.49: a long, user-typed name cut with an ellipsis. */
export const MaxWidth: Story = {
  name: 'Max Width',
  args: { maxWidth: '16rem' },
  parameters: {
    controls: { include: ['maxWidth'] },
    docs: {
      description: {
        story:
          'Since 3.49: `maxWidth="16rem"` caps the badge at 256 px, so a long, user-typed name no longer widens it until the row breaks. The label is cut on one line with an ellipsis; dot and icon stay; the badge\'s `title` holds the whole text, which also stays in the DOM for screen readers. Rows: with `dot` and "Ortstermin läuft in", with `icon`; the four sizes at `12rem`; a short label that fits (no cut, same look); `wrap` with `maxWidth`: `wrap` wins, no ellipsis.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, name: LONG_NAME },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px;">
        <lc-badge tone="info" size="md" [rounded]="true" [dot]="true" [maxWidth]="maxWidth">Ortstermin läuft in <strong>{{ name }}</strong></lc-badge>
        <lc-badge tone="primary" size="md" [rounded]="true" icon="clock" [maxWidth]="maxWidth">{{ name }}</lc-badge>
        <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px;">
          <lc-badge tone="neutral" size="xs" maxWidth="12rem">{{ name }}</lc-badge>
          <lc-badge tone="neutral" size="sm" maxWidth="12rem">{{ name }}</lc-badge>
          <lc-badge tone="neutral" size="md" maxWidth="12rem">{{ name }}</lc-badge>
          <lc-badge tone="neutral" size="lg" maxWidth="12rem">{{ name }}</lc-badge>
        </div>
        <lc-badge tone="success" size="md" [maxWidth]="maxWidth">Entwurf</lc-badge>
        <div style="width: 16rem; max-width: 100%;">
          <lc-badge tone="warning" size="md" [wrap]="true" maxWidth="12rem">{{ name }}</lc-badge>
        </div>
      </div>`,
  }),
};

/** Since 3.50: only the marked run is cut; the end of the label stays. */
export const CutRun: Story = {
  name: 'Cut Run',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `maxWidth` a projected element with the class `lc-badge__cut` is the only run that is cut (with its own ellipsis, at least 2em stay); the text before and after it ("Site visit in", "· 3 photos") stays whole. `maxWidth="min(22rem, 100%)"`: 352 px on a wide page, the row on a phone. The badge\'s `title` holds the whole label. A run that fits shows no ellipsis. Without `maxWidth` the class does nothing. EN and DE.',
      },
    },
  },
  render: () => ({
    props: { run: 'Annual planning 2027, north courtyard bundle', runDe: 'Änderungspaket Jahresplanung 2027 Nordhof' },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <!-- Each badge in a block of the row's width: the 100 % of maxWidth needs a container of definite width. -->
        <div><lc-badge lang="en" tone="info" size="md" [rounded]="true" [dot]="true" maxWidth="min(22rem, 100%)">Site visit in <span class="lc-badge__cut">{{ run }}</span> · 3 photos</lc-badge></div>
        <div><lc-badge lang="de" tone="info" size="md" [rounded]="true" [dot]="true" maxWidth="min(22rem, 100%)">Ortstermin in <span class="lc-badge__cut">{{ runDe }}</span> · 3 Fotos</lc-badge></div>
        <div><lc-badge lang="de" tone="info" size="md" [rounded]="true" [dot]="true" maxWidth="min(22rem, 100%)">Ortstermin in <span class="lc-badge__cut">Nordhof</span> · 3 Fotos</lc-badge></div>
      </div>`,
  }),
};
