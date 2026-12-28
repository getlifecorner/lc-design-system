import { axisName, ChartRows, layoutPoints, placeGridNames, placeRowTexts, PointChart } from './chart-axis-names';
import { labelWidth } from './chart-text';

const MONTHS = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
const SHORT = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const gaps = (list: { start: number; end: number }[]) => list.slice(1).map((box, i) => box.start - list[i].end);

/** Since 4.1: the names under the points of a line or an area stay inside the chart and apart. */
describe('layoutPoints', () => {
  const chart = (width: number, namePx: number, part: Partial<PointChart> = {}): PointChart => ({
    width,
    names: SHORT,
    namePx,
    left: 40,
    right: 10,
    ...part,
  });

  /** Start, end and text of every drawn name, by the kit's own estimate. */
  const boxes = (options: PointChart) => {
    const { left, right, names, nameStep } = layoutPoints(options);
    const slot = (options.width - left - right) / (names.length - 1);
    return names.flatMap((text, i) => {
      if (i % nameStep || !text) return [];
      const middle = left + i * slot;
      const half = labelWidth(text, options.namePx) / 2;
      return [{ text, start: middle - half, end: middle + half }];
    });
  };
  const drawn = (options: PointChart) => boxes(options).map((box) => box.text);

  it('keeps the bands and draws everything while the names fit', () => {
    expect(layoutPoints(chart(900, 10))).toEqual({ left: 40, right: 10, names: SHORT, nameStep: 1 });
  });

  it('no point or one point: the bands and the name as given', () => {
    expect(layoutPoints(chart(328, 20, { names: [] }))).toEqual({ left: 40, right: 10, names: [], nameStep: 1 });
    expect(layoutPoints(chart(328, 20, { names: ['Dezember 2026'] }))).toEqual({ left: 40, right: 10, names: ['Dezember 2026'], nameStep: 1 });
  });

  it.each([328, 312, 296, 256])('every drawn name ends inside %i px, 4 px from the next, at every text size', (width) => {
    for (const px of [10, 15, 20]) {
      for (const names of [MONTHS, SHORT, SHORT.map((month) => `${month} 2026`), ['Planung', 'Dachbegrünung'], ['Öffentlichkeitsarbeit', 'IT', 'Softwareentwicklung']]) {
        const options = chart(width, px, { names });
        const list = boxes(options);
        expect(list.length).toBeGreaterThan(0);
        expect(Math.min(...list.map((box) => box.start))).toBeGreaterThanOrEqual(-0.5);
        expect(Math.max(...list.map((box) => box.end))).toBeLessThanOrEqual(width + 0.5);
        expect(Math.min(...gaps(list), 4)).toBeGreaterThan(3.99);
        const { left, right } = layoutPoints(options);
        expect(width - left - right).toBeGreaterThanOrEqual(width / 2 - 1);
      }
    }
  });

  it('names that would touch are drawn in steps, counted from the first', () => {
    expect(drawn(chart(328, 20))).toEqual(['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov']);
    expect(drawn(chart(328, 20, { names: MONTHS }))[0]).toBe('Januar');
  });

  it('the end band grows for the last name that is drawn, and only as far as it needs', () => {
    const all = chart(900, 20, { names: ['Q1', 'Q2', 'Q3', 'Dezember 2026'] });
    const { right } = layoutPoints(all);
    expect(right).toBe(Math.ceil(labelWidth('Dezember 2026', 20) / 2));
    // The last drawn name stands before the end of the plot: the room behind it counts.
    const { right: thinned, nameStep } = layoutPoints(chart(328, 20));
    expect(nameStep).toBe(2);
    expect(thinned).toBe(10);
  });

  it('two names at the ends share the room, each with an ellipsis', () => {
    const names = ['Öffentlichkeitsarbeit und Kundenbetreuung', 'Softwareentwicklung und Betrieb'];
    const options = chart(256, 20, { names });
    expect(drawn(options)).toHaveLength(2);
    for (const name of drawn(options)) expect(name).toMatch(/…$/);
    expect(layoutPoints(options)).toMatchObject({ left: 64, right: 64 });
  });

  it('an empty name takes no room, and a start band that the ticks need is never cut', () => {
    const quarters = SHORT.map((month, i) => (i % 3 ? '' : month));
    expect(layoutPoints(chart(328, 20, { names: quarters })).nameStep).toBe(1);
    expect(layoutPoints(chart(220, 20, { names: ['A', 'B'], left: 120 })).left).toBe(120);
  });

  it('reads a year that is a number, and a missing name', () => {
    const untyped = [2024, null, 2026] as unknown as string[];
    expect(layoutPoints(chart(328, 20, { names: untyped })).names).toEqual(['2024', '', '2026']);
  });
});

