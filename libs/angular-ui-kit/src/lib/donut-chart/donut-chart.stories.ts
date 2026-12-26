import type { Meta, StoryObj } from '@storybook/angular';
import { DonutChartComponent } from './donut-chart.component';

const meta: Meta<DonutChartComponent> = {
  title: 'Charts/Donut Chart',
  component: DonutChartComponent,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size preset: the ring is 96 (`sm`), 140 (`md`) or 200 (`lg`) px across.',
      table: { defaultValue: { summary: 'md' } },
    },
    thickness: {
      control: { type: 'range', min: 0.1, max: 1, step: 0.05 },
      description: 'Ring thickness as a ratio of the radius. `1` removes the hole and draws a pie.',
      table: { defaultValue: { summary: '0.35' } },
    },
    legendAlign: {
      control: 'inline-radio',
      options: ['center', 'start'],
      description:
        'Since 3.53: `start` puts the legend at the chart\'s start edge (the right in RTL), wrapping from there; `center` as before',
      table: { defaultValue: { summary: "'center'" } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Donut chart component for proportional data with center content.

Use for one total with a figure in its center; a row of parts across the page is \`lc-stacked-bar-chart\` with \`variant="band"\`.

**Key Features:**
- Color-coded ring segments
- Configurable ring thickness
- Center label and value display
- Size presets (sm, md, lg)
- Optional legend display
- Responsive SVG rendering
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj<DonutChartComponent>;

export const Default: Story = {
  args: {
    segments: [
      { value: 45, label: 'Desktop' },
      { value: 30, label: 'Mobile' },
      { value: 15, label: 'Tablet' },
      { value: 10, label: 'Other' },
    ],
    centerValue: '100%',
    centerLabel: 'Traffic',
  },
};

export const WithLegend: Story = {
  args: {
    segments: [
      { value: 45, label: 'Desktop' },
      { value: 30, label: 'Mobile' },
      { value: 15, label: 'Tablet' },
      { value: 10, label: 'Other' },
    ],
    centerValue: '4,210',
    centerLabel: 'Visits',
    showLegend: true,
  },
};

export const TwoSegments: Story = {
  args: {
    segments: [
      { value: 72, label: 'Completed' },
      { value: 28, label: 'Remaining' },
    ],
    centerValue: '72%',
    centerLabel: 'Done',
  },
};

export const CustomColors: Story = {
  args: {
    segments: [
      { value: 40, label: 'Active', color: 'var(--lc-signal-success)' },
      { value: 25, label: 'Idle', color: 'var(--lc-signal-warning)' },
      { value: 20, label: 'Offline', color: 'var(--lc-signal-danger)' },
      { value: 15, label: 'Unknown', color: 'var(--lc-signal-neutral)' },
    ],
    centerValue: '156',
    centerLabel: 'Servers',
    showLegend: true,
    size: 'lg',
  },
};

export const Small: Story = {
  args: {
    segments: [
      { value: 65, label: 'Used' },
      { value: 35, label: 'Free' },
    ],
    centerValue: '65%',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    segments: [
      { value: 30, label: 'Series A' },
      { value: 25, label: 'Series B' },
      { value: 20, label: 'Series C' },
      { value: 15, label: 'Series D' },
      { value: 10, label: 'Other' },
    ],
    centerValue: '5',
    centerLabel: 'Series',
    showLegend: true,
    size: 'lg',
  },
};

export const SingleSegment: Story = {
  parameters: {
    docs: { description: { story: 'A single segment renders as a full ring.' } },
  },
  args: {
    segments: [{ value: 100, label: 'All' }],
    centerValue: '100%',
  },
};

export const ThickRing: Story = {
  args: {
    segments: [
      { value: 80, label: 'Complete' },
      { value: 20, label: 'Incomplete' },
    ],
    centerValue: '80%',
    thickness: 0.5,
  },
};

/** `thickness: 1` removes the hole: a pie. */
export const Pie: Story = {
  parameters: {
    docs: { description: { story: '`thickness: 1` removes the hole and draws a pie. The legend, colours and summary are the same as the ring\'s.' } },
  },
  args: {
    segments: [
      { value: 45, label: 'Desktop' },
      { value: 30, label: 'Mobile' },
      { value: 15, label: 'Tablet' },
      { value: 10, label: 'Other' },
    ],
    thickness: 1,
    showCenter: false,
    showLegend: true,
  },
};

/** Since 3.53: the legend at the start. */
export const LegendAtTheStartDe: Story = {
  name: 'Legend at the Start (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.53: `legendAlign="start"` stretches the legend to the chart\'s width and starts it at the start edge (the ring stays centred), so it lines up with card content that starts at the left; a wrapped line starts there too. In RTL it sits at the right edge. Order, colours, dots and percentages stay; the default `center` is unchanged.',
      },
    },
  },
  args: {
    segments: [
      { value: 46, label: 'Dachbegrünung' },
      { value: 35, label: 'Gartenpflegeservice' },
      { value: 26, label: 'Lizenzen Bürosoftware' },
      { value: 15, label: 'Dachbewässerung' },
      { value: 9, label: 'Sonstiges' },
    ],
    centerValue: '131',
    centerLabel: 'Tsd. €',
    showLegend: true,
    legendAlign: 'start',
    size: 'md',
    ariaLabel: 'Ringdiagramm: Dachbegrünung 35 %, Gartenpflegeservice 27 %, Lizenzen Bürosoftware 20 %, Dachbewässerung 11 %, Sonstiges 7 %',
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-donut-chart [segments]="segments" [centerValue]="centerValue" [centerLabel]="centerLabel" [showLegend]="showLegend" [legendAlign]="legendAlign" [size]="size" [ariaLabel]="ariaLabel" />
      </div>
    `,
  }),
};
