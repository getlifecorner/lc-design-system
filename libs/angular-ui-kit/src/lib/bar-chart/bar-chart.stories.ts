import type { Meta, StoryObj } from '@storybook/angular';
import { BarChartComponent, BarChartItem, BarChartValueFormatter } from './bar-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<BarChartComponent> = {
  title: 'Charts/Bar Chart',
  component: BarChartComponent,
  tags: ['autodocs'],
  argTypes: {
    data: {
      control: 'object',
      description:
        'The bars: `{ value, label?, color?, valueText?, target?, noValue? }`. `valueText` is shown as the bar\'s value and read in the generated aria label instead of the formatted value, as given (the kit never computes it); an empty string shows no value. Since 3.65: `target` draws a reference value as a tick across the bar, and `noValue` (with `value: 0`) leaves the bar out',
      table: { defaultValue: { summary: 'required' } },
    },
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal'],
      description: 'Bar orientation',
      table: { defaultValue: { summary: "'vertical'" } },
    },
    labelLayout: {
      control: 'select',
      options: ['axis', 'thin', 'wrap'],
      description:
        "How the category labels are set. `'axis'`: one line of SVG text on the category axis (beside horizontal bars the band is as wide as the longest label needs, 40 px to 40 % of the chart). `'thin'` (since 3.65): the same, but only every second (third, …) label where the labels under vertical columns would come closer than 4 px, for a sequence such as months or days. In both, the last label under the columns ends inside the chart (since 4.1). Names that would touch under `'axis'` end in an ellipsis, or only every n-th one is drawn (with enlarged text since 4.1, at every text size since 4.3.1). `'wrap'`: HTML text that wraps and follows the text size; a horizontal chart becomes rows (label and value on a line, the bar below across the full width; `height`, `barGap` and `showGrid` don't apply), a vertical chart wraps each label within its column",
      table: { defaultValue: { summary: "'axis'" } },
    },
    showValues: {
      control: 'boolean',
      description:
        'Show the value of each bar. Values that would run into each other are left out in steps, and so is one that a higher bar beside it would cover (since 4.1); the generated name keeps every one',
      table: { defaultValue: { summary: 'true' } },
    },
    formatValue: {
      control: false,
      description:
        "Formats the value labels and the axis ticks: `(value, item?) => string`. A bar passes its item, an axis tick passes none (`item` is `undefined`); an item's `valueText` wins",
      table: { defaultValue: { summary: 'float-safe String(value)' } },
    },
    chartLabel: {
      control: 'text',
      description: 'The words the generated name starts with ("Bar chart: March 45"), since 3.65; the chart\'s title works too, and an empty string leaves them out',
      table: { defaultValue: { summary: "'Bar chart'" } },
    },
    emptyMessage: {
      control: 'text',
      description: 'Words for a chart without data in the generated name, since 3.65',
      table: { defaultValue: { summary: "'No data'" } },
    },
    unnamedBarLabel: {
      control: 'text',
      description: 'Name of a bar without a `label` in the generated name, since 3.65; `{n}` is its position',
      table: { defaultValue: { summary: "'Bar {n}'" } },
    },
    targetLabel: {
      control: 'text',
      description: 'Word for the targets: the legend text of the ticks, and the word before a target in the generated name ("March 45, Target 50"). Since 4.0 one input for both',
      table: { defaultValue: { summary: "'Target'" } },
    },
    noValueLabel: {
      control: 'text',
      description: 'Words for a bar with `noValue` in the generated name ("November no value, Target 58"), since 3.65',
      table: { defaultValue: { summary: "'no value'" } },
    },
    showLegend: {
      control: 'boolean',
      description: 'Legend above the plot: one entry per `group`, else the value\'s swatch; with targets the tick (since 3.65, above the plot since 4.0)',
      table: { defaultValue: { summary: 'false' } },
    },
    valueLegend: {
      control: 'text',
      description: 'Legend text for the bars (since 3.65)',
      table: { defaultValue: { summary: "'Value'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Bar chart component for comparing categorical data.

Use when the scale, the grid or a target is the point, with one value per category; names that are the reading are \`lc-bar-list\`.

**Key Features:**
- Vertical and horizontal orientation
- Per-bar or uniform color support
- Optional value labels on bars
- Configurable grid and axis labels
- Adjustable bar gap spacing
- Responsive SVG rendering
- Names under the columns that would touch end in an ellipsis or are left out in steps, at every text size (since 4.3.1)
- \`labelLayout="wrap"\`: labels that wrap instead of running out of the chart, at any width and text size, also before JavaScript runs (a horizontal chart becomes a ranking: label and value on a line, the bar below)
- One series is one hue (the first area colour); \`group\` gives each series its colour and its legend entry (since 4.0)
- Bars up to 36 px thick, rounded at their end only; values above the bars in ink
- A reference value per bar (since 3.65): \`target\` on an item draws a tick across the bar, the scale includes it and the name reads it; \`noValue\` keeps a month without a value (label and tick, no bar); \`showLegend\` names both
- Per-bar text: \`valueText\` on an item, or a \`formatValue(value, item)\` that reads the item ("313.000,00 · 54,8 %" with the share from the data); the generated aria label reads the same text

**CSS hooks** (horizontal \`'wrap'\` rows): \`--lc-bar-chart-bar-size\` (bar thickness, default \`0.75rem\`), \`--lc-bar-chart-row-gap\` (space between rows, default \`var(--lc-space-4)\`).

Since 4.1: \`--lc-chart-legend-radius\` on the chart, a card or the page sets the corners of the legend marks. \`calc(var(--lc-radius-mark) / 2)\` makes them small squares, so a category doesn't look like the round dot of a state; \`--lc-radius-mark\` itself rounds an 8 px mark to a circle.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<BarChartComponent>;

export const Default: Story = {
  args: {
    data: [
      { value: 45, label: 'Jan' },
      { value: 72, label: 'Feb' },
      { value: 58, label: 'Mar' },
      { value: 90, label: 'Apr' },
      { value: 65, label: 'May' },
      { value: 82, label: 'Jun' },
    ],
  },
};

export const Horizontal: Story = {
  args: {
    data: [
      { value: 120, label: 'Series A' },
      { value: 95, label: 'Series B' },
      { value: 78, label: 'Series C' },
      { value: 45, label: 'Series D' },
      { value: 30, label: 'Series E' },
    ],
    orientation: 'horizontal',
    height: 250,
  },
};

export const SingleColor: Story = {
  args: {
    data: [
      { value: 30, label: 'Mon' },
      { value: 65, label: 'Tue' },
      { value: 42, label: 'Wed' },
      { value: 78, label: 'Thu' },
      { value: 55, label: 'Fri' },
    ],
  },
};

export const CustomColors: Story = {
  args: {
    data: [
      { value: 85, label: 'Q1', color: 'var(--lc-signal-success)' },
      { value: 60, label: 'Q2', color: 'var(--lc-signal-warning)' },
      { value: 95, label: 'Q3', color: 'var(--lc-signal-info)' },
      { value: 45, label: 'Q4', color: 'var(--lc-signal-danger)' },
    ],
    width: 300,
    height: 180,
  },
};

export const NegativeValues: Story = {
  parameters: {
    docs: { description: { story: 'Negative values hang below the zero baseline; the grid extends to cover them.' } },
  },
  args: {
    data: [
      { value: 42, label: 'Q1' },
      { value: -18, label: 'Q2' },
      { value: 25, label: 'Q3' },
      { value: -30, label: 'Q4' },
      { value: 12, label: 'Q5' },
    ],
    height: 220,
  },
};

export const CustomFormat: Story = {
  parameters: {
    docs: { description: { story: '`formatValue` formats both the value labels and the axis ticks.' } },
  },
  args: {
    data: [
      { value: 0.42, label: 'A' },
      { value: 0.8, label: 'B' },
      { value: 0.15, label: 'C' },
      { value: 1, label: 'D' },
    ],
    formatValue: (v: number) => `${Math.round(v * 100)}%`,
    height: 200,
  },
};

export const NoGrid: Story = {
  args: {
    data: [
      { value: 45, label: 'A' },
      { value: 72, label: 'B' },
      { value: 58, label: 'C' },
    ],
    showGrid: false,
    width: 250,
    height: 150,
  },
};

export const Wide: Story = {
  args: {
    data: [
      { value: 20, label: 'Jan' },
      { value: 35, label: 'Feb' },
      { value: 28, label: 'Mar' },
      { value: 42, label: 'Apr' },
      { value: 55, label: 'May' },
      { value: 48, label: 'Jun' },
      { value: 62, label: 'Jul' },
      { value: 70, label: 'Aug' },
      { value: 58, label: 'Sep' },
      { value: 75, label: 'Oct' },
      { value: 68, label: 'Nov' },
      { value: 80, label: 'Dec' },
    ],
    width: 600,
    height: 250,
    color: 'var(--lc-signal-info)',
  },
};

// ---------------------------------------------------------------------------
// labelLayout="wrap", valueText and formatValue(value, item) (since 3.21, card
// "Teuerste Services"). Each chart sits in an outlined lc-card with padding md,
// as on an overview page; `lang` on the card lets long German words hyphenate.
// ---------------------------------------------------------------------------

/** An outlined card (padding md, at most 46rem) with a title and subtitle around a chart. */
const card = (lang: string, title: string, subtitle: string, chart: string) => `
  <lc-card variant="outlined" padding="md" lang="${lang}" title="${title}" subtitle="${subtitle}" style="max-width: 46rem">
    ${chart}
  </lc-card>`;

const NBSP = ' ';
const MINUS = '−';

const RANKING_DE: BarChartItem[] = [
  { value: 313000, label: 'Dachbegrünung', valueText: `313.000,00 · 54,8${NBSP}%` },
  { value: 180000, label: 'Gartenpflege', valueText: `180.000,00 · 31,5${NBSP}%` },
  { value: 78000, label: 'Bewässerung', valueText: `78.000,00 · 13,7${NBSP}%` },
];

/** An item that carries its share from the API; the page never computes it. */
interface ShareItem extends BarChartItem {
  share: number;
}

const RANKING_EN: ShareItem[] = [
  { value: 313000, label: 'Demo application', share: 0.548 },
  { value: 180000, label: 'Demo workplace', share: 0.315 },
  { value: 78000, label: 'Demo network', share: 0.137 },
];

const EN_AMOUNT = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const EN_SHARE = new Intl.NumberFormat('en-GB', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Amount and share for a bar ("313,000.00 · 54.8%"), the amount alone for an axis tick (no item). */
const amountAndShare: BarChartValueFormatter = (value, item) =>
  item ? `${EN_AMOUNT.format(value)} · ${EN_SHARE.format((item as ShareItem).share)}` : EN_AMOUNT.format(value);

export const RankingInACard: Story = {
  name: 'Ranking In A Card',
  parameters: {
    docs: {
      description: {
        story:
          'A horizontal chart with `labelLayout="wrap"` in an outlined card: per bar the label and its value on one line, the bar below across the full width. The value is the item\'s `valueText` ("313.000,00 · 54,8 %", the share comes from the data), and the German `ariaLabel` reads the same text. At 360 px every label shows in full inside the card, also at 200 % text, without scrolling.',
      },
    },
  },
  args: {
    data: RANKING_DE,
    orientation: 'horizontal',
    labelLayout: 'wrap',
    ariaLabel: `Teuerste Services: ${RANKING_DE.map((i) => `${i.label} ${i.valueText}`).join(', ')}`,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Teuerste Services',
      'Plan 2026 in €',
      `<lc-bar-chart [data]="data" [orientation]="orientation" [labelLayout]="labelLayout" [color]="color" [ariaLabel]="ariaLabel" />`
    ),
  }),
};

export const RankingInACardEnglish: Story = {
  name: 'Ranking In A Card English',
  parameters: {
    docs: {
      description: {
        story:
          'The same ranking in English, with `formatValue(value, item)` instead of `valueText`: a bar passes its item, so the formatter adds the share the item carries ("313,000.00 · 54.8%"); an axis tick passes no item. The generated aria label reads the same text per bar.',
      },
    },
  },
  args: {
    data: RANKING_EN,
    orientation: 'horizontal',
    labelLayout: 'wrap',
    formatValue: amountAndShare,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'en',
      'Most expensive services',
      'Plan 2026 in €',
      `<lc-bar-chart [data]="data" [orientation]="orientation" [labelLayout]="labelLayout" [color]="color" [formatValue]="formatValue" />`
    ),
  }),
};

export const RankingLongLabels: Story = {
  name: 'Ranking Long Labels',
  parameters: {
    docs: {
      description: {
        story:
          'Long German labels in `labelLayout="wrap"` rows: when the label and the value don\'t fit on one line, the value moves under the label, right-aligned; a long compound hyphenates (needs `lang`). Nothing leaves the card at 360 px or at 200 % text.',
      },
    },
  },
  args: {
    data: [
      { value: 1234567.89, label: 'Betriebsmittelverwaltung Standort Nord', valueText: `1.234.567,89 · 61,2${NBSP}%` },
      { value: 512000, label: 'Dachbewässerungsinfrastruktur Süd', valueText: `512.000,00 · 25,4${NBSP}%` },
      { value: 271000, label: 'Bewässerung', valueText: `271.000,00 · 13,4${NBSP}%` },
    ],
    orientation: 'horizontal',
    labelLayout: 'wrap',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Teuerste Services',
      'Plan 2026 in €',
      `<lc-bar-chart [data]="data" [orientation]="orientation" [labelLayout]="labelLayout" [color]="color" chartLabel="Balkendiagramm" />`
    ),
  }),
};

export const RankingNegativeValues: Story = {
  name: 'Ranking Negative Values',
  parameters: {
    docs: {
      description: {
        story:
          'Negative values in `labelLayout="wrap"` rows: a zero line runs through every track and negative bars grow left from it. The sign is in the text (`valueText` with U+2212).',
      },
    },
  },
  args: {
    data: [
      { value: 120000, label: 'Dachbegrünung', valueText: '120.000,00' },
      { value: -45000, label: 'Gartenpflege', valueText: `${MINUS}45.000,00` },
      { value: 30000, label: 'Bewässerung', valueText: '30.000,00' },
    ],
    orientation: 'horizontal',
    labelLayout: 'wrap',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Ergebnis je Service',
      'Plan 2026 in €',
      `<lc-bar-chart [data]="data" [orientation]="orientation" [labelLayout]="labelLayout" [color]="color" chartLabel="Balkendiagramm" />`
    ),
  }),
};

export const WrappedColumnLabels: Story = {
  name: 'Wrapped Column Labels',
  parameters: {
    docs: {
      description: {
        story:
          'A vertical chart with `labelLayout="wrap"`: the plot stays SVG, and each category label wraps within its column under the chart, so neighbouring labels never overlap at 360 px. With `\'axis\'` (the default) short labels such as "Q1" render unchanged.',
      },
    },
  },
  args: {
    data: [
      { value: 313, label: 'Dachbegrünung' },
      { value: 180, label: 'Gartenpflege' },
      { value: 78, label: 'Bewässerung' },
    ],
    orientation: 'vertical',
    labelLayout: 'wrap',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Teuerste Services',
      'Plan 2026 in Tsd. €',
      `<lc-bar-chart [data]="data" [orientation]="orientation" [labelLayout]="labelLayout" chartLabel="Balkendiagramm" />`
    ),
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

