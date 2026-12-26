import type { Meta, StoryObj } from '@storybook/angular';
import { HeatmapComponent } from './heatmap.component';

const meta: Meta<HeatmapComponent> = {
  title: 'Charts/Heatmap',
  component: HeatmapComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Heatmap component for visualizing 2D data density.

Use for a count over two categories, shown as a grid; two measures of the same things as dots are \`lc-scatter-plot\`.

**Key Features:**
- Color-interpolated cells from min to max value
- Configurable cell size, gap, and corner radius
- Custom min/max color range
- Optional row and column labels
- Optional value display within cells
- Responsive SVG rendering
`,
      },
    },
  },
  argTypes: {
    cellSize: {
      control: 'number',
      description: 'Cell size in px; unset, the cells fill the width of the container (at least 12 px wide, up to 40 px high, since 4.0). A set size shrinks with a narrow container (since 3.65)',
      table: { defaultValue: { summary: 'undefined (fills the width)' } },
    },
    cellGap: { control: 'number', description: 'Gap between cells in px', table: { defaultValue: { summary: '2' } } },
    cellRadius: { control: 'number', description: 'Corner radius of the cells in px', table: { defaultValue: { summary: '4' } } },
    showValues: { control: 'boolean', description: 'Shows the values inside the cells', table: { defaultValue: { summary: 'false' } } },
    showScale: { control: 'boolean', description: 'Shows the scale under the cells, from the low to the high colour (since 4.0)', table: { defaultValue: { summary: 'true' } } },
    scaleLabels: { control: 'object', description: 'The words at the low and the high end of the scale', table: { defaultValue: { summary: "['Less', 'More']" } } },
  },
};
export default meta;
type Story = StoryObj<HeatmapComponent>;

const weekData = [
  [2, 5, 8, 3, 1, 0, 0],
  [4, 7, 12, 6, 3, 1, 0],
  [6, 10, 15, 9, 5, 2, 1],
  [3, 8, 11, 7, 4, 1, 0],
  [1, 4, 9, 5, 2, 0, 0],
];

export const Default: Story = {
  args: {
    data: weekData,
    rowLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    colLabels: ['6am', '9am', '12pm', '3pm', '6pm', '9pm', '12am'],
  },
};

export const LargeCells: Story = {
  args: {
    data: weekData,
    rowLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    colLabels: ['6am', '9am', '12pm', '3pm', '6pm', '9pm', '12am'],
    cellSize: 40,
    cellGap: 3,
    showValues: true,
  },
};

/** Colours from the low to the high end, with the values in the cells; the value ink flips to the surface colour on strong cells. */
export const CustomColors: Story = {
  parameters: {
    docs: { description: { story: '`colorMin` and `colorMax` are blended per cell (`color-mix`), and the scale shows the same ramp; value ink flips to the surface colour on strong cells.' } },
  },
  args: {
    data: [[8, 3, 5], [2, 9, 1], [4, 6, 7]],
    rowLabels: ['A', 'B', 'C'],
    colLabels: ['X', 'Y', 'Z'],
    colorMin: 'var(--lc-tone-warning-soft)',
    colorMax: 'var(--lc-tone-danger)',
    showValues: true,
    cellSize: 40,
  },
};

export const CompactGrid: Story = {
  args: {
    data: Array.from({ length: 7 }, (_, r) => Array.from({ length: 12 }, (_, c) => (r * 7 + c * 3) % 10)),
    rowLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    cellSize: 14,
    cellGap: 2,
    cellRadius: 2,
    colorMax: 'var(--lc-tone-success)',
  },
};

export const NarrowContainer: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A fixed cell size of 40 px in a 288 px box (since 3.65): the heatmap shrinks to the box, and labels and values render at 9 px or more. Without `cellSize` the cells fill the box instead.',
      },
    },
  },
  args: { ...LargeCells.args },
  render: (args) => ({
    props: args,
    template: `
      <div style="inline-size: 288px; max-inline-size: 100%;">
        <lc-heatmap [data]="data" [rowLabels]="rowLabels" [colLabels]="colLabels" [cellSize]="cellSize" [cellGap]="cellGap" [showValues]="true" />
      </div>`,
  }),
};
