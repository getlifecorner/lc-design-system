import { TestBed } from '@angular/core/testing';
import { StackedBarChartComponent } from './stacked-bar-chart.component';

/** `variant="plain"`, `emphasized` and the values in the legend (since 4.0). */
describe('stacked bar chart, plain (4.0)', () => {
  beforeAll(() => {
    (globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class {
      observe = jest.fn();
      disconnect = jest.fn();
    };
  });

  const CATEGORIES = [
    { label: 'Oct', values: [100, 60, 40] },
    { label: 'Nov', values: [80, 20, 50] },
  ];

  const render = (inputs: Record<string, unknown>): HTMLElement => {
    const fixture = TestBed.createComponent(StackedBarChartComponent);
    fixture.componentRef.setInput('categories', CATEGORIES);
    fixture.componentRef.setInput('height', 242);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const number = (el: Element, name: string): number => Number(el.getAttribute(name));
  const texts = (el: HTMLElement, part: string): string[] => Array.from(el.querySelectorAll(`.lc-stacked-bar-chart__${part}`)).map((n) => n.textContent?.trim() ?? '');

  it('has bars with their totals, but no axes, grid or values in the parts', () => {
    const el = render({ variant: 'plain', showValues: true });
    expect(el.querySelectorAll('.lc-stacked-bar-chart__axis, .lc-stacked-bar-chart__grid, .lc-stacked-bar-chart__grid-label, .lc-stacked-bar-chart__segment-value')).toHaveLength(0);
    expect(texts(el, 'total')).toEqual(['200', '150']);
    expect(texts(el, 'label')).toEqual(['Oct', 'Nov']);
  });

  it('the highest bar fills the plot, the others keep the proportion, no bar is wider than 46 px', () => {
    const rects = Array.from(render({ variant: 'plain' }).querySelectorAll('rect'));
    const height = (from: number): number => rects.slice(from, from + 3).reduce((sum, r) => sum + number(r, 'height'), 0);
    expect(height(0)).toBeCloseTo(200); // 242 without the lines of totals (20) and labels (22)
    expect(height(3)).toBeCloseTo(150);
    expect(rects.map((r) => number(r, 'width'))).toEqual(Array(6).fill(46));
  });

  it('is unchanged as a chart: axes, grid and no totals without showValues', () => {
    const el = render({});
    expect(el.querySelectorAll('.lc-stacked-bar-chart__axis')).toHaveLength(1); // the value baseline only (4.0)
    expect(el.querySelectorAll('.lc-stacked-bar-chart__grid').length).toBeGreaterThan(2);
    expect(texts(el, 'total')).toEqual([]);
    expect(el.querySelector('.lc-stacked-bar-chart__svg--plain, .lc-stacked-bar-chart__text--strong, .lc-stacked-bar-chart__legend-value')).toBeNull();
  });

  it('emphasizes one category and shows values in the legend', () => {
    const el = render({ variant: 'plain', emphasized: 1, legends: [{ label: 'Care', value: '48%' }, { label: 'Planning' }] });
    expect(Array.from(el.querySelectorAll('.lc-stacked-bar-chart__text--strong')).map((n) => n.textContent)).toEqual(['150', 'Nov']);
    expect(texts(el, 'legend-value')).toEqual(['48%']);
  });

  it('draws nothing wrong without values', () => {
    const rects = Array.from(render({ variant: 'plain', categories: [{ label: 'Dec', values: [0, 0] }] }).querySelectorAll('rect'));
    expect(rects.map((r) => number(r, 'height'))).toEqual([0, 0]);
  });
});