/** Since 4.1: the names over the columns of a grid that fills its chart. */
describe('placeGridNames', () => {
  /** Columns of 40 px from 60 px on, up to the end of the chart. */
  const grid = (names: string[], namePx: number, width = 60 + 40 * names.length) => placeGridNames({ names, namePx, start: 60, slot: 40, width });

  it('a name stands over the middle of its column', () => {
    expect(grid(['Mo', 'Di', 'Mi', 'Do'], 11)).toEqual([80, 120, 160, 200]);
  });

  it('names that would touch are left out in steps, counted from the first', () => {
    expect(grid(['00', '04', '08', '12', '16', '20'].map((hour) => `${hour} Uhr`), 11).map((place) => place !== null)).toEqual([true, false, true, false, true, false]);
  });

  it('a name at the edge moves inside, as long as its middle stays over its own column', () => {
    const half = labelWidth('18 Uhr', 14) / 2;
    expect(half).toBeGreaterThan(20);
    expect(grid(['', '', '18 Uhr'], 14)).toEqual([80, 120, 180 - half]);
    // Wider than two columns: its middle would stand over the column before.
    expect(grid(['', '', 'Donnerstagabend'], 14)).toEqual([80, 120, null]);
  });

  it('an empty name takes no room, and no names give no places', () => {
    expect(grid(['18 Uhr', '', '20 Uhr', ''], 11)).toEqual([80, 120, 160, 200]);
    expect(grid([], 11)).toEqual([]);
  });
});

/** Since 4.2: a cut name has the whole one as its title, and an ellipsis alone isn't drawn. */
describe('axisName', () => {
  it('a name that stands whole needs no title', () => {
    expect(axisName('Planung', 'Planung')).toEqual({ label: 'Planung', title: '' });
    expect(axisName('…', '…')).toEqual({ label: '…', title: '' });
    expect(axisName('', '')).toEqual({ label: '', title: '' });
    expect(axisName('', null)).toEqual({ label: '', title: '' });
  });

  it('a cut name has the whole one, without its soft hyphens', () => {
    expect(axisName('Dachb…', 'Dachbegrünung')).toEqual({ label: 'Dachb…', title: 'Dachbegrünung' });
    expect(axisName('Dachb…', 'Dach\u00adbegrünung')).toEqual({ label: 'Dachb…', title: 'Dachbegrünung' });
    expect(axisName('2…', '2026')).toEqual({ label: '2…', title: '2026' });
    expect(axisName('Ö…', 'Öffentlichkeitsarbeit')).toEqual({ label: 'Ö…', title: 'Öffentlichkeitsarbeit' });
  });

  it.each(['…', ' …', '(…', ''])("a cut that leaves no letter and no digit ('%s') isn't drawn", (drawn) => {
    expect(axisName(drawn, 'Planung')).toBeNull();
  });
});

/** Since 4.1: the texts beside rows that may be lower than a line. */
describe('placeRowTexts', () => {
  /** `count` rows `slot` px apart, from 40 px down to the end of the chart. */
  const rows = (count: number, slot: number, fontPx: number, keep?: number) => {
    const chart: ChartRows = { middles: Array.from({ length: count }, (_, i) => 40 + (i + 0.5) * slot), fontPx, top: 40, bottom: 40 + count * slot, keep };
    return { chart, places: placeRowTexts(chart) };
  };
  const drawn = (places: readonly (number | null)[]) => places.flatMap((place, i) => (place === null ? [] : [i]));

  it('a text stands beside the middle of its row while the rows are as high as a line', () => {
    const { chart, places } = rows(5, 40, 22);
    expect(places).toEqual(chart.middles);
    expect(placeRowTexts({ ...chart, middles: [] })).toEqual([]);
  });

  it('rows lower than a line have every n-th text, counted from the one that keeps it', () => {
    expect(drawn(rows(7, 16, 22).places)).toEqual([0, 2, 4, 6]);
    expect(drawn(rows(7, 16, 22, 3).places)).toEqual([1, 3, 5]);
    // The last one moves inside, so the one before it needs a row more.
    expect(drawn(rows(12, 9, 22, 11).places)).toEqual([3, 7, 11]);
    expect(drawn(rows(7, 25, 22).places)).toHaveLength(7);
  });

  it('texts never meet, and the first and the last one stay inside the chart', () => {
    for (const fontPx of [11, 16.5, 22, 24]) {
      for (const slot of [9, 14, 16, 22, 40]) {
        for (const keep of [0, 5, 11]) {
          const { chart, places } = rows(12, slot, fontPx, keep);
          const boxes = places.flatMap((place) => (place === null ? [] : [{ top: place - 0.55 * fontPx, bottom: place + 0.57 * fontPx }]));
          expect(places[keep]).not.toBeNull();
          expect(Math.min(...boxes.map((box) => box.top))).toBeGreaterThanOrEqual(chart.top - 0.001);
          expect(Math.max(...boxes.map((box) => box.bottom))).toBeLessThanOrEqual(chart.bottom + 0.001);
          for (const [i, box] of boxes.slice(1).entries()) expect(box.top - boxes[i].bottom).toBeGreaterThan(-0.5);
        }
      }
    }
  });

  it('one row that is lower than its text keeps it in the middle', () => {
    expect(rows(1, 16, 22).places).toEqual([48]);
  });
});
