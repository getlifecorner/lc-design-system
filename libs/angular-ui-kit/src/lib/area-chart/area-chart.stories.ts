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
Area chart component for visualizing trends over time.

**Key Features:**
- Multiple data series with stacking support
- Smooth or linear curve interpolation
- Configurable fill opacity for area shading
- Optional grid, axis labels, dots, and legend
- Responsive SVG rendering with configurable dimensions
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<AreaChartComponent>;

export const Default: Story = {
  args: {
    series: [{ label: 'Revenue', data: [20, 35, 28, 42, 55, 48, 62, 70, 58, 75, 68, 80] }],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    width: 500, height: 250,
  },
};

export const Stacked: Story = {
  args: {
    series: [
      { label: 'Desktop', data: [40, 45, 50, 55, 60, 58, 62, 65] },
      { label: 'Mobile', data: [20, 25, 28, 30, 35, 38, 40, 42] },
      { label: 'Tablet', data: [5, 8, 7, 10, 12, 10, 14, 15] },
    ],
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
    stacked: true, showLegend: true, fillOpacity: 0.4, width: 500, height: 250,
  },
};

export const MultipleSeries: Story = {
  args: {
    series: [
      { label: 'Revenue', data: [20, 35, 28, 42, 55, 48, 62, 70] },
      { label: 'Costs', data: [15, 20, 22, 25, 28, 30, 35, 32] },
    ],
    showLegend: true, showDots: true, width: 500, height: 250,
  },
};

export const HighOpacity: Story = {
  args: {
    series: [{ label: 'Traffic', data: [100, 150, 130, 180, 220, 200, 260, 300] }],
    fillOpacity: 0.5, width: 500, height: 200,
  },
};

// ---------------------------------------------------------------------------
// 3.63 (request 087, ki-prove 2026-12-19 row 1): German tick labels 3, 8, 13
// and 16 characters wide in 400 px cards. The left band follows the widest
// formatted tick, so no label leaves the chart box; the plot shrinks instead.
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

/** A card at most 400 px wide (padding md: 366 px for the chart), as on the „Verwaltung › KI“ page. */
const wideCard = (title: string, subtitle: string, chart: string) => `
    <lc-card variant="outlined" padding="md" [title]="${title}" [subtitle]="${subtitle}" style="max-width: 400px">
      ${chart}
    </lc-card>`;

const WIDE_DOCS =
  'Tick labels of 3, 8, 13 and 16 characters („3 M“, „3,0 Mio.“, „3 Mio. Tokens“, „3.000.000 Tokens“) in `lc-card`s at most 400 px wide (3.63, ki-prove row 1). The left band follows the widest formatted tick (40 px while every tick fits; 47, 76 and 98 px here), so every label stays inside the chart box and the card; the plot shrinks instead. The band comes from the tick strings, so the prerendered SVG already has it.';

const TOKENS_SERIES = [{ label: 'Tokens', data: [1200000, 2800000, 900000, 2100000, 1700000, 400000, 2500000] }];
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export const WideAxisLabelsDe: Story = {
  name: 'Wide Axis Labels (DE)',
  parameters: { docs: { description: { story: WIDE_DOCS } } },
  render: () => ({
    props: { ticks: WIDE_TICKS, series: TOKENS_SERIES, labels: WEEKDAYS },
    moduleMetadata: { imports: [AreaChartComponent, CardComponent] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px;">
        @for (t of ticks; track t.axis) {
          ${wideCard("'Tokens pro Tag'", "'Achse ' + t.axis", `<lc-area-chart [series]="series" [labels]="labels" [formatValue]="t.format" [ariaLabel]="'Tokens pro Tag, Achse ' + t.axis" />`)}
        }
      </div>`,
  }),
};
