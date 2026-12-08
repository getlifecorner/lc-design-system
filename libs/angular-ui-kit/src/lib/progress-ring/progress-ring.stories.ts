import type { Meta, StoryObj } from '@storybook/angular';
import { ProgressRingComponent } from './progress-ring.component';

const meta: Meta<ProgressRingComponent> = {
  title: 'Charts/Progress Ring',
  component: ProgressRingComponent,
  tags: ['autodocs'],
  argTypes: {
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'neutral'],
      description: 'Colour of the arc. 3.53 (request 074, designsprache-2 row 6): `neutral` for a share that is neither good nor bad (`--color-neutral-graphic`)',
      table: { defaultValue: { summary: 'primary' } },
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    showValue: { control: 'boolean', description: 'Show the percentage text in the centre (alias: showLabel)' },
    ariaLabel: { control: 'text', description: 'Accessible name of the progressbar', table: { defaultValue: { summary: 'Progress' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Progress ring component for circular progress indication.

**Key Features:**
- Circular SVG progress arc (0–100%)
- Color theme variants (primary, secondary, success, warning, error)
- Size presets (xs, sm, md, lg)
- Optional percentage value display (\`showValue\` / \`showLabel\`)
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
export const Success: Story = { args: { value: 95, color: 'success' } };
export const Warning: Story = { args: { value: 45, color: 'warning' } };
export const Error: Story = { args: { value: 15, color: 'error' } };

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
          'All six colours at 60 %. Since 3.22.4 the status arcs use the status inks (`--color-on-<variant>-subtle`) and every arc reaches 3:1 against its track in both themes (light success was 2.47, warning 2.05). Since 3.23.1 secondary reads `--color-secondary-graphic` (#5a798c light, #7097af dark): in dark it is 1.92:1 apart from info (was 1.07 with the inverted `--color-secondary-600`) and 4.05:1 against the track; light is unchanged (4.19:1). 3.53 (request 074, finance-intelligence designsprache-2 row 6): `neutral` reads `--color-neutral-graphic` (#6b7280 light, #93a4ad dark), 3:1 or more against the track and the surface in both themes, for a share that is neither good nor bad.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px;">
        @for (color of colors; track color) {
          <div style="text-align: center;">
            <lc-progress-ring [value]="60" [color]="color" size="md"></lc-progress-ring>
            <div style="margin-top: 4px; font-size: 12px; color: var(--color-text-secondary);">{{ color }}</div>
          </div>
        }
      </div>
    `,
    props: { colors: ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'neutral'] },
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};

export const Dashboard: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        <div style="text-align: center;">
          <lc-progress-ring [value]="92" color="success" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--color-text-secondary);">Uptime</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="67" color="primary" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--color-text-secondary);">CPU</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="45" color="warning" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--color-text-secondary);">Memory</div>
        </div>
        <div style="text-align: center;">
          <lc-progress-ring [value]="12" color="error" size="lg"></lc-progress-ring>
          <div style="margin-top: 8px; font-size: 14px; color: var(--color-text-secondary);">Errors</div>
        </div>
      </div>
    `,
    moduleMetadata: { imports: [ProgressRingComponent] },
  }),
};
