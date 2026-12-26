import { ColumnChart, ColumnShape, ColumnValue, layoutColumns, placeValues } from './chart-columns';
import { labelWidth } from './chart-text';

/** Since 4.1: names and values of vertical columns stay inside the chart and apart. */
describe('layoutColumns', () => {
  const MONTHS = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
  const SHORT = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const DEPARTMENTS = ['Planung', 'Gewächshaus', 'Dachbegrünung'];
  const COSTS = [148, 162, 155, 171, 168, 159, 143, 151, 176, 182, 169, 1204].map(String);

  /** The bar chart's options at a tick size of `px`. */
  const chart = (width: number, px: number, part: Partial<ColumnChart>): ColumnChart => ({
    width,
    names: MONTHS,
    values: MONTHS.map(() => ''),
    namePx: px * 1.1,
    valuePx: px * 1.38,
    left: 40,
    right: 10,
    most: width * 0.4,
    crowded: 'thin',
    ...part,
  });

  /** Start, end and text of every drawn name or value, by the kit's own estimate. */
  const boxes = (options: ColumnChart, of: 'names' | 'values') => {
    const { left, right, names, nameStep, valueStep } = layoutColumns(options);
    const slot = (options.width - left - right) / options.names.length;
    const [texts, step, px] = of === 'names' ? [names, nameStep, options.namePx] : [options.values, valueStep, options.valuePx];
    return texts.flatMap((text, i) => {
      if (i % step || !text) return [];
      const centre = left + (i + 0.5) * slot;
      const half = labelWidth(text, px) / 2;
      return [{ text, start: centre - half, end: centre + half }];
    });
  };
  const gaps = (list: { start: number; end: number }[]) => list.slice(1).map((box, i) => box.start - list[i].end);
  const drawn = (options: ColumnChart) => boxes(options, 'names').map((box) => box.text);

  it('keeps the bands and draws everything while names and values fit', () => {
    const layout = layoutColumns(chart(900, 10, { names: SHORT, values: COSTS }));
    expect(layout).toEqual({ left: 40, right: 10, names: SHORT, nameStep: 1, valueStep: 1 });
  });

  it('no columns: the bands as given', () => {
    expect(layoutColumns(chart(328, 10, { names: [], values: [] }))).toEqual({ left: 40, right: 10, names: [], nameStep: 1, valueStep: 1 });
  });

  it.each([
    [328, 10, ['Januar', 'April', 'Juli', 'Oktober']],
    [296, 20, ['Januar', 'Juni', 'November']],
    [256, 20, ['Januar', 'Juli']],
  ])('thins full month names in %i px at a tick size of %i px', (width, px, names) => {
    expect(drawn(chart(width, px, {}))).toEqual(names);
  });

  it.each([328, 312, 296, 256])('every drawn name ends inside %i px, 4 px from the next, at every text size', (width) => {
    for (const px of [10, 15, 20]) {
      for (const names of [MONTHS, SHORT, SHORT.map((month) => `${month} 2026`), DEPARTMENTS]) {
        for (const crowded of ['thin', 'shorten'] as const) {
          const list = boxes(chart(width, px, { names, values: names.map(() => ''), crowded }), 'names');
          expect(list.length).toBeGreaterThan(0);
          expect(Math.min(...list.map((box) => box.start))).toBeGreaterThanOrEqual(-0.5);
          expect(Math.max(...list.map((box) => box.end))).toBeLessThanOrEqual(width + 0.5);
          expect(Math.min(...gaps(list), 4)).toBeGreaterThan(3.99);
        }
      }
    }
  });

  it('the bands grow for the first and the last name, and only as far as they need', () => {
    const wide = layoutColumns(chart(300, 10, { names: ['Softwareentwicklung', 'IT', 'Öffentlichkeitsarbeit'], values: ['', '', ''], crowded: 'keep' }));
    expect(wide.left).toBeGreaterThanOrEqual(40);
    expect(wide.right).toBeGreaterThan(10);
    const last = boxes(chart(300, 10, { names: ['Softwareentwicklung', 'IT', 'Öffentlichkeitsarbeit'], values: ['', '', ''], crowded: 'keep' }), 'names')[2];
    expect(last.end).toBeLessThanOrEqual(300.5);
    expect(last.end).toBeGreaterThan(297);
  });

  it('shortens to the column while every name keeps three letters, else thins', () => {
    expect(drawn(chart(312, 15, { names: DEPARTMENTS, values: ['', '', ''], crowded: 'shorten' }))).toEqual(['Planung', 'Gewäch…', 'Dachbe…']);
    expect(layoutColumns(chart(312, 15, { names: DEPARTMENTS, values: ['', '', ''], crowded: 'shorten' }))).toMatchObject({ left: 40, right: 10, nameStep: 1 });
    expect(drawn(chart(296, 20, { names: SHORT, crowded: 'shorten' }))).toEqual(drawn(chart(296, 20, { names: SHORT, crowded: 'thin' })));
    expect(drawn(chart(296, 20, { names: SHORT, crowded: 'shorten' })).length).toBeLessThan(12);
  });

  it('keep draws crowded names in full', () => {
    expect(layoutColumns(chart(328, 10, { crowded: 'keep' }))).toMatchObject({ names: MONTHS, nameStep: 1 });
  });

  it('a name without room even so ends in an ellipsis inside the chart, and the columns keep a width', () => {
    const names = ['Öffentlichkeitsarbeit und Kundenbetreuung', 'Softwareentwicklung und Betrieb der Anlagen'];
    const options = chart(256, 20, { names, values: ['', ''], crowded: 'keep' });
    const { left, right } = layoutColumns(options);
    expect(Math.max(left, right)).toBeLessThanOrEqual(256 * 0.4);
    for (const box of boxes(options, 'names')) {
      expect(box.text).toMatch(/…$/);
      expect(box.start).toBeGreaterThanOrEqual(-0.5);
      expect(box.end).toBeLessThanOrEqual(256.5);
    }
    // A start band that the ticks need is never cut, and the end band leaves half of the rest.
    const ticks = layoutColumns(chart(220, 20, { left: 190, names: DEPARTMENTS, values: ['', '', ''], crowded: 'keep' }));
    expect(ticks.left).toBe(190);
    expect(220 - ticks.left - ticks.right).toBeGreaterThanOrEqual(15);
  });

  it('draws every value while they stand 1 px apart, else in steps over named columns', () => {
    for (const [width, px] of [[328, 10], [312, 15], [296, 20], [256, 20]]) {
      for (const names of [MONTHS, SHORT, MONTHS.map((month) => month[0]), MONTHS.map(() => '')]) {
        const options = chart(width, px, { names, values: COSTS });
        const { nameStep, valueStep } = layoutColumns(options);
        expect(valueStep === 1 || valueStep % nameStep === 0).toBe(true);
        expect(Math.min(...gaps(boxes(options, 'values')), 1)).toBeGreaterThan(0.99);
      }
    }
    expect(layoutColumns(chart(328, 10, { names: SHORT, values: SHORT.map(() => '42') })).valueStep).toBe(1);
    expect(layoutColumns(chart(312, 15, { names: SHORT, values: SHORT.map(() => '42') }))).toMatchObject({ nameStep: 2, valueStep: 2 });
  });

  it('an empty value takes no room', () => {
    const everyOther = COSTS.map((cost, i) => (i % 2 ? '' : cost));
    expect(layoutColumns(chart(328, 15, { names: SHORT.map(() => ''), values: COSTS })).valueStep).toBeGreaterThan(1);
    expect(layoutColumns(chart(328, 15, { names: SHORT.map(() => ''), values: everyOther })).valueStep).toBe(1);
  });
});

