import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { estimateTextWidth, tickBandEnd, tickBandStart } from '@lifecorner/angular-ui-kit/internal/chart';
import { TestBed } from '@angular/core/testing';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { BarChartComponent } from '@lifecorner/angular-ui-kit/bar-chart';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { ScatterPlotComponent } from '@lifecorner/angular-ui-kit/scatter-plot';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { WaterfallChartComponent } from '@lifecorner/angular-ui-kit/waterfall-chart';

/**
 * 3.63 (AC-5…AC-10): the start band of every chart follows its widest
 * formatted tick. Ticks that fit the old band keep the 3.62 geometry (hashes
 * of the SVG without its colours, captured on 3.62.0);
 * wide ticks widen the band in the first render already, without a browser
 * measure (jsdom has neither layout nor component CSS: this is the
 * prerendered SVG).
 */

type Inputs = Record<string, unknown>;

const SHY = String.fromCharCode(0xad);
const MINUS = String.fromCharCode(0x2212);
const pct = (v: number) => `${v}%`;
const de = (v: number) => v.toLocaleString('de-DE');
const tokens = (v: number) => `${v < 0 ? MINUS : ''}${Math.abs(v).toLocaleString('de-DE')} Tokens`;
const mio = (v: number) => `${(v / 1e6).toLocaleString('de-DE')} Mio. Tokens`;

const BAR = [
  { value: 30, label: 'Jan' },
  { value: 50, label: 'Feb' },
  { value: 40, label: 'Mar' },
];
const STACKED = [
  { label: 'Q1', values: [30, 20, 10] },
  { label: 'Q2', values: [25, 35, 15] },
  { label: 'Q3', values: [40, 25, 20] },
];
const SERIES = [
  { label: 'A', data: [10, 25, 18, 40, 32] },
  { label: 'B', data: [5, 12, 30, 22, 28] },
];
const WATERFALL = [
  { label: 'Start', value: 1000, type: 'total' },
  { label: 'Sales', value: 400 },
  { label: 'Costs', value: -250 },
  { label: 'End', value: 1150, type: 'total' },
];
const SCATTER = [
  {
    label: 'S',
    data: [
      { x: 1, y: 3 },
      { x: 4, y: 9 },
      { x: 7, y: 2 },
    ],
  },
];
const TOKENS = [1200000, 2800000, 900000, 2100000].map((value, i) => ({ value, label: `T${i + 1}` }));

