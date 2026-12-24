import type { Meta, StoryObj } from '@storybook/angular';
import { WaterfallChartComponent } from './waterfall-chart.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<WaterfallChartComponent> = {
  title: 'Charts/Waterfall Chart',
  component: WaterfallChartComponent,
  tags: ['autodocs'],
  argTypes: {
    wrapLabels: {
      control: 'boolean',
      description:
        'Since 3.47: a category label that would run into a neighbour wraps onto a second line at a space, after a hyphen or at a soft hyphen (U+00AD in the label, drawn as „-“); a line still too wide, or a single word, ends in „…“ with the full label as SVG `<title>` (a tooltip on hover). The chart grows by one line (14 px at 11 px text) only when a label wraps; labels that fit draw as before. Prerendered with estimated widths, measured in the browser. `false`: one line each, as before 3.47',
      table: { defaultValue: { summary: 'true' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
Waterfall chart component for visualizing cumulative value changes.

**Key Features:**
- Increase, decrease, and total bar types
- Connector lines between bars
- Configurable colors for increase, decrease, and total; one bar of its own with \`color\` (since 4.0)
- Optional value labels and grid
- Adjustable bar gap spacing
- Responsive SVG rendering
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

/** U+00AD: where a long single word may break (drawn as „-“ there only). */
const SHY = '­';

/** Since 3.47: nine German cause names at 564 px. */
export const GermanCauseNames: Story = {
  name: 'German Cause Names',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.47: the variance causes of a cost page, nine bars at 564 px (each bar 56 px of room). Labels that would run into a neighbour wrap: „Periodi-/sierung“, „Verschie-/bung“ and „Unge-/plant“ break at their soft hyphen (U+00AD in the data), „Nicht/erklärt“ at the space; „Nicht/eingetr…“ still does not fit and shows the full label as a tooltip (SVG `<title>`). „Preis“, „Menge“, „Einmalig“ and „Summe“ fit and draw as before. The chart grows by one line (264 instead of 250 px). The name of the chart (`role="img"`) lists the full labels. At 360 px every label is cut to its 26 px. Switch `wrapLabels` off for the one-line drawing of 3.46.',
      },
    },
  },
  args: {
    width: 564,
    height: 250,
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
    ariaLabel:
      'Wasserfalldiagramm: Periodisierung +6.000, Verschiebung +1.200, Ungeplant +25.200, Nicht eingetreten −2.400, Preis +2.960, Menge +1.500, Einmalig +3.000, Nicht erklärt +6.370, Summe 43.830',
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de"><lc-waterfall-chart [data]="data" [width]="width" [height]="height" [wrapLabels]="wrapLabels" [ariaLabel]="ariaLabel" /></div>`,
  }),
};

/** Since 3.47: five causes, fluid. */
export const FiveCauses: Story = {
  name: 'Five Causes',
  parameters: {
    docs: {
      description: {
        story:
          'Five causes in a fluid chart. At 360 px (328 px wide) „Periodi-/sierung“ and „Nicht/erklärt“ wrap and „Nicht/eingetr…“ is cut with its `<title>`; from 1024 px every label fits on one line and the chart keeps its 250 px. Since 3.48: this is the supported narrow case: below about 480 px show at most five bars. With nine bars at 360 px each column is about 30 px, so value labels overlap and categories keep 2–3 letters; group the small causes into one bar, or show a table there.',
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
    ariaLabel: 'Wasserfalldiagramm: Periodisierung +6.000, Nicht eingetreten −2.400, Preis +2.960, Nicht erklärt +6.370, Summe 12.930',
  },
  render: (args) => ({
    props: args,
    template: `<div lang="de"><lc-waterfall-chart [data]="data" [wrapLabels]="wrapLabels" [ariaLabel]="ariaLabel" /></div>`,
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
  render: () => ({
    props: { ticks: WIDE_TICKS, data: TOKEN_BUDGET },
    moduleMetadata: { imports: [WaterfallChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Token-Budget im Monat'", "'Achse ' + t.axis", `<lc-waterfall-chart [data]="data" [showValues]="false" [formatValue]="t.format" [ariaLabel]="'Token-Budget im Monat, Achse ' + t.axis" />`)}
        }
      </div>`,
  }),
};
