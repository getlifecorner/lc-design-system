import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AreaChartComponent } from './area-chart/area-chart.component';
import { DonutChartComponent } from './donut-chart/donut-chart.component';
import { FunnelChartComponent } from './funnel-chart/funnel-chart.component';
import { GaugeComponent } from './gauge/gauge.component';
import { HeatmapComponent } from './heatmap/heatmap.component';
import { LineChartComponent } from './line-chart/line-chart.component';
import { RadarChartComponent } from './radar-chart/radar-chart.component';
import { ScatterPlotComponent } from './scatter-plot/scatter-plot.component';
import { SparklineComponent } from './sparkline/sparkline.component';
import { StackedBarChartComponent } from './stacked-bar-chart/stacked-bar-chart.component';
import { WaterfallChartComponent } from './waterfall-chart/waterfall-chart.component';

/**
 * The names the charts generate, word for word as 4.0.0 wrote them. They were
 * recorded before the words became inputs: whoever sets none of these inputs
 * hears the same sentence as before.
 */
type Inputs = Record<string, unknown>;

function nameOf(component: Type<unknown>, inputs: Inputs): string {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  // The first name in the chart is its own: that of the picture, or of the funnel's list.
  return host.querySelector('[aria-label]')?.getAttribute('aria-label') ?? '(no name)';
}

const at = (...xy: [number, number][]) => xy.map(([x, y]) => ({ x, y }));