/** Cases whose ticks fit the 3.62 band: their SVG must stay identical (AC-7). */
const SHORT: [string, Type<unknown>, Inputs][] = [
  ['bar vertical', BarChartComponent, { data: BAR }],
  ['bar horizontal', BarChartComponent, { data: BAR, orientation: 'horizontal' }],
  ['bar negative', BarChartComponent, { data: [{ value: -20, label: 'A' }, { value: 35, label: 'B' }] }],
  ['bar negative clear of its name', BarChartComponent, { data: [{ value: -12, label: 'A' }, { value: 35, label: 'B' }] }],
  ['bar negative horizontal', BarChartComponent, { data: [{ value: -20, label: 'A' }, { value: 35, label: 'B' }], orientation: 'horizontal' }],
  ['bar percent', BarChartComponent, { data: [{ value: 100, label: 'A' }, { value: 64, label: 'B' }], formatValue: pct }],
  ['bar thousands', BarChartComponent, { data: [{ value: 1000, label: 'A' }, { value: 640, label: 'B' }], formatValue: de }],
  ['bar no grid', BarChartComponent, { data: TOKENS, showGrid: false, showValues: false, formatValue: tokens }],
  ['bar empty', BarChartComponent, { data: [], emptyMessage: 'no data' }],
  ['bar width 600', BarChartComponent, { data: BAR, width: 600 }],
  ['bar wrap', BarChartComponent, { data: BAR, labelLayout: 'wrap' }],
  ['stacked vertical', StackedBarChartComponent, { categories: STACKED }],
  ['stacked horizontal', StackedBarChartComponent, { categories: STACKED, orientation: 'horizontal' }],
  ['stacked negative', StackedBarChartComponent, { categories: [{ label: 'A', values: [30, -20] }, { label: 'B', values: [10, -5] }] }],
  ['stacked band', StackedBarChartComponent, { categories: [{ label: 'A', values: [3, 2, 1] }], variant: 'band' }],
  ['line', LineChartComponent, { series: SERIES, labels: ['a', 'b', 'c', 'd', 'e'] }],
  ['line yMin', LineChartComponent, { series: SERIES, yMin: 0, formatValue: pct }],
  ['line no y labels', LineChartComponent, { series: [{ label: 'T', data: [1200000, 2800000] }], showYLabels: false, formatValue: tokens }],
  ['area', AreaChartComponent, { series: SERIES, labels: ['a', 'b', 'c', 'd', 'e'] }],
  ['area stacked', AreaChartComponent, { series: SERIES, stacked: true }],
  ['waterfall', WaterfallChartComponent, { data: WATERFALL }],
  ['waterfall 60000', WaterfallChartComponent, { data: [{ label: 'A', value: 60000, type: 'total' }, { label: 'B', value: -5000 }] }],
  ['waterfall wrap', WaterfallChartComponent, { data: [{ label: `Periodi${SHY}sierung`, value: 40 }, { label: 'Lohn und Gehalt', value: -12 }, { label: 'Ende', value: 28, type: 'total' }], width: 240 }],
  ['scatter', ScatterPlotComponent, { series: SCATTER }],
  ['scatter titles', ScatterPlotComponent, { series: SCATTER, xAxisLabel: 'Weight', yAxisLabel: 'Height' }],
];

/**
 * The chart's SVG(s) without comments and Angular's attributes. Since 4.2 a waterfall that has not
 * measured itself carries its rows too; the hash stays the one of its columns.
 */
function serialise(host: HTMLElement): string {
  return Array.from(host.querySelectorAll('svg'))
    .filter((svg) => !svg.closest('.lc-waterfall-chart__form--rows'))
    .map((svg) => svg.outerHTML)
    .join('\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s_ng(content|host)-[a-z0-9-]+=""/g, '')
    // Colours are checked centrally (the palette changed in 4.0): the hash pins the geometry.
    .replace(/\s(fill|stroke|stop-color)="[^"]*"/g, ' $1=""');
}

const hash = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 16);

