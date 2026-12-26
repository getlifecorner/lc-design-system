import type { Meta, StoryObj } from '@storybook/angular';
import { StackedBarChartComponent } from './stacked-bar-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<StackedBarChartComponent> = {
  title: 'Charts/Stacked Bar Chart',
  component: StackedBarChartComponent,
  tags: ['autodocs'],

  parameters: {
    docs: {
      description: {
        component: `
Stacked bar chart component for comparing category compositions.

Use for categories made of parts that add up to a total, or \`variant="band"\` for one row of parts; one total with a center figure is \`lc-donut-chart\`.

**Key Features:**
- Multiple stacked value segments per category
- Vertical and horizontal orientation
- Optional legend, grid, value labels, and axis labels
- Configurable bar gap spacing
- Color-coded segments with legend mapping
- Responsive SVG rendering
- Since 3.36: \`variant="band"\`, one horizontal distribution bar edge to edge without axes, grid or paddings (see *Band*)
- Since 4.0: \`variant="plain"\`, bars with their totals and without axes (see *Plain*), \`emphasized\` for one category, and a \`value\` per legend entry
`,
      },
    },
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['chart', 'band', 'plain'],
      description:
        'Since 4.0: `plain`, bars with their totals, at most 46 px thick, without axes and grid. Since 3.36: `chart` (axes, grid, labels, paddings, as before) or `band`: one horizontal bar edge to edge, `height` px thick, scaled 0 … sum, parts split by a 2 px surface gap. One category only (else `chart`); `orientation` is ignored',
      table: { defaultValue: { summary: 'chart' } },
    },
    emphasized: {
      control: 'number',
      description: 'Since 4.0: index of the category whose label and total are bold, for example the current month',
      table: { defaultValue: { summary: 'undefined' } },
    },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description:
        'Since 3.53: `start` puts the legend at the chart\'s start edge (the right in RTL), wrapping from there; `center` as before',
      table: { defaultValue: { summary: "'center'" } },
    },
    chartLabel: {
      control: 'text',
      description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`',
      table: { defaultValue: { summary: "'Stacked bar chart'" } },
    },
    emptyMessage: {
      control: 'text',
      description: 'Words for a chart without data in the generated name (since 4.1)',
      table: { defaultValue: { summary: "'no data'" } },
    },
  },
};
export default meta;
type Story = StoryObj<StackedBarChartComponent>;

export const Default: Story = {
  args: {
    categories: [
      { label: 'Q1', values: [30, 20, 10] },
      { label: 'Q2', values: [25, 35, 15] },
      { label: 'Q3', values: [40, 25, 20] },
      { label: 'Q4', values: [35, 30, 25] },
    ],
    legends: [{ label: 'Product A' }, { label: 'Product B' }, { label: 'Product C' }],
  },
};

export const Horizontal: Story = {
  args: {
    categories: [
      { label: 'Team 1', values: [60, 30] },
      { label: 'Team 2', values: [45, 55] },
      { label: 'Team 3', values: [70, 20] },
    ],
    legends: [{ label: 'Completed' }, { label: 'In Progress' }],
    orientation: 'horizontal',
    height: 200,
  },
};

export const TwoSeries: Story = {
  args: {
    categories: [
      { label: 'Jan', values: [40, 20] },
      { label: 'Feb', values: [35, 30] },
      { label: 'Mar', values: [50, 15] },
      { label: 'Apr', values: [45, 25] },
      { label: 'May', values: [55, 20] },
      { label: 'Jun', values: [60, 30] },
    ],
    legends: [{ label: 'Revenue' }, { label: 'Cost' }],
    width: 500,
  },
};

export const WithValues: Story = {
  parameters: {
    docs: { description: { story: '`showValues` prints each segment value (when it fits) and the stack total.' } },
  },
  args: {
    categories: [
      { label: 'Q1', values: [30, 20, 10] },
      { label: 'Q2', values: [25, 35, 15] },
      { label: 'Q3', values: [40, 25, 20] },
    ],
    legends: [{ label: 'Series A' }, { label: 'Series B' }, { label: 'Series C' }],
    showValues: true,
    height: 240,
  },
};

export const NegativeValues: Story = {
  parameters: {
    docs: { description: { story: 'Negative values stack downward from the zero baseline.' } },
  },
  args: {
    categories: [
      { label: 'Jan', values: [40, -15] },
      { label: 'Feb', values: [35, -30] },
      { label: 'Mar', values: [50, -10] },
      { label: 'Apr', values: [20, -45] },
    ],
    legends: [{ label: 'Inflow' }, { label: 'Outflow' }],
    showValues: true,
    height: 240,
  },
};

/** The five parts of the *Band* story, in token colours that keep 3:1 on the surface. */
const BAND_CATEGORIES = [{ label: 'Verteilung', values: [412, 230, 180, 110, 68] }];
const BAND_LEGENDS = [
  { label: 'Personal', color: 'var(--lc-area-1)' },
  { label: 'Sachkosten', color: 'var(--lc-area-2)' },
  { label: 'IT-Leistungen', color: 'var(--lc-area-3)' },
  { label: 'Gebäude', color: 'var(--lc-area-4)' },
  { label: 'Sonstiges', color: 'var(--lc-area-0)' },
];

/** Since 3.36: „where the money goes“, one band of five parts. */
export const Band: Story = {
  name: 'Band',
  parameters: {
    controls: { include: ['variant', 'height', 'showLegend', 'ariaLabel'] },
    docs: {
      description: {
        story:
          'Since 3.36: `variant="band"` with one category. The parts fill the host\'s width edge to edge (0 px left and right) at `height` (20 px here), in proportion to their values, scaled from 0 to their sum; no axes, grid, labels or paddings. A 2 px gap in the surface colour splits the parts (`--lc-stacked-bar-chart-band-gap`, `--lc-stacked-bar-chart-band-gap-color`). The part widths are percentages, so the band is exact in prerendered HTML. `ariaLabel` names it; the legend sits below as in `chart`, and the rows below the band in the page carry names and amounts. The five parts use the area colours 1 to 4 and the grey area 0, each at 3:1 against the surface in both themes. First full width, then in a 928 px wrapper.',
      },
    },
  },
  args: {
    variant: 'band',
    height: 20,
    showLegend: true,
    ariaLabel: 'Verteilung der Gesamtkosten: Personal 41 %, Sachkosten 23 %, IT-Leistungen 18 %, Gebäude 11 %, Sonstiges 7 %',
  },
  render: (args) => ({
    // The data as story constants: args left out of `controls.include` reached the template undefined.
    props: { ...args, categories: BAND_CATEGORIES, legends: BAND_LEGENDS },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 32px;">
        <lc-stacked-bar-chart [variant]="variant" [height]="height" [showLegend]="showLegend"
                              [categories]="categories" [legends]="legends" [ariaLabel]="ariaLabel" />
        <div style="max-width: 928px;">
          <lc-stacked-bar-chart [variant]="variant" [height]="height" [showLegend]="showLegend"
                                [categories]="categories" [legends]="legends" [ariaLabel]="ariaLabel" />
        </div>
      </div>`,
  }),
};

