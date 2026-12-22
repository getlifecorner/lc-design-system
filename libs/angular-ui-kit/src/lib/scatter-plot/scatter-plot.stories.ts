import type { Meta, StoryObj } from '@storybook/angular';
import { ScatterPlotComponent } from './scatter-plot.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<ScatterPlotComponent> = {
  title: 'Charts/Scatter Plot',
  component: ScatterPlotComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Scatter plot for visualizing correlations between two variables.

**Key Features:**
- Multiple data series with automatic color assignment
- Variable dot sizes for bubble-chart style (size property on data points)
- Configurable axis labels (X / Y)
- Interactive dots: tooltip on hover/focus, \`pointClick\` on click or Enter/Space (keyboard reachable)
- Optional legend for multi-series data
- Grid lines and axis labels toggles
- Adjustable dot radius
- Responsive SVG rendering
        `,
      },
    },
  },
  argTypes: {
    xAxisLabel: { control: 'text', description: 'Label for the horizontal axis' },
    yAxisLabel: { control: 'text', description: 'Label for the vertical axis' },
    showLegend: { control: 'boolean', description: 'Show legend for multiple series', table: { defaultValue: { summary: 'false' } } },
    showGrid: { control: 'boolean', description: 'Show background grid lines', table: { defaultValue: { summary: 'true' } } },
    showXLabels: { control: 'boolean', description: 'Show X axis labels', table: { defaultValue: { summary: 'true' } } },
    showYLabels: { control: 'boolean', description: 'Show Y axis labels', table: { defaultValue: { summary: 'true' } } },
    dotRadius: { control: 'number', description: 'Default dot radius in pixels', table: { defaultValue: { summary: '4' } } },
    interactive: { control: 'boolean', description: 'Dots are focusable buttons that emit pointClick', table: { defaultValue: { summary: 'true' } } },
    width: { control: 'number', description: 'Chart width in px; in a narrower container the chart shrinks to fit (since 3.65)', table: { defaultValue: { summary: '400' } } },
    height: { control: 'number', description: 'Chart height in px; a chart that shrinks keeps its proportions (since 3.65)', table: { defaultValue: { summary: '300' } } },
  },
};
export default meta;
type Story = StoryObj<ScatterPlotComponent>;

export const Basic: Story = {
  parameters: {
    docs: { description: { story: 'Basic scatter plot showing the relationship between study hours and test scores.' } },
  },
  args: {
    series: [
      {
        label: 'Students',
        data: [
          { x: 2, y: 65 }, { x: 3, y: 72 }, { x: 4, y: 78 },
          { x: 5, y: 82 }, { x: 6, y: 88 }, { x: 7, y: 91 },
          { x: 1, y: 55 }, { x: 3.5, y: 70 }, { x: 5.5, y: 85 },
        ],
      },
    ],
    xAxisLabel: 'Study Hours',
    yAxisLabel: 'Score',
    width: 500,
    height: 300,
  },
};

export const MultipleSeries: Story = {
  parameters: {
    docs: { description: { story: 'Multiple data series with automatic color differentiation and a legend.' } },
  },
  args: {
    series: [
      {
        label: 'Group A',
        data: [
          { x: 10, y: 20 }, { x: 15, y: 25 }, { x: 20, y: 35 },
          { x: 25, y: 30 }, { x: 30, y: 45 },
        ],
      },
      {
        label: 'Group B',
        data: [
          { x: 12, y: 30 }, { x: 18, y: 40 }, { x: 22, y: 28 },
          { x: 28, y: 50 }, { x: 35, y: 55 },
        ],
      },
    ],
    showLegend: true,
    width: 500,
    height: 300,
  },
};

export const BubbleStyle: Story = {
  parameters: {
    docs: { description: { story: 'Bubble chart variant using the size property on data points to control dot radius.' } },
  },
  args: {
    series: [
      {
        label: 'Revenue',
        data: [
          { x: 10, y: 20, size: 5 }, { x: 20, y: 35, size: 10 },
          { x: 30, y: 25, size: 8 }, { x: 40, y: 50, size: 15 },
          { x: 50, y: 40, size: 12 }, { x: 60, y: 60, size: 20 },
        ],
      },
    ],
    width: 500,
    height: 300,
    xAxisLabel: 'Employees',
    yAxisLabel: 'Revenue (M$)',
  },
};

