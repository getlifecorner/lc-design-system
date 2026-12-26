import type { Meta, StoryObj } from '@storybook/angular';
import { RadarChartComponent } from './radar-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<RadarChartComponent> = {
  title: 'Charts/Radar Chart',
  component: RadarChartComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Compares a few things over the same five to eight axes, such as how busy each service of a company is.

Use to compare a few things over the same axes; two measures of the same things, one dot each, is \`lc-scatter-plot\`.

**Key Features:**
- Several series over each other, with a legend
- As many rings as you give it, and one maximum for all axes
- The names of the axes stay inside the chart: in a narrow container the web gets smaller first, then a name is shortened, and the text keeps its size (since 4.0)
- The generated summary names every axis with its value for screen readers
- Since 4.1: \`--lc-chart-legend-radius\` on the chart, a card or the page sets the corners of the legend marks. \`calc(var(--lc-radius-mark) / 2)\` makes them small squares, so a category doesn't look like the round dot of a state; \`--lc-radius-mark\` itself rounds an 8 px mark to a circle.

For one value per name, \`lc-bar-chart\` or \`lc-bar-list\` is easier to read.
`,
      },
    },
  },
  argTypes: {
    series: { description: 'The series to draw: `label`, one value per axis in `data`, and an optional `color`.' },
    axes: { description: 'The names of the axes, clockwise from the top.', table: { defaultValue: { summary: '[]' } } },
    max: { control: 'number', description: 'The value at the outer ring, for every axis.', table: { defaultValue: { summary: '100' } } },
    height: {
      control: 'number',
      description: 'Height of the drawing in px. The drawing is as wide as the names beside the web need, and shrinks with a narrow container.',
      table: { defaultValue: { summary: '280' } },
    },
    rings: { control: 'number', description: 'Number of rings.', table: { defaultValue: { summary: '4' } } },
    showLabels: { control: 'boolean', description: 'Show the names of the axes.', table: { defaultValue: { summary: 'true' } } },
    fillOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.05 }, description: 'Opacity of the areas. Without it: a light wash (0.14 for one series, shared by several) that series over each other don\'t mix to grey.', table: { defaultValue: { summary: 'chosen by the chart' } } },
    showLegend: { control: 'boolean', description: 'Show a legend below the chart.', table: { defaultValue: { summary: 'false' } } },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description: 'Alignment of the legend: below the middle of the chart, or at the edge where the text of a card starts (since 4.0).',
      table: { defaultValue: { summary: 'center' } },
    },
    formatValue: { control: false, description: 'Formats the values in the generated summary.', table: { defaultValue: { summary: 'String(value)' } } },
    ariaLabel: { control: 'text', description: 'Accessible name; empty: a generated summary of all series.', table: { defaultValue: { summary: "''" } } },
    chartLabel: { control: 'text', description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`.', table: { defaultValue: { summary: "'Radar chart'" } } },
    emptyMessage: { control: 'text', description: 'Words for a chart without data in the generated name (since 4.1).', table: { defaultValue: { summary: "'no data'" } } },
    unnamedSeriesLabel: { control: 'text', description: 'Name of a series without `label` in the generated name (since 4.1); `{n}` is its position.', table: { defaultValue: { summary: "'Series {n}'" } } },
    unnamedAxisLabel: { control: 'text', description: 'Name of an axis without a label, drawn and in the generated name (since 4.1); `{n}` is its position.', table: { defaultValue: { summary: "'Axis {n}'" } } },
  },
};
export default meta;
type Story = StoryObj<RadarChartComponent>;

const SERVICES = ['Planning', 'Green roofs', 'Courtyards', 'Irrigation', 'Lighting', 'Garden care'];

export const Default: Story = {
  parameters: { docs: { description: { story: 'How busy each service is: the booked hours in percent of the planned ones.' } } },
  args: {
    series: [{ label: 'November', data: [85, 60, 70, 55, 30, 75] }],
    axes: SERVICES,
  },
};

export const MultipleSeries: Story = {
  parameters: { docs: { description: { story: 'Two months over each other. Each series has its own colour, and the legend names them.' } } },
  args: {
    series: [
      { label: 'November', data: [85, 60, 70, 55, 30, 75] },
      { label: 'October', data: [70, 85, 65, 80, 45, 60] },
    ],
    axes: SERVICES,
    showLegend: true,
  },
};

export const FourSeries: Story = {
  parameters: { docs: { description: { story: 'More than two or three series are hard to tell apart in one web. Take one chart per series, or a table.' } } },
  args: {
    series: [
      { label: 'November', data: [85, 60, 70, 55, 30, 75] },
      { label: 'October', data: [70, 85, 65, 80, 45, 60] },
      { label: 'September', data: [60, 75, 80, 70, 90, 55] },
      { label: 'August', data: [75, 60, 55, 90, 80, 70] },
    ],
    axes: SERVICES,
    showLegend: true,
  },
};

export const LargerWithAFill: Story = {
  parameters: { docs: { description: { story: 'One series on a larger web with a stronger fill.' } } },
  args: {
    series: [{ label: 'November', data: [85, 60, 70, 55, 30] }],
    axes: SERVICES.slice(0, 5),
    height: 340,
    fillOpacity: 0.25,
  },
};

export const LongNamesDe: Story = {
  name: 'Long Names (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Long names in a card of 420 px and in one of 260 px (since 4.0). The web gives the names the room they need; where that is not enough, a name ends with an ellipsis, and the summary for screen readers has it whole. The text has the same size in both. The words of that summary are inputs (since 4.1), so it is German too.',
      },
    },
  },
  args: { chartLabel: 'Netzdiagramm', emptyMessage: 'keine Daten', unnamedSeriesLabel: 'Reihe {n}', unnamedAxisLabel: 'Achse {n}' },
  render: (args) => ({
    props: {
      ...args,
      series: [{ label: 'November', data: [85, 60, 70, 55, 30, 75] }],
      axes: ['Planung', 'Dachbegrünung', 'Innenhöfe', 'Bewässerung', 'Beleuchtung', 'Gartenpflege'],
      widths: [420, 260],
    },
    moduleMetadata: { imports: [RadarChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (width of widths; track width) {
          <lc-card title="Auslastung nach Leistung" [style.max-width.px]="width">
            <lc-radar-chart [series]="series" [axes]="axes" [chartLabel]="chartLabel" [emptyMessage]="emptyMessage"
                            [unnamedSeriesLabel]="unnamedSeriesLabel" [unnamedAxisLabel]="unnamedAxisLabel" />
          </lc-card>
        }
      </div>`,
  }),
};
