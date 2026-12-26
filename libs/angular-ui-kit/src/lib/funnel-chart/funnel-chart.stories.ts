import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { CardComponent } from '../card/card.component';
import { FunnelChartComponent, type FunnelStep } from './funnel-chart.component';

const meta: Meta<FunnelChartComponent> = {
  title: 'Charts/Funnel Chart',
  component: FunnelChartComponent,
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  tags: ['autodocs'],
  argTypes: {
    steps: { control: 'object', description: 'The steps from the first to the last: `{ label, value, color? }`', table: { defaultValue: { summary: '(required)' } } },
    showValues: { control: 'boolean', description: 'Show the number of each step', table: { defaultValue: { summary: 'true' } } },
    showPercentage: { control: 'boolean', description: 'Show each step\'s share of the first step', table: { defaultValue: { summary: 'true' } } },
    showRates: { control: 'boolean', description: 'Show the rate to the next step between two rows', table: { defaultValue: { summary: 'true' } } },
    rateLabel: { control: 'text', description: 'Text of a rate; `{rate}` is the rounded percentage', table: { defaultValue: { summary: "'{rate}% continue'" } } },
    formatValue: { control: false, description: 'Formats the numbers', table: { defaultValue: { summary: 'String(value)' } } },
    ariaLabel: { control: 'text', description: 'Accessible name of the list of steps', table: { defaultValue: { summary: "'' (a generated summary)" } } },
    chartLabel: { control: 'text', description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`', table: { defaultValue: { summary: "'Funnel chart'" } } },
    emptyMessage: { control: 'text', description: 'Words for a chart without data in the generated name (since 4.1)', table: { defaultValue: { summary: "'no data'" } } },
  },
  parameters: {
    docs: {
      description: {
        component: `
How many things reach each step of a process: one row per step, the name above a thick bar on a track, the number and the share of the first step at the end. Since 4.0.

Use for steps of one process where each is part of the step before and the rate between steps matters; unrelated names are \`lc-bar-list\`.

**Key Features:**
- The bars share one scale, from 0 to the largest step
- Between two rows the rate to the next step, small (\`rateLabel\` sets the words)
- On phones the name and the figures sit above the bar; nothing is cut or drawn over a fill
- Colour per step with \`color\`; the default is the first area colour
- A list for assistive technology, with a generated summary or \`ariaLabel\`

The chart fills its container and has no height of its own.
        `,
      },
    },
  },
};
export default meta;
type Story = StoryObj<FunnelChartComponent>;

const sales: FunnelStep[] = [
  { label: 'Enquiries', value: 412 },
  { label: 'Site visits', value: 255 },
  { label: 'Offers sent', value: 118 },
  { label: 'Orders', value: 46 },
];

/** Enquiries that become orders. The rates say how many go on to the next step. */
export const Default: Story = {
  args: { steps: sales, showValues: true, showPercentage: true, showRates: true },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 640px">
        <lc-card variant="outlined" title="Enquiries to orders, this quarter" [headingLevel]="3">
          <lc-funnel-chart [steps]="steps" [showValues]="showValues" [showPercentage]="showPercentage" [showRates]="showRates" />
        </lc-card>
      </div>`,
  }),
};

/** The same steps in German: the percentages follow the language of the page, and the words are inputs. */
export const GermanDe: Story = {
  name: 'German (DE)',
  args: { steps: [
    { label: 'Anfragen', value: 412 },
    { label: 'Ortstermine', value: 255 },
    { label: 'Angebote versendet', value: 118 },
    { label: 'Aufträge', value: 46 },
  ], rateLabel: '{rate} % gehen weiter', chartLabel: 'Trichterdiagramm', emptyMessage: 'keine Daten' },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de" style="max-width: 640px">
        <lc-card variant="outlined" title="Von der Anfrage zum Auftrag" [headingLevel]="3">
          <lc-funnel-chart [steps]="steps" [rateLabel]="rateLabel" [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" />
        </lc-card>
      </div>`,
  }),
};

/** A step that stands for a state of its own gets its own colour. */
export const CustomColors: Story = {
  args: {
    steps: [
      { label: 'Open', value: 64 },
      { label: 'In progress', value: 41 },
      { label: 'Waiting for customer', value: 22 },
      { label: 'Resolved', value: 18, color: 'var(--lc-signal-success)' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 640px">
        <lc-card variant="outlined" title="Support tickets" [headingLevel]="3">
          <lc-funnel-chart [steps]="steps" />
        </lc-card>
      </div>`,
  }),
};

/** Phone width: the name and the figures above the bar, one column. */
export const Phone: Story = {
  args: { steps: sales },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <lc-card variant="outlined" title="Enquiries to orders" [headingLevel]="3">
          <lc-funnel-chart [steps]="steps" />
        </lc-card>
      </div>`,
  }),
};