export const Compact: Story = {
  parameters: {
    docs: { description: { story: 'Compact view with no grid or axis labels, suitable for sparkline-like usage.' } },
  },
  args: {
    series: [
      {
        label: 'Data',
        data: Array.from({ length: 30 }, () => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
        })),
      },
    ],
    width: 300,
    height: 200,
    showGrid: false,
    showXLabels: false,
    showYLabels: false,
    dotRadius: 3,
  },
};

// ---------------------------------------------------------------------------
// Since 3.63: German tick labels 3, 8, 13 and 16 characters wide in 400 px
// cards. The left band follows the widest formatted tick, so no label leaves
// the chart box; the plot shrinks instead.
// ---------------------------------------------------------------------------

const WIDE_MINUS = String.fromCharCode(0x2212);

/** Ticks below 1,000 (days, counts) stay plain; larger values carry the card's unit. */
const plainBelow1000 = (format: (v: number) => string) => (v: number) => (Math.abs(v) < 1000 ? String(v) : format(v));

/** The four tick formats of the story: „3 M“, „3,0 Mio.“, „3 Mio. Tokens“, „3.000.000 Tokens“. */
const WIDE_TICKS: { axis: string; format: (v: number) => string }[] = [
  { axis: '„3 M“', format: plainBelow1000((v) => `${(v / 1e6).toLocaleString('de-DE')} M`) },
  { axis: '„3,0 Mio.“', format: plainBelow1000((v) => `${(v / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 1 })} Mio.`) },
  { axis: '„3 Mio. Tokens“', format: plainBelow1000((v) => `${(v / 1e6).toLocaleString('de-DE')} Mio. Tokens`) },
  { axis: '„3.000.000 Tokens“', format: plainBelow1000((v) => `${v < 0 ? WIDE_MINUS : ''}${Math.abs(v).toLocaleString('de-DE')} Tokens`) },
];

/** A card at most 400 px wide (padding md: 366 px for the chart). */
const wideCard = (title: string, subtitle: string, chart: string) => `
    <lc-card variant="outlined" padding="md" [title]="${title}" [subtitle]="${subtitle}" style="max-width: 400px">
      ${chart}
    </lc-card>`;

const WIDE_DOCS =
  'Tick labels of 3, 8, 13 and 16 characters („3 M“, „3,0 Mio.“, „3 Mio. Tokens“, „3.000.000 Tokens“) in `lc-card`s at most 400 px wide (since 3.63). The left band follows the widest formatted tick (40 px while every tick fits; 47, 76 and 98 px here), so every label stays inside the chart box and the card; the plot shrinks instead. The band comes from the tick strings, so the prerendered SVG already has it.';

const TOKENS_BY_DAY = [
  {
    label: 'Tokens',
    data: [
      { x: 2, y: 1200000 },
      { x: 5, y: 2800000 },
      { x: 9, y: 900000 },
      { x: 14, y: 2100000 },
      { x: 18, y: 1700000 },
      { x: 23, y: 400000 },
      { x: 28, y: 2500000 },
    ],
  },
];

export const WideAxisLabelsDe: Story = {
  name: 'Wide Axis Labels (DE)',
  parameters: {
    docs: {
      description: {
        story:
          WIDE_DOCS.replace('40 px while every tick fits; 47, 76 and 98 px here', '48 px while every tick fits; with the y axis title its 20 px column comes first') +
          ' `width` is 294 here, so the chart keeps its full size in a 328 px card at 360 px.',
      },
    },
  },
  render: () => ({
    props: { ticks: WIDE_TICKS, series: TOKENS_BY_DAY },
    moduleMetadata: { imports: [ScatterPlotComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens nach Tag'", "'Achse ' + t.axis", `<lc-scatter-plot [series]="series" [width]="294" [height]="220" xAxisLabel="Tag" yAxisLabel="Tokens" [formatValue]="t.format" [interactive]="false" [ariaLabel]="'Tokens nach Tag, Achse ' + t.axis" />`)}
        }
      </div>`,
  }),
};

export const NarrowContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A 500 px chart in a 288 px box (since 3.65): it shrinks to the box and keeps its proportions, and its text grows in the drawing, so the smallest label renders at 9 px. The hit areas of the dots follow the drawing.',
      },
    },
  },
  args: { ...Basic.args },
  render: (args) => ({
    props: args,
    template: `
      <div style="inline-size: 288px; max-inline-size: 100%;">
        <lc-scatter-plot [series]="series" [xAxisLabel]="xAxisLabel" [yAxisLabel]="yAxisLabel" [width]="width" [height]="height" ariaLabel="Study hours and test scores" />
      </div>`,
  }),
};
