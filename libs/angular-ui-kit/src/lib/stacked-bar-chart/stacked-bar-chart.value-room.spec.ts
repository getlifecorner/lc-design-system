import { TestBed } from '@angular/core/testing';
import { StackedBarChartComponent, type StackedBarCategory } from './stacked-bar-chart.component';

/** Since 4.2: names and totals stay inside the chart at 100 % text too. */
describe('StackedBarChartComponent: room for names and totals', () => {
  const render = (inputs: Record<string, unknown>, width = 328) => {
    const fixture = TestBed.createComponent(StackedBarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth.set(width);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const at = (host: HTMLElement, selector: string, name: string) => Array.from(host.querySelectorAll(selector)).map((el) => Number(el.getAttribute(name)));
  const teams = (...labels: string[]): StackedBarCategory[] => labels.map((label, i) => ({ label, values: [40 - i, 20, 40] }));

  it('horizontal: the plot starts after the widest name, 40 px for a short one', () => {
    expect(Math.min(...at(render({ categories: teams('Team 1', 'Team 2'), orientation: 'horizontal' }), 'rect', 'x'))).toBe(47);
    expect(Math.min(...at(render({ categories: teams('A', 'B'), orientation: 'horizontal' }), 'rect', 'x'))).toBe(40);
  });

  it('horizontal: a name over 40 % of the width ends in „…“ and has the whole one as its title', () => {
    const long = 'Gewächshausbewässerungsanlagen';
    const label = render({ categories: teams(long, 'B'), orientation: 'horizontal' }).querySelector('.lc-stacked-bar-chart__label') as Element;
    expect(label.querySelector('title')?.textContent).toBe(long);
    const drawn = Array.from(label.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
    expect(drawn).toMatch(/^Gew.*…$/);
  });

  it('vertical: a stack that ends at the top of the scale has 16 px over it for its total, one without totals 10', () => {
    const top = (inputs: Record<string, unknown>) => Math.min(...at(render({ categories: teams('A', 'B'), ...inputs }), 'rect', 'y'));
    expect(top({ showValues: true })).toBe(16);
    expect(top({ showValues: false })).toBe(10);
  });
});
