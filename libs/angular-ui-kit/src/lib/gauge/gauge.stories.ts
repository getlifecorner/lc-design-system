import type { Meta, StoryObj } from '@storybook/angular';
import { GaugeComponent } from './gauge.component';

const meta: Meta<GaugeComponent> = {
  title: 'Charts/Gauge',
  component: GaugeComponent,
  tags: ['autodocs'],
  argTypes: {
    tone: { control: 'select', options: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'], description: 'Tone of the value arc.', table: { defaultValue: { summary: 'primary' } } },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: "Size preset: the arc's diameter is 100, 160 or 220 px at most; the gauge takes less than its cell, never more. `sm` has room for a scale up to four figures; for more use `formatValue` or turn `showScale` off.", table: { defaultValue: { summary: 'md' } } },
    chartLabel: { control: 'text', description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`, nor with `label`.', table: { defaultValue: { summary: "'Gauge'" } } },
    valueOfLabel: { control: 'text', description: 'The value and its maximum in the generated name (since 4.1).', table: { defaultValue: { summary: "'{value} of {max}'" } } },
  },

  parameters: {
    docs: {
      description: {
        component: `
Gauge component for displaying a value on a semicircular scale.

Use for a reading on a scale from zero to a maximum, such as a load, with its ends shown; a share of work done is \`lc-progress-ring\`.

**Key Features:**
- Semicircle arc with value and track segments; the empty part has a line around it (since 4.2), so the end of the scale shows on every ground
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

/** The generated name in German: with a `label` it starts with it, without one with `chartLabel`. */
export const German: Story = {
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'The words of the generated name are inputs (since 4.1). The first gauge has a `label`, so its name is „Auslastung: 72 % von 100 %“; the second has none and starts with `chartLabel`: „Anzeige: 37 °C von 50 °C“. The percent sign follows the language of the page.',
      },
    },
  },
  args: { chartLabel: 'Anzeige', valueOfLabel: '{value} von {max}' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [GaugeComponent] },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
        <lc-gauge [value]="72" label="Auslastung" [chartLabel]="chartLabel" [valueOfLabel]="valueOfLabel" />
        <lc-gauge [value]="37" [max]="50" suffix="&nbsp;°C" [chartLabel]="chartLabel" [valueOfLabel]="valueOfLabel" />
      </div>`,
  }),
};

const manyFigures = `
        @for (size of sizes; track size) {
          <lc-gauge [size]="size" [value]="40000" [max]="1000000" suffix="&nbsp;€" [label]="labels[0]" [valueOfLabel]="valueOfLabel" />
          <lc-gauge [size]="size" [value]="1000000" [max]="1000000" suffix="&nbsp;€" [label]="labels[1]" [valueOfLabel]="valueOfLabel" />
          <lc-gauge [size]="size" [value]="950" [max]="1000" [suffix]="hours" [label]="labels[0]" [valueOfLabel]="valueOfLabel" />
        }`;

/** Values of many figures: they give way to the ends of the scale. */
export const ManyFigures: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A value that would run into the ends of the scale gets smaller, in steps, and one of many figures stands higher in the arc (since 4.3): 40000 € of 1000000 €, a full scale of seven figures, and 950 h of 1000 h. A value that has room keeps its size and its place. `formatValue` with a short form ("1.2 M €") keeps a large number large.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['md', 'lg'], labels: ['Costs', 'Budget'], hours: '\u00a0h', valueOfLabel: '{value} of {max}' },
    moduleMetadata: { imports: [GaugeComponent] },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">${manyFigures}
      </div>`,
  }),
};

export const ManyFiguresDe: Story = {
  parameters: {
    lang: 'de',
    docs: { description: { story: 'The same in German (since 4.3), with a full gauge: „100 %“ has a space, so it is wider than "100%".' } },
  },
  render: () => ({
    props: { sizes: ['md', 'lg'], labels: ['Kosten', 'Budget'], hours: '\u00a0Std.', valueOfLabel: '{value} von {max}' },
    moduleMetadata: { imports: [GaugeComponent] },
    template: `
      <div style="display: flex; gap: 2rem; flex-wrap: wrap;">${manyFigures}
        <lc-gauge [value]="100" label="Auslastung" [valueOfLabel]="valueOfLabel" />
      </div>`,
  }),
};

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
