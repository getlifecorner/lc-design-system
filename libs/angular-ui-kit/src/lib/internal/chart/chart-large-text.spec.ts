import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { DonutChartComponent } from '@lifecorner/angular-ui-kit/donut-chart';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { HeatmapComponent } from '@lifecorner/angular-ui-kit/heatmap';
import { labelWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { WaterfallChartComponent } from '@lifecorner/angular-ui-kit/waterfall-chart';
import { componentSheets, rulesOf, valuesOf } from '../../../testing/css-rules';

/**
 * Since 4.1: the texts of the charts when the visitor enlarges them. The rules for names and
 * values are in `chart-axis-names.spec.ts` and `chart-columns.spec.ts`; here is what the seven
 * drawings make of them. jsdom has no layout, so the boxes come from the kit's own estimate;
 * the measured widths are those of the stories.
 */
type Inputs = Record<string, unknown>;

/** Every text in the drawings: the role of its size, that size in px at 100 % text, and what semibold figures add to its width. */
const TEXTS: Record<string, readonly [role: string, px: number, weight?: number]> = {
  'area-chart__axis-label': ['--lc-font-size-3xs', 10],
  'line-chart__x-label': ['--lc-font-size-3xs', 10],
  'line-chart__y-label': ['--lc-font-size-3xs', 10],
  heatmap__label: ['--lc-font-size-2xs', 11],
  'heatmap__cell-value': ['--lc-font-size-2xs', 11, 1.06],
  'stacked-bar-chart__grid-label': ['--lc-font-size-3xs', 10],
  'stacked-bar-chart__label': ['--lc-font-size-2xs', 11],
  'stacked-bar-chart__segment-value': ['--lc-font-size-3xs', 10, 1.06],
  'stacked-bar-chart__total': ['--lc-text-sm', 13, 1.06],
  'waterfall-chart__grid-label': ['--lc-font-size-3xs', 10],
  'waterfall-chart__label': ['--lc-font-size-2xs', 11],
  'waterfall-chart__value': ['--lc-text-sm', 13, 1.06],
};
/** The names of `variant="plain"`. */
const PLAIN_NAME = ['--lc-font-size-xs', 12] as const;

const sheet = (chart: string) => `${chart}/${chart}.component.scss`;
const sheetOf = (text: string) => sheet(text.split('__')[0]);

const MONTHS = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
const HOURS = [148, 162, 155, 171, 168, 159, 143, 151, 176, 182, 169, 204];
const TASKS = [48, 62, 55, 71, 68, 59, 43, 51, 76, 82, 69, 94];
const SERVICES = ['Planung', 'Dachbegrünung', 'Innenhöfe', 'Bewässerung', 'Beleuchtung', 'Gartenpflege'];
const DAYS = 'Mo Di Mi Do Fr Sa So'.split(' ');

const POINTS: Inputs = { series: [{ label: 'Stunden', data: HOURS }], labels: MONTHS };
const GRID: Inputs = { data: DAYS.map((_, row) => TASKS.map((tasks) => tasks - 5 * row)), rowLabels: DAYS, colLabels: MONTHS, showValues: true };
const YEAR = MONTHS.map((label, i) => ({ label, values: [HOURS[i], 40 + 5 * i, 25] }));
const TEAMS = SERVICES.map((label, i) => ({ label, values: [HOURS[i], 60 + 9 * i, 25] }));
const BALANCE = [
  { label: 'Umsatz', value: 420, type: 'total' },
  { label: 'Material', value: -160 },
  { label: 'Lohn', value: -140 },
  { label: 'Ertrag', value: 120, type: 'total' },
];

const CHARTS: readonly [name: string, component: Type<unknown>, inputs: Inputs][] = [
  ['area chart', AreaChartComponent, POINTS],
  ['line chart', LineChartComponent, POINTS],
  ['heatmap', HeatmapComponent, GRID],
  ['heatmap with low rows and long names', HeatmapComponent, { data: SERVICES.map((_, i) => [i, 2 * i, 7]), rowLabels: SERVICES, colLabels: ['Januar', 'Februar', 'März'], cellSize: 12 }],
  ['stacked columns', StackedBarChartComponent, { categories: YEAR, showValues: true }],
  ['stacked columns, the last one emphasized', StackedBarChartComponent, { categories: YEAR, showValues: true, emphasized: 11 }],
  ['stacked columns, plain', StackedBarChartComponent, { categories: YEAR, variant: 'plain', emphasized: 6 }],
  ['stacked bars', StackedBarChartComponent, { categories: TEAMS, showValues: true, orientation: 'horizontal' }],
  ['stacked bars, plain and low', StackedBarChartComponent, { categories: YEAR, variant: 'plain', orientation: 'horizontal', emphasized: 11 }],
  ['waterfall', WaterfallChartComponent, { data: BALANCE }],
  ['waterfall, columns asked for', WaterfallChartComponent, { data: BALANCE, layout: 'columns' }],
];

let fixture: ComponentFixture<unknown>;
const host = () => fixture.nativeElement as HTMLElement;
const all = (selector: string) => Array.from(host().querySelectorAll<SVGElement>(selector));
/** The drawing without the counter in its clip's name and the empty style that a reset leaves behind. */
const drawing = () => host().innerHTML.replace(/lc-chart-clip-\d+/g, 'clip').replace(/ style=""/g, '');
/** The drawn text of an element: without the `<title>` that a cut name has. */
const inked = (el: Element) => Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
const texts = (selector: string) => all(selector).map(inked);
const titles = (selector: string) => all(selector).map((el) => el.querySelector('title')?.textContent ?? null);
const at = (selector: string, name: string) => all(selector).map((el) => Number(el.getAttribute(name)));

/** The browser's part: the width of the chart and the size of its tick labels (10 px at 100 % text). */
const measure = (width: number, px: number) => {
  const signals = fixture.componentInstance as Record<string, { set(n: number): void } | undefined>;
  signals['_containerWidth']?.set(width);
  signals['_svgWidth']?.set(width);
  signals['_tickFontPx']?.set(px);
  signals['_labelFontPx']?.set(1.1 * px);
  fixture.detectChanges();
};
const render = (component: Type<unknown>, inputs: Inputs, width: number, px: number) => {
  fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  measure(width, px);
};

interface Box {
  text: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The ink of every text in the drawing: figures and capitals are 0.73 of their size high, a „g“ ends 0.21 below its line. */
function boxes(px: number): Box[] {
  return all('svg text').flatMap((el) => {
    const kind = (el.getAttribute('class') ?? '').split(' ')[0].replace('lc-', '');
    const svg = el.closest('svg') as SVGElement;
    const [, size, weight = 1] = kind.endsWith('chart__label') && svg.classList.contains('lc-stacked-bar-chart__svg--plain') ? PLAIN_NAME : TEXTS[kind];
    const scale = kind.startsWith('heatmap') ? Number(svg.style.getPropertyValue('--_text-scale') || 1) : 1;
    const font = (kind === 'heatmap__cell-value' && parseFloat(svg.style.getPropertyValue('--_value-size'))) || (size / 10) * px * scale;
    const spans = Array.from(el.querySelectorAll('tspan'));
    const own = Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('');
    return (spans.length ? spans.map((span) => span.textContent ?? '') : [own]).flatMap((line, i) => {
      const text = line.trim();
      if (!text) return [];
      const width = labelWidth(text, font * weight);
      const x = Number(el.getAttribute('x'));
      const left = { start: x, middle: x - width / 2, end: x - width }[el.getAttribute('text-anchor') ?? 'start'] ?? x;
      const base = Number(el.getAttribute('y')) + i * 1.2 * font + (el.getAttribute('dominant-baseline') === 'central' ? 0.365 * font : 0);
      return [{ text, left, right: left + width, top: base - 0.73 * font, bottom: base + (/^[\d\s.,+−%€-]+$/.test(text) ? 0 : 0.21 * font) }];
    });
  });
}

/** Two texts over each other, or one outside the drawing, by more than half a pixel. */
function findings(px: number): string[] {
  const svg = host().querySelector('svg');
  const [, , width, height] = (svg?.getAttribute('viewBox') ?? '').split(' ').map(Number);
  const found = boxes(px);
  const outside = found.filter(({ left, right, top, bottom }) => left < -0.5 || top < -0.5 || right > width + 0.5 || bottom > height + 0.5);
  const over = found.flatMap((a, i) =>
    found.slice(i + 1).filter((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5).map((b) => `${a.text} over ${b.text}`),
  );
  return [...outside.map(({ text }) => `${text} outside`), ...over];
}

describe('the charts with enlarged text (4.1)', () => {
  it('the sizes in this file are those of the sheets', () => {
    for (const [text, [role]] of Object.entries(TEXTS)) expect([text, valuesOf(sheetOf(text), `.lc-${text}`)['font-size']]).toEqual([text, expect.stringContaining(role)]);
    expect(valuesOf(sheet('stacked-bar-chart'), '.lc-stacked-bar-chart__svg--plain .lc-stacked-bar-chart__label')['font-size']).toContain(PLAIN_NAME[0]);
  });

  describe.each(CHARTS)('%s', (_, component, inputs) => {
    it.each([328, 312, 296, 256])('%i px wide: no text over another one and none outside', (width) => {
      for (const px of [15, 20]) {
        render(component, inputs, width, px);
        expect([px, findings(px)]).toEqual([px, []]);
      }
    });

    it('draws the same for a text that was enlarged on the open page, and the old picture when it is reset', () => {
      render(component, inputs, 312, 20);
      const enlarged = drawing();
      render(component, inputs, 312, 10);
      const normal = drawing();
      measure(312, 20);
      expect(drawing()).toBe(enlarged);
      measure(312, 10);
      expect(drawing()).toBe(normal);
      expect(enlarged).not.toBe(normal);
    });
  });

  describe.each([
    ['area chart', AreaChartComponent, '.lc-area-chart__axis-label[text-anchor="middle"]'],
    ['line chart', LineChartComponent, '.lc-line-chart__x-label'],
  ] as [string, Type<unknown>, string][])('the names under an %s', (_, component, names) => {
    it('stand in steps from the first one, 8 px clear of the axis', () => {
      render(component, POINTS, 312, 10);
      expect(texts(names)).toEqual(MONTHS);
      expect(new Set(at(names, 'y'))).toEqual(new Set([186]));
      render(component, POINTS, 312, 20);
      expect(texts(names)).toEqual(['Januar', 'April', 'Juli', 'Oktober']);
      for (const y of at(names, 'y')) expect(y).toBeCloseTo(186 + 7.9, 5);
      render(component, POINTS, 1500, 20);
      expect(texts(names)).toEqual(MONTHS);
    });

    it('keep the ends of a wide name inside, and end in an ellipsis only without room', () => {
      const labels = ['Dezember 2025', 'Januar 2026', 'Februar 2026'];
      const quarter: Inputs = { series: [{ label: 'Stunden', data: [148, 162, 155] }], labels };
      render(component, quarter, 328, 20);
      expect(texts(names)).toEqual(['Dezember 2025', 'Februar 2026']);
      expect(findings(20)).toEqual([]);
      render(component, quarter, 200, 20);
      expect(texts(names)).toEqual(['Dezem…', 'Februar…']);
      expect(findings(20)).toEqual([]);
    });

    it('have the whole name as their title where they are cut (4.2)', () => {
      const labels = ['Dezember 2025', 'Januar 2026', 'Februar 2026'];
      render(component, { series: [{ label: 'Stunden', data: [148, 162, 155] }], labels }, 200, 20);
      expect(titles(names)).toEqual(['Dezember 2025', 'Februar 2026']);
      measure(900, 20);
      expect(texts(names)).toEqual(labels);
      expect(titles(names)).toEqual([null, null, null]);
    });

    it("aren't drawn when only the ellipsis is left (4.2)", () => {
      const labels = ['Öffentlichkeitsarbeit', 'IT', 'Softwareentwicklung'];
      const teams: Inputs = { series: [{ label: 'Stunden', data: [148, 162, 155] }], labels };
      for (const width of [120, 90, 70, 60]) {
        render(component, teams, width, 20);
        for (const text of texts(names)) expect(text).toMatch(/[\p{L}\p{N}]/u);
      }
      expect(texts(names)).toEqual([]);
    });
  });

  describe('heatmap', () => {
    const valueSize = () => (host().querySelector('svg') as SVGElement).style.getPropertyValue('--_value-size');
    /** Ten columns without row names: cells of 31 px. */
    const cells = (value: number): Inputs => ({ data: [Array.from({ length: 10 }, () => value)], showValues: true });

    it('the names of the columns get a line of their size and stand in steps', () => {
      render(HeatmapComponent, GRID, 312, 10);
      expect(at('.lc-heatmap__cell', 'y')[0]).toBe(20);
      render(HeatmapComponent, GRID, 312, 20);
      expect(at('.lc-heatmap__cell', 'y')[0]).toBe(40);
      expect(texts('.lc-heatmap__label[text-anchor="middle"]')).toEqual(['Januar', 'Mai', 'September']);
    });

    it('the column of the row names grows with the longest one, up to 40 % of the width', () => {
      const names = (rowLabels: string[], width: number, px: number) => {
        render(HeatmapComponent, { data: rowLabels.map(() => [1, 2]), rowLabels }, width, px);
        return at('.lc-heatmap__cell', 'x')[0];
      };
      expect(names(SERVICES, 312, 10)).toBe(60);
      expect(names(DAYS, 312, 20)).toBe(60);
      const longest = labelWidth('Dachbegrünung', 22);
      expect(names(SERVICES, 1000, 20)).toBe(Math.ceil(longest) + 6);
      expect(texts('.lc-heatmap__label')).toEqual(SERVICES);
      expect(names(SERVICES, 312, 20)).toBeCloseTo(0.4 * 312, 5);
      expect(texts('.lc-heatmap__label')).toContain('Planung');
      expect(texts('.lc-heatmap__label').filter((name) => name.endsWith('…')).length).toBeGreaterThan(0);
    });

    it('rows that are lower than a line have every second or third name', () => {
      const rows = (px: number) => {
        render(HeatmapComponent, { data: DAYS.map(() => [1, 2]), rowLabels: DAYS, cellSize: 14 }, 312, px);
        return texts('.lc-heatmap__label');
      };
      expect(rows(10)).toEqual(DAYS);
      expect(rows(20)).toEqual(['Mo', 'Mi', 'Fr', 'So']);
    });

    it('a value with three digits stays inside a cell of 31 px, 2 px clear of both sides', () => {
      render(HeatmapComponent, cells(148), 330, 20);
      expect(at('.lc-heatmap__cell', 'width')[0]).toBe(31);
      const px = parseFloat(valueSize());
      expect(px).toBeGreaterThan(11);
      expect(labelWidth('148', 1.06 * px)).toBeLessThanOrEqual(27);
      expect(labelWidth('148', 1.06 * (px + 0.02))).toBeGreaterThan(27);
    });

    it('all values have one size: as large as the names where the widest has room, never smaller than at 100 %', () => {
      render(HeatmapComponent, cells(7), 330, 20);
      expect(valueSize()).toBe('22px');
      render(HeatmapComponent, cells(7), 330, 15);
      expect(valueSize()).toBe('16.5px');
      render(HeatmapComponent, cells(1480), 330, 20);
      expect(valueSize()).toBe('11px');
      render(HeatmapComponent, cells(148), 330, 10);
      expect(valueSize()).toBe('');
      render(HeatmapComponent, { ...cells(148), showValues: false }, 330, 20);
      expect(valueSize()).toBe('');
    });
  });

  describe('stacked bar chart', () => {
    const NAME = '.lc-stacked-bar-chart__label';
    const TOTAL = '.lc-stacked-bar-chart__total';
    const STRONG = '.lc-stacked-bar-chart__text--strong';
    const TICK = '.lc-stacked-bar-chart__grid-label';
    const top = () => Math.min(...at('.lc-stacked-bar-chart__grid', 'y1'));

    it('the emphasized column keeps its name and its total at every width', () => {
      for (const variant of ['chart', 'plain']) {
        for (const width of [160, 200, 256, 296, 328]) {
          for (const px of [15, 20]) {
            YEAR.forEach(({ label }, emphasized) => {
              render(StackedBarChartComponent, { categories: YEAR, showValues: true, variant, emphasized }, width, px);
              const [name] = texts(`${NAME}${STRONG}`);
              expect([label, name === label || (name.endsWith('…') && label.startsWith(name.slice(0, -1)))]).toEqual([label, true]);
              expect(texts(`${TOTAL}${STRONG}`)).toEqual([String(HOURS[emphasized] + 40 + 5 * emphasized + 25)]);
              expect([variant, width, px, label, findings(px)]).toEqual([variant, width, px, label, []]);
            });
          }
        }
      }
    });

    it('a named column has its total first, and another one where it has room between them (since 4.3.1)', () => {
      render(StackedBarChartComponent, { categories: YEAR, showValues: true }, 312, 20);
      const named = at(NAME, 'x');
      const slot = (at('.lc-stacked-bar-chart__axis', 'x2')[0] - at('.lc-stacked-bar-chart__axis', 'x1')[0]) / 12;
      expect(texts(NAME)[0]).toBe('Januar');
      expect(texts(NAME).length).toBeLessThan(12);
      const over = at(TOTAL, 'x').filter((x) => named.some((name) => Math.abs(name - x) < slot / 2));
      expect(over.length).toBeGreaterThan(1);
      expect(texts(TOTAL).length).toBeGreaterThan(over.length);
      expect(findings(20)).toEqual([]);
      // At 100 % text every name has room in 900 px; in 312 px they lay over each other (4.3: thinned out there too).
      render(StackedBarChartComponent, { categories: YEAR, showValues: true }, 900, 10);
      expect(texts(NAME)).toEqual(MONTHS);
      expect(texts(TOTAL)).toHaveLength(12);
      render(StackedBarChartComponent, { categories: YEAR, showValues: true }, 312, 10);
      expect(texts(NAME).length).toBeLessThan(12);
      expect(findings(10)).toEqual([]);
    });

    it('the total of the highest column has room over the plot, and the names have it under the plot', () => {
      const chart: Inputs = { categories: TEAMS, showValues: true };
      render(StackedBarChartComponent, chart, 900, 10);
      expect(top()).toBe(10);
      expect(at(NAME, 'y')[0]).toBe(186);
      render(StackedBarChartComponent, chart, 900, 20);
      expect(top()).toBeCloseTo(7 + 0.949 * 20, 5);
      expect(at(NAME, 'y')[0]).toBeCloseTo(186 + 7.9, 5);
      render(StackedBarChartComponent, { categories: TEAMS }, 900, 20);
      expect(top()).toBe(10);

      const ends = () => {
        const tops = at('.lc-stacked-bar-chart__segment', 'y');
        return [Math.min(...tops), Math.max(...tops.map((y, i) => y + at('.lc-stacked-bar-chart__segment', 'height')[i]))];
      };
      render(StackedBarChartComponent, { categories: TEAMS, variant: 'plain' }, 900, 10);
      ends().forEach((y, i) => expect(y).toBeCloseTo([20, 178][i], 5));
      render(StackedBarChartComponent, { categories: TEAMS, variant: 'plain' }, 900, 20);
      ends().forEach((y, i) => expect(y).toBeCloseTo([20 + 12.6, 200 - 34][i], 5));
    });

    it('a value is drawn only in a part that has room for it', () => {
      const drawn = (width: number, px: number) => {
        render(StackedBarChartComponent, { categories: TEAMS, showValues: true, height: 240 }, width, px);
        return texts('.lc-stacked-bar-chart__segment-value');
      };
      expect(drawn(312, 10)).toContain('148');
      // Columns of 30 px hold two digits of 20 px, not three.
      expect(drawn(312, 20)).toEqual(['60', '69', '78', '87', '96']);
      const roomy = drawn(900, 20);
      expect(roomy).toContain('148');
      // The part of 25 h is 15 px high: enough for figures of 10 px, those of 20 px need 17.6.
      expect(drawn(900, 10)).toContain('25');
      expect(roomy).not.toContain('25');
    });

    it('a tick label at the height of a wide first total gives way, its line stays', () => {
      const wide = YEAR.map(({ label, values }) => ({ label, values: [9500 + values[0]] }));
      render(StackedBarChartComponent, { categories: wide, showValues: true }, 256, 20);
      expect(texts(TICK)).toHaveLength(all('.lc-stacked-bar-chart__grid').length);
      expect(texts(TICK).filter((label) => !label)).toHaveLength(1);
      expect(findings(20)).toEqual([]);
      // At 100 % text in 256 px the totals lay over each other (4.3: the same rule there); in 900 px nothing gives way.
      render(StackedBarChartComponent, { categories: wide, showValues: true }, 256, 10);
      expect(findings(10)).toEqual([]);
      render(StackedBarChartComponent, { categories: wide, showValues: true }, 900, 10);
      expect(texts(TICK).filter((label) => !label)).toEqual([]);
      expect(texts(TOTAL)).toHaveLength(12);
    });

    it('horizontal: names and totals stay inside, and the ticks stand clear of the axis', () => {
      const bars: Inputs = { categories: TEAMS, showValues: true, orientation: 'horizontal', height: 300 };
      const axis = (name: string) => at('.lc-stacked-bar-chart__axis', name)[0];
      render(StackedBarChartComponent, bars, 312, 10);
      // Since 4.2 the names have their room at 100 % text too: 40 px let „Dachbegrünung“ start 48 px outside.
      expect(axis('x1')).toBe(Math.ceil(labelWidth('Dachbegrünung', 11)) + 6);
      expect(at(TICK, 'y')[0]).toBe(282);
      render(StackedBarChartComponent, bars, 1000, 20);
      expect(axis('x1')).toBe(Math.ceil(labelWidth('Dachbegrünung', 22)) + 6);
      expect(texts(NAME)).toEqual(SERVICES);
      expect(texts(TOTAL)).toHaveLength(6);
      expect(findings(20)).toEqual([]);
      expect(at(TICK, 'y')[0]).toBeCloseTo(282 + 7.9, 5);
      render(StackedBarChartComponent, bars, 312, 20);
      expect(axis('x1')).toBeCloseTo(0.4 * 312, 5);
      expect(axis('x2') - axis('x1')).toBeGreaterThanOrEqual(0.3 * 312 - 0.5);
      expect(texts(NAME).filter((name) => name.endsWith('…')).length).toBeGreaterThan(0);
      expect(texts(TOTAL)).toHaveLength(6);
      expect(findings(20)).toEqual([]);
    });

    it('horizontal: bars that are lower than a line have every n-th name and total, the emphasized one always', () => {
      render(StackedBarChartComponent, { categories: YEAR, variant: 'plain', orientation: 'horizontal', emphasized: 10 }, 400, 20);
      expect(texts(NAME)).toEqual(['Januar', 'März', 'Mai', 'Juli', 'September', 'November']);
      expect(texts(TOTAL)).toHaveLength(6);
      expect(texts(`${NAME}${STRONG}`)).toEqual(['November']);
      expect(texts(`${TOTAL}${STRONG}`)).toEqual(['284']);
      render(StackedBarChartComponent, { categories: YEAR, variant: 'plain', orientation: 'horizontal', emphasized: 10 }, 400, 10);
      expect(texts(NAME)).toEqual(MONTHS);
    });
  });

  describe('waterfall chart', () => {
    const rows = () => texts('.lc-waterfall-chart__name');
    const LONG = [{ label: 'Pflanzen und Substrate', value: 420, type: 'total' }, ...BALANCE.slice(1)];

    it('columns that were asked for change to rows where a name would be cut or two values would touch', () => {
      for (const layout of ['auto', 'columns']) {
        // Values such as „−160“ and „−140“ touch in columns of 60 px.
        render(WaterfallChartComponent, { data: BALANCE, layout }, 312, 20);
        expect(rows()).toEqual(['Umsatz', 'Material', 'Lohn', 'Ertrag']);
        expect(texts('.lc-waterfall-chart__amount')).toEqual(['420', '-160', '-140', '120']);
        render(WaterfallChartComponent, { data: LONG, layout, showValues: false }, 400, 20);
        expect(rows()[0]).toBe('Pflanzen und Substrate');
      }
    });

    it('they stay columns with room, and always at 100 % text', () => {
      render(WaterfallChartComponent, { data: BALANCE, layout: 'columns' }, 900, 20);
      expect(rows()).toEqual([]);
      expect(texts('.lc-waterfall-chart__value')).toEqual(['420', '-160', '-140', '120']);
      render(WaterfallChartComponent, { data: LONG, layout: 'columns' }, 200, 10);
      expect(rows()).toEqual([]);
      render(WaterfallChartComponent, { data: LONG, layout: 'auto' }, 200, 10);
      expect(rows()).toHaveLength(4);
    });

    it('a name that would be cut without `wrapLabels` wraps too', () => {
      const data = [{ label: 'Pflanzen und Substrate', value: 420, type: 'total' }, { label: 'Material', value: -160 }];
      render(WaterfallChartComponent, { data, wrapLabels: false, layout: 'columns' }, 360, 20);
      expect(rows()).toEqual([]);
      expect(texts('.lc-waterfall-chart__label tspan')).toEqual(['Pflanzen und', 'Substrate']);
      render(WaterfallChartComponent, { data, wrapLabels: false, layout: 'columns' }, 360, 10);
      expect(all('.lc-waterfall-chart__label tspan')).toEqual([]);
    });

    it('in columns the highest value has room over the plot, and the names stand clear of the axis', () => {
      const top = () => Math.min(...at('.lc-waterfall-chart__grid', 'y1'));
      render(WaterfallChartComponent, { data: BALANCE }, 900, 10);
      expect([top(), at('.lc-waterfall-chart__label', 'y')[0]]).toEqual([15, 236]);
      render(WaterfallChartComponent, { data: BALANCE }, 900, 20);
      expect(top()).toBeCloseTo(15 + 12.6, 5);
      expect(at('.lc-waterfall-chart__label', 'y')[0]).toBeCloseTo(236 + 7.9, 5);
      render(WaterfallChartComponent, { data: BALANCE, showValues: false }, 900, 20);
      expect(top()).toBe(15);
    });
  });

  describe('gauge and donut chart: the drawing grows as a whole', () => {
    const width = () => Number((host().querySelector('svg') as SVGElement).style.getPropertyValue('--_width'));

    it('as wide as its size, times the root text size, at most its cell', () => {
      for (const [size, px] of [['sm', 100], ['md', 160], ['lg', 220]] as const) {
        render(GaugeComponent, { value: 72, size }, 312, 10);
        expect([size, width()]).toEqual([size, px]);
      }
      for (const [size, px] of [['sm', 96], ['md', 140], ['lg', 200]] as const) {
        render(DonutChartComponent, { segments: [{ label: 'Planung', value: 3 }], size }, 312, 10);
        expect([size, width()]).toEqual([size, px]);
      }
      const grown = { 'inline-size': 'calc(var(--_width) * max(1px, 0.0625rem))', 'max-inline-size': '100%', 'block-size': 'auto' };
      expect(valuesOf(sheet('gauge'), '.lc-gauge')).toMatchObject(grown);
      expect(valuesOf(sheet('gauge'), '.lc-gauge')['min-inline-size']).toBeUndefined();
      // The ring keeps its size of 100 % in a narrower cell, as before.
      expect(valuesOf(sheet('donut-chart'), '.lc-donut-chart__svg')).toMatchObject({ ...grown, 'min-inline-size': 'calc(var(--_width) * 1px)' });
    });

    it('its texts keep their size in units of the drawing: each stops at its px of 100 % text', () => {
      const ROLES: Record<string, number> = { 'var(--lc-font-size-3xs)': 10, 'var(--lc-font-size-2xs)': 11, 'var(--lc-font-size-xl)': 20 };
      const sizes = [
        valuesOf(sheet('gauge'), '.lc-gauge__scale')['font-size'],
        valuesOf(sheet('donut-chart'), '.lc-donut-chart__center-value')['font-size'],
        valuesOf(sheet('donut-chart'), '.lc-donut-chart__center-label')['font-size'],
      ];
      // jsdom drops `min()` from a style, so the gauge is asked for its values.
      for (const size of ['sm', 'md', 'lg']) {
        render(GaugeComponent, { value: 72, label: 'Auslastung', size }, 312, 10);
        const gauge = fixture.componentInstance as Record<string, () => string>;
        sizes.push(gauge['valueFontSize'](), gauge['labelFontSize']());
      }
      expect(sizes).toHaveLength(9);
      for (const size of sizes) {
        const [, text, px] = size.match(/^min\((.+), (\d+)px\)$/) ?? [];
        expect([size, ROLES[text] ?? 16 * parseFloat(text)]).toEqual([size, Number(px)]);
      }
      // No other text is drawn in the two.
      render(GaugeComponent, { value: 72, label: 'Auslastung' }, 312, 10);
      expect(new Set(all('svg text').map((el) => el.getAttribute('class')))).toEqual(new Set(['lc-gauge__value-text', 'lc-gauge__scale', 'lc-gauge__label']));
      render(DonutChartComponent, { segments: [{ label: 'Planung', value: 3 }], centerValue: '3 h', centerLabel: 'Woche' }, 312, 10);
      expect(new Set(all('svg text').map((el) => el.getAttribute('class')))).toEqual(new Set(['lc-donut-chart__center-value', 'lc-donut-chart__center-label']));
    });
  });

  describe('a long name in a legend wraps inside its entry', () => {
    const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
    const NAMES: readonly [chart: string, name: string][] = [
      ['area-chart', 'legend-text'],
      ['bar-chart', 'legend-text'],
      ['line-chart', 'legend-label'],
      ['radar-chart', 'legend-text'],
      ['scatter-plot', 'legend-label'],
      ['term-band', 'legend-item'],
    ];
    /** Their entries hold a value or a share after the name. */
    const WITH_VALUES: readonly [chart: string, name: string, mark: string, gap: string][] = [
      ['donut-chart', 'legend-label', '0.5rem', '0.375rem'],
      ['stacked-bar-chart', 'legend-text', '10px', '0.5rem'],
    ];
    /** Legends of other components: marks of days, states and kinds, and the name of a group of fields. */
    const OTHERS = ['checkbox/checkbox-group.component.scss', 'dependency-viewer/dependency-viewer.component.scss', 'month-grid/month-grid.component.scss', 'radio/radio-group.component.scss', 'state-strip/state-strip.component.scss'];

    it('every chart with a legend is in this list', () => {
      const withLegend = componentSheets.filter((file) => rulesOf(file).some((rule) => rule.selectors.some((selector) => /__legend/.test(selector))));
      expect(withLegend.filter((file) => !OTHERS.includes(file))).toEqual([...NAMES, ...WITH_VALUES].map(([chart]) => sheet(chart)).sort());
    });

    it.each(NAMES)('%s: a word that is longer than the line breaks', (chart, name) => {
      const values = valuesOf(sheet(chart), `.lc-${chart}__${name}`);
      expect(values['overflow-wrap']).toBe('anywhere');
      expect(values['min-inline-size'] ?? values['min-width']).toBe('0');
    });

    // Since 4.2: centred on the entry, the mark stood between the lines of a name of two.
    it.each([
      ['area-chart', 'legend-swatch', '0.75rem'],
      ['bar-chart', 'legend-glyph', '10px'],
      ['bar-chart', 'legend-glyph--tick', '12px'],
      ['line-chart', 'legend-line', '0.1875rem'],
      ['radar-chart', 'legend-dot', '10px'],
      ['scatter-plot', 'legend-dot', '10px'],
    ])('%s: the mark (%s) stands beside the first line of its name', (chart, mark, height) => {
      expect(valuesOf(sheet(chart), `.lc-${chart}__legend-item`)).toMatchObject({ display: 'flex', 'align-items': 'flex-start' });
      const values = valuesOf(sheet(chart), `.lc-${chart}__${mark}`);
      expect(values['margin-block-start']).toBe(`calc((1lh - ${height}) / 2)`);
      // The mark is as high as the rule says; a drawing has its height in the template (`bar-chart.target.spec.ts`).
      if (chart !== 'bar-chart') expect(values['height']).toBe(height);
    });

    it.each(WITH_VALUES)('%s: a value that has no room beside the name goes under it', (chart, name, mark, gap) => {
      const values = (part: string, enlarged: RegExp | '' = '') => valuesOf(sheet(chart), `.lc-${chart}__${part}`, enlarged);
      expect(values('legend')).toMatchObject({ 'flex-wrap': 'wrap', 'max-inline-size': '100%' });
      expect(values('legend-item')).toMatchObject({ 'flex-wrap': 'wrap', gap: `0 ${gap}`, 'min-inline-size': '0', 'padding-inline-start': `calc(${mark} + ${gap})` });
      expect(values('legend-dot')).toMatchObject({ 'margin-inline-start': `calc(-1 * (${mark} + ${gap}))` });
      // Since 4.2 the mark stands beside the first line of a name that takes two.
      expect(values('legend-dot')).toMatchObject({ 'align-self': 'flex-start', 'margin-block-start': `calc((1lh - ${mark}) / 2)` });
      expect(values('legend-dot')['inline-size'] ?? values('legend-dot')['width']).toBe(mark);
      expect(values(name)).toMatchObject({ flex: '1 1 0', 'max-inline-size': '100%', 'overflow-wrap': 'break-word' });
      expect(values(name, ENLARGED)).toEqual({ flex: '0 1 auto', 'min-inline-size': '0', 'overflow-wrap': 'anywhere' });
    });

    // Since 4.2. The legends of days, states and kinds: the entry is one text beside its mark.
    it.each([
      ['state-strip', '.lc-state-strip__legend-item', '.lc-state-strip__dot', '0.5rem'],
      ['month-grid', '.lc-month-grid__legend-item', '.lc-month-grid__legend-tile', '1rem'],
      ['dependency-viewer', '.dep-viewer__legend-item', '.dep-viewer__legend-item > svg', '10px'],
    ])('%s: enlarged, a long word breaks beside its mark, which keeps to the first line', (name, item, mark, height) => {
      expect(valuesOf(sheet(name), item, ENLARGED)).toEqual({ 'align-items': 'flex-start', 'overflow-wrap': 'anywhere' });
      expect(valuesOf(sheet(name), mark, ENLARGED)['margin-block-start']).toBe(`calc((1lh - ${height}) / 2)`);
      // At 100 % an entry looks as before.
      expect(valuesOf(sheet(name), item)).toMatchObject({ 'align-items': 'center' });
      expect(valuesOf(sheet(name), item)).not.toHaveProperty('overflow-wrap');
    });
  });
});
