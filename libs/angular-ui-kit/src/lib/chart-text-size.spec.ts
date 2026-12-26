import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AreaChartComponent } from './area-chart/area-chart.component';
import { BarChartComponent } from './bar-chart/bar-chart.component';
import { LineChartComponent } from './line-chart/line-chart.component';
import { RadarChartComponent } from './radar-chart/radar-chart.component';
import { ScatterPlotComponent } from './scatter-plot/scatter-plot.component';
import { StackedBarChartComponent } from './stacked-bar-chart/stacked-bar-chart.component';
import { WaterfallChartComponent } from './waterfall-chart/waterfall-chart.component';

/**
 * The charts that calculate with the size of their text follow it on the open
 * page (since 4.1): a chart whose text grows later draws the same as one that was
 * created with the large text.
 */
const wide = (value: number) => `${value.toLocaleString('en-GB')} thousand euros`;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June'];

const CHARTS: [string, Type<unknown>, Record<string, unknown>][] = [
  ['lc-area-chart', AreaChartComponent, { series: [{ label: 'Costs', data: [4000, 12000, 8000] }], formatValue: wide }],
  ['lc-line-chart', LineChartComponent, { series: [{ label: 'Costs', data: [4000, 12000, 8000] }], formatValue: wide }],
  ['lc-bar-chart', BarChartComponent, { data: MONTHS.map((label, i) => ({ label, value: 1000 * i })), labelLayout: 'thin', formatValue: wide }],
  ['lc-stacked-bar-chart', StackedBarChartComponent, { categories: [{ label: 'Q1', values: [3000, 4000] }], formatValue: wide }],
  ['lc-scatter-plot', ScatterPlotComponent, { series: [{ label: 'Gardens', data: [{ x: 1, y: 2000 }, { x: 3, y: 9000 }] }], formatValue: wide }],
  ['lc-waterfall-chart', WaterfallChartComponent, { data: MONTHS.map((label, i) => ({ label, value: 1000 * (i + 1) })), layout: 'columns', formatValue: wide }],
  ['lc-radar-chart', RadarChartComponent, { axes: ['Biodiversity', 'Water retention', 'Maintenance'], series: [{ label: 'North', data: [40, 60, 80] }] }],
];

describe('charts follow a text size that changes on the open page (4.1)', () => {
  const originalObserver = globalThis.ResizeObserver;
  const text = SVGElement.prototype as SVGElement & { getComputedTextLength?: () => number };
  let fontPx = 10;
  /** What each observed element reports to. */
  let watched: Map<Element, (width: number) => void>;

  beforeEach(() => {
    watched = new Map();
    const elements = watched;
    globalThis.ResizeObserver = class {
      private readonly own: Element[] = [];
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe(element: Element) {
        this.own.push(element);
        elements.set(element, (width) => this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver));
      }
      unobserve() {
        // Nothing here stops watching a single element.
      }
      disconnect() {
        for (const element of this.own) elements.delete(element);
      }
    } as unknown as typeof ResizeObserver;
    jest.spyOn(window, 'getComputedStyle').mockImplementation(() => ({ fontSize: `${fontPx}px` }) as CSSStyleDeclaration);
    // jsdom has no text metrics; the waterfall chart measures its names with them.
    text.getComputedTextLength = function (this: SVGElement) {
      return (this.textContent ?? '').length * fontPx * 0.6;
    };
  });

  afterEach(() => {
    globalThis.ResizeObserver = originalObserver;
    jest.restoreAllMocks();
    delete text.getComputedTextLength;
  });

  const probeOf = (fixture: ComponentFixture<unknown>) =>
    [...watched.keys()].find((e) => e.tagName === 'SPAN' && (fixture.nativeElement as HTMLElement).contains(e));

  /** The drawing alone, without the probe, Angular's attributes and the running number of an id. */
  const drawing = (fixture: ComponentFixture<unknown>) =>
    ((fixture.nativeElement as HTMLElement).querySelector('svg')?.outerHTML ?? '')
      .replace(/ _ng(content|host)-[^= ]+=""/g, '')
      .replace(/lc-chart-clip-\d+/g, 'lc-chart-clip');

  function create(component: Type<unknown>, inputs: Record<string, unknown>, px: number): ComponentFixture<unknown> {
    fontPx = px;
    const fixture = TestBed.createComponent(component);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    fixture.detectChanges();
    return fixture;
  }

  it.each(CHARTS)('%s', async (_name, component, inputs) => {
    TestBed.configureTestingModule({ imports: [component] });
    const small = create(component, inputs, 10);
    const before = drawing(small);

    fontPx = 20;
    const probe = probeOf(small);
    expect(probe).toBeDefined();
    watched.get(probe as Element)?.(20);
    // The size is reported in the next frame.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    small.detectChanges();
    const after = drawing(small);

    expect(after).not.toBe(before);
    expect(after).toBe(drawing(create(component, inputs, 20)));

    small.destroy();
    expect(watched.has(probe as Element)).toBe(false);
  });
});