/** Since 3.53: the legend at the start. */
export const LegendAtTheStartDe: Story = {
  name: 'Legend at the Start (DE)',
  parameters: {
    controls: { include: ['legendAlign', 'showLegend', 'chartLabel', 'emptyMessage'] },
    docs: {
      description: {
        story:
          'Since 3.53: `legendAlign="start"` puts the legend at the chart\'s start edge, so it lines up with card content that starts at the left; a wrapped second line starts there too (at 360 px). In RTL it sits at the right edge. Order, colours, dots and gaps stay; the default `center` is unchanged. The words of the generated name are inputs (since 4.1), so it is German: „Gestapeltes Säulendiagramm, Kosten in Tausend Euro (Dachbegrünung, …): Jul 110, Aug 115, …“.',
      },
    },
  },
  args: {
    legendAlign: 'start',
    showLegend: true,
    chartLabel: 'Gestapeltes Säulendiagramm, Kosten in Tausend Euro',
    emptyMessage: 'keine Daten',
  },
  render: (args) => ({
    // The data as story constants: args left out of `controls.include` reach the template undefined.
    props: {
      ...args,
      categories: [
        { label: 'Jul', values: [40, 30, 22, 12, 6] },
        { label: 'Aug', values: [42, 31, 22, 13, 7] },
        { label: 'Sep', values: [41, 33, 23, 12, 6] },
        { label: 'Okt', values: [44, 32, 25, 14, 8] },
      ],
      legends: [
        { label: 'Dachbegrünung' },
        { label: 'Gartenpflegeservice' },
        { label: 'Lizenzen Bürosoftware' },
        { label: 'Dachbewässerung' },
        { label: 'Sonstiges' },
      ],
    },
    template: `
      <div lang="de">
        <lc-stacked-bar-chart [categories]="categories" [legends]="legends" [showLegend]="showLegend" [legendAlign]="legendAlign"
                              [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" />
      </div>`,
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

const TOKENS_IN_OUT = [
  { label: 'Mo', values: [800000, 400000] },
  { label: 'Di', values: [1900000, 900000] },
  { label: 'Mi', values: [600000, 300000] },
  { label: 'Do', values: [1400000, 700000] },
  { label: 'Fr', values: [1100000, 600000] },
  { label: 'Sa', values: [300000, 100000] },
  { label: 'So', values: [1600000, 900000] },
];

const IN_OUT_LEGENDS = [{ label: 'Eingabe' }, { label: 'Ausgabe' }];

const BOOKED_PER_DAY = [
  { label: 'Mo', values: [1200000, -3400000] },
  { label: 'Di', values: [2200000, -800000] },
  { label: 'Mi', values: [900000, -1100000] },
  { label: 'Do', values: [2900000, -400000] },
];

const BOOKED_LEGENDS = [{ label: 'Gutschrift' }, { label: 'Abbuchung' }];

export const WideAxisLabelsDe: Story = {
  name: 'Wide Axis Labels (DE)',
  parameters: {
    docs: {
      description: {
        story:
          WIDE_DOCS +
          ' The fifth card is horizontal: the first and last value tick („−4.000.000 Tokens“, „4.000.000 Tokens“) are centred on the plot\'s ends, so the bands at both ends grow by half their width.',
      },
    },
  },
  args: { chartLabel: 'Gestapeltes Balkendiagramm', emptyMessage: 'keine Daten' },
  render: (args) => ({
    props: {
      ...args,
      ticks: WIDE_TICKS,
      categories: TOKENS_IN_OUT,
      legends: IN_OUT_LEGENDS,
      booked: BOOKED_PER_DAY,
      bookedLegends: BOOKED_LEGENDS,
      horizontal: WIDE_TICKS[3].format,
    },
    moduleMetadata: { imports: [StackedBarChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens pro Tag'", "'Achse ' + t.axis", `<lc-stacked-bar-chart [categories]="categories" [legends]="legends" [formatValue]="t.format"
              [chartLabel]="chartLabel + ', Achse ' + t.axis" [emptyMessage]="emptyMessage" />`)}
        }
        ${wideCard("'Buchungen pro Tag'", "'Horizontal, Achse „4.000.000 Tokens“'", `<lc-stacked-bar-chart [categories]="booked" [legends]="bookedLegends" orientation="horizontal" [formatValue]="horizontal"
              chartLabel="Buchungen pro Tag" [emptyMessage]="emptyMessage" />`)}
      </div>`,
  }),
};

/** Since 4.0: six months in six area colours, the current month in bold. */
export const PlainDe: Story = {
  name: 'Plain (DE)',
  args: {
    variant: 'plain',
    height: 232,
    emphasized: 5,
    legendAlign: 'start',
    categories: [
      { label: 'Jun', values: [980, 470, 222, 198, 110, 70] },
      { label: 'Jul', values: [980, 522, 292, 206, 310, 100] },
      { label: 'Aug', values: [980, 476, 274, 190, 250, 90] },
      { label: 'Sep', values: [980, 498, 228, 234, 120, 80] },
      { label: 'Okt', values: [980, 548, 260, 220, 202, 110] },
      { label: 'Nov', values: [980, 512, 236, 214, 142, 100] },
    ],
    legends: ['Planung', 'Bau', 'Pflege', 'Lager', 'Beleuchtung', 'Übriges'].map((label, i) => ({ label, color: `var(--lc-area-${(i + 1) % 6})` })),
    chartLabel: 'Ausgaben je Monat in Euro',
    emptyMessage: 'keine Daten',
  },
  render: (args) => ({
    // The formatter is a prop, not an arg: Storybook passes no functions through the args.
    props: { ...args, formatValue: (value: number) => value.toLocaleString('de-DE') },
    moduleMetadata: { imports: [StackedBarChartComponent, CardComponent] },
    template: `
      <lc-card lang="de" variant="outlined" title="Ausgaben je Monat" style="display: block; max-width: 560px">
        <lc-stacked-bar-chart [variant]="variant" [height]="height" [emphasized]="emphasized" [legendAlign]="legendAlign"
          [categories]="categories" [legends]="legends" [formatValue]="formatValue" [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" />
      </lc-card>`,
  }),
};

/** Since 4.0: a band whose legend carries the shares. */
export const BandWithValuesDe: Story = {
  name: 'Band With Values (DE)',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      categories: [{ label: 'Kosten', values: [410, 308, 178, 104] }],
      legends: [
        { label: 'Personal', color: 'var(--lc-area-1)', value: '41,0 %' },
        { label: 'Material', color: 'var(--lc-area-2)', value: '30,8 %' },
        { label: 'Fuhrpark', color: 'var(--lc-area-3)', value: '17,8 %' },
        { label: 'Geräte', color: 'var(--lc-area-4)', value: '10,4 %' },
      ],
    },
    template: `
      <lc-stacked-bar-chart lang="de" variant="band" [height]="20" legendAlign="start" [categories]="categories" [legends]="legends"
        ariaLabel="Anteile an den Kosten: Personal 41,0 %, Material 30,8 %, Fuhrpark 17,8 %, Geräte 10,4 %" />`,
  }),
};