/** Since 4.1: a value over its column keeps clear of what the columns beside it paint. */
describe('placeValues', () => {
  /** Columns of 20 px with bars of 14 px; the values are 30 px wide and stand at 40 to 60 px. */
  const value = (column: number, part: Partial<ColumnValue> = {}): ColumnValue => ({
    middle: 20 * column + 10,
    half: 15,
    top: 40,
    bottom: 60,
    reach: 7,
    ...part,
  });
  const bar = (column: number, top: number, bottom = 200): ColumnShape => ({ column, start: 20 * column + 3, end: 20 * column + 17, top, bottom });

  it('a value stays over the middle of its bar while nothing beside it is as high', () => {
    expect(placeValues([null, value(1), null], [bar(0, 60), bar(1, 66), bar(2, 80)], 60)).toEqual([null, 30, null]);
  });

  it('its own bar and its own target never move it', () => {
    expect(placeValues([null, value(1), null], [bar(1, 50), bar(1, 45, 47)], 60)).toEqual([null, 30, null]);
  });

  it('moves aside until it is 1 px clear of a higher bar or a target, on either side', () => {
    // The next bar starts at 43, the one before ends at 17: the value (15 to 45 px) moves by 3 px.
    expect(placeValues([null, value(1), null], [bar(2, 30)], 60)).toEqual([null, 27, null]);
    expect(placeValues([null, value(1), null], [bar(0, 58, 59)], 60)).toEqual([null, 33, null]);
  });

  it('is left out where it would leave its bar, or has no room between two', () => {
    expect(placeValues([null, value(1, { half: 20 }), null], [bar(2, 30)], 60)).toEqual([null, null, null]);
    expect(placeValues([null, value(1), null], [bar(0, 30), bar(2, 30)], 60)).toEqual([null, null, null]);
  });

  it('keeps 1 px to the value before it and stays inside the chart', () => {
    expect(placeValues([value(0, { middle: 16 }), value(1, { middle: 44 })], [], 80)).toEqual([16, 47]);
    expect(placeValues([value(0), value(1, { middle: 50 })], [], 62)).toEqual([15, 47]);
  });
});
