import { ComponentFixture, TestBed } from '@angular/core/testing';
import { labelWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { StackedBarChartComponent } from './stacked-bar-chart.component';

/**
 * Names and totals that would touch at 100 % text (4.3). jsdom has no layout, so the widths are the
 * estimate of the kit; the drawn boxes are measured in the stories "Many Long Names".
 */
describe('crowded columns at 100 % text', () => {
  let fixture: ComponentFixture<StackedBarChartComponent>;

  const NAMES = [
    'Planning of courtyards', 'Green roofs, new build', 'Green roofs, repairs', 'Irrigation, new build', 'Irrigation, service', 'Lighting of courtyards',
    'Garden care in spring', 'Garden care in summer', 'Garden care in autumn', 'Machine service', 'Greenhouse heating', 'Storage and transport',
  ];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const columns = (names: readonly string[], value: (i: number) => number) => names.map((label, i) => ({ label, values: [value(i), 20] }));

  const draw = (width: number, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(StackedBarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.componentInstance['_containerWidth'].set(width);
    fixture.detectChanges();
  };

  const texts = (part: 'label' | 'total', px: number) =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(`.lc-stacked-bar-chart__${part}`)).map((el) => {
      const text = Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
      const half = labelWidth(text, px) / 2;
      const x = Number(el.getAttribute('x'));
      return { text, start: x - half, end: x + half, y: Number(el.getAttribute('y')), title: el.querySelector('title')?.textContent };
    });
  const names = () => texts('label', 11);
  const totals = () => texts('total', 13.8);
  const touching = (found: ReturnType<typeof texts>, line: number) =>
    found.flatMap((a, i) => found.slice(i + 1).filter((b) => b.start < a.end && b.end > a.start && Math.abs(a.y - b.y) < line).map((b) => `${a.text} | ${b.text}`));

  it.each([300, 328, 600, 1200])('at %i px no two names and no two totals touch', (width) => {
    draw(width, { categories: columns(NAMES, (i) => 100000 + i), showValues: true });
    expect(names().length).toBeGreaterThan(1);
    expect(touching(names(), 13)).toEqual([]);
    expect(touching(totals(), 9.5)).toEqual([]);
  });

  it('a cut name keeps its full text as a title, and the accessible name keeps every total', () => {
    draw(1000, { categories: columns(NAMES, (i) => 10 + i), showValues: true });
    const [first] = names();
    expect(first.text).toMatch(/^Plan.*…$/);
    expect(first.title).toBe('Planning of courtyards');
    const label = (fixture.nativeElement as HTMLElement).querySelector('svg')?.getAttribute('aria-label');
    for (const name of NAMES) expect(label).toContain(name);
  });

  it('the emphasized column keeps its name and its total', () => {
    draw(328, { categories: columns(NAMES, () => 100000), showValues: true, emphasized: 7 });
    expect(names().some(({ text, title }) => (title ?? text) === NAMES[7])).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.lc-stacked-bar-chart__total.lc-stacked-bar-chart__text--strong')).toHaveLength(1);
  });

  it('totals that are wider than their columns stay as they are where the columns end at different heights', () => {
    draw(328, { categories: columns(MONTHS, (i) => (i % 2 ? 900000 : 300000)), showValues: true });
    expect(totals()).toHaveLength(6);
    expect(names().map(({ text }) => text)).toEqual(MONTHS);
  });

  it('a chart whose texts have room is drawn as before: every name, every total, the bands of its ticks', () => {
    draw(328, { categories: columns(MONTHS, (i) => 10 * i), showValues: true });
    expect(names().map(({ text }) => text)).toEqual(MONTHS);
    expect(totals()).toHaveLength(6);
    expect(fixture.componentInstance['columns']()).toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('.lc-stacked-bar-chart__axis')?.getAttribute('x1')).toBe('40');
  });

  it('horizontal bars have no such rule', () => {
    draw(328, { categories: columns(NAMES, () => 100000), showValues: true, orientation: 'horizontal', height: 400 });
    expect(fixture.componentInstance['columns']()).toBeNull();
    expect(totals()).toHaveLength(12);
  });
});