const TOKENS_PER_DAY: BarChartItem[] = [
  { value: 1200000, label: 'Mo' },
  { value: 2800000, label: 'Di' },
  { value: 900000, label: 'Mi' },
  { value: 2100000, label: 'Do' },
  { value: 1700000, label: 'Fr' },
  { value: 400000, label: 'Sa' },
  { value: 2500000, label: 'So' },
];

const BALANCE_PER_DAY: BarChartItem[] = [
  { value: -3400000, label: 'Mo' },
  { value: 2200000, label: 'Di' },
  { value: -1100000, label: 'Mi' },
  { value: 2900000, label: 'Do' },
  { value: 600000, label: 'Fr' },
];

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
  render: () => ({
    props: { ticks: WIDE_TICKS, data: TOKENS_PER_DAY, balance: BALANCE_PER_DAY, horizontal: WIDE_TICKS[3].format },
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens pro Tag'", "'Achse ' + t.axis", `<lc-bar-chart [data]="data" [formatValue]="t.format" [showValues]="false" [ariaLabel]="'Tokens pro Tag, Achse ' + t.axis" />`)}
        }
        ${wideCard("'Saldo pro Tag'", "'Horizontal, Achse „4.000.000 Tokens“'", `<lc-bar-chart [data]="balance" orientation="horizontal" [formatValue]="horizontal" [showValues]="false" ariaLabel="Saldo pro Tag" />`)}
      </div>`,
  }),
};

// ---------------------------------------------------------------------------
// Since 3.65: a reference value per bar (`target`) and bars without a value
// yet (`noValue`).
// ---------------------------------------------------------------------------

const perMonth = (months: string[], values: (number | null)[], plan: number[]): BarChartItem[] =>
  months.map((label, i) => ({ label, value: values[i] ?? 0, noValue: values[i] === null, target: plan[i] }));

const YEAR_2025 = perMonth(
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  [42, 45, 51, 48, 55, 58, 53, 49, 57, 61, 59, 47],
  [40, 46, 50, 50, 52, 60, 60, 50, 55, 60, 58, 50]
);

const MONTHS_DE = 'Dezember,Januar,Februar,März,April,Mai,Juni,Juli,August,September,Oktober,November'.split(',');

/** The last twelve months; the current one (November 2026) isn't closed yet. One letter each: see the story. */
const LAST_TWELVE_DE = perMonth(
  MONTHS_DE.map((month) => month[0]),
  [47, 42, 45, 51, 48, 55, 58, 53, 49, 57, 61, null],
  [50, 40, 46, 50, 50, 52, 60, 60, 50, 55, 60, 58]
);

const LAST_TWELVE_NAME_DE =
  'Kosten je Monat in Tsd. €: ' +
  LAST_TWELVE_DE.map((item, i) => `${MONTHS_DE[i]} ${item.noValue ? 'kein Wert' : item.value}, Plan ${item.target}`).join('; ');

export const ActualsAndPlan: Story = {
  name: 'Actuals And Plan',
  parameters: {
    docs: {
      description: {
        story:
          'Twelve months with their costs (bar) and the plan (`target`, tick). The tick is 2 px thick, reaches 2 to 3 px past the bar on both sides and has a halo in the surface colour, so it differs from the bar edge and the grid by its shape. The scale includes every target, and a value label that would touch its tick moves past it. The generated name reads both: „Mar 51, Target 50“. `labelLayout="thin"` keeps the months apart: a month has 23 px in a 328 px wide chart, so every second one is labelled there, and the name still has all twelve.',
      },
    },
  },
  args: { data: YEAR_2025, labelLayout: 'thin' },
};

/** Actuals in one colour, the forecast of the months still open in the next palette colour; the legend names both, and the target. */
export const ActualsForecastAndPlan: Story = {
  name: 'Actuals, forecast and plan',
  args: {
    data: YEAR_2025.map((item, i) => ({ ...item, group: i < 9 ? 'Actual' : 'Forecast', value: i < 9 ? item.value : item.value + 2 })),
    showLegend: true,
    valueLegend: 'Costs',
    targetLabel: 'Plan',
    labelLayout: 'thin',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 640px">
        <lc-card variant="outlined" title="Costs in thousand euros, 2025" [headingLevel]="3">
          <lc-bar-chart [data]="data" [showLegend]="showLegend" [valueLegend]="valueLegend" [targetLabel]="targetLabel" [labelLayout]="labelLayout" ariaLabel="Costs by month, with forecast and plan" />
        </lc-card>
      </div>`,
  }),
};

