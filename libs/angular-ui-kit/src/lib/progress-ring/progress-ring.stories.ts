import type { Meta, StoryObj } from '@storybook/angular';
import { ProgressRingComponent } from './progress-ring.component';

const meta: Meta<ProgressRingComponent> = {
  title: 'Charts/Progress Ring',
  component: ProgressRingComponent,
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'select',
      options: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'],
      description: 'Colour of the arc. Since 3.53: `neutral` for a share that is neither good nor bad (`--lc-field-line`)',
      table: { defaultValue: { summary: 'primary' } },
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'], description: 'Size of the ring: xs 32, sm 48, md 64 or lg 96 px.', table: { defaultValue: { summary: 'md' } } },
    showValue: { control: 'boolean', description: 'Show the percentage text in the centre', table: { defaultValue: { summary: 'true' } } },
    ariaLabel: { control: 'text', description: 'Accessible name of the progressbar', table: { defaultValue: { summary: 'Progress' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Progress ring component for circular progress indication.

Use for a percentage in a square cell; a reading on a scale with its ends shown is \`lc-gauge\`, a line in a row is \`lc-progress-bar\`.

**Key Features:**
- Circular SVG progress arc (0–100%)
- Tones: primary, neutral, success, warning, danger, info
- Size presets (xs, sm, md, lg)
- A 1 px line on the outer edge of the track, so the whole ring shows on every ground (since 4.1)
- Optional percentage value display (\`showValue\`)
- Animated stroke transitions
- Accessible \`progressbar\` role with \`aria-valuenow\` and \`ariaLabel\`
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<ProgressRingComponent>;

export const Default: Story = { args: { value: 72 } };
export const Success: Story = { args: { value: 95, tone: 'success' } };
export const Warning: Story = { args: { value: 45, tone: 'warning' } };
export const Error: Story = { args: { value: 15, tone: 'danger' } };

export const AllSizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 16px;">
        <lc-progress-ring [value]="72" size="xs"></lc-progress-ring>
        <lc-progress-ring [value]="72" size="sm"></lc-progress-ring>
        <lc-progress-ring [value]="72" size="md"></lc-progress-ring>
        <lc-progress-ring [value]="72" size="lg"></lc-progress-ring>
      </div>
    `,
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};

export const AllColors: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'All six colours at 60 %. Since 3.22.4 the status arcs use the status inks (`--lc-tone-<status>`) and every arc reaches 3:1 against its track in both themes (the lowest, `neutral`, 3.50:1 light and 3.41:1 dark). Since 3.53: `neutral` is for a share that is neither good nor bad.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px;">
        @for (tone of tones; track tone) {
          <div style="text-align: center;">
            <lc-progress-ring [value]="60" [tone]="tone" size="md"></lc-progress-ring>
            <div style="margin-top: 4px; font-size: 12px; color: var(--lc-ink-2);">{{ tone }}</div>
          </div>
        }
      </div>
    `,
    props: { tones: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] },
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};

/** Since 4.0: `indeterminate`, for a progress without a known end (a dashed ring under reduced motion). */
export const IndeterminateSizes: Story = {
  name: 'Indeterminate Sizes',
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px; align-items: center;">
        <lc-progress-ring [showValue]="false" [indeterminate]="true" size="xs" ariaLabel="Loading (xs)" />
        <lc-progress-ring [showValue]="false" [indeterminate]="true" size="sm" ariaLabel="Loading (sm)" />
        <lc-progress-ring [showValue]="false" [indeterminate]="true" size="md" ariaLabel="Loading (md)" />
        <lc-progress-ring [showValue]="false" [indeterminate]="true" size="lg" ariaLabel="Loading (lg)" />
      </div>`,
  }),
};

export const Dashboard: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        <div style="text-align: center;">
          <lc-progress-ring [value]="92" tone="success" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--lc-ink-2);">Uptime</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="67" tone="primary" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--lc-ink-2);">CPU</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="45" tone="warning" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--lc-ink-2);">Memory</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="12" tone="danger" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--lc-ink-2);">Errors</div>
        </div>
      </div>
    `,
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};

/** Since 4.1: a line shows the empty part of the ring on the page, on a card and on every soft ground. */
export const OnEveryGround: Story = {
  name: 'On Every Ground',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The track is a soft tint, and on a tinted ground it hardly differs from it (as little as 1.02:1). So since 4.1 it has a 1 px line in `--lc-field-line` on its outer edge: at least 3.59:1 in the light and 3.61:1 in the dark theme on the page, on a card and on every soft ground. The arc of the value covers it, and no size changes. Under forced colours the line is gone, because the track is drawn as a line of its own there.',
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
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19.5rem), 1fr)); gap: 12px">
        @for (ground of grounds; track ground.name) {
          <div [style.background-color]="ground.color" style="display: grid; gap: 12px; padding: 16px; border-radius: var(--lc-radius-card)">
            <span>{{ ground.name }}</span>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
              <lc-progress-ring [value]="25" size="xs" [ariaLabel]="ground.name + ', 32 px'" />
              <lc-progress-ring [value]="25" size="sm" [ariaLabel]="ground.name + ', 48 px'" />
              <lc-progress-ring [value]="25" size="md" [ariaLabel]="ground.name + ', 64 px'" />
              <lc-progress-ring [value]="25" size="lg" [ariaLabel]="ground.name + ', 96 px'" />
            </div>
          </div>
        }
      </div>`,
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};
