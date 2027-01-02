import { ComponentFixture, TestBed } from '@angular/core/testing';
import { drawnWidth, labelWidth, valueWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { BarChartComponent, BarChartItem } from './bar-chart.component';

/**
 * Names that would touch under the columns at 100 % text (4.3.1). jsdom has no layout, so the
 * widths are the estimate of the kit; the drawn boxes are measured in the stories "Many Long Names".
 */
describe('BarChartComponent with crowded names at 100 % text', () => {
  let fixture: ComponentFixture<BarChartComponent>;

  const NAMES = [
    'Planning of courtyards', 'Green roofs, new build', 'Green roofs, repairs', 'Irrigation, new build', 'Irrigation, service', 'Lighting of courtyards',
    'Garden care in spring', 'Garden care in summer', 'Garden care in autumn', 'Machine service', 'Greenhouse heating', 'Storage and transport',
  ];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const bars = (names: readonly string[], item: (i: number) => Partial<BarChartItem> = (i) => ({ value: 40 + 5 * i })): BarChartItem[] =>
    names.map((label, i) => ({ label, value: 0, ...item(i) }));

  const draw = (width: number, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(BarChartComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.componentInstance['_containerWidth'].set(width);
    fixture.detectChanges();
  };
  const all = (selector: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector));
  const at = (selector: string, name: string) => all(selector).map((el) => Number(el.getAttribute(name)));

  /** The boxes of the centred texts: a line is as high above its baseline as its font, and a quarter of it below. */
  const texts = (part: 'label' | 'value', px: number, size: number) =>
    all(`.lc-bar-chart__${part}`).map((el) => {
      const text = Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
      const half = labelWidth(text, px) / 2;
      const [x, y] = ['x', 'y'].map((name) => Number(el.getAttribute(name)));
      return { text, start: x - half, end: x + half, top: y - size, bottom: y + size / 4, title: el.querySelector('title')?.textContent };
    });
  const names = () => texts('label', 11, 11);
  const values = () => texts('value', 13.8, 13);
  const touching = () => {
    const found = [...names(), ...values()].filter(({ text }) => text);
    return found.flatMap((a, i) =>
      found.slice(i + 1).filter((b) => b.start < a.end && b.end > a.start && b.top < a.bottom && b.bottom > a.top).map((b) => `${a.text} | ${b.text}`)
    );
  };

  it.each([300, 328, 700, 1200])('at %i px no two texts touch: plain, with targets and a legend, with negative values', (width) => {
    for (const data of [
      bars(NAMES),
      bars(NAMES, (i) => ({ value: 40 + 5 * i, target: 70 - i })),
      bars(NAMES, (i) => ({ value: (i % 3 ? 1 : -1) * 20 * (1 + (i % 4)) })),
      bars(NAMES, (i) => ({ value: (i % 3 ? 1 : -1) * 20 * (1 + (i % 4)), target: i % 2 ? 50 : -60 })),
    ]) {
      draw(width, { data, showLegend: true });
      expect(names().length).toBeGreaterThan(1);
      expect(touching()).toEqual([]);
    }
  });

  it('a cut name keeps its full text as a title, and the accessible name keeps every name', () => {
    draw(1000, { data: bars(NAMES) });
    const [first] = names();
    expect(first.text).toMatch(/^Plan.*…$/);
    expect(first.title).toBe('Planning of courtyards');
    const label = all('svg')[0].getAttribute('aria-label');
    for (const name of NAMES) expect(label).toContain(name);
  });

  it('where a cut name would have fewer than three letters, every n-th name is drawn whole', () => {
    draw(328, { data: bars(NAMES) });
    const drawn = names().map(({ text }) => text);
    expect(drawn.length).toBeLessThan(12);
    expect(drawn[0]).toBe('Planning of courtyards');
    expect(all('.lc-bar-chart__bar')).toHaveLength(12);
  });

  it('between the names stand as many values as have room, and every named column keeps its value', () => {
    const HOURS = [310, 480, 265, 390, 220, 145, 520, 610, 455, 180, 95, 240];
    const RESULTS = [42, 64, -18, 38, 12, -20, 55, 71, 33, -7, -12, 9];
    // The widths that the chart has in windows of 360, 420 and 480 px.
    for (const inputs of [{ data: bars(NAMES, (i) => ({ value: HOURS[i] })) }, { data: bars(NAMES, (i) => ({ value: HOURS[i] })), labelLayout: 'thin' }]) {
      const counts = [328, 388, 448].map((width) => {
        draw(width, inputs);
        expect(touching()).toEqual([]);
        const valued = at('.lc-bar-chart__value', 'x');
        for (const x of at('.lc-bar-chart__label', 'x')) expect(valued).toContain(x);
        return valued.length;
      });
      expect(counts).toEqual([7, 11, 12]);
    }
    draw(328, { data: bars(NAMES, (i) => ({ value: RESULTS[i], target: RESULTS[i] - 4 })) });
    expect(all('.lc-bar-chart__value')).toHaveLength(12);
  });

  it('two values at the same height never read as one number: an added one keeps the width of a space', () => {
    // The months of the story "Long Names At The Edges De": "171" and "168" stood 0.9 px apart at 360 px.
    const COSTS = [148, 162, 155, 171, 168, 159, 143, 151, 176, 182, 169, 1204];
    const YEAR = ['Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember', 'Januar'];
    let added = 0;
    for (let width = 288; width <= 448; width += 4) {
      draw(width, { data: COSTS.map((value, i) => ({ label: YEAR[i], value })), labelLayout: 'thin', showValues: true });
      const { valueStep } = fixture.componentInstance['columns']();
      const drawn = fixture.componentInstance['bars']().flatMap((bar, i) => {
        const x = fixture.componentInstance['valueMiddles']()[i];
        return x === null ? [] : [{ text: bar.valueText, x, y: bar.valueY, half: valueWidth(bar.valueText, 13.8) / 2, added: i % valueStep > 0 }];
      });
      added += drawn.filter((value) => value.added).length;
      for (const [i, one] of drawn.slice(1).entries()) {
        const before = drawn[i];
        const gap = one.x - one.half - before.x - before.half;
        const level = Math.abs(one.y - before.y) < 9.49;
        expect([width, before.text, one.text, gap > (level && (one.added || before.added) ? 3.899 : 0.999)]).toEqual([width, before.text, one.text, true]);
      }
    }
    expect(added).toBeGreaterThan(50);
  });

  it('a value with ones keeps clear of a higher bar beside it: a 1 is drawn as wide as any figure', () => {
    // The drawn width at 13 px, semibold, in Chromium, WebKit and Firefox.
    const DRAWN = { '1,111': 38.1, '2,777': 38.1 };
    const HEIGHTS = [1, 4, 1, 0.5];
    for (const [text, width] of Object.entries(DRAWN)) {
      const low = Number(text.replace(',', ''));
      for (const chart of [328, 344, 360, 376]) {
        draw(chart, { data: bars([...MONTHS, ...MONTHS], (i) => ({ value: low * HEIGHTS[i % 4] })), formatValue: (value: number) => value.toLocaleString('en-US') });
        const drawn = fixture.componentInstance['bars']();
        const placed = all('.lc-bar-chart__value').filter((el) => el.textContent?.trim() === text).map((el) => Number(el.getAttribute('x')));
        expect(placed.length).toBeGreaterThan(3);
        for (const x of placed) {
          const own = drawn.findIndex((bar) => Math.abs(bar.valueX - x) <= bar.width / 2);
          const beside = drawn.filter((bar, i) => i !== own && bar.value > low && bar.x < x + width / 2 && bar.x + bar.width > x - width / 2);
          expect([text, chart, own, beside.length]).toEqual([text, chart, own, 0]);
        }
      }
    }
  });

  it('the value under a bar at the end of the plot gets its own line over the names', () => {
    const data = bars(NAMES, (i) => ({ value: i % 2 ? 20 : -20 }));
    draw(1000, { data });
    expect(Math.min(...at('.lc-bar-chart__label', 'y')) - Math.max(...at('.lc-bar-chart__value', 'y'))).toBeGreaterThanOrEqual(14);
    expect(touching()).toEqual([]);
  });

  it('a tick label at the height of the first value gives way where they meet', () => {
    const ticks = () => all('.lc-bar-chart__grid-label').map((el) => el.textContent?.trim());
    // The value over the first, narrow column reaches the band of the ticks.
    draw(400, { data: bars(NAMES, () => ({ value: 56000 })) });
    expect(ticks()).toEqual(['0', '20000', '40000', '']);
    draw(400, { data: bars(MONTHS, () => ({ value: 56000 })) });
    expect(ticks()).toEqual(['0', '20000', '40000', '60000']);
  });

  it('the server draws the same: names that would touch in its 400 px give way', () => {
    fixture = TestBed.createComponent(BarChartComponent);
    fixture.componentRef.setInput('data', bars(NAMES));
    fixture.detectChanges();
    expect(all('svg')[0].getAttribute('viewBox')).toMatch(/^0 0 400 /);
    expect(touching()).toEqual([]);
  });

  describe('everything else is drawn as before', () => {
    it('a chart whose names have room: every name, the bands of its ticks, the names 14 px above the bottom', () => {
      // The lowest bar of the second chart ends 21 px above the end of the plot.
      for (const data of [bars(MONTHS), bars(MONTHS, (i) => ({ value: i % 2 ? 40 : -12 }))]) {
        draw(328, { data });
        expect(names().map(({ text }) => text)).toEqual(MONTHS);
        expect(at('.lc-bar-chart__axis', 'x1')).toEqual([40]);
        expect(Math.max(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(170);
        expect(new Set(at('.lc-bar-chart__label', 'y'))).toEqual(new Set([186]));
      }
    });

    it('names that come close without touching stay whole', () => {
      // Names of 63 px in columns of 64 px: thin keeps 4 px between them, axis doesn't need it.
      const data = bars(Array.from({ length: 6 }, () => 'Greenhouse'));
      const slot = drawnWidth('Greenhouse', 11) + 0.1;
      draw(50 + 6 * slot, { data });
      expect(names().map(({ text }) => text)).toEqual(data.map(({ label }) => label));
      draw(50 + 6 * slot, { data, labelLayout: 'thin' });
      expect(names().length).toBeLessThan(6);
    });

    it('horizontal bars and wrapped names have no such rule', () => {
      draw(328, { data: bars(NAMES), orientation: 'horizontal', height: 400 });
      expect(names()).toHaveLength(12);
      draw(328, { data: bars(NAMES, (i) => ({ value: i % 2 ? 20 : -20 })), labelLayout: 'wrap' });
      expect(all('.lc-bar-chart__category-label').map((el) => el.textContent)).toEqual(NAMES);
      expect(Math.max(...at('.lc-bar-chart__grid-line', 'y1'))).toBe(182);
    });

    it('a chart without names has nothing to shorten', () => {
      draw(328, { data: bars(NAMES), showLabels: false });
      expect(names()).toEqual([]);
      expect(at('.lc-bar-chart__axis', 'x1')).toEqual([40]);
    });
  });
});