export const ActualsAndPlanDe: Story = {
  name: 'Actuals And Plan De',
  parameters: {
    docs: {
      description: {
        story:
          'German texts and the legend, in a card. November, the current month, has no value yet (`noValue: true`, `value: 0`): its label and its tick stand alone. In a card on a phone a month has about 20 px, too little for „Aug“ beside „Sep“, so the axis has one letter per month and `ariaLabel` names the months in full: „November kein Wert, Plan 58“.',
      },
    },
  },
  args: {
    data: LAST_TWELVE_DE,
    ariaLabel: LAST_TWELVE_NAME_DE,
    showLegend: true,
    valueLegend: 'Ist',
    targetLabel: 'Plan',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Kosten je Monat',
      'Dezember 2025 bis November 2026 in Tsd. €',
      `<lc-bar-chart [data]="data" [color]="color" [ariaLabel]="ariaLabel" [showLegend]="showLegend" [valueLegend]="valueLegend" [targetLabel]="targetLabel" />`
    ),
  }),
};

export const ActualsAndPlanHorizontal: Story = {
  name: 'Actuals And Plan Horizontal',
  parameters: {
    docs: {
      description: {
        story:
          'Both horizontal layouts: the SVG plot (`labelLayout="axis"`) and the rows (`labelLayout="wrap"`), where the tick reaches 3 px past the track. The plot keeps room at its end for a value label that moved past its tick.',
      },
    },
  },
  args: {
    data: [
      { value: 86, label: '4711', target: 84 },
      { value: 62, label: '4712', target: 62 },
      { value: 141, label: '4713', target: 128 },
      { value: 41, label: '4714', target: 46 },
      { value: 0, noValue: true, label: '4715', target: 31 },
    ],
    showLegend: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 32px; max-inline-size: 40rem;">
        <lc-bar-chart [data]="data" [color]="color" [showLegend]="showLegend" orientation="horizontal" />
        <lc-bar-chart [data]="data" [color]="color" [showLegend]="showLegend" orientation="horizontal" labelLayout="wrap" />
      </div>`,
  }),
};

export const HorizontalLongNames: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Long names beside the bars (since 4.0): the band is as wide as the longest name needs, up to 40 % of the chart; a longer one ends in an ellipsis, and the accessible name keeps all of it. The value labels stay inside the chart and clear of the budget ticks. On a phone `labelLayout="wrap"` shows the names in full.',
      },
    },
  },
  args: {
    data: [
      { value: 51240, label: 'Morgenbucht roof garden', target: 84000 },
      { value: 9765, label: 'Ostkai courtyard', target: 46500 },
      { value: 26520, label: 'Talbrück reading garden', target: 31200 },
      { value: 52480, label: 'Halmgrund green roof', target: 128000 },
      { value: 0, label: 'Rotkessel terrace', target: 18900 },
    ],
    formatValue: (value: number) => `€${value.toLocaleString('en-GB')}`,
    orientation: 'horizontal',
    height: 220,
    showLegend: true,
    valueLegend: 'Costs',
    targetLabel: 'Budget',
  },
};

/** January to December; December has the longest name and the widest value, at the end of the chart. */
const BILLED_DE: BarChartItem[] = [148, 162, 155, 171, 168, 159, 143, 151, 176, 182, 169, 1204].map((value, i) => ({
  value,
  label: MONTHS_DE[(i + 1) % 12],
}));

const HOURS_DE: BarChartItem[] = [
  { value: 148, label: 'Planung' },
  { value: 162, label: 'Gewächshaus' },
  { value: 1204, label: 'Dachbegrünung' },
];

export const LongNamesAtTheEdgesDe: Story = {
  name: 'Long Names At The Edges De',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          "Long names at both ends of the category axis, with values (since 4.1). `labelLayout=\"thin\"` draws as many months as the width and the text size allow, and the last drawn one ends inside the chart: the plot makes room at the edge. The three names below stay whole while they fit; where two would touch, `'axis'` ends them in an ellipsis. Values that would run into each other are left out in steps. The accessible names keep every name and every value.",
      },
    },
  },
  args: {
    showValues: true,
    formatValue: (value: number) => value.toLocaleString('de-DE'),
  },
  render: (args) => ({
    props: { ...args, billed: BILLED_DE, hours: HOURS_DE },
    template: `
      <div style="display: grid; gap: var(--lc-space-8); max-inline-size: 40rem;">
        <section>
          <h3 style="margin: 0 0 var(--lc-space-3)">Abgerechnet je Monat in Tsd. €</h3>
          <lc-bar-chart [data]="billed" [showValues]="showValues" [formatValue]="formatValue" labelLayout="thin" chartLabel="Abgerechnet je Monat in Tausend Euro" />
        </section>
        <section>
          <h3 style="margin: 0 0 var(--lc-space-3)">Arbeitsstunden im November</h3>
          <lc-bar-chart [data]="hours" [showValues]="showValues" [formatValue]="formatValue" labelLayout="axis" chartLabel="Arbeitsstunden im November" />
        </section>
      </div>`,
  }),
};

