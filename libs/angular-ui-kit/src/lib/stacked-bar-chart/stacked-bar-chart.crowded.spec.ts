import { ComponentFixture, TestBed } from '@angular/core/testing';
import { figuresWidth, labelWidth } from '@lifecorner/angular-ui-kit/internal/chart';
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

/**
 * A total that ends under a higher column beside it (4.3.1), in a chart whose names and totals don't touch
 * each other. The widths are those of the figures, which a browser draws up to 1 % narrower.
 */
describe('totals beside a higher column at 100 % text', () => {
  let fixture: ComponentFixture<StackedBarChartComponent>;

  const YEAR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const COSTS = [14500, 25500, 34000, 44500, 36500, 48000, 58000, 45500, 54500, 33000, 24000, 12500];
  const columns = (totals: readonly number[]) => totals.map((total, i) => ({ label: YEAR[i], values: [0.6 * total, 0.4 * total] }));

  const draw = (width: number, inputs: Record<string, unknown>) => {
    fixture = TestBed.createComponent(StackedBarChartComponent);
    for (const [name, value] of Object.entries({ showValues: true, height: 240, ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.componentInstance['_containerWidth'].set(width);
    fixture.detectChanges();
  };
  const host = () => fixture.nativeElement as HTMLElement;
  const ticks = () => Array.from(host().querySelectorAll('.lc-stacked-bar-chart__grid-label')).map((el) => el.textContent?.trim());

  /** Every column with the place of its total, and where the total would stand over the middle of the column. */
  const totals = () =>
    fixture.componentInstance['stacks']().map(({ segments, totalText, totalPos, showTotal, strong }) => {
      const { x, w } = segments[0];
      const top = Math.min(...segments.map((segment) => segment.y));
      const half = figuresWidth(totalText, 13.8) / 2;
      return { text: totalText, drawn: showTotal, strong, x: totalPos.x, y: totalPos.y, middle: x + w / 2, half, left: x, right: x + w, top };
    });
  type Total = ReturnType<typeof totals>[number];
  /** Whether a total with its middle at `x` and its baseline at `y` reaches into a column beside its own. */
  const covered = (total: Total, x: number, y: number, all: readonly Total[]) =>
    all.some((other) => other !== total && other.left < x + total.half && other.right > x - total.half && other.top < y);
  const wouldBeCovered = (total: Total, all: readonly Total[]) => covered(total, total.middle, total.top - 6, all);

  it.each([
    ['axes', 328], ['axes', 388], ['axes', 436], ['plain', 300], ['plain', 328], ['plain', 388],
  ])('%s, %i px: a covered total moves aside or goes, every other one keeps its place', (variant, width) => {
    draw(width, { categories: columns(COSTS), variant });
    const all = totals();
    const hit = all.filter((total) => wouldBeCovered(total, all));
    expect(fixture.componentInstance['columns']()).toBeNull();
    expect(hit.length).toBeGreaterThan(2);
    for (const total of all) {
      if (!hit.includes(total)) expect([total.text, total.drawn, total.x, total.y]).toEqual([total.text, true, total.middle, total.top - 6]);
      else if (total.drawn) {
        expect(Math.abs(total.x - total.middle)).toBeGreaterThan(0);
        expect(Math.abs(total.x - total.middle)).toBeLessThanOrEqual((total.right - total.left) / 2);
        expect([total.text, total.y, covered(total, total.x, total.y, all)]).toEqual([total.text, total.top - 6, false]);
      }
    }
    // No two of them touch, and the accessible name has them all.
    const drawn = all.filter((total) => total.drawn);
    for (const [i, one] of drawn.entries()) {
      for (const other of drawn.slice(i + 1)) expect(Math.abs(one.x - other.x) >= one.half + other.half || Math.abs(one.y - other.y) > 9.49).toBe(true);
    }
    for (const total of COSTS) expect(host().querySelector('svg')?.getAttribute('aria-label')).toContain(String(total));
  });

  it('some are moved and some are left out', () => {
    draw(388, { categories: columns(COSTS) });
    const all = totals();
    const hit = all.filter((total) => wouldBeCovered(total, all));
    expect(hit.filter((total) => total.drawn).length).toBeGreaterThan(0);
    expect(hit.filter((total) => !total.drawn).length).toBeGreaterThan(0);
  });

  it('the emphasized total always stays: covered, it rises over the column beside it', () => {
    COSTS.forEach((cost, emphasized) => {
      draw(328, { categories: columns(COSTS), emphasized });
      const all = totals();
      const own = all[emphasized];
      expect([own.text, own.drawn, own.strong]).toEqual([String(cost), true, true]);
      expect([own.text, covered(own, own.x, own.y, all)]).toEqual([own.text, false]);
      for (const other of all) {
        if (other === own || !other.drawn) continue;
        expect([own.text, other.text, Math.abs(own.x - other.x) >= own.half + other.half || Math.abs(own.y - other.y) > 9.49]).toEqual([own.text, other.text, true]);
      }
    });
    draw(328, { categories: columns(COSTS), emphasized: 10 });
    // Over the column of October, and not over the total of September, which stands far above it.
    const [september, october, november] = totals().slice(8);
    expect(november.y).toBe(october.top - 6);
    expect(november.y).toBeGreaterThan(september.y + 50);
    // The totals that stood stay as they are without an emphasized one.
    const before = totals().map((total) => [total.text, wouldBeCovered(total, totals()), total.x, total.y]).filter(([, hit]) => !hit);
    draw(328, { categories: columns(COSTS) });
    expect(totals().map((total) => [total.text, wouldBeCovered(total, totals()), total.x, total.y]).filter(([, hit]) => !hit)).toEqual(before);
  });

  /** The top of the figures of a total: they are 9.49 px high at 100 % text. */
  const inkTop = (total: Total) => total.y - 9.49;
  const plot = () => fixture.componentInstance['plot']();

  it.each([
    ['axes', 328, 'chart'], ['axes', 388, 'chart'], ['plain', 300, 'plain'], ['plain', 328, 'plain'],
  ])('%s, %i px: the emphasized total stays inside at the top, and the plot starts lower only for that', (_, width, variant) => {
    draw(width, { categories: columns(COSTS), variant });
    const free = plot();
    let lower = 0;
    COSTS.forEach((cost, emphasized) => {
      draw(width, { categories: columns(COSTS), variant, emphasized });
      const all = totals();
      const own = all[emphasized];
      const { x, y, w, h } = plot();
      expect([own.text, own.drawn]).toEqual([String(cost), true]);
      expect([own.text, inkTop(own) >= 0.999]).toEqual([own.text, true]);
      // The floor, the sides and the height of the drawing stay.
      expect([x, w, Math.round(1000 * (y + h))]).toEqual([free.x, free.w, Math.round(1000 * (free.y + free.h))]);
      expect(host().querySelector('svg')?.getAttribute('viewBox')).toBe(`0 0 ${width} 240`);
      expect(all.filter((total) => total.drawn && covered(total, total.x, total.y, all)).map(({ text }) => text)).toEqual([]);
      if (y === free.y) return;
      lower++;
      expect(y - free.y).toBeGreaterThan(0);
      // It rises over a total that stands, and no more room is made than it needs.
      expect(own.y).toBeLessThan(own.top - 6);
      expect(inkTop(own)).toBeLessThan(2.5);
    });
    // August and May stand beside July and June: each of these charts has at least one such column.
    expect(lower).toBeGreaterThan(0);
    expect(lower).toBeLessThan(6);
  });

  it('the plot makes no room for a total that is not drawn or rises over the columns alone', () => {
    for (const inputs of [
      { showValues: false }, { emphasized: -1 }, { emphasized: 12 }, { emphasized: undefined }, { orientation: 'horizontal' },
      // Names that touch: the other totals give way, so the bold one is no higher than the highest of them.
      { categories: columns(COSTS).map((category) => ({ ...category, label: `${category.label} of the year` })) },
    ]) {
      draw(328, { categories: columns(COSTS), emphasized: 7, ...inputs });
      expect([inputs, fixture.componentInstance['room']()]).toEqual([inputs, 0]);
    }
  });

  it('random charts from 100 to 320 px high: the risen total is inside, and a plot is left', () => {
    let seed = 11;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    draw(328, { categories: columns(COSTS) });
    let made = 0;
    for (let round = 0; round < 6000; round++) {
      const least = next();
      const count = 5 + Math.floor(next() * 9);
      const emphasized = Math.floor(next() * count);
      const height = 100 + 20 * Math.floor(next() * 12);
      const categories = Array.from({ length: count }, (_, i) => ({ label: YEAR[i % 12], values: [Math.round(99999 * (least + (1 - least) * next()))] }));
      for (const [name, value] of Object.entries({ categories, emphasized, height, variant: round % 2 ? 'plain' : 'chart' })) fixture.componentRef.setInput(name, value);
      fixture.componentInstance['_containerWidth'].set(240 + Math.floor(next() * 300));
      if (!fixture.componentInstance['room']()) continue;
      made++;
      const own = totals()[emphasized];
      expect(inkTop(own)).toBeGreaterThan(0.999);
      expect(plot().h).toBeGreaterThan(30);
    }
    expect(made).toBeGreaterThan(15);
  });

  it('a tick label gives way where a total had to move onto it', () => {
    draw(328, { categories: columns(COSTS) });
    expect(ticks()).toEqual(['0', '', '40000', '60000']);
    draw(900, { categories: columns(COSTS) });
    expect(ticks()).toEqual(['0', '20000', '40000', '60000']);
  });

  it('a chart without a covered total is drawn as before', () => {
    for (const [width, totalsOf] of [
      // Each total stands over its column; those of the narrow chart end beside lower columns or have the room of their own.
      [900, COSTS], [328, COSTS.map((cost) => cost / 1000)], [328, COSTS.slice(0, 6)],
    ] as const) {
      draw(width, { categories: columns(totalsOf) });
      for (const total of totals()) expect([total.text, total.drawn, total.x, total.y]).toEqual([total.text, true, total.middle, total.top - 6]);
    }
  });

  it('the server makes the same room for the emphasized total', () => {
    const places = () => [plot(), ...totals().map(({ text, drawn, x, y }) => [text, drawn, x, y])];
    draw(400, { categories: columns(COSTS), emphasized: 7 });
    const browser = places();
    expect(fixture.componentInstance['room']()).toBeGreaterThan(0);
    fixture = TestBed.createComponent(StackedBarChartComponent);
    for (const [name, value] of Object.entries({ showValues: true, height: 240, categories: columns(COSTS), emphasized: 7 })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    expect(places()).toEqual(browser);
  });

  it('the server leaves out the same', () => {
    draw(400, { categories: columns(COSTS) });
    const places = () => totals().map(({ text, drawn, x, y }) => [text, drawn, x, y]);
    const browser = places();
    fixture = TestBed.createComponent(StackedBarChartComponent);
    for (const [name, value] of Object.entries({ showValues: true, height: 240, categories: columns(COSTS) })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    expect(host().querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 400 240');
    expect(places()).toEqual(browser);
    expect(places().some(([, drawn]) => !drawn)).toBe(true);
  });

  it('a total with ones has the room of its figures, which all have one width', () => {
    // The hours of the story "Many Long Names": "1,110" ended under the column after it.
    const values = [310, 480, 265, 390, 220, 145, 520, 610, 455, 180, 95, 240].map((hours) => 1111 * Math.round(hours / 100));
    for (const width of [328, 388, 448]) {
      draw(width, { categories: values.map((value, i) => ({ label: YEAR[i], values: [value] })) });
      const all = totals();
      expect(all.filter((total) => total.drawn && covered(total, total.x, total.y, all)).map((total) => total.text)).toEqual([]);
    }
  });
});
