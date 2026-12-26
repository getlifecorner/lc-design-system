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
Shows how two measures of the same things relate, one dot per thing.

Use for two measures of the same things, one dot each; a count over two categories as a grid is \`lc-heatmap\`.

**Key Features:**
- Several series, each in its own colour, with a legend
- Dots of different sizes for a third measure (\`size\` on a point)
- A title at each axis, and lines at round values
- Interactive dots: a tooltip on hover and focus, \`pointClick\` on click or Enter/Space. The pointer takes a dot from 12 px around it
- Names beside the dots for a few named points (\`showPointLabels\`, since 4.0)
- Fills its container at a fixed height, and its text keeps its size (since 4.0)
        `,
      },
    },
  },
  argTypes: {
    xAxisLabel: { control: 'text', description: 'Label for the horizontal axis', table: { defaultValue: { summary: "''" } } },
    yAxisLabel: { control: 'text', description: 'Label for the vertical axis', table: { defaultValue: { summary: "''" } } },
    showPointLabels: {
      control: 'boolean',
      description: "Write each point's `label` beside its dot, at the first side that is free. A name without room is left out; the tooltip has it (since 4.0).",
      table: { defaultValue: { summary: 'false' } },
    },
    showTooltip: { control: 'boolean', description: 'Show name and values of the dot that is hovered or focused', table: { defaultValue: { summary: 'true' } } },
    showLegend: { control: 'boolean', description: 'Show legend for multiple series', table: { defaultValue: { summary: 'false' } } },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description: 'Alignment of the legend: below the middle of the chart, or at the edge where the text of a card starts (since 4.0)',
      table: { defaultValue: { summary: 'center' } },
    },
    showGrid: { control: 'boolean', description: 'Show background grid lines', table: { defaultValue: { summary: 'true' } } },
    showXLabels: { control: 'boolean', description: 'Show X axis labels', table: { defaultValue: { summary: 'true' } } },
    showYLabels: { control: 'boolean', description: 'Show Y axis labels', table: { defaultValue: { summary: 'true' } } },
    dotRadius: { control: 'number', description: 'Default dot radius in pixels', table: { defaultValue: { summary: '5' } } },
    interactive: { control: 'boolean', description: 'Dots are focusable buttons that emit pointClick', table: { defaultValue: { summary: 'true' } } },
    width: { control: 'number', description: 'Largest width in px; without it the chart fills its container (since 4.0)', table: { defaultValue: { summary: 'undefined' } } },
    height: { control: 'number', description: 'Height in px, at every width (since 4.0)', table: { defaultValue: { summary: '300' } } },
    formatValue: { control: false, description: 'Formats the ticks and the values of a dot', table: { defaultValue: { summary: 'String(value)' } } },
    ariaLabel: { control: 'text', description: 'Accessible name; empty: a generated summary', table: { defaultValue: { summary: "''" } } },
    chartLabel: { control: 'text', description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`', table: { defaultValue: { summary: "'Scatter plot'" } } },
    emptyMessage: { control: 'text', description: 'Words for a chart without data in the generated name (since 4.1)', table: { defaultValue: { summary: "'no data'" } } },
    unnamedSeriesLabel: { control: 'text', description: 'Name of a series without `label` in the generated name (since 4.1); `{n}` is its position', table: { defaultValue: { summary: "'Series {n}'" } } },
    pointsLabel: { control: false, description: 'Number of points in the generated name (since 4.1): `(count) => string`, because the word changes with the number', table: { defaultValue: { summary: "'1 point', '12 points'" } } },
    axesLabel: { control: 'text', description: 'How the names of the two axes are joined in the generated name (since 4.1)', table: { defaultValue: { summary: "'{x} vs {y}'" } } },
  },
};
export default meta;
type Story = StoryObj<ScatterPlotComponent>;

/** The five projects of the sample company: area in m², hours booked, budget in euros. */
const PROJECTS = [
  { label: 'Morgenbucht', x: 420, y: 380, budget: 84000 },
  { label: 'Ostkai', x: 260, y: 120, budget: 46500 },
  { label: 'Talbrück', x: 180, y: 210, budget: 31200 },
  { label: 'Halmgrund', x: 640, y: 450, budget: 128000 },
  { label: 'Rotkessel', x: 90, y: 20, budget: 18900 },
];

export const Basic: Story = {
  parameters: {
    docs: { description: { story: 'The area of a garden and the hours that its care takes in a month.' } },
  },
  args: {
    series: [
      {
        label: 'Gardens',
        data: [
          { x: 120, y: 6 }, { x: 180, y: 9 }, { x: 240, y: 10 },
          { x: 310, y: 14 }, { x: 380, y: 15 }, { x: 450, y: 21 },
          { x: 90, y: 5 }, { x: 260, y: 13 }, { x: 420, y: 18 },
        ],
      },
    ],
    xAxisLabel: 'Area in m²',
    yAxisLabel: 'Hours a month',
    width: 500,
    height: 300,
  },
};

export const MultipleSeries: Story = {
  parameters: {
    docs: { description: { story: 'Two kinds of gardens, each in its own colour, with a legend.' } },
  },
  args: {
    series: [
      {
        label: 'Green roofs',
        data: [
          { x: 100, y: 4 }, { x: 150, y: 5 }, { x: 200, y: 7 },
          { x: 250, y: 6 }, { x: 300, y: 9 },
        ],
      },
      {
        label: 'Courtyards',
        data: [
          { x: 120, y: 9 }, { x: 180, y: 12 }, { x: 220, y: 10 },
          { x: 280, y: 15 }, { x: 350, y: 17 },
        ],
      },
    ],
    xAxisLabel: 'Area in m²',
    yAxisLabel: 'Hours a month',
    showLegend: true,
    width: 500,
    height: 300,
  },
};

export const BubbleStyle: Story = {
  parameters: {
    docs: { description: { story: 'The size of a dot shows a third measure, here the budget of each project. The tooltip names the project.' } },
  },
  args: {
    series: [
      {
        label: 'Projects',
        data: PROJECTS.map(({ x, y, label, budget }) => ({ x, y, label, size: Math.sqrt(budget) / 18 })),
      },
    ],
    width: 500,
    height: 300,
    xAxisLabel: 'Area in m²',
    yAxisLabel: 'Hours booked',
  },
};

export const NamedPoints: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A few named points (since 4.0): `showPointLabels` writes the name beside the dot, to its right, else to its left, above or below it, where it covers no other dot and no other name. A name without room is left out; the tooltip and the name for screen readers still have it.',
      },
    },
  },
  args: {
    series: PROJECTS.map(({ x, y, label }) => ({ label, data: [{ x, y, label }] })),
    showPointLabels: true,
    height: 280,
    xAxisLabel: 'Area in m²',
    yAxisLabel: 'Hours booked',
  },
};

export const Compact: Story = {
  parameters: {
    docs: { description: { story: 'Compact view with no grid or axis labels, suitable for sparkline-like usage.' } },
  },
  args: {
    series: [
      {
        label: 'Gardens',
        data: Array.from({ length: 30 }, (_, i) => ({ x: (i * 37) % 100, y: ((i * 37) % 100) * 0.6 + ((i * 53) % 40) })),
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
          ' Every word of the generated name is an input (since 4.1), so the name is German too.',
      },
    },
  },
  args: {
    chartLabel: 'Streudiagramm',
    emptyMessage: 'keine Daten',
    unnamedSeriesLabel: 'Reihe {n}',
    pointsLabel: (count: number) => (count === 1 ? '1 Punkt' : `${count} Punkte`),
    axesLabel: '{x} zu {y}',
  },
  render: (args) => ({
    props: { ...args, ticks: WIDE_TICKS, series: TOKENS_BY_DAY },
    moduleMetadata: { imports: [ScatterPlotComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens nach Tag'", "'Achse ' + t.axis", `<lc-scatter-plot [series]="series" [height]="220" xAxisLabel="Tag" yAxisLabel="Tokens" [formatValue]="t.format" [interactive]="false"
              [chartLabel]="chartLabel + ', Achse ' + t.axis" [emptyMessage]="emptyMessage" [unnamedSeriesLabel]="unnamedSeriesLabel"
              [pointsLabel]="pointsLabel" [axesLabel]="axesLabel" />`)}
        }
      </div>`,
  }),
};

export const NarrowContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The chart in a box of 288 px (since 4.0): it draws at the width it gets. The height, the dots and the text keep their size; `width` is only the largest width.',
      },
    },
  },
  args: { ...Basic.args },
  render: (args) => ({
    props: args,
    template: `
      <div style="inline-size: 288px; max-inline-size: 100%;">
        <lc-scatter-plot [series]="series" [xAxisLabel]="xAxisLabel" [yAxisLabel]="yAxisLabel" [width]="width" [height]="height" ariaLabel="Area and hours of the gardens" />
      </div>`,
  }),
};
