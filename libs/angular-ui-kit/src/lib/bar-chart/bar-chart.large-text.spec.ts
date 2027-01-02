import { ComponentFixture, TestBed } from '@angular/core/testing';
import { labelWidth } from '@lifecorner/angular-ui-kit/internal/chart';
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
  /** The drawn text: without the `<title>` that a cut name has. */
  const texts = (selector: string) => all(selector).map((el) => Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim());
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

  it('at 200 % the value below a negative bar stays clear of the bar and of the names', () => {
    // The lowest bar ends 4 px above the plot's end, and its plan moves the value further down.
    const RESULTS: BarChartItem[] = [
      { label: 'Q1', value: 24, target: 20 },
      { label: 'Q2', value: -18, target: -20 },
      { label: 'Q3', value: 6 },
      { label: 'Q4', value: -9 },
    ];
    for (const px of [10, 15, 20]) {
      render(296, px, { data: RESULTS });
      // Figures and capitals are 0.73 of their size high; the value has 1.3 and the name 1.1 times the tick's size.
      const figures = 0.727 * 1.3 * px;
      const capitals = 0.727 * 1.1 * px;
      const values = at('.lc-bar-chart__value', 'y');
      const zero = at('.lc-bar-chart__axis', 'y1')[0];
      const plan = at('.lc-bar-chart__target', 'y')[1] + 2;
      expect(values[1] - figures).toBeGreaterThan(plan + 2);
      expect(at('.lc-bar-chart__label', 'y')[1] - capitals - values[1]).toBeGreaterThan(5);
      const lines = at('.lc-bar-chart__grid-line', 'y1');
      const perUnit = (Math.max(...lines) - Math.min(...lines)) / 60;
      expect(values[3] - figures - (zero + 9 * perUnit)).toBeCloseTo(12 - 0.727 * 13, 0);
    }
  });

  it('a tick label at the height of the first value gives way with enlarged text only', () => {
    const YEAR_TO_DATE: BarChartItem[] = MONTHS.map((label, i) => ({ label: label[0], value: [47, 41, 45][i % 3], target: 50 }));
    render(260, 20, { data: YEAR_TO_DATE });
    expect(texts('.lc-bar-chart__value')[0]).toBe('47');
    expect(texts('.lc-bar-chart__grid-label')).toEqual(['0', '20', '40', '']);
    expect(all('.lc-bar-chart__grid-line')).toHaveLength(4);
    // Room beside the ticks, or a value at another height: every tick keeps its text.
    render(1000, 20, { data: YEAR_TO_DATE });
    expect(texts('.lc-bar-chart__grid-label')).toEqual(['0', '20', '40', '60']);
    render(260, 20, { data: YEAR_TO_DATE.map((item, i) => ({ label: item.label, value: [110, 90, 120][i % 3] })) });
    expect(texts('.lc-bar-chart__value')[0]).toBe('110');
    expect(texts('.lc-bar-chart__grid-label')).toEqual(['0', '50', '100', '150']);
    render(260, 10, { data: YEAR_TO_DATE });
    expect(texts('.lc-bar-chart__grid-label')).toEqual(['0', '20', '40', '60']);
    render(260, 20, { data: YEAR_TO_DATE, showValues: false });
    expect(texts('.lc-bar-chart__grid-label')).toEqual(['0', '20', '40', '60']);
  });

  it('smaller text moves nothing', () => {
    render(328, 7.5, { data: DEPARTMENTS });
    expect(Math.min(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(10);
    expect(at('.lc-bar-chart__label', 'y')[0]).toBe(186);
  });

  it('thin draws full month names in steps, and a value over a named month or where one has room between them', () => {
    render(296, 20, { data: YEAR, labelLayout: 'thin' });
    expect(texts('.lc-bar-chart__label')).toEqual(['Januar', 'Juni', 'November']);
    const named = at('.lc-bar-chart__label', 'x');
    const values = all('.lc-bar-chart__value').map((el) => ({ x: Number(el.getAttribute('x')), half: labelWidth(el.textContent ?? '', 27.6) / 2 }));
    expect(values.filter(({ x }) => named.includes(x))).toHaveLength(2);
    // Since 4.3.1 the value of October stands between those of June and November, the width of a space (0.3 of 26 px) from each.
    expect(values).toHaveLength(3);
    for (const [i, { x, half }] of values.slice(1).entries()) expect(x - half - (values[i].x + values[i].half)).toBeGreaterThan(7.79);
    expect(all('.lc-bar-chart__bar')).toHaveLength(12);
  });

  it('a value keeps clear of the bars and targets beside it, else it is left out', () => {
    // A bar of the next column is painted over a value that is wider than its own column.
    render(296, 20, { data: YEAR, labelLayout: 'thin' });
    expect(texts('.lc-bar-chart__value')).toEqual(['148', '159', '182']);
    expect(all('svg')[0].getAttribute('aria-label')).toContain('November 169');

    const PLAN: BarChartItem[] = [47, 48, 42, 45, 49, 44, 46, 52, 47, 43, 50, 49].map((value, i) => ({ label: MONTHS[i][0], value, target: 40 + ((i * 5) % 12) }));
    let moved = 0;
    for (const [width, px] of [
      [296, 15],
      [296, 20],
      [256, 20],
      [328, 10],
    ]) {
      for (const data of [PLAN, PLAN.map(({ label, value }) => ({ label, value }))]) {
        render(width, px, { data });
        const bars = fixture.componentInstance['bars']();
        const ticks = at('.lc-bar-chart__target', 'x').map((x, i) => {
          const [y, w] = [at('.lc-bar-chart__target', 'y')[i], at('.lc-bar-chart__target', 'width')[i]];
          return { x, y, width: w, height: 2 };
        });
        const drawn = all('.lc-bar-chart__value').map((el) => ({ text: (el.textContent ?? '').trim(), x: Number(el.getAttribute('x')), y: Number(el.getAttribute('y')) }));
        expect(drawn.length).toBeGreaterThan(1);
        for (const { text, x, y } of drawn) {
          const own = bars.findIndex((bar) => Math.abs(bar.valueX - x) <= bar.width / 2);
          expect(bars[own].valueText).toBe(text);
          moved += Number(Math.abs(bars[own].valueX - x) > 0.01);
          const half = (text.length * 0.6 * 1.3 * px) / 2;
          const others = [...bars, ...ticks].filter((_, i) => i % bars.length !== own);
          const covering = others.filter((s) => s.x < x + half && s.x + s.width > x - half && s.y < y && s.y + s.height > y - 0.727 * 1.3 * px);
          expect(px > 10 ? covering : []).toEqual([]);
          if (px === 10) expect(x).toBeCloseTo(bars[own].valueX, 5);
        }
      }
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('axis shortens names to their column with enlarged text, and where two would touch at 100 % (4.3.1)', () => {
    render(312, 15, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label')).toEqual(['Planung', 'Gewäch…', 'Dachbe…']);
    render(312, 10, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label')).toEqual(['Planung', 'Gewächshaus', 'Dachbegrünung']);
    // In 180 px the second name lay over the third one.
    render(180, 10, { data: DEPARTMENTS });
    expect(texts('.lc-bar-chart__label')).toEqual(['Plan…', 'Gew…', 'Dach…']);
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

  // Since 4.2; before, half of the figures stood on the bar.
  it('wrap: the value below a negative bar stays clear of it and inside the drawing', () => {
    const RESULTS: BarChartItem[] = [
      { label: 'Planung', value: 24 },
      { label: 'Gewächshaus', value: -20 },
      { label: 'Dachbegrünung', value: -9 },
    ];
    for (const px of [10, 15, 20]) {
      render(296, px, { data: RESULTS, labelLayout: 'wrap' });
      const bars = fixture.componentInstance['bars']();
      const values = at('.lc-bar-chart__value', 'y');
      for (const i of [1, 2]) expect(values[i] - 0.727 * 1.3 * px - (bars[i].y + bars[i].height)).toBeCloseTo(12 - 0.727 * 13, 0);
      // The lowest bar ends on the edge of the plot; the font's descent is a quarter of its size.
      expect(values[1] + 0.25 * 1.3 * px).toBeLessThanOrEqual(200);
      expect(Math.max(...at('.lc-bar-chart__grid-line', 'y1'))).toBeCloseTo(182 - 1.26 * (px - 10), 5);
    }
  });

  it('horizontal keeps its plot', () => {
    render(600, 20, { data: DEPARTMENTS, orientation: 'horizontal' });
    expect(at('.lc-bar-chart__axis', 'y2')).toEqual([170]);
    expect(texts('.lc-bar-chart__value')).toHaveLength(3);
  });

  // Since 4.2.
  it('horizontal: every bar has a line of text, so the chart is higher where `height` gives less', () => {
    const height = () => Number(all('svg')[0].getAttribute('height'));
    const YEAR_TOTAL = `Bar chart: ${YEAR.map(({ label, value }) => `${label} ${value}`).join(', ')}`;
    for (const [px, high] of [
      [10, 200],
      [20, 415],
    ]) {
      render(296, px, { data: YEAR, orientation: 'horizontal' });
      expect(height()).toBe(high);
      expect(all('svg')[0].getAttribute('viewBox')).toBe(`0 0 296 ${high}`);
      // Every name has its row; a long one is cut at 40 % of the chart.
      expect(texts('.lc-bar-chart__label').map((name) => name.slice(0, 3))).toEqual(MONTHS.map((name) => name.slice(0, 3)));
      expect(texts('.lc-bar-chart__value')).toEqual(COSTS.map(String));
      expect(all('svg')[0].getAttribute('aria-label')).toBe(YEAR_TOTAL);
    }
    // A line of the values, whose text is 1.3 times as large as the tick labels.
    const rows = at('.lc-bar-chart__value', 'y');
    rows.slice(1).forEach((y, i) => expect(y - rows[i]).toBeGreaterThanOrEqual(1.2 * 1.3 * 20 - 0.01));
    // Names alone need less, a chart that is high enough stays, and so does a vertical one.
    render(296, 20, { data: YEAR, orientation: 'horizontal', showValues: false });
    expect(height()).toBe(357);
    render(296, 20, { data: YEAR, orientation: 'horizontal', height: 500 });
    expect(height()).toBe(500);
    render(296, 20, { data: YEAR });
    expect(height()).toBe(200);
  });

  it('horizontal: the tick labels stay as far below the axis as at 100 % text', () => {
    // Their figures are 0.727 of their size high.
    const clear = (px: number) => {
      render(600, px, { data: DEPARTMENTS, orientation: 'horizontal' });
      return at('.lc-bar-chart__grid-label', 'y')[0] - 0.727 * px - at('.lc-bar-chart__axis', 'y2')[0];
    };
    expect(clear(10)).toBeCloseTo(4.7, 1);
    expect(at('.lc-bar-chart__grid-label', 'y')[0]).toBe(182);
    for (const px of [12, 15, 20]) expect(clear(px)).toBeGreaterThanOrEqual(4.7);
    // Their descenders still end inside the chart.
    expect(at('.lc-bar-chart__grid-label', 'y')[0] + 0.25 * 20).toBeLessThan(200);
  });

  // Since 4.2.
  it.each([
    ['columns', { data: [{ label: 'Öffentlichkeitsarbeit', value: 148 }, { label: 'IT', value: 62 }, { label: 'Softwareentwicklung', value: 120 }] }, 260],
    ['rows', { orientation: 'horizontal', data: [{ label: 'Öffentlichkeitsarbeit', value: 148 }, { label: 'IT', value: 62 }] }, 260],
  ])('a cut name of the %s has the whole one as its title', (_, inputs, width) => {
    const whole = inputs.data.map((item) => item.label);
    const titles = () => all('.lc-bar-chart__label').map((el) => el.querySelector('title')?.textContent ?? null);
    render(width, 20, inputs);
    const drawn = texts('.lc-bar-chart__label');
    expect(drawn.some((name) => name.endsWith('…'))).toBe(true);
    expect(titles()).toEqual(drawn.map((name) => (name.endsWith('…') ? whole.find((label) => label.startsWith(name.slice(0, 3))) : null)));
    render(1500, 20, inputs);
    expect(texts('.lc-bar-chart__label')).toEqual(whole);
    expect(titles()).toEqual(whole.map(() => null));
  });

  it('an ellipsis alone is not drawn (4.2)', () => {
    for (const width of [120, 90, 70, 60]) {
      render(width, 20, { data: DEPARTMENTS, showValues: false });
      for (const name of texts('.lc-bar-chart__label')) expect(name).toMatch(/[\p{L}\p{N}]/u);
    }
  });
});
