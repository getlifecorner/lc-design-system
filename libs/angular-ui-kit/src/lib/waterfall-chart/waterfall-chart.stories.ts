import type { Meta, StoryObj } from '@storybook/angular';
import { WaterfallChartComponent } from './waterfall-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<WaterfallChartComponent> = {
  title: 'Charts/Waterfall Chart',
  component: WaterfallChartComponent,
  tags: ['autodocs'],
  argTypes: {
    formatValue: {
      control: false,
      description: 'Formats the values and the axis ticks; a step up also gets its „+“',
      table: { defaultValue: { summary: 'String(value), without float noise' } },
    },
    layout: {
      control: 'inline-radio',
      options: ['auto', 'columns', 'rows'],
      description:
        'Since 4.0: `columns` from left to right, `rows` with the full name and the value above a bar, or `auto`: columns, and rows where a name would be cut or two values would touch, for example on a phone. `columns` changes to rows as well where two values would touch (since 4.2), and with enlarged text where a name would be cut (since 4.1)',
      table: { defaultValue: { summary: 'auto' } },
    },
    wrapLabels: {
      control: 'boolean',
      description:
        'Since 3.47: a category label that would run into a neighbour wraps onto a second line at a space, after a hyphen or at a soft hyphen (U+00AD in the label, drawn as „-“); a line still too wide, or a single word, ends in „…“ with the full label as SVG `<title>` (a tooltip on hover). The chart grows by one line (14 px at 11 px text) only when a label wraps; labels that fit draw as before. Prerendered with estimated widths, measured in the browser. `false`: one line each, as before 3.47; enlarged text wraps all the same (since 4.1)',
      table: { defaultValue: { summary: 'true' } },
    },
    chartLabel: {
      control: 'text',
      description: 'The words the generated name starts with (since 4.1); the title of the chart works too, and an empty string leaves them out. Not used with `ariaLabel`',
      table: { defaultValue: { summary: "'Waterfall chart'" } },
    },
    emptyMessage: {
      control: 'text',
      description: 'Words for a chart without data in the generated name (since 4.1)',
      table: { defaultValue: { summary: "'no data'" } },
    },
    unnamedBarLabel: {
      control: 'text',
      description: 'Name of a bar without `label` in the generated name (since 4.1); `{n}` is its position',
      table: { defaultValue: { summary: "'Bar {n}'" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Waterfall chart component for visualizing cumulative value changes.

Use when values add up from a start to an end through up and down steps; a value that stands on its own is \`lc-bar-chart\`.

**Key Features:**
- Increase, decrease, and total bar types
- Connector lines between bars
- Configurable colors for increase, decrease, and total; one bar of its own with \`color\` (since 4.0)
- Optional value labels and grid
- Adjustable bar gap spacing
- Since 4.0: on a phone, or wherever the columns have no room for a name or a value, each step is a row with its full name, its value and a bar (\`layout\`)
- Since 4.2: prerendered HTML has the form that the page ends with, so nothing below the chart moves when a script starts
- Since 3.47: long category labels wrap onto two lines or end in „…“ with a \`<title>\` (\`wrapLabels\`); give long single words a soft hyphen (U+00AD) where they may break
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<WaterfallChartComponent>;

export const Default: Story = {
  args: {
    data: [
      { label: 'Revenue', value: 420, type: 'total' },
      { label: 'COGS', value: -150 },
      { label: 'Gross', value: 270, type: 'total' },
      { label: 'Opex', value: -80 },
      { label: 'Tax', value: -40 },
      { label: 'Net', value: 150, type: 'total' },
    ],
  },
};

/** One bar stands apart with its own colour: the rest that no cause explains; its label stays the same. */
export const UnexplainedRest: Story = {
  name: 'Unexplained rest',
  args: {
    data: [
      { label: 'Budget', value: 200, type: 'total' },
      { label: 'Staff', value: -60 },
      { label: 'Software', value: -25 },
      { label: 'Not explained', value: -18, color: 'var(--lc-ink-3)' },
      { label: 'Savings', value: 30 },
      { label: 'Result', value: 127, type: 'total' },
    ],
    width: 400,
    height: 200,
  },
};

export const MonthlyPL: Story = {
  args: {
    data: [
      { label: 'Jan', value: 200, type: 'total' },
      { label: 'Feb', value: 30 },
      { label: 'Mar', value: -20 },
      { label: 'Apr', value: 45 },
      { label: 'May', value: -35 },
      { label: 'Jun', value: 60 },
      { label: 'Jul', value: -15 },
      { label: 'Total', value: 265, type: 'total' },
    ],
    width: 600,
    height: 280,
  },
};

/** The words of the generated name in German (since 4.1). */
const NAME_DE = { chartLabel: 'Wasserfalldiagramm', emptyMessage: 'keine Daten', unnamedBarLabel: 'Balken {n}' };

/** U+00AD: where a long single word may break (drawn as „-“ there only). */
const SHY = '­';

/** Since 3.47: nine German cause names under columns at 564 px. */
export const GermanCauseNames: Story = {
  name: 'German Cause Names',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: the variance causes of a cost page, nine bars at 564 px (each bar 56 px of room). Labels that would run into a neighbour wrap: „Periodi-/sierung“, „Verschie-/bung“ and „Unge-/plant“ break at their soft hyphen (U+00AD in the data), „Nicht/erklärt“ at the space; „Nicht/eingetr…“ still does not fit and shows the full label as a tooltip (SVG `<title>`). „Preis“, „Menge“, „Einmalig“ and „Summe“ fit and draw as before. The chart grows by one line (264 instead of 250 px). The generated name of the chart lists the full labels, in German through `chartLabel` (since 4.1). `layout="columns"` keeps the columns here as long as no two amounts touch (since 4.2: on a phone, where five pairs of amounts would stand over each other, the chart takes rows); by default, and with enlarged text (since 4.1), it takes rows as soon as a name would be cut (see *Nine Causes*). Switch `wrapLabels` off for the one-line drawing of 3.46.',
      },
    },
  },
  args: {
    width: 564,
    height: 250,
    layout: 'columns',
    wrapLabels: true,
    data: [
      { label: `Periodi${SHY}sierung`, value: 6000 },
      { label: `Verschie${SHY}bung`, value: 1200 },
      { label: `Unge${SHY}plant`, value: 25200 },
      { label: 'Nicht eingetreten', value: -2400 },
      { label: 'Preis', value: 2960 },
      { label: 'Menge', value: 1500 },
      { label: 'Einmalig', value: 3000 },
      { label: 'Nicht erklärt', value: 6370 },
      { label: 'Summe', value: 43830, type: 'total' },
    ],
    ...NAME_DE,
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de"><lc-waterfall-chart [data]="data" [width]="width" [height]="height" [layout]="layout" [wrapLabels]="wrapLabels" [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" [unnamedBarLabel]="unnamedBarLabel" /></div>`,
  }),
};

/** Since 3.47: five causes, fluid. */
export const FiveCauses: Story = {
  name: 'Five Causes',
  parameters: {
    docs: {
      description: {
        story:
          'Five causes in a fluid chart. From 1024 px every label fits on one line under its column. At 360 px „Nicht eingetreten“ would be cut, so since 4.0 the steps are rows there, with the full names.',
      },
    },
  },
  args: {
    wrapLabels: true,
    data: [
      { label: `Periodi${SHY}sierung`, value: 6000 },
      { label: 'Nicht eingetreten', value: -2400 },
      { label: 'Preis', value: 2960 },
      { label: 'Nicht erklärt', value: 6370 },
      { label: 'Summe', value: 12930, type: 'total' },
    ],
    ...NAME_DE,
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de"><lc-waterfall-chart [data]="data" [wrapLabels]="wrapLabels" [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" [unnamedBarLabel]="unnamedBarLabel" /></div>`,
  }),
};

/** Since 4.0: nine causes, as columns on a wide page and as rows on a phone. */
export const NineCauses: Story = {
  name: 'Nine Causes',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: the causes of *German Cause Names* in a fluid chart. On a wide page they are columns. On a phone a column would be too narrow for its name, and its value would stand on the next one, so each step is a row: the full name, the value, and a bar that starts where the one before it ended. Below, `layout="rows"` in a card at every width.',
      },
    },
  },
  args: {
    data: GermanCauseNames.args?.data,
    ...NAME_DE,
    formatValue: (value: number) => value.toLocaleString('de-DE').replace('-', '−'),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [WaterfallChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: grid; gap: 24px;">
        <lc-waterfall-chart [data]="data" [formatValue]="formatValue"
                            [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" [unnamedBarLabel]="unnamedBarLabel" />
        <lc-card title="Abweichung nach Ursache" subtitle="Plan 2026 gegen Ist, in €" style="max-width: 400px;">
          <lc-waterfall-chart layout="rows" [data]="data" [formatValue]="formatValue"
                              [chartLabel]="chartLabel" [emptyMessage]="emptyMessage" [unnamedBarLabel]="unnamedBarLabel" />
        </lc-card>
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

const TOKEN_BUDGET = [
  { label: 'Start', value: 1200000, type: 'total' as const },
  { label: 'Chat', value: 900000 },
  { label: 'Import', value: 1100000 },
  { label: 'Cache', value: -400000 },
  { label: 'Ende', value: 2800000, type: 'total' as const },
];

export const WideAxisLabelsDe: Story = {
  name: 'Wide Axis Labels (DE)',
  parameters: { docs: { description: { story: WIDE_DOCS.replace('40 px while every tick fits; 47, 76 and 98 px here', '50 px while every tick fits; 50, 76 and 98 px here') } } },
  args: NAME_DE,
  render: (args) => ({
    props: { ...args, ticks: WIDE_TICKS, data: TOKEN_BUDGET },
    moduleMetadata: { imports: [WaterfallChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Token-Budget im Monat'", "'Achse ' + t.axis", `<lc-waterfall-chart [data]="data" [showValues]="false" [formatValue]="t.format"
              [chartLabel]="chartLabel + ', Achse ' + t.axis" [emptyMessage]="emptyMessage" [unnamedBarLabel]="unnamedBarLabel" />`)}
        }
      </div>`,
  }),
};
