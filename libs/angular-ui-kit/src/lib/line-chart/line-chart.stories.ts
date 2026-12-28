import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { LineChartComponent } from './line-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<LineChartComponent> = {
  title: 'Charts/Line Chart',
  component: LineChartComponent,
  tags: ['autodocs'],

  parameters: {
    docs: {
      description: {
        component: `
Line chart component for visualizing data trends.

Use for a trend the reader reads from axes; a trend without axes is \`lc-sparkline\`, how an amount changes over time is \`lc-area-chart\`.

With enlarged text a label of the x-axis may be left out where it would touch the next one, and the accessible name gives only the number of points and the range of each series, at every text size: show the data in a table beside the chart as well.

**Key Features:**
- Multiple data series support
- Smooth or linear curve interpolation
- Optional area fill below lines
- Configurable grid, axis labels, dots, and legend
- Responsive SVG rendering with configurable dimensions
- Since 3.43: gaps (\`null\` in \`LineChartSeries.data\`) and dashed series (\`LineChartSeries.dashed\`), see *Gaps And Forecast*
`,
      },
    },
  },
  argTypes: {
    series: {
      control: 'object',
      description:
        '`LineChartSeries[]`: `{ label, data, color?, dashed?, dotted? }`. Since 3.43: a `null` in `data` is no value (no point, the line breaks there; a lone value between gaps is a dot; the scale and the summary skip it). `dashed: true` draws the series 3 × / 2 × `strokeWidth` (6/4 px) in its colour, in the plot and the legend swatch. Since 3.45: `dotted: true` draws round dots `strokeWidth` wide every 2 × `strokeWidth`, also in the legend; it wins over `dashed`',
      table: { defaultValue: { summary: 'required (dashed: false, dotted: false)' } },
    },
    ariaLabel: {
      control: 'text',
      description:
        "Accessible name; empty generates a summary per series (since 3.43: '8 points, 4 with no value, 38 to 52'), whose words are the inputs below",
      table: { defaultValue: { summary: "''" } },
    },
    chartLabel: {
      control: 'text',
      description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`',
      table: { defaultValue: { summary: "'Line chart'" } },
    },
    emptyMessage: {
      control: 'text',
      description: 'Words for a chart, or a series, without data in the generated name (since 4.1)',
      table: { defaultValue: { summary: "'no data'" } },
    },
    unnamedSeriesLabel: {
      control: 'text',
      description: 'Name of a series without `label` in the generated name (since 4.1); `{n}` is its position',
      table: { defaultValue: { summary: "'Series {n}'" } },
    },
    pointsLabel: {
      control: false,
      description: 'Number of points in the generated name (since 4.1): `(count) => string`, because the word changes with the number',
      table: { defaultValue: { summary: "'1 point', '12 points'" } },
    },
    rangeLabel: {
      control: 'text',
      description: 'Lowest and highest value in the generated name (since 4.1)',
      table: { defaultValue: { summary: "'{min} to {max}'" } },
    },
    noValueLabel: {
      control: 'text',
      description: 'Words after the number of points without a value in the generated name (since 4.1)',
      table: { defaultValue: { summary: "'with no value'" } },
    },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description:
        'Since 3.53: `start` puts the legend at the chart\'s start edge (the right in RTL), wrapping from there, so it lines up with card content that starts at the left; `center` as before',
      table: { defaultValue: { summary: "'center'" } },
    },
  },
};

export default meta;
type Story = StoryObj<LineChartComponent>;

export const SingleSeries: Story = {
  args: {
    series: [
      { label: 'Revenue', data: [20, 35, 28, 42, 55, 48, 62, 70, 58, 75, 68, 80] },
    ],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    width: 500,
    height: 250,
  },
};

export const MultipleSeries: Story = {
  args: {
    series: [
      { label: 'Revenue', data: [20, 35, 28, 42, 55, 48, 62, 70] },
      { label: 'Costs', data: [15, 20, 22, 25, 28, 30, 35, 32] },
      { label: 'Profit', data: [5, 15, 6, 17, 27, 18, 27, 38] },
    ],
    labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'],
    showLegend: true,
    width: 500,
    height: 250,
  },
};

export const Filled: Story = {
  args: {
    series: [
      { label: 'Users', data: [100, 150, 130, 180, 220, 200, 260, 300], color: 'var(--lc-area-1)' },
    ],
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
    filled: true,
    width: 500,
    height: 250,
  },
};

export const StraightLines: Story = {
  args: {
    series: [
      { label: 'Temperature', data: [5, 8, 12, 18, 22, 25, 28, 26, 20, 14, 8, 4] },
    ],
    labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    smooth: false,
    width: 500,
    height: 250,
  },
};

export const NoDots: Story = {
  args: {
    series: [
      { label: 'Requests', data: [450, 520, 480, 600, 550, 700, 680, 750, 720, 800] },
    ],
    showDots: false,
    filled: true,
    width: 500,
    height: 200,
  },
};

export const Compact: Story = {
  args: {
    series: [
      { label: 'CPU', data: [30, 45, 60, 42, 55, 70, 50, 65] },
    ],
    width: 250,
    height: 120,
    showGrid: false,
    showXLabels: false,
    showYLabels: false,
    strokeWidth: 1.5,
  },
};

const PLAN = [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 50];

/** The words of the generated name in German (since 4.1). */
const NAME_DE = {
  chartLabel: 'Liniendiagramm',
  emptyMessage: 'keine Daten',
  unnamedSeriesLabel: 'Reihe {n}',
  pointsLabel: (count: number) => (count === 1 ? '1 Punkt' : `${count} Punkte`),
  rangeLabel: '{min} bis {max}',
  noValueLabel: 'ohne Wert',
};

export const GapsAndForecast: Story = {
  name: 'Gaps And Forecast',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.43: `null` is no value. *Actual* has gaps in April, June, November and December: the line breaks there, and May, alone between two gaps, is still a dot. *Forecast* is `dashed` (6/4 px, butt caps, in its colour, also in the legend) and starts at October with the last actual value, so it joins the actuals. The scale and the generated summary skip the gaps ("8 points, 4 with no value, 38 to 52"). The legend names every series, so the dash is not the only cue. Since 3.45: *Plan* is `dotted` (2 px dots every 4 px in the plot, 3 px every 6 px in the legend), so Plan, Actual and Forecast differ by more than colour: dotted, solid, dashed.',
      },
    },
  },
  args: {
    series: [
      { label: 'Plan', data: PLAN, color: 'var(--lc-signal-neutral)', dotted: true },
      { label: 'Actual', data: [38, 41, 43, null, 45, null, 44, 49, 50, 52, null, null], color: 'var(--lc-area-1)' },
      {
        label: 'Forecast',
        data: [null, null, null, null, null, null, null, null, null, 52, 54, 55],
        color: 'var(--lc-area-1)',
        dashed: true,
      },
    ],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    showLegend: true,
    width: 500,
    height: 240,
  },
};

export const GapsAndForecastDe: Story = {
  name: 'Gaps And Forecast (DE)',
  decorators: [moduleMetadata({ imports: [LineChartComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'The „Kosten“ chart in German. *Ist* runs through October, *Prognose* is dashed from October to December, *Plan* is dotted all year (since 3.45, before, solid). Every word of the generated name is an input (since 4.1), so the name is German and follows the data: „Liniendiagramm, Kosten in Tausend Euro: Plan (12 Punkte, 40 bis 50), Ist (10 Punkte, 2 ohne Wert, 38 bis 52), Prognose (3 Punkte, 9 ohne Wert, 52 bis 55)“.',
      },
    },
  },
  args: {
    series: [
      { label: 'Plan', data: PLAN, color: 'var(--lc-signal-neutral)', dotted: true },
      { label: 'Ist', data: [38, 41, 43, 40, 45, 47, 44, 49, 50, 52, null, null], color: 'var(--lc-area-1)' },
      {
        label: 'Prognose',
        data: [null, null, null, null, null, null, null, null, null, 52, 54, 55],
        color: 'var(--lc-area-1)',
        dashed: true,
      },
    ],
    labels: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    showLegend: true,
    width: 500,
    height: 240,
    ...NAME_DE,
    chartLabel: 'Liniendiagramm, Kosten in Tausend Euro',
  },
  render: (args) => ({
    props: args,
    template: `
      <figure lang="de" style="margin: 0;">
        <figcaption style="margin: 0 0 8px; font-size: var(--lc-font-size-sm); font-weight: var(--lc-font-weight-semibold); color: var(--lc-ink);">Kosten in Tsd. €</figcaption>
        <lc-line-chart
          [series]="series"
          [labels]="labels"
          [showLegend]="showLegend"
          [width]="width"
          [height]="height"
          [chartLabel]="chartLabel"
          [emptyMessage]="emptyMessage"
          [unnamedSeriesLabel]="unnamedSeriesLabel"
          [pointsLabel]="pointsLabel"
          [rangeLabel]="rangeLabel"
          [noValueLabel]="noValueLabel"
        />
      </figure>
    `,
  }),
};

/** Five cost series of a German report. */
const LEGEND_SERIES_DE = [
  { label: 'Dachbegrünung', data: [40, 42, 41, 44, 46, 45] },
  { label: 'Gartenpflegeservice', data: [30, 31, 33, 32, 34, 35] },
  { label: 'Lizenzen Bürosoftware', data: [22, 22, 23, 25, 24, 26] },
  { label: 'Dachbewässerung', data: [12, 13, 12, 14, 13, 15] },
  { label: 'Sonstiges', data: [6, 7, 6, 8, 7, 9] },
];

/** Since 3.53: the legend at the start. */
export const LegendAtTheStartDe: Story = {
  name: 'Legend at the Start (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `legendAlign="start"` puts the legend at the chart\'s start edge, so it lines up with card content that starts at the left; a wrapped second line starts there too (at 360 px). In RTL it sits at the right edge. Order, colours, line styles and the legend gaps (8 px rows, 16 px columns) stay; the default `center` is unchanged.',
      },
    },
  },
  args: {
    series: LEGEND_SERIES_DE,
    labels: ['Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    showLegend: true,
    legendAlign: 'start',
    height: 220,
    ...NAME_DE,
    chartLabel: 'Liniendiagramm, Kosten in Tausend Euro nach Bereich, Juli bis Dezember',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-line-chart [series]="series" [labels]="labels" [showLegend]="showLegend" [legendAlign]="legendAlign" [height]="height"
                       [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" [unnamedSeriesLabel]="unnamedSeriesLabel"
                       [pointsLabel]="pointsLabel" [rangeLabel]="rangeLabel" [noValueLabel]="noValueLabel" />
      </div>
    `,
  }),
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

const TOKENS_SERIES = [{ label: 'Tokens', data: [1200000, 2800000, 900000, 2100000, 1700000, 400000, 2500000] }];
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export const WideAxisLabelsDe: Story = {
  name: 'Wide Axis Labels (DE)',
  parameters: { docs: { description: { story: `${WIDE_DOCS} The name of each chart is generated in German (since 4.1).` } } },
  args: NAME_DE,
  render: (args) => ({
    props: { ...args, ticks: WIDE_TICKS, series: TOKENS_SERIES, labels: WEEKDAYS },
    moduleMetadata: { imports: [LineChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens pro Tag'", "'Achse ' + t.axis", `<lc-line-chart [series]="series" [labels]="labels" [yMin]="0" [formatValue]="t.format"
              [chartLabel]="chartLabel + ', Achse ' + t.axis" [emptyMessage]="emptyMessage" [unnamedSeriesLabel]="unnamedSeriesLabel"
              [pointsLabel]="pointsLabel" [rangeLabel]="rangeLabel" [noValueLabel]="noValueLabel" />`)}
        }
      </div>`,
  }),
};
