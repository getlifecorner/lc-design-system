import { TestBed } from '@angular/core/testing';
import { WaterfallChartComponent, WaterfallItem } from './waterfall-chart.component';

const SHY = String.fromCharCode(0xad);

/** The nine causes of the story *Nine Causes*. */
const CAUSES: WaterfallItem[] = [
  { label: `Periodi${SHY}sierung`, value: 6000 },
  { label: `Verschie${SHY}bung`, value: 1200 },
  { label: `Unge${SHY}plant`, value: 25200 },
  { label: 'Nicht eingetreten', value: -2400 },
  { label: 'Preis', value: 2960 },
  { label: 'Menge', value: 1500 },
  { label: 'Einmalig', value: 3000 },
  { label: 'Nicht erklärt', value: 6370 },
  { label: 'Summe', value: 43830, type: 'total' },
];

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(WaterfallChartComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  // Since 4.2 a chart that has not measured itself carries both forms, so `width` stands for what it measured.
  (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth.set(Number(inputs['width'] ?? 600));
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const texts = (part: string) => [...host.querySelectorAll(`.lc-waterfall-chart__${part}`)].map((e) => e.textContent?.trim());
  return {
    host,
    rows: host.querySelector('.lc-waterfall-chart__rows'),
    columns: host.querySelector('svg.lc-waterfall-chart'),
    names: texts('name'),
    amounts: texts('amount'),
    bars: [...host.querySelectorAll('.lc-waterfall-chart__track .lc-waterfall-chart__bar')].map((b) => [b.getAttribute('x'), b.getAttribute('width')]),
    zero: [...host.querySelectorAll('.lc-waterfall-chart__zero')].map((l) => l.getAttribute('x1')),
  };
}

describe('lc-waterfall-chart as rows (4.0)', () => {
  it('nine causes on a phone: a row each, with the full name and the value, one image for assistive technology', () => {
    const { rows, columns, names, amounts } = render({ data: CAUSES, width: 328 });
    expect(columns).toBeNull();
    expect(rows?.getAttribute('role')).toBe('img');
    expect(rows?.getAttribute('aria-label')).toContain('Periodisierung +6000, Verschiebung +1200');
    expect(names).toEqual(['Periodisierung', 'Verschiebung', 'Ungeplant', 'Nicht eingetreten', 'Preis', 'Menge', 'Einmalig', 'Nicht erklärt', 'Summe']);
    expect(amounts).toEqual(['+6000', '+1200', '+25200', '-2400', '+2960', '+1500', '+3000', '+6370', '43830']);
  });

  it('keeps the columns while every name and value has room', () => {
    expect(render({ data: CAUSES, width: 1100 }).rows).toBeNull();
    const short = [{ label: 'Jan', value: 200, type: 'total' }, { label: 'Feb', value: 30 }, { label: 'Mar', value: -20 }, { label: 'Total', value: 210, type: 'total' }];
    expect(render({ data: short, width: 328 }).rows).toBeNull();
  });

  it('takes the rows for values that would touch, also with short names', () => {
    const data = [{ label: 'A', value: 1200000 }, { label: 'B', value: 10 }, { label: 'C', value: 20 }, { label: 'D', value: 1200030, type: 'total' }];
    expect(render({ data, width: 220 }).rows).not.toBeNull();
    expect(render({ data, width: 220, showValues: false }).rows).toBeNull();
  });

  // Until 4.1 asking for columns kept them at 328 px, with five pairs of amounts over each other.
  it('`layout` decides when it is set, columns as long as no two amounts touch', () => {
    expect(render({ data: CAUSES, width: 328, layout: 'columns' }).rows).not.toBeNull();
    expect(render({ data: CAUSES, width: 328, layout: 'columns', showValues: false }).rows).toBeNull();
    expect(render({ data: CAUSES, width: 564, layout: 'columns' }).rows).toBeNull();
    const { rows, amounts } = render({ data: CAUSES, width: 1100, layout: 'rows', showValues: false });
    expect(rows).not.toBeNull();
    expect(amounts).toEqual([]);
  });

  it('places every bar in percent of the row, from where the one before it ended', () => {
    const data = [{ label: 'Revenue', value: 400, type: 'total' }, { label: 'Costs', value: -100 }, { label: 'Other', value: 50 }, { label: 'Net', value: 350, type: 'total' }];
    const { bars, zero } = render({ data, layout: 'rows' });
    expect(bars).toEqual([['0%', '100%'], ['75%', '25%'], ['75%', '12.5%'], ['0%', '87.5%']]);
    expect(zero).toEqual([]);
  });

  it('marks zero where a level is below it, and keeps a small step visible', () => {
    const data = [{ label: 'A', value: 100 }, { label: 'B', value: -200 }, { label: 'C', value: 0.1 }];
    const { bars, zero } = render({ data, layout: 'rows' });
    expect(zero).toEqual(['50%', '50%', '50%']);
    expect(bars.slice(0, 2)).toEqual([['50%', '50%'], ['0%', '100%']]);
    expect(bars[2][1]).toBe('0.5%');
  });

  it('draws nothing without data', () => {
    const { rows, columns, names } = render({ data: [], layout: 'rows' });
    expect([!!rows, !!columns, names]).toEqual([true, false, []]);
    expect(rows?.getAttribute('aria-label')).toBe('Waterfall chart: no data');
  });
});