const LONG_NAMES = [
  'Planning of courtyards', 'Green roofs, new build', 'Green roofs, repairs', 'Irrigation, new build', 'Irrigation, service', 'Lighting of courtyards',
  'Garden care in spring', 'Garden care in summer', 'Garden care in autumn', 'Machine service', 'Greenhouse heating', 'Storage and transport',
];

const LONG_NAMES_DE = [
  'Planung der Innenhöfe', 'Dachbegrünung, Neubau', 'Dachbegrünung, Pflege', 'Bewässerung, Neubau', 'Bewässerung, Wartung', 'Beleuchtung, Innenhof',
  'Gartenpflege, Frühling', 'Gartenpflege, Sommer', 'Gartenpflege, Herbst', 'Maschinenwartung', 'Gewächshausheizung', 'Lager und Transport',
];

/** Twelve services with names of about 20 letters: their hours, and their results in thousands beside the plan. */
const hoursOf = (names: readonly string[]): BarChartItem[] => [310, 480, 265, 390, 220, 145, 520, 610, 455, 180, 95, 240].map((value, i) => ({ label: names[i], value }));
const resultsOf = (names: readonly string[]): BarChartItem[] =>
  [42, 64, -18, 38, 12, -20, 55, 71, 33, -7, -12, 9].map((value, i) => ({ label: names[i], value, target: [40, 50, 10, 45, 15, 5, 50, 60, 40, -5, -15, 15][i] }));

