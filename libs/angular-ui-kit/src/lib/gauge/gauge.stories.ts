import type { Meta, StoryObj } from '@storybook/angular';
import { GaugeComponent } from './gauge.component';

const meta: Meta<GaugeComponent> = {
  title: 'Charts/Gauge',
  component: GaugeComponent,
  tags: ['autodocs'],
  argTypes: {
    tone: { control: 'select', options: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'], description: 'Tone of the value arc.', table: { defaultValue: { summary: 'primary' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: "Size preset: the arc's diameter is 100, 160 or 220 px at most; the gauge takes less than its cell, never more.", table: { defaultValue: { summary: 'md' } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Gauge component for displaying a value on a semicircular scale.

Use for a reading on a scale from zero to a maximum, such as a load, with its ends shown; a share of work done is \`lc-progress-ring\`.

**Key Features:**
- Semicircle arc with value and track segments
- A tone for the value arc: primary, neutral, success, warning, danger or info
- Size presets (sm, md, lg): the arc is 100, 160 or 220 px across
- Configurable max value and suffix
- Optional numeric value display
- Responsive SVG rendering
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<GaugeComponent>;

export const Default: Story = { args: { value: 72, label: 'Performance' } };
export const Success: Story = { args: { value: 95, label: 'Uptime', tone: 'success' } };
export const Warning: Story = { args: { value: 45, label: 'Score', tone: 'warning' } };
export const Error: Story = { args: { value: 18, label: 'Battery', tone: 'danger' } };
export const Small: Story = { args: { value: 60, label: 'CPU', size: 'sm' } };
export const Large: Story = { args: { value: 82, label: 'Progress', size: 'lg', tone: 'info' } };
export const CustomSuffix: Story = { args: { value: 37, suffix: '°C', label: 'Temperature', max: 50 } };

export const Dashboard: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <lc-gauge [value]="72" label="CPU" tone="primary"></lc-gauge>
        <lc-gauge [value]="45" label="Memory" tone="warning"></lc-gauge>
        <lc-gauge [value]="92" label="Disk" tone="success"></lc-gauge>
        <lc-gauge [value]="15" label="Network" tone="danger"></lc-gauge>
      </div>
    `,
    moduleMetadata: { imports: [GaugeComponent] },
  }),
};
