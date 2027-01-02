import { ComponentFixture, TestBed } from '@angular/core/testing';
import { labelWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { BarChartComponent, BarChartItem } from './bar-chart.component';

/**
 * The value under a negative bar and the names under the chart (4.3.1): where the two would meet,
 * the value gets a line of its own. A line of text is 0.95 of its font high above its baseline
 * and 0.2 below it; jsdom has no layout, so the widths are the estimate of the kit.
 */
describe('BarChartComponent, values of negative bars and names', () => {
  let fixture: ComponentFixture<BarChartComponent>;
  const all = (selector: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector));
  const at = (selector: string, name: string) => all(selector).map((el) => Number(el.getAttribute(name)));

  /** A chart `width` px wide whose tick labels are `px` px large (10 at 100 % text). */
  const draw = (width: number, px: number, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(BarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.componentInstance['_containerWidth'].set(width);
    fixture.detectChanges();
    fixture.componentInstance['_tickFontPx'].set(px);
    fixture.detectChanges();
  };
  const boxes = (part: 'label' | 'value', px: number, size: number) =>
    all(`.lc-bar-chart__${part}`).map((el) => {
      const text = Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
      const half = labelWidth(text, px) / 2;
      const [x, y] = ['x', 'y'].map((name) => Number(el.getAttribute(name)));
      return { text, start: x - half, end: x + half, top: y - 0.95 * size, bottom: y + 0.2 * size };
    });
  /** The pairs of a name and a value that stand on each other. */
  const meeting = (px: number) =>
    boxes('value', 1.38 * px, 1.3 * px).flatMap((value) =>
      boxes('label', 1.1 * px, 1.1 * px)
        .filter((name) => name.text && value.text && value.start < name.end && value.end > name.start && value.bottom > name.top + 1e-6)
        .map((name) => `${value.text} | ${name.text}`)
    );
  const plotEnd = () => Math.max(...at('.lc-bar-chart__grid-line', 'y1'));

  const bars = (values: readonly number[], names: readonly string[], targets: readonly (number | undefined)[] = []): BarChartItem[] =>
    values.map((value, i) => ({ value, label: names[i % names.length], target: targets[i] }));
  const ROOF = ['Plan', 'Roof', 'Care', 'Water', 'Heat', 'Store'];

  it.each([
    ['six services', [42, 64, -25, 38, 12, 9], ROOF],
    ['a value that is the lowest tick', [420, -500, 310], ['Planung', 'Dachpflege', 'Gärten']],
    ['four months', [1200, -2000, 800, -1999], ['Jan', 'Feb', 'Mär', 'Apr']],
  ])('%s: the value stood on the name, now 12 px higher', (_, values, names) => {
    draw(328, 10, { data: bars(values, names) });
    expect(meeting(10)).toEqual([]);
    expect(plotEnd()).toBe(158);
    expect(new Set(at('.lc-bar-chart__label', 'y'))).toEqual(new Set([186]));
  });

  it('a chart in which the two do not meet is drawn as before', () => {
    // The value under the lowest bar ends just above its name.
    draw(328, 10, { data: bars([42, 64, -12.2, 38], ROOF) });
    expect(meeting(10)).toEqual([]);
    expect(plotEnd()).toBe(170);
    // Nothing to meet: no name under the chart, none under this bar, or no values.
    for (const inputs of [
      { data: bars([42, -20, 64], ROOF), showLabels: false },
      { data: bars([42, -20, 64], ['Plan', '', 'Care']) },
      { data: bars([42, -20, 64], ROOF), showValues: false },
      { data: [{ value: 42, label: 'Plan' }, { value: -20, label: 'Roof', valueText: '' }] },
    ]) {
      draw(328, 10, inputs);
      expect(plotEnd()).toBe(170);
    }
  });

  it('a value between the names is left out where it would stand on one of them', () => {
    const NAMES = ['Planning of courtyards', 'Green roofs, new build', 'Green roofs, repairs', 'Irrigation, new build', 'Irrigation, service', 'Lighting of courtyards'];
    const values = [30, -20, 42, 38, 12, 40, 55, -20, 33, 35, 31, 9];
    draw(328, 10, { data: bars(values, NAMES) });
    const drawn = boxes('value', 13.8, 13).map(({ text }) => text);
    // The plot has no line for them, as the columns with a name end above it.
    expect(plotEnd()).toBe(170);
    expect(drawn).not.toContain('-20');
    expect(drawn).toHaveLength(10);
    expect(meeting(10)).toEqual([]);
    expect(all('svg')[0].getAttribute('aria-label')).toContain('-20');
  });

  it('nowhere a value on a name: 100, 150 and 200 % text, with and without targets, in every layout of one line', () => {
    const LONG = ['Planung der Außenanlagen', 'Dachpflege', 'Gärten', 'Öffentlichkeitsarbeit'];
    // A fixed row of numbers, so a failure can be repeated.
    let seed = 7;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let round = 0; round < 240; round++) {
      const count = 2 + Math.floor(next() * 11);
      const unit = [1, 100, 10000][round % 3];
      const values = Array.from({ length: count }, () => Math.round((next() * 100 - 50) * unit));
      const targets = values.map((value) => (round % 2 && next() > 0.3 ? Math.round(value + (next() * 30 - 15) * unit) : undefined));
      const width = 240 + Math.floor(next() * 500);
      const px = [10, 15, 20][round % 3];
      const labelLayout = round % 4 ? 'axis' : 'thin';
      draw(width, px, { data: bars(values, round % 5 ? ROOF : LONG, targets), labelLayout });
      expect({ round, width, px, meeting: meeting(px) }).toEqual({ round, width, px, meeting: [] });
    }
  });
});
