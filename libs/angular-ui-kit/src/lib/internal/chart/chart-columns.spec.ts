import { ColumnChart, ColumnShape, ColumnValue, fillValues, layoutColumns, placeValues, placeValuesWith, topBand, ValuePlace, valueOnTick } from './chart-columns';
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
      if ((i - (options.keep ?? 0)) % step || !text) return [];
      const centre = left + (i + 0.5) * slot;
      const half = labelWidth(text, px) / 2;
      return [{ text, column: i, start: centre - half, end: centre + half }];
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

  it('draws every value while they stand 1 px apart, else in steps that reach every named column, or over named columns only', () => {
    for (const [width, px] of [[328, 10], [312, 15], [296, 20], [256, 20]]) {
      for (const names of [MONTHS, SHORT, MONTHS.map((month) => month[0]), MONTHS.map(() => '')]) {
        const options = chart(width, px, { names, values: COSTS });
        const { nameStep, valueStep } = layoutColumns(options);
        expect(nameStep % valueStep === 0 || valueStep % nameStep === 0).toBe(true);
        expect(Math.min(...gaps(boxes(options, 'values')), 1)).toBeGreaterThan(0.99);
      }
    }
    expect(layoutColumns(chart(328, 10, { names: SHORT, values: SHORT.map(() => '42') })).valueStep).toBe(1);
    expect(layoutColumns(chart(312, 15, { names: SHORT, values: SHORT.map(() => '42') }))).toMatchObject({ nameStep: 2, valueStep: 2 });
  });

  it('between two named columns as many values stand as have room, in even steps (since 4.3.1)', () => {
    const NAMES = Array.from({ length: 12 }, () => 'Green roofs, new build');
    const HOURS = [310, 480, 265, 390, 220, 145, 520, 610, 455, 180, 95, 240].map(String);
    const steps = (width: number, px = 10, part: Partial<ColumnChart> = {}) => {
      const { nameStep, valueStep } = layoutColumns(chart(width, px, { names: NAMES, values: HOURS, crowded: 'shorten', ...part }));
      return [nameStep, valueStep];
    };
    // A step of five has no divisor in which these values stand apart: they follow the names.
    expect([328, 388, 448, 600].map((width) => steps(width))).toEqual([[6, 2], [5, 5], [1, 1], [1, 1]]);
    // Values wider than two names need a multiple.
    expect(steps(296, 20, { names: SHORT, values: HOURS.map((hours) => `${hours}.000 €`) })).toEqual([3, 9]);

    for (let width = 240; width <= 1000; width += 4) {
      for (const px of [10, 15, 20]) {
        for (const keep of [0, 7]) {
          const options = chart(width, px, { names: NAMES, values: HOURS, crowded: 'shorten', keep });
          const { nameStep, valueStep } = layoutColumns(options);
          expect(Math.min(...gaps(boxes(options, 'values')), 1)).toBeGreaterThan(0.99);
          if (valueStep > nameStep) continue;
          const valued = boxes(options, 'values').map((box) => box.column);
          for (const { column } of boxes(options, 'names')) expect(valued).toContain(column);
        }
      }
    }
  });

  it.each([0, 5, 10, 11])('the column %i that keeps its texts has its name and its value at every text size', (keep) => {
    for (const width of [328, 296, 256]) {
      for (const px of [10, 15, 20]) {
        for (const names of [MONTHS, SHORT]) {
          const options = chart(width, px, { names, values: COSTS, crowded: 'shorten', keep });
          for (const [of, gap] of [['names', 3.99], ['values', 0.99]] as const) {
            const list = boxes(options, of);
            expect(list.map((box) => box.column)).toContain(keep);
            expect(Math.min(...gaps(list), 4)).toBeGreaterThan(gap);
          }
          const drawnNames = boxes(options, 'names');
          expect(drawnNames[0].start).toBeGreaterThanOrEqual(-0.5);
          expect(drawnNames[drawnNames.length - 1].end).toBeLessThanOrEqual(width + 0.5);
        }
      }
    }
  });

  it('the first column is the one to keep unless another one is named', () => {
    for (const px of [10, 20]) {
      const options = chart(296, px, { names: SHORT, values: COSTS });
      expect(layoutColumns({ ...options, keep: 0 })).toEqual(layoutColumns(options));
    }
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

  it('the value of a named column never gives way to one between the names (since 4.3.1)', () => {
    // The value of the first column moves 4 px aside and takes the room of the second.
    const values = [value(0, { middle: 16 }), value(1, { middle: 44 })];
    const target: ColumnShape = { column: -1, start: 0, end: 4, top: 45, bottom: 47 };
    expect(placeValues(values, [target], 72)).toEqual([20, 51]);
    expect(placeValues(values, [target], 72, (column) => column === 1)).toEqual([null, 44]);
    expect(placeValues(values, [target], 72, () => true)).toEqual([20, 51]);
    // With room for both, both stand.
    expect(placeValues([value(0, { middle: 15 }), value(1, { middle: 50 })], [], 72, (column) => column === 1)).toEqual([15, 50]);
  });

  describe('with one that is never left out', () => {
    it('stands as the others while it has room', () => {
      const values = [null, value(1), null];
      const bars = [bar(0, 60), bar(1, 66), bar(2, 30)];
      expect(placeValuesWith(1, values, bars, 60)).toEqual([null, { middle: 27, bottom: 60 }, null]);
      expect(placeValuesWith(-1, values, bars, 60)).toEqual([null, { middle: 27, bottom: 60 }, null]);
    });

    it('rises over the columns that it crosses', () => {
      // Its own bar ends at 66, the bars beside it at 30 and 20: it needs 46 px more.
      const bars = [bar(0, 30), bar(1, 66), bar(2, 20)];
      expect(placeValuesWith(-1, [null, value(1), null], bars, 60)).toEqual([null, null, null]);
      expect(placeValuesWith(1, [null, value(1), null], bars, 60)).toEqual([null, { middle: 30, bottom: 14 }, null]);
    });

    it('rises over another value only where that one is in its way (since 4.3.1)', () => {
      const bars = [bar(0, 50), bar(1, 66), bar(2, 50)];
      const over = (top: number): ColumnShape => ({ column: 2, start: 35, end: 65, top, bottom: top + 20 });
      const place = (...others: ColumnShape[]) => placeValuesWith(1, [null, value(1), null], [...bars, ...others], 60)[1];
      expect(place()).toEqual({ middle: 30, bottom: 44 });
      expect(place(over(4))).toEqual({ middle: 30, bottom: 44 });
      expect(place(over(20))).toEqual({ middle: 30, bottom: 14 });
      // Past the first one it meets the next, and rises over both.
      expect(place(over(20), { ...over(-8), start: 50, end: 80 }, { ...over(-8), start: 41 })).toEqual({ middle: 30, bottom: -14 });
    });

    it('moves inside at the edge of the chart, as far as it has to', () => {
      const wide = value(2, { half: 25, top: 40, bottom: 60 });
      expect(placeValuesWith(-1, [null, null, wide], [bar(2, 66)], 60)).toEqual([null, null, null]);
      expect(placeValuesWith(2, [null, null, wide], [bar(2, 66)], 60)).toEqual([null, null, { middle: 35, bottom: 60 }]);
      // Moved, it stands over the higher bar of the column before.
      expect(placeValuesWith(2, [null, null, wide], [bar(1, 50), bar(2, 66)], 60)).toEqual([null, null, { middle: 35, bottom: 44 }]);
    });

    it('the others keep clear of it', () => {
      const wide = value(2, { half: 25 });
      const others = placeValuesWith(2, [value(0, { half: 12, middle: 12 }), null, wide], [bar(2, 66)], 60);
      expect(others).toEqual([null, null, { middle: 35, bottom: 60 }]);
      // One that ends lower than the risen value stays.
      const risen = placeValuesWith(2, [value(0, { top: 45, bottom: 60 }), null, wide], [bar(1, 45), bar(2, 66)], 60);
      expect(risen[2]).toEqual({ middle: 35, bottom: 39 });
      expect(risen[0]).toBeNull();
    });

    it('a column without a value, or a number past the last one, changes nothing', () => {
      const values = [value(0, { middle: 16 }), null, value(2, { middle: 44 })];
      const bars = [bar(0, 66), bar(1, 80), bar(2, 66)];
      const plain = placeValuesWith(-1, values, bars, 80);
      expect(plain).toEqual([{ middle: 16, bottom: 60 }, null, { middle: 47, bottom: 60 }]);
      expect(placeValuesWith(1, values, bars, 80)).toEqual(plain);
      expect(placeValuesWith(7, values, bars, 80)).toEqual(plain);
    });
  });
});