function render(component: Type<unknown>, inputs: Inputs): HTMLElement {
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

/** `x` of the start-band ticks (`text-anchor="end"`) and the plot's left axis. */
function startTicks(host: HTMLElement): { texts: string[]; x: number[] } {
  const ticks = Array.from(host.querySelectorAll('svg text[text-anchor="end"]')).filter((t) =>
    /grid-label|y-label|axis-label|scatter-plot__label/.test(t.getAttribute('class') ?? ''),
  );
  return { texts: ticks.map((t) => (t.textContent ?? '').trim()), x: ticks.map((t) => Number(t.getAttribute('x'))) };
}

// Captured on 3.62.0 (main 69c6af9) with this file's `serialise` (CAPTURE_OUT).
// Re-captured for 4.0: the bar, stacked, line, area and scatter charts changed their
// markup (paths, grid, legend, dots). This pins the 4.0 geometry of the short cases.
// "bar negative horizontal" once more: the value label of a negative bar got room of
// its own beside the category labels, as it had with targets only.
// Both scatter plots once more: the pointer area around each dot, the dot's radius for
// its hover, and the drawing at the width of its container.
// Both area charts once more: the chart chooses the opacity of its areas, and a stacked
// area ends on the line of the one below.
// "bar percent" and "bar thousands" once more: their highest bar ends at the top of the scale,
// so its value gets 16 px instead of 10 and stands inside the drawing (4.2).
// "bar negative": its value stood on the name "A" and gets a line of its own (4.3.1); one that is
// clear of its name is as it was.
const BASELINE: Record<string, string> = {
  'bar vertical': '3e59ae2203b66c53',
  'bar horizontal': 'a5e6db91fa0d7a8d',
  'bar negative clear of its name': '772a32a1211068e4',
  'bar negative': 'f4038d92f5028933',
  'bar negative horizontal': 'a78952afeb90dc95',
  'bar percent': 'b6676d1c1ef54a1e',
  'bar thousands': '33b3de43bf7c7446',
  'bar no grid': '3c5d8fa6dbee0358',
  'bar empty': '9fa6a55c4dbe1f17',
  'bar width 600': '29426264511e1b13',
  'bar wrap': '8bb332bbb888f028',
  'stacked vertical': 'cdeb7646f3d144e3',
  'stacked horizontal': '2a7f060baa0f1a10',
  'stacked negative': '3155dfbccb3d2339',
  'stacked band': '44cdb95926802d8d',
  'line': '9131a842ebcc4894',
  'line yMin': '65480badee24b718',
  'line no y labels': '2b942aae45623211',
  'area': '83e5ce1972cb5eab',
  'area stacked': '62a45fa494561cf4',
  'waterfall': 'ff095bfd68ea2ae0',
  'waterfall 60000': '7a7ebd37e1dba45a',
  'waterfall wrap': 'd7d909434b4bb5ac',
  'scatter': '6281e64cfc5ad769',
  'scatter titles': 'f2081b4a9e03102b',
};

describe('chart tick bands (3.63, AC-5…AC-10)', () => {
  it('keeps the 3.62 geometry for every chart whose ticks fit the old band (AC-7)', () => {
    const got: Record<string, string> = {};
    for (const [name, component, inputs] of SHORT) got[name] = hash(serialise(render(component, inputs)));
    if (process.env['CAPTURE_OUT']) writeFileSync(process.env['CAPTURE_OUT'], JSON.stringify(got, null, 2));
    expect(got).toEqual(BASELINE);
  });

  const WIDE: [string, number][] = [
    ['3 M', 40],
    ['3,0 Mio.', 47],
    ['3 Mio. Tokens', 76],
    ['3.000.000 Tokens', 98],
  ];
  const formats: Record<string, (v: number) => string> = {
    '3 M': (v) => `${(v / 1e6).toLocaleString('de-DE')} M`,
    '3,0 Mio.': (v) => `${(v / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 1 })} Mio.`,
    '3 Mio. Tokens': mio,
    '3.000.000 Tokens': tokens,
  };

  it.each(WIDE)('widens the start band of the vertical charts for „%s“ to %i px in the first render (AC-5, AC-6, AC-8)', (widest, band) => {
    const fmt = formats[widest];
    const series = [{ label: 'T', data: TOKENS.map((t) => t.value) }];
    const cases: [Type<unknown>, Inputs, number][] = [
      [BarChartComponent, { data: TOKENS, formatValue: fmt, showValues: false }, band],
      [StackedBarChartComponent, { categories: TOKENS.map((t) => ({ label: t.label, values: [t.value] })), formatValue: fmt }, band],
      [LineChartComponent, { series, yMin: 0, formatValue: fmt }, band],
      [AreaChartComponent, { series, formatValue: fmt }, band],
      [WaterfallChartComponent, { data: TOKENS.map((t) => ({ label: t.label, value: t.value, type: 'total' })), showValues: false, formatValue: fmt }, Math.max(50, band)],
    ];
    for (const [component, inputs, expected] of cases) {
      const host = render(component, inputs);
      const { texts, x } = startTicks(host);
      expect(texts).toContain(widest);
      // The ticks end 6 px before the plot, which starts at the band.
      expect(new Set(x)).toEqual(new Set([expected - 6]));
    }
  });

  it('keeps the chart box: viewBox width and the plot end are unchanged, only the plot start moves (AC-6)', () => {
    const narrow = render(BarChartComponent, { data: TOKENS, showValues: false, formatValue: (v: number) => `${v / 1e6}` });
    const wide = render(BarChartComponent, { data: TOKENS, showValues: false, formatValue: tokens });
    const svg = (host: HTMLElement) => host.querySelector('svg') as SVGSVGElement;
    expect(svg(wide).getAttribute('viewBox')).toBe(svg(narrow).getAttribute('viewBox'));
    const gridEnd = (host: HTMLElement) => host.querySelector('.lc-bar-chart__grid-line')?.getAttribute('x2');
    expect(gridEnd(wide)).toBe(gridEnd(narrow));
    expect(host0(wide)).toBe(98);
    expect(host0(narrow)).toBe(40);
  });

  /** The plot's left edge: the value axis' x. */
  function host0(host: HTMLElement): number {
    return Number(host.querySelector('.lc-bar-chart__axis')?.getAttribute('x1'));
  }

  it('estimates every band at least as wide as the drawn label (conservative, AC-8)', () => {
    for (const [widest, band] of WIDE) {
      // Real ink is at most 1.022 × the table (087 design §1, ticks.log).
      expect(band - 6).toBeGreaterThanOrEqual(1.022 * estimateTextWidth(widest, 10));
    }
  });

  it('keeps the first and last value tick of a horizontal chart inside the box (AC-9)', () => {
    const data = [{ value: -3400000, label: 'Mo' }, { value: 2900000, label: 'Di' }];
    for (const [component, inputs] of [
      [BarChartComponent, { data, orientation: 'horizontal', formatValue: tokens, showValues: false }],
      [StackedBarChartComponent, { categories: data.map((d) => ({ label: d.label, values: [d.value] })), orientation: 'horizontal', formatValue: tokens }],
    ] as [Type<unknown>, Inputs][]) {
      const host = render(component, inputs);
      const ticks = Array.from(host.querySelectorAll('svg text[text-anchor="middle"]')).filter((t) => /grid-label/.test(t.getAttribute('class') ?? ''));
      const first = ticks[0];
      const last = ticks[ticks.length - 1];
      expect((first.textContent ?? '').trim()).toBe(`${MINUS}4.000.000 Tokens`);
      expect((last.textContent ?? '').trim()).toBe('4.000.000 Tokens');
      const width = Number((host.querySelector('svg') as SVGSVGElement).getAttribute('viewBox')?.split(' ')[2]);
      const half = (text: string) => estimateTextWidth(text, 10) / 2;
      expect(Number(first.getAttribute('x')) - half(first.textContent?.trim() ?? '')).toBeGreaterThanOrEqual(0);
      expect(Number(last.getAttribute('x')) + half(last.textContent?.trim() ?? '')).toBeLessThanOrEqual(width);
      expect(Number(first.getAttribute('x'))).toBe(tickBandEnd(`${MINUS}4.000.000 Tokens`, 40));
      expect(width - Number(last.getAttribute('x'))).toBe(tickBandEnd('4.000.000 Tokens', 10));
    }
  });

  it('scatter: the title column, the widest y tick and half the first and last x tick (AC-12)', () => {
    const series = [{ label: 'T', data: [{ x: 2000000, y: 1200000 }, { x: 2800000, y: 2800000 }] }];
    const plain = render(ScatterPlotComponent, { series, formatValue: tokens });
    const titled = render(ScatterPlotComponent, { series, formatValue: tokens, yAxisLabel: 'Tokens' });
    const yTickX = (host: HTMLElement) => startTicks(host).x[0];
    const yWidest = Math.max(...startTicks(plain).texts.map((t) => tickBandStart([t], 0)));
    expect(yTickX(plain)).toBe(yWidest - 6);
    expect(yTickX(titled)).toBe(20 + yWidest - 6);
    const xTicks = Array.from(plain.querySelectorAll('svg text[text-anchor="middle"].lc-scatter-plot__label'));
    const lastX = xTicks[xTicks.length - 1];
    expect(400 - Number(lastX.getAttribute('x'))).toBe(tickBandEnd((lastX.textContent ?? '').trim(), 16));
  });
});
