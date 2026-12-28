import { TestBed } from '@angular/core/testing';
import { BarChartComponent, BarChartItem } from './bar-chart.component';

/** Since 4.2: the values stay inside the chart at 100 % text too, and a plot whose values fit keeps its numbers. */
describe('BarChartComponent: room for the values', () => {
  const render = (inputs: Record<string, unknown>, width = 328) => {
    const fixture = TestBed.createComponent(BarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth.set(width);
    fixture.detectChanges();
    return (selector: string, name: string) =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector)).map((el) => Number(el.getAttribute(name)));
  };
  const bars = (...values: number[]): BarChartItem[] => values.map((value, i) => ({ label: 'ABCDEF'[i], value }));
  const top = (inputs: Record<string, unknown>) => Math.min(...render(inputs)('.lc-bar-chart__grid-line', 'y1'));

  it('a bar at the end of the scale gets 16 px over it, one shortly below 12, and one in the middle the 10 px of before', () => {
    expect([bars(100, 40), bars(78, 30), bars(50, 162)].map((data) => top({ data }))).toEqual([16, 12, 10]);
  });

  it('nothing moves without values, and with a tick, whose plot starts lower already', () => {
    expect(top({ data: bars(100, 40), showValues: false })).toBe(10);
    expect(top({ data: [{ label: 'A', value: 100, target: 90 }, { label: 'B', value: 40, target: 60 }] })).toBe(18);
  });

  it('the figures of the highest value end inside the chart', () => {
    for (const data of [bars(100), bars(99, 1), bars(1, 0.8, 0.3), bars(20, -20)]) {
      const y = Math.min(...render({ data })('.lc-bar-chart__value', 'y'));
      expect(y - 0.73 * 13).toBeGreaterThanOrEqual(0);
    }
  });

  it('horizontal: a 1 is as wide as every other figure, so `141` gets the room of `888`', () => {
    const end = (valueText: string) =>
      Math.max(...render({ data: [{ label: 'A', value: 100, valueText }, { label: 'B', value: 40, valueText: '4' }], orientation: 'horizontal' })('.lc-bar-chart__grid-line', 'x1'));
    expect(end('1.411')).toBe(end('8.888'));
    expect(end('1.411')).toBeLessThan(end('4'));
  });
});