/** Since 4.3.1: the values between those of the step stand where they have room. */
describe('fillValues', () => {
  /** Columns of 20 px with bars of 14 px; the figures of a value are 20 px high. */
  const SLOT = 20;
  const value = (column: number, half: number, top = 40): ColumnValue => ({ middle: SLOT * column + 10, half, top, bottom: top + 20, reach: 7 });
  const bar = (column: number, top: number): ColumnShape => ({ column, start: SLOT * column + 3, end: SLOT * column + 17, top, bottom: 200 });
  const at = (...middles: (number | null)[]): (ValuePlace | null)[] => middles.map((middle) => (middle === null ? null : { middle, bottom: 60 }));

  it('a value with room between the placed ones is added, one without is left out', () => {
    const values = [value(0, 8), value(1, 8), value(2, 8), value(3, 14), value(4, 8)];
    expect(fillValues(at(10, null, 50, null, 90), values, [], 100, 0)).toEqual(at(10, 30, 50, null, 90));
  });

  it('moves aside over its own bar, and keeps clear of a higher bar beside it', () => {
    // The value before it ends at 18, so this one starts at 19.
    expect(fillValues(at(10, null, null), [value(0, 8), value(1, 12), null], [], 60, 0)).toEqual(at(10, 31, null));
    // The bar after it starts at 43 and is higher: no room for 24 px between 19 and 42.
    expect(fillValues(at(10, null, null), [value(0, 8), value(1, 12), null], [bar(2, 30)], 60, 0)).toEqual(at(10, null, null));
    expect(fillValues(at(null, null), [value(0, 12), null], [], 60, 0)).toEqual(at(12, null));
  });

  it('keeps beside a placed value at every height, also beside one that has risen', () => {
    const values = [value(0, 8), value(1, 12, 120), value(2, 15, 80)];
    // Their boxes lie 60 px apart in height, and still the two would read as one column of numbers.
    expect(fillValues([null, null, { middle: 45, bottom: 20 }], values, [], 60, 0)).toEqual([{ middle: 10, bottom: 60 }, null, { middle: 45, bottom: 20 }]);
  });

  it('keeps the width of a space from a value at the same height, and 1 px from one higher or lower', () => {
    // 0.3 of a font of 13 px are 3.9 px. The value before it ends at 18, so this one starts at 21.9.
    const beside = (top: number, half: number) => fillValues([{ middle: 10, bottom: top + 20 }, null], [value(0, 8, top), value(1, half)], [], 60, 13)[1];
    expect(beside(40, 10)?.middle).toBeCloseTo(31.9);
    expect(beside(21, 10)?.middle).toBeCloseTo(31.9);
    expect(beside(59, 10)?.middle).toBeCloseTo(31.9);
    // Their boxes only touch in height: 1 px, as between every two values.
    expect(beside(20, 10)?.middle).toBe(30);
    expect(beside(60, 13)?.middle).toBe(32);
    // Without the room for it the value is left out, though 1 px would do.
    expect(beside(40, 18)).toBeNull();
    expect(beside(60, 18)?.middle).toBe(37);
  });

  it('two added values keep the space too, and a small font never less than 1 px', () => {
    const values = [value(0, 9), value(1, 9), value(2, 9)];
    expect(fillValues(at(null, null, null), values, [], 80, 13).map((place) => place && Math.round(10 * place.middle) / 10)).toEqual([10, 31.9, 53.8]);
    expect(fillValues(at(10, null, null), [value(0, 9), value(1, 12), null], [], 80, 2)).toEqual(at(10, 32, null));
  });

  it('a value refused by `clear` takes no room, and `clear` is asked for the place where it would stand', () => {
    const values = [value(0, 12), value(1, 12), null];
    const asked: number[][] = [];
    const places = fillValues(at(null, null, null), values, [], 60, 0, (column, middle, half) => {
      asked.push([column, middle, half]);
      return column !== 0;
    });
    expect(asked).toEqual([[0, 12, 12], [1, 30, 12]]);
    expect(places).toEqual(at(null, 30, null));
  });

  it('moves and hides no value that stands, and no two come closer than 1 px: random columns', () => {
    let seed = 7;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let added = 0;
    for (let round = 0; round < 400; round++) {
      const count = 4 + Math.floor(next() * 10);
      const width = SLOT * count;
      const tops = Array.from({ length: count }, () => 30 + Math.round(next() * 150));
      const values = tops.map((top, i) => (next() < 0.1 ? null : value(i, 4 + next() * 20, top - 26)));
      const step = 1 + Math.floor(next() * 4);
      const shapes = tops.map((top, i) => bar(i, top));
      const places = placeValuesWith(round % 3 ? -1 : 0, values.map((one, i) => (i % step ? null : one)), shapes, width);
      const filled = fillValues(places, values, shapes, width, 0);

      places.forEach((place, i) => place && expect(filled[i]).toBe(place));
      added += filled.filter((place, i) => place && !places[i]).length;
      const boxes = filled.flatMap((place, i) => {
        const half = values[i]?.half ?? 0;
        return place ? [{ column: i, start: place.middle - half, end: place.middle + half, added: !places[i] }] : [];
      });
      for (const box of boxes.filter((one) => one.added)) {
        for (const other of boxes) if (other !== box) expect(Math.max(box.start - other.end, other.start - box.end)).toBeGreaterThan(0.999);
        const { top, bottom } = values[box.column] as ColumnValue;
        const under = shapes.filter((shape) => shape.column !== box.column && shape.start < box.end && shape.end > box.start && shape.top < bottom && shape.bottom > top);
        expect(under).toEqual([]);
        expect(Math.min(box.start, width - box.end)).toBeGreaterThan(-0.001);
      }
    }
    expect(added).toBeGreaterThan(300);
  });
});