export const ManyLongNames: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Names under the columns that would touch give way at every text size (since 4.3.1; before, only with enlarged text): a name ends in „…“, or only every second, third, … column keeps its name. A column with a name keeps its value, and so does every other column where it has room between the values beside it. The columns, the targets and the accessible name stay complete. A chart whose names have room is drawn as before. For many long names `orientation="horizontal"` is the better form: the last chart has the data of the first.',
      },
    },
  },
  args: { chartLabel: 'Hours by service', targetLabel: 'Plan', valueLegend: 'Result' },
  render: (args) => ({
    props: { ...args, hours: hoursOf(LONG_NAMES), results: resultsOf(LONG_NAMES) },
    template: `
      <div style="display: grid; gap: var(--lc-space-6); grid-template-columns: minmax(0, 1fr);">
        <lc-bar-chart [data]="hours" [chartLabel]="chartLabel" [height]="240" />
        <lc-bar-chart [data]="results" chartLabel="Result by service in thousands" [targetLabel]="targetLabel" [valueLegend]="valueLegend" [showLegend]="true" [height]="260" />
        <lc-bar-chart orientation="horizontal" [data]="hours" [chartLabel]="chartLabel" [height]="420" />
      </div>`,
  }),
};

export const ManyLongNamesDe: Story = {
  ...ManyLongNames,
  name: 'Many Long Names (DE)',
  parameters: { lang: 'de', docs: { description: { story: 'The same in German (since 4.3.1).' } } },
  args: { chartLabel: 'Stunden je Leistung', targetLabel: 'Plan', valueLegend: 'Ergebnis' },
  render: (args) => ({
    props: { ...args, hours: hoursOf(LONG_NAMES_DE), results: resultsOf(LONG_NAMES_DE) },
    template: `
      <div lang="de" style="display: grid; gap: var(--lc-space-6); grid-template-columns: minmax(0, 1fr);">
        <lc-bar-chart [data]="hours" [chartLabel]="chartLabel" [height]="240" />
        <lc-bar-chart [data]="results" chartLabel="Ergebnis je Leistung in Tausend" [targetLabel]="targetLabel" [valueLegend]="valueLegend" [showLegend]="true" [height]="260" />
        <lc-bar-chart orientation="horizontal" [data]="hours" [chartLabel]="chartLabel" [height]="420" />
      </div>`,
  }),
};

