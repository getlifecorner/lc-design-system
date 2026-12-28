import type { Meta, StoryObj } from '@storybook/angular';
import { AreaChartComponent } from './area-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<AreaChartComponent> = {
  title: 'Charts/Area Chart',
  component: AreaChartComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Shows how an amount changes over time, or how it is made up when the areas are stacked.

Use for how an amount changes over time, stacked or not; how categories make up a total is \`lc-stacked-bar-chart\`.

With enlarged text a label of the x-axis may be left out where it would touch the next one, and the accessible name gives only the number of points and the range of each series, at every text size: show the data in a table beside the chart as well.

**Key Features:**
- One or several series, over each other or stacked
- Smooth or straight lines, with dots when you want them
- Fills its container at a fixed height; the band at the left is as wide as the widest tick label
- A legend below the chart, in the middle or at its start
- The generated summary names every series with its range for screen readers
- Since 4.1: \`--lc-chart-legend-radius\` on the chart, a card or the page sets the corners of the legend marks. \`calc(var(--lc-radius-mark) / 2)\` makes them small squares, so a category doesn't look like the round dot of a state; \`--lc-radius-mark\` itself rounds an 8 px mark to a circle.

To compare lines without their areas, take \`lc-line-chart\`.
`,
      },
    },
  },
  argTypes: {
    series: { control: 'object', description: '`AreaChartSeries[]`: `{ label, data, color? }`, one number per point.', table: { defaultValue: { summary: 'required' } } },
    labels: { control: 'object', description: 'Labels of the x-axis, one per point.', table: { defaultValue: { summary: '[]' } } },
    stacked: { control: 'boolean', description: 'Stack the areas, so the upper edge is the total.', table: { defaultValue: { summary: 'false' } } },
    showLegend: { control: 'boolean', description: 'Show a legend below the chart.', table: { defaultValue: { summary: 'false' } } },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description: 'Alignment of the legend: below the middle of the chart, or at the edge where the text of a card starts (since 4.0).',
      table: { defaultValue: { summary: 'center' } },
    },
    showDots: { control: 'boolean', description: 'Draw a dot on each point.', table: { defaultValue: { summary: 'false' } } },
    showGrid: { control: 'boolean', description: 'Show the lines of the grid.', table: { defaultValue: { summary: 'true' } } },
    showXLabels: { control: 'boolean', description: 'Show the labels of the x-axis.', table: { defaultValue: { summary: 'true' } } },
    showYLabels: { control: 'boolean', description: 'Show the labels of the y-axis.', table: { defaultValue: { summary: 'true' } } },
    smooth: { control: 'boolean', description: 'Curves instead of straight lines.', table: { defaultValue: { summary: 'true' } } },
    strokeWidth: { control: 'number', description: 'Width of the lines in px.', table: { defaultValue: { summary: '2' } } },
    fillOpacity: { control: { type: 'range', min: 0, max: 1, step: 0.02 }, description: 'Opacity of the areas. Without it: a light wash (0.14 for one series, shared by several), and a clear tint for stacked ones, stronger in dark mode.', table: { defaultValue: { summary: 'chosen by the chart' } } },
    width: { control: 'number', description: 'Largest width in px; without it the chart fills its container.', table: { defaultValue: { summary: 'undefined' } } },
    height: { control: 'number', description: 'Height in px.', table: { defaultValue: { summary: '200' } } },
    formatValue: { control: false, description: 'Formats the tick labels and the values in the summary.', table: { defaultValue: { summary: 'String(value)' } } },
    ariaLabel: { control: 'text', description: 'Accessible name; empty: a generated summary of all series.', table: { defaultValue: { summary: "''" } } },
    chartLabel: { control: 'text', description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`.', table: { defaultValue: { summary: "'Area chart', with `stacked` 'Stacked area chart'" } } },
    emptyMessage: { control: 'text', description: 'Words for a chart, or a series, without data in the generated name (since 4.1).', table: { defaultValue: { summary: "'no data'" } } },
    unnamedSeriesLabel: { control: 'text', description: 'Name of a series without `label` in the generated name (since 4.1); `{n}` is its position.', table: { defaultValue: { summary: "'Series {n}'" } } },
    pointsLabel: { control: false, description: 'Number of points in the generated name (since 4.1): `(count) => string`, because the word changes with the number.', table: { defaultValue: { summary: "'1 point', '12 points'" } } },
    rangeLabel: { control: 'text', description: 'Lowest and highest value in the generated name (since 4.1).', table: { defaultValue: { summary: "'{min} to {max}'" } } },
  },
};
export default meta;
type Story = StoryObj<AreaChartComponent>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

/** Hours of the team per month, and how they spread over its services. */
const WORKED = [318, 326, 372, 398, 421, 410, 455, 498, 520, 486, 462];
const PLANNED = [330, 340, 370, 400, 420, 420, 440, 480, 500, 480, 460];
const share = (part: number) => WORKED.map((hours) => Math.round(hours * part));
const PLANNING = share(0.3);
const GREEN_ROOFS = share(0.26);
const GARDEN_CARE = share(0.22);
const OTHERS = WORKED.map((hours, i) => hours - PLANNING[i] - GREEN_ROOFS[i] - GARDEN_CARE[i]);
const BY_SERVICE = [
  { label: 'Planning', data: PLANNING, color: 'var(--lc-area-4)' },
  { label: 'Green roofs', data: GREEN_ROOFS, color: 'var(--lc-area-3)' },
  { label: 'Garden care', data: GARDEN_CARE, color: 'var(--lc-area-2)' },
  { label: 'Others', data: OTHERS, color: 'var(--lc-area-0)' },
];

export const Default: Story = {
  parameters: { docs: { description: { story: 'Hours worked per month. One series needs no legend: the heading above the chart names it.' } } },
  args: { series: [{ label: 'Hours worked', data: WORKED }], labels: MONTHS, width: 500, height: 250 },
};

export const Stacked: Story = {
  parameters: { docs: { description: { story: 'The same hours by service. The upper edge is the total, and the lowest area is the easiest to compare, so put the most important one there.' } } },
  args: { series: BY_SERVICE, labels: MONTHS, stacked: true, showLegend: true, width: 500, height: 250 },
};

export const MultipleSeries: Story = {
  parameters: { docs: { description: { story: 'Two series over each other, with a dot on each month. Both share one light wash, so their colours stay clear.' } } },
  args: {
    series: [
      { label: 'Worked', data: WORKED },
      { label: 'Planned', data: PLANNED },
    ],
    labels: MONTHS,
    showLegend: true,
    showDots: true,
    width: 500,
    height: 250,
  },
};

export const HighOpacity: Story = {
  parameters: { docs: { description: { story: '`fillOpacity` 0.5 for one series that should stand out. With several series the areas would hide each other.' } } },
  args: { series: [{ label: 'Hours worked', data: WORKED }], labels: MONTHS, fillOpacity: 0.5, width: 500, height: 200 },
};

export const LegendAtTheStart: Story = {
  parameters: {
    docs: { description: { story: '`legendAlign="start"` (since 4.0) lines the legend up with the heading of a card. In a narrow card it wraps from there.' } },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AreaChartComponent, CardComponent] },
    template: `
      <lc-card title="Hours by service" subtitle="January to November" style="max-width: 30rem">
        <lc-area-chart [series]="series" [labels]="labels" [stacked]="stacked" [showLegend]="showLegend" [legendAlign]="legendAlign" />
      </lc-card>`,
  }),
  args: { series: BY_SERVICE, labels: MONTHS, stacked: true, showLegend: true, legendAlign: 'start' },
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
  parameters: { docs: { description: { story: `${WIDE_DOCS} Every word of the generated name is an input (since 4.1), so the name is German too.` } } },
  args: {
    chartLabel: 'Flächendiagramm',
    emptyMessage: 'keine Daten',
    unnamedSeriesLabel: 'Reihe {n}',
    pointsLabel: (count: number) => (count === 1 ? '1 Punkt' : `${count} Punkte`),
    rangeLabel: '{min} bis {max}',
  },
  render: (args) => ({
    props: { ...args, ticks: WIDE_TICKS, series: TOKENS_SERIES, labels: WEEKDAYS },
    moduleMetadata: { imports: [AreaChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens pro Tag'", "'Achse ' + t.axis", `<lc-area-chart [series]="series" [labels]="labels" [formatValue]="t.format"
              [chartLabel]="chartLabel + ', Achse ' + t.axis" [emptyMessage]="emptyMessage" [unnamedSeriesLabel]="unnamedSeriesLabel"
              [pointsLabel]="pointsLabel" [rangeLabel]="rangeLabel" />`)}
        }
      </div>`,
  }),
};