describe('valueOnTick', () => {
  /** A value of 26 px on the baseline 50, 19 px high, beside tick labels of 20 px that end at 40. */
  const meets = (start: number, tick: number) => valueOnTick({ start, baseline: 50 }, tick, 40, 20);

  it('a value that starts 1 px after the tick labels meets none', () => {
    expect(meets(41, 40)).toBe(false);
    expect(meets(40.9, 40)).toBe(true);
    expect(meets(12, 40)).toBe(true);
  });

  it('it meets the label whose figures are as high as its own, not one above or below them', () => {
    // A label's figures reach 7.3 px over and under its line.
    expect([20, 23, 24, 40, 57, 58, 70].map((tick) => meets(30, tick))).toEqual([false, false, true, true, true, false, false]);
  });
});

/** Since 4.2: the room over the plot at 100 % text, where a value stood up to 5.4 px above the drawing. */
describe('topBand', () => {
  /** How far the figures over a column that ends at `share` of the plot reach above the chart. */
  const above = (band: number, share: number, tickPx: number, floor = 170) => 6 + 0.949 * tickPx - (band + (1 - share) * (floor - band));

  it('a column at the top of the plot needs 16 px, one at 0.975 12, and one in the middle nothing', () => {
    expect([1, 0.975, 0.5].map((share) => topBand([share], 170, 10, 10))).toEqual([16, 12, 10]);
  });

  it('keeps every value inside, at every text size, and never takes more than a pixel too much', () => {
    for (const px of [10, 12, 15, 20]) {
      for (const share of [1, 0.99, 0.975, 0.95, 0.9, 0.5]) {
        const band = topBand([share, 0.2], 170, px, 10);
        expect(above(band, share, px)).toBeLessThanOrEqual(0);
        if (band > 10) expect(above(band - 1, share, px)).toBeGreaterThan(-1);
      }
    }
  });

  it('nothing over the zero line, no column: the band as given', () => {
    expect([topBand([], 170, 10, 10), topBand([0, -0.5], 170, 10, 18)]).toEqual([10, 18]);
  });
});