export const ActualsAndPlanRowsDe: Story = {
  name: 'Actuals And Plan Rows De',
  parameters: {
    docs: {
      description: {
        story: 'Cost centres as rows with long German names, amounts in euros and the legend. The budget is the tick; the furthest bar or budget fills the track. The generated name is German, too: `chartLabel`, `targetLabel` and `noValueLabel`.',
      },
    },
  },
  args: {
    data: [
      { value: 141500, label: 'Bau', target: 128000 },
      { value: 86400, label: 'Gartenpflege', target: 84000 },
      { value: 80100, label: 'Dachbegrünung', target: 72000 },
      { value: 43800, label: 'Verwaltung', target: 54000 },
      { value: 41200, label: 'Lager und Fuhrpark', target: 46500 },
      { value: 0, noValue: true, label: 'Ausbildung', target: 12000 },
    ],
    formatValue: (value: number) => `${value.toLocaleString('de-DE')}${NBSP}€`,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BarChartComponent, CardComponent] },
    template: card(
      'de',
      'Prognose je Kostenstelle',
      '2026 gegen das Budget',
      `<lc-bar-chart
        [data]="data"
        [color]="color"
        [formatValue]="formatValue"
        orientation="horizontal"
        labelLayout="wrap"
        chartLabel="Balkendiagramm"
        targetLabel="Budget"
        noValueLabel="kein Wert"
        [showLegend]="true"
        valueLegend="Prognose"
      />`
    ),
  }),
};

export const ActualsAndPlanNegative: Story = {
  name: 'Actuals And Plan Negative',
  parameters: {
    docs: {
      description: {
        story: 'Negative values and negative targets in all three plots: bars and ticks stand on their own side of the baseline, and a target beyond all values extends the scale.',
      },
    },
  },
  args: {
    data: [
      { value: 24, label: 'Q1', target: 20 },
      { value: -18, label: 'Q2', target: -20 },
      { value: 6, label: 'Q3', target: -8 },
      { value: -9, label: 'Q4', target: 32 },
    ],
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 32px; max-inline-size: 40rem;">
        <lc-bar-chart [data]="data" [color]="color" />
        <lc-bar-chart [data]="data" [color]="color" orientation="horizontal" />
        <lc-bar-chart [data]="data" [color]="color" orientation="horizontal" labelLayout="wrap" />
      </div>`,
  }),
};
