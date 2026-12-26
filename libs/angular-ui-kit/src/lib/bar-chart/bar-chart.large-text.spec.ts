import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarChartComponent, BarChartItem } from './bar-chart.component';

/**
 * Since 4.1: the names under and the values over vertical columns when the text is
 * enlarged. The rules are in `chart-columns.spec.ts`; here is what the SVG makes of
 * them.
 */
describe('BarChartComponent with enlarged text', () => {
  const MONTHS = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
  const COSTS = [148, 162, 155, 171, 168, 159, 143, 151, 176, 182, 169, 1204];
  const YEAR: BarChartItem[] = MONTHS.map((label, i) => ({ label, value: COSTS[i] }));
  const DEPARTMENTS: BarChartItem[] = [
    { label: 'Planung', value: 148 },
    { label: 'Gewächshaus', value: 162 },
    { label: 'Dachbegrünung', value: 120 },
  ];

  let fixture: ComponentFixture<BarChartComponent>;
  const all = (selector: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector));
  const texts = (selector: string) => all(selector).map((el) => (el.textContent ?? '').trim());
  const at = (selector: string, name: string) => all(selector).map((el) => Number(el.getAttribute(name)));
  /** A chart `width` px wide whose tick labels are `px` px large (10 at 100 % text). */
  const render = (width: number, px: number, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(BarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    const inside = fixture.componentInstance as unknown as Record<'_containerWidth' | '_tickFontPx', { set(n: number): void }>;
    inside._containerWidth.set(width);
    fixture.detectChanges();
    inside._tickFontPx.set(px);
    fixture.detectChanges();
  };

  it('at 100 % text nothing moves: 40 and 10 px at the sides, 10 above, the names 14 px above the bottom', () => {
    render(328, 10, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label')).toEqual(['Planung', 'Gewächshaus', 'Dachbegrünung']);
    at('.lc-bar-chart__label', 'x').forEach((x, i) => expect(x).toBeCloseTo(40 + (278 / 3) * (i + 0.5), 5));
    expect(new Set(at('.lc-bar-chart__label', 'y'))).toEqual(new Set([186]));
    expect(Math.min(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(10);
    expect(at('.lc-bar-chart__axis', 'x2')).toEqual([318]);
    expect(texts('.lc-bar-chart__value')).toEqual(['148', '162', '120']);
  });

  it('at 200 % the values get room above the plot, and the names move down with their capitals', () => {
    render(1000, 20, { data: DEPARTMENTS });
    expect(Math.min(...at('.lc-bar-chart__grid-line', 'y1'))).toBeCloseTo(10 + 12.6, 5);
    expect(Math.max(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(170);
    expect(at('.lc-bar-chart__label', 'y')[0]).toBeCloseTo(186 + 7.9, 5);
  });

  it('smaller text moves nothing', () => {
    render(328, 7.5, { data: DEPARTMENTS });
    expect(Math.min(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(10);
    expect(at('.lc-bar-chart__label', 'y')[0]).toBe(186);
  });

  it('thin draws full month names in steps, and a value only over a named month', () => {
    render(296, 20, { data: YEAR, labelLayout: 'thin' });
    expect(texts('.lc-bar-chart__label')).toEqual(['Januar', 'Juni', 'November']);
    const named = at('.lc-bar-chart__label', 'x');
    const valued = at('.lc-bar-chart__value', 'x');
    expect(valued.length).toBeGreaterThan(0);
    for (const x of valued) expect(named).toContain(x);
    expect(all('.lc-bar-chart__bar')).toHaveLength(12);
  });

  it('axis shortens names to their column with enlarged text only', () => {
    render(312, 15, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label')).toEqual(['Planung', 'Gewäch…', 'Dachbe…']);
    render(180, 10, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label').slice(0, 2)).toEqual(['Planung', 'Gewächshaus']);
  });

  it('values that would overlap are left out at 100 % text too, and the name keeps every one', () => {
    render(328, 10, { data: YEAR.map((item) => ({ ...item, value: item.value * 1000 })), labelLayout: 'thin' });
    const shown = texts('.lc-bar-chart__value');
    expect(shown.length).toBeLessThan(12);
    expect(shown[0]).toBe('148000');
    const name = all('svg')[0].getAttribute('aria-label');
    for (const cost of COSTS) expect(name).toContain(String(cost * 1000));
    render(1248, 10, { data: YEAR.map((item) => ({ ...item, value: item.value * 1000 })) });
    expect(texts('.lc-bar-chart__value')).toHaveLength(12);
  });

  it('wrap keeps its plot, its names and its values', () => {
    render(296, 20, { data: DEPARTMENTS, labelLayout: 'wrap' });
    expect(texts('.lc-bar-chart__category-label')).toEqual(['Planung', 'Gewächshaus', 'Dachbegrünung']);
    expect(Math.min(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(10);
    expect(texts('.lc-bar-chart__value')).toHaveLength(3);
  });

  it('horizontal keeps its plot', () => {
    render(600, 20, { data: DEPARTMENTS, orientation: 'horizontal' });
    expect(at('.lc-bar-chart__axis', 'y2')).toEqual([170]);
    expect(texts('.lc-bar-chart__value')).toHaveLength(3);
  });
});
