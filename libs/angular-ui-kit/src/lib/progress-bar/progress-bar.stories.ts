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

**Key Features:**
- Linear and circular variants
- 6 color themes
- 4 size options (xs, sm, md, lg)
- Optional percentage label
- Indeterminate mode with animation; a static striped bar or dashed ring under reduced motion (since 3.17)
- System colours under \`forced-colors: active\` (since 3.17)
- Full ARIA support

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
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'neutral'],
      description: 'Colour of the fill. Since 3.53: `neutral` for a share that is neither good nor bad (`--color-neutral-graphic`)',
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
      description: 'Height of the linear bar, size of the circle',
      table: { defaultValue: { summary: 'md' } },
    },
    variant: {
      control: 'select',
      options: ['linear', 'circular'],
      description: 'Linear bar or circle',
      table: { defaultValue: { summary: 'linear' } },
    },
    showLabel: {
      control: 'boolean',
      description: 'Shows the percentage (not while indeterminate)',
      table: { defaultValue: { summary: 'false' } },
    },
    indeterminate: {
      control: 'boolean',
      description:
        'Progress of unknown length: no value, no label. Moves a 40 % segment (linear) or spins (circle); under `prefers-reduced-motion: reduce` a full-width striped fill or a dashed ring that stays still (since 3.17)',
      table: { defaultValue: { summary: 'false' } },
    },
  },
};

export default meta;
type Story = StoryObj<ProgressBarComponent>;

export const Default: Story = {
  args: { value: 65, color: 'primary', size: 'md', showLabel: true },
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-progress-bar [value]="60" size="xs" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="sm" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="md" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="60" size="lg" [showLabel]="true"></lc-progress-bar>
      </div>`,
  }),
};

export const Colors: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Every fill reaches 3:1 against its track in both themes. `primary` reads `--color-primary-500` (as `lc-progress-ring` does): 3.96:1 light, 6.69:1 dark on a surface-2 track (was 2.89:1 dark before 3.25). `secondary` reads `--color-secondary-graphic`; the status colours read their `--color-on-<status>-subtle` inks. Since 3.53: `neutral` reads the new `--color-neutral-graphic` (#6b7280 light: 4.39:1 on the track, 4.83:1 on the surface; #93a4ad dark: 4.92:1 on the track over a raised card), for a share that is neither good nor bad, where `secondary` reads as a second brand colour.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 400px;">
        <lc-progress-bar [value]="70" color="primary" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="secondary" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="success" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="warning" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="error" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="info" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="70" color="neutral" [showLabel]="true"></lc-progress-bar>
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
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--color-divider);">
          <span style="flex: 1;">Wave 1 — Fundament</span>
          <lc-progress-bar [value]="100" size="sm" color="success" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--color-text-tertiary); min-width: 3ch; text-align: right;">8/8</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--color-divider);">
          <span style="flex: 1;">Wave 2 — Billing</span>
          <lc-progress-bar [value]="45" size="sm" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--color-text-tertiary); min-width: 3ch; text-align: right;">5/11</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0;">
          <span style="flex: 1;">Wave 3 — Rollout</span>
          <lc-progress-bar [value]="10" size="sm" [inline]="true" style="--lc-progress-bar-height: 6px;"></lc-progress-bar>
          <span style="color: var(--color-text-tertiary); min-width: 3ch; text-align: right;">1/9</span>
        </div>
      </div>`,
  }),
};

export const Indeterminate: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'With motion, a 40 % segment moves across the track (the circle spins). ' +
          'Under `prefers-reduced-motion: reduce` nothing moves (since 3.17): the fill spans the whole track in 45° stripes, so it reads as busy, not as a value; ' +
          'the circle shows a ring of 12 dashes. Under `forced-colors: active` the fill is `Highlight`, the track has a 1 px `CanvasText` outline ' +
          '(the circle\'s track is `GrayText`), and the stripes stay. Role and `aria-*` are the same in every case: no `aria-valuenow`.',
      },
    },
  },
  args: { indeterminate: true, color: 'primary', size: 'md' },
};

/** Since 3.17: every size of both variants, indeterminate (static under reduced motion). */
export const IndeterminateSizes: Story = {
  name: 'Indeterminate Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'Linear xs, sm, md, lg and circular xs, sm, md, lg, all `[indeterminate]="true"`. Under reduced motion (as in these screenshots) the stripes stay at sm, md and lg; at xs (2 px) they read as a dashed line. ' +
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
        <div style="display: flex; gap: 24px; align-items: center;">
          <lc-progress-bar [indeterminate]="true" variant="circular" size="xs" ariaLabel="Lädt (xs)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" variant="circular" size="sm" ariaLabel="Lädt (sm)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" variant="circular" size="md" ariaLabel="Lädt (md)"></lc-progress-bar>
          <lc-progress-bar [indeterminate]="true" variant="circular" size="lg" ariaLabel="Lädt (lg)"></lc-progress-bar>
        </div>
      </div>`,
  }),
};

export const Circular: Story = {
  args: { value: 72, variant: 'circular', color: 'primary', size: 'md', showLabel: true },
};

export const CircularSizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px; align-items: center;">
        <lc-progress-bar [value]="75" variant="circular" size="xs" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="75" variant="circular" size="sm" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="75" variant="circular" size="md" [showLabel]="true"></lc-progress-bar>
        <lc-progress-bar [value]="75" variant="circular" size="lg" [showLabel]="true"></lc-progress-bar>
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
