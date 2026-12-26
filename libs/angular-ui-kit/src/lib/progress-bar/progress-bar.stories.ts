import type { Meta, StoryObj } from '@storybook/angular';
import { ProgressBarComponent } from './progress-bar.component';

const meta: Meta<ProgressBarComponent> = {
  title: 'Feedback/Progress Bar',
  component: ProgressBarComponent,
  parameters: {
    docs: {
      description: {
        component: `
Progress bar for displaying completion status.

Use for completion from zero to 100 percent in a row or card footer; a percentage in a square cell is \`lc-progress-ring\`, a value against a target \`lc-target-bar\`.

**Key Features:**
- Six tones (primary, neutral, success, warning, danger, info), or an area colour with \`accent\`
- Four heights: xs 2, sm 4, md 8, lg 12 px
- A 1 px line around the empty part, so the end of the scale shows on every ground (since 4.1)
- Optional percentage label
- Indeterminate mode with animation; under reduced motion the segment stands still, softened (since 4.0)
- System colours under \`forced-colors: active\` (since 3.17)
- \`role="progressbar"\` with \`aria-valuenow\` and a name

The bar is a visual aid: the text next to it carries the meaning. Write the status as text („Katalog wird geladen …“) and announce changes from a live region (\`role="status"\`); screen readers don't announce a progress bar's changes by themselves. Give \`ariaLabel\` the same words as the status.
        `,
      },
    },
  },
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100 },
      description: 'Progress 0–100',
      table: { defaultValue: { summary: '0' } },
    },
    tone: {
      control: 'select',
      options: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'],
      description: 'Colour of the fill. Since 3.53: `neutral` for a share that is neither good nor bad (`--lc-field-line`)',
      table: { defaultValue: { summary: 'primary' } },
    },
    accent: {
      control: 'select',
      options: [undefined, 0, 1, 2, 3, 4, 5, 6],
      description: 'Since 4.0: an area colour instead of `color`, 1 to 6 as on navigation items and tabs, 0 is neutral. The track is a tint of the same colour',
      table: { defaultValue: { summary: 'undefined' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the bar: xs 2, sm 4, md 8 or lg 12 px',
      table: { defaultValue: { summary: 'md' } },
    },
    showValue: {
      control: 'boolean',
      description: 'Shows the percentage (not while indeterminate)',
      table: { defaultValue: { summary: 'false' } },
    },
    indeterminate: {
      control: 'boolean',
      description:
        'Progress of unknown length: no value, no label. Moves a 40 % segment across the track; under `prefers-reduced-motion: reduce` the segment stands still in the middle, softened (since 4.0)',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

export default meta;
type Story = StoryObj<ProgressBarComponent>;

export const Default: Story = {
  args: { value: 65, tone: 'primary', size: 'md', showValue: true },
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-progress-bar [value]="60" size="xs" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="sm" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="md" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="lg" [showValue]="true"></lc-progress-bar>
      </div>`,
  }),
};

export const Colors: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Every fill reaches 3:1 against its track in both themes. `primary` reads `--lc-mark` (as `lc-progress-ring` does): 5.20:1 light, 5.14:1 dark on the track. The status colours read `--lc-signal-<tone>` (at least 3.55:1 light, 3.18:1 dark). `neutral` (3.51:1 light, 3.42:1 dark) is for a share that is neither good nor bad.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 400px;">
        <lc-progress-bar [value]="70" tone="primary" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="neutral" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="success" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="warning" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="danger" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="info" [showValue]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" tone="neutral" [showValue]="true"></lc-progress-bar>
      </div>`,
  }),
};

export const InlineInListRows: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`inline` lets the bar flow with a list row at a fixed width (`--lc-progress-bar-inline-width`); `--lc-progress-bar-height` sets the exact track height, e.g. the 6px rollup bar.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; max-width: 420px; font-size: 13px;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 1;">Wave 1 — Fundament</span>
          <lc-progress-bar [value]="100" size="sm" tone="success" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--lc-ink-3); min-width: 3ch; text-align: right;">8/8</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--lc-divider);">
          <span style="flex: 1;">Wave 2 — Billing</span>
          <lc-progress-bar [value]="45" size="sm" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--lc-ink-3); min-width: 3ch; text-align: right;">5/11</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0;">
          <span style="flex: 1;">Wave 3 — Rollout</span>
          <lc-progress-bar [value]="10" size="sm" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--lc-ink-3); min-width: 3ch; text-align: right;">1/9</span>
        </div>
      </div>`,
  }),
};

export const Indeterminate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'With motion, a 40 % segment moves across the track. ' +
          'Under `prefers-reduced-motion: reduce` nothing moves (since 4.0): the same segment stands still in the middle of the track, softened to half its colour, so it reads as busy, not as a value. ' +
          'Under `forced-colors: active` the fill is `Highlight` and the track has a 1 px `CanvasText` outline. Role and `aria-*` are the same in every case: no `aria-valuenow`.',
      },
    },
  },
  args: { indeterminate: true, tone: 'primary', size: 'md' },
};

/** Since 3.17: every size, indeterminate (static under reduced motion). */
export const IndeterminateSizes: Story = {
  name: 'Indeterminate Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'All four sizes with `[indeterminate]="true"`. Under reduced motion (as in these screenshots) each bar shows its 40 % segment standing still in the middle, softened. ' +
          'Under forced colours every bar keeps a visible track and a `Highlight` fill.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px; max-width: 400px;">
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <lc-progress-bar [indeterminate]="true" size="xs" ariaLabel="Lädt (xs)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" size="sm" ariaLabel="Lädt (sm)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" size="md" ariaLabel="Lädt (md)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" size="lg" ariaLabel="Lädt (lg)"></lc-progress-bar>
        </div>
      </div>`,
  }),
};