const NAMES_OF_4_0: [chart: string, component: Type<unknown>, cases: [what: string, inputs: Inputs, name: string][]][] = [
  [
    'lc-area-chart',
    AreaChartComponent,
    [
      ['several points', { series: [{ label: 'Costs', data: [4, 12, 8] }] }, 'Area chart: Costs (3 points, 4 to 12)'],
      ['one point', { series: [{ label: 'Costs', data: [4] }] }, 'Area chart: Costs (1 point, 4 to 4)'],
      ['a series without a name', { series: [{ label: 'Costs', data: [4, 12] }, { label: '', data: [1, 2] }] }, 'Area chart: Costs (2 points, 4 to 12), Series 2 (2 points, 1 to 2)'],
      ['a series without data', { series: [{ label: 'Costs', data: [] }] }, 'Area chart: Costs (no data)'],
      ['stacked', { stacked: true, series: [{ label: 'Costs', data: [4, 12] }] }, 'Stacked area chart: Costs (2 points, 4 to 12)'],
      ['empty', { series: [] }, 'Area chart: no data'],
      ['empty and stacked', { stacked: true, series: [] }, 'Area chart: no data'],
    ],
  ],
  [
    'lc-line-chart',
    LineChartComponent,
    [
      ['several points', { series: [{ label: 'Costs', data: [4, 12, 8] }] }, 'Line chart: Costs (3 points, 4 to 12)'],
      ['one point', { series: [{ label: 'Costs', data: [4] }] }, 'Line chart: Costs (1 point, 4 to 4)'],
      ['a series without a name', { series: [{ label: '', data: [4, 12] }] }, 'Line chart: Series 1 (2 points, 4 to 12)'],
      ['a series without data', { series: [{ label: 'Costs', data: [] }] }, 'Line chart: Costs (no data)'],
      ['one gap', { series: [{ label: 'Costs', data: [4, null, 8] }] }, 'Line chart: Costs (2 points, 1 with no value, 4 to 8)'],
      ['several gaps', { series: [{ label: 'Costs', data: [4, null, null] }] }, 'Line chart: Costs (1 point, 2 with no value, 4 to 4)'],
      ['one point, a gap', { series: [{ label: 'Costs', data: [null] }] }, 'Line chart: Costs (1 point with no value)'],
      ['only gaps', { series: [{ label: 'Costs', data: [null, null, null] }] }, 'Line chart: Costs (3 points with no value)'],
      ['empty', { series: [] }, 'Line chart: no data'],
    ],
  ],
  [
    'lc-stacked-bar-chart',
    StackedBarChartComponent,
    [
      [
        'several categories',
        { categories: [{ label: 'Q1', values: [3, 4] }, { label: 'Q2', values: [5, 1] }], legends: [{ label: 'Staff' }, { label: 'Material' }] },
        'Stacked bar chart (Staff, Material): Q1 7, Q2 6',
      ],
      ['without a legend', { categories: [{ label: 'Q1', values: [3, 4] }] }, 'Stacked bar chart: Q1 7'],
      ['empty, with a legend', { categories: [], legends: [{ label: 'Staff' }] }, 'Stacked bar chart: no data'],
    ],
  ],
  [
    'lc-waterfall-chart',
    WaterfallChartComponent,
    [
      [
        'several bars',
        { data: [{ label: 'Budget', value: 80, type: 'total' }, { label: 'Material', value: -12 }, { label: 'Grant', value: 5 }] },
        'Waterfall chart: Budget 80, Material -12, Grant +5',
      ],
      ['a bar without a name', { data: [{ label: 'Budget', value: 80, type: 'total' }, { label: '', value: 5 }] }, 'Waterfall chart: Budget 80, Bar 2 +5'],
      ['empty', { data: [] }, 'Waterfall chart: no data'],
    ],
  ],
  [
    'lc-scatter-plot',
    ScatterPlotComponent,
    [
      ['several points', { series: [{ label: 'Gardens', data: at([1, 2], [3, 4]) }] }, 'Scatter plot: Gardens 2 points'],
      ['one point', { series: [{ label: 'Gardens', data: at([1, 2]) }] }, 'Scatter plot: Gardens 1 point'],
      ['a series without a name', { series: [{ label: '', data: at([1, 2]) }, { label: '', data: [] }] }, 'Scatter plot: Series 1 1 point, Series 2 0 points'],
      ['both axes named', { series: [{ label: 'Gardens', data: at([1, 2]) }], xAxisLabel: 'Area', yAxisLabel: 'Cost' }, 'Scatter plot (Area vs Cost): Gardens 1 point'],
      ['one axis named', { series: [{ label: 'Gardens', data: at([1, 2]) }], yAxisLabel: 'Cost' }, 'Scatter plot (x vs Cost): Gardens 1 point'],
      ['empty', { series: [] }, 'Scatter plot: no data'],
      ['empty, with axes', { series: [], xAxisLabel: 'Area' }, 'Scatter plot (Area vs y): no data'],
    ],
  ],
  [
    'lc-radar-chart',
    RadarChartComponent,
    [
      [
        'several axes',
        { axes: ['Speed', 'Cost', 'Care'], series: [{ label: 'North', data: [40, 60, 80] }, { label: 'South', data: [10, 20, 30] }] },
        'Radar chart: North (Speed 40, Cost 60, Care 80); South (Speed 10, Cost 20, Care 30)',
      ],
      ['without names', { series: [{ label: '', data: [40, 60, 80] }] }, 'Radar chart: Series 1 (Axis 1 40, Axis 2 60, Axis 3 80)'],
      ['a series without data', { axes: ['Speed', 'Cost', 'Care'], series: [{ label: 'North', data: [40, 60, 80] }, { label: 'South', data: [] }] }, 'Radar chart: North (Speed 40, Cost 60, Care 80); South ()'],
      ['empty', { axes: ['Speed', 'Cost', 'Care'], series: [] }, 'Radar chart: no data'],
      ['a series, no axis', { series: [{ label: 'North', data: [] }] }, 'Radar chart: no data'],
    ],
  ],
  [
    'lc-donut-chart',
    DonutChartComponent,
    [
      ['several segments', { segments: [{ value: 3, label: 'Staff' }, { value: 1, label: 'Material' }] }, 'Donut chart: Staff 75%, Material 25%'],
      ['a segment without a name', { segments: [{ value: 3, label: 'Staff' }, { value: 1 }] }, 'Donut chart: Staff 75%, Segment 2 25%'],
      ['a full disc', { thickness: 1, segments: [{ value: 1, label: 'Staff' }] }, 'Pie chart: Staff 100%'],
      ['empty', { segments: [] }, 'Donut chart: no data'],
      ['an empty disc', { thickness: 1, segments: [] }, 'Pie chart: no data'],
    ],
  ],
  [
    'lc-funnel-chart',
    FunnelChartComponent,
    [
      ['several steps', { steps: [{ label: 'Enquiries', value: 200 }, { label: 'Quotes', value: 50 }] }, 'Funnel chart: Enquiries 200 (100%), Quotes 50 (25%)'],
      ['empty', { steps: [] }, 'Funnel chart: no data'],
    ],
  ],
  [
    'lc-gauge',
    GaugeComponent,
    [
      ['without a label', { value: 72 }, 'Gauge: 72% of 100%'],
      ['with a label', { value: 72, label: 'Capacity' }, 'Capacity: 72% of 100%'],
      ['another unit', { value: 3, max: 8, suffix: ' h' }, 'Gauge: 3 h of 8 h'],
    ],
  ],
  [
    'lc-heatmap',
    HeatmapComponent,
    [
      ['several cells', { data: [[0, 4, 9], [2, 15, 1]] }, 'Heatmap: 2 rows by 3 columns, values from 0 to 15'],
      ['one cell', { data: [[7]] }, 'Heatmap: 1 row by 1 column, values from 7 to 7'],
      ['empty', { data: [] }, 'Heatmap: no data'],
    ],
  ],
  [
    'lc-sparkline',
    SparklineComponent,
    [
      ['several points', { data: [4, 18, 9] }, 'Sparkline: 3 points, min 4, max 18, last 9'],
      ['one point', { data: [4] }, 'Sparkline: 1 point, min 4, max 4, last 4'],
      ['empty', { data: [] }, 'Sparkline: no data'],
    ],
  ],
];

describe('the names the charts generate', () => {
  describe.each(NAMES_OF_4_0)('%s keeps the words of 4.0.0', (_, component, cases) => {
    it.each(cases)('%s', (_what, inputs, name) => {
      expect(nameOf(component, inputs)).toBe(name);
    });
  });
});