/** Since 4.0: the shares of categories, each in its area colour. */
export const AreaColoursDe: Story = {
  name: 'Area Colours (DE)',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { rows: [['Planung', 1, 98], ['Bau', 2, 85], ['Pflege', 3, 94], ['Lager', 4, 86], ['Beleuchtung', 5, 71], ['Kundschaft', 6, 40], ['Übriges', 0, 67]] },
    template: `
      <div lang="de" style="display: grid; gap: 16px; max-width: 400px">
        @for (row of rows; track row[0]) {
          <div style="display: grid; gap: 6px"><span>{{ row[0] }}, {{ row[2] }} % ausgegeben</span><lc-progress-bar [value]="row[2]" [accent]="row[1]" [ariaLabel]="row[0]" /></div>
        }
      </div>`,
  }),
};

/** Since 4.1: a line shows the empty part of the bar on the page, on a card and on every soft ground. */
export const OnEveryGround: Story = {
  name: 'On Every Ground',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The track is a soft tint, and on a tinted ground it hardly differs from it (as little as 1.02:1). So since 4.1 the empty part has a 1 px line in `--lc-field-line`: at least 3.59:1 in the light and 3.61:1 in the dark theme on the page, on a card and on every soft ground. The line is inside the bar, so no size changes, and the fill covers it. The bar of 2 px (`xs`) has it on its lower edge only. Under forced colours the track keeps its `CanvasText` outline instead.',
      },
    },
  },
  render: () => ({
    props: {
      grounds: [
        { name: 'Page', color: 'var(--lc-sheet)' },
        { name: 'Card', color: 'var(--lc-surface)' },
        { name: 'Soft, neutral', color: 'var(--lc-tone-neutral-soft)' },
        { name: 'Soft, primary', color: 'var(--lc-selected)' },
        { name: 'Soft, success', color: 'var(--lc-tone-success-soft)' },
        { name: 'Soft, warning', color: 'var(--lc-tone-warning-soft)' },
        { name: 'Soft, danger', color: 'var(--lc-tone-danger-soft)' },
        { name: 'Soft, info', color: 'var(--lc-tone-info-soft)' },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); gap: 12px">
        @for (ground of grounds; track ground.name) {
          <div [style.background-color]="ground.color" style="display: grid; gap: 12px; padding: 16px; border-radius: var(--lc-radius-card)">
            <span>{{ ground.name }}</span>
            <lc-progress-bar [value]="25" size="xs" [ariaLabel]="ground.name + ', 2 px'" />
            <lc-progress-bar [value]="25" size="sm" [ariaLabel]="ground.name + ', 4 px'" />
            <lc-progress-bar [value]="25" size="md" [ariaLabel]="ground.name + ', 8 px'" />
            <lc-progress-bar [value]="25" size="lg" [ariaLabel]="ground.name + ', 12 px'" />
          </div>
        }
      </div>`,
  }),
};
