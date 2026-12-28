import { join } from 'path';
import { compile } from 'sass';
import { TestBed } from '@angular/core/testing';
import { pathBox } from '@lifecorner/angular-ui-kit/internal/chart';
import { BarChartComponent, BarChartItem } from './bar-chart.component';

const css = '\n' + compile(join(__dirname, 'bar-chart.component.scss')).css;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ACTUAL = [42, 45, 51, 48, 55, 58, 53, 49, 57, 61, null, null];
const PLAN = [40, 46, 50, 50, 52, 60, 60, 50, 55, 60, 58, 50];
const YEAR: BarChartItem[] = MONTHS.map((label, i) => ({ label, value: ACTUAL[i] ?? 0, noValue: ACTUAL[i] === null, target: PLAN[i] }));

function render(inputs: Record<string, unknown>, width = 328) {
  const fixture = TestBed.createComponent(BarChartComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth.set(width);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const all = (selector: string) => Array.from(host.querySelectorAll(selector));
  const box = (el: Element) => {
    if (el.tagName.toLowerCase() === 'path') {
      const { x, y, width, height } = pathBox(el);
      return { x, y, w: width, h: height };
    }
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((name) => Number(el.getAttribute(name)));
    return { x, y, w, h };
  };
  return {
    fixture,
    host,
    all,
    bars: () => all('.lc-bar-chart__bar').map(box),
    ticks: () => all('.lc-bar-chart__target').map(box),
    texts: (selector: string) => all(selector).map((el) => (el.textContent ?? '').trim()),
    name: () => host.querySelector('[role="img"]')?.getAttribute('aria-label') ?? '',
  };
}

describe('BarChartComponent target and noValue (3.65)', () => {
  it('vertical: one tick per target after all bars, 2 px thick, past the bar at both sides', () => {
    const { all, bars, ticks } = render({ data: YEAR });
    expect(bars()).toHaveLength(10);
    expect(ticks()).toHaveLength(12);
    const order = all('.lc-bar-chart__bar, .lc-bar-chart__target').map((el) => el.classList.contains('lc-bar-chart__target'));
    expect(order.indexOf(true)).toBe(10);
    bars().forEach((bar, i) => {
      const tick = ticks()[i];
      expect(tick.h).toBe(2);
      expect(bar.x - tick.x).toBeCloseTo(2.975, 2);
      expect(tick.w).toBeCloseTo(bar.w + 5.95, 2);
      // Same scale as the bar, 0 to 80 on 152 px: both ends from the baseline at 170.
      expect(bar.y).toBeCloseTo(170 - ((ACTUAL[i] as number) / 80) * 152, 5);
      expect(tick.y + 1).toBeCloseTo(170 - (PLAN[i] / 80) * 152, 5);
    });
  });

  it('horizontal: the tick stands across the bar at the target', () => {
    const { bars, ticks } = render({ data: [{ value: 40, label: 'A', target: 50 }], orientation: 'horizontal', showGrid: false, showValues: false });
    const [bar] = bars();
    const [tick] = ticks();
    expect(tick.w).toBe(2);
    expect(tick.x + 1).toBeCloseTo(bar.x + (bar.w * 50) / 40, 5);
    expect(tick.y).toBeCloseTo(bar.y - 3, 5);
    expect(tick.h).toBeCloseTo(bar.h + 6, 5);
  });

  it('wrap rows: the tick is a percentage, and the furthest target fills the track', () => {
    const { all } = render({ data: [{ value: 40, target: 50 }, { value: 25 }], orientation: 'horizontal', labelLayout: 'wrap' });
    expect(all('.lc-bar-chart__row-bar').map((el) => el.getAttribute('width'))).toEqual(['80%', '50%']);
    expect(all('.lc-bar-chart__target--row').map((el) => el.getAttribute('x'))).toEqual(['100%']);
    expect(css).toMatch(/\.lc-bar-chart__target--row \{\s*y: -3px;\s*height: calc\(100% \+ 6px\);\s*transform: translateX\(-1px\);/);
  });

  it('noValue: no bar and no value label, only label and target', () => {
    const data: BarChartItem[] = [{ value: 45, label: 'Oct' }, { value: 0, noValue: true, label: 'Nov', target: 58 }, { value: 0, noValue: true, label: 'Dec' }];
    for (const orientation of ['vertical', 'horizontal']) {
      const { bars, ticks, texts, all } = render({ data, orientation });
      expect(bars()).toHaveLength(1);
      expect(ticks()).toHaveLength(1);
      expect(texts('.lc-bar-chart__value')).toEqual(['45']);
      expect(texts('.lc-bar-chart__label')).toEqual(['Oct', 'Nov', 'Dec']);
      for (const el of all('.lc-bar-chart__no-value')) expect(el.getAttribute('width')).toBeNull();
    }
    const rows = render({ data, orientation: 'horizontal', labelLayout: 'wrap' });
    expect(rows.all('.lc-bar-chart__row-bar')).toHaveLength(1);
    expect(rows.texts('.lc-bar-chart__row-value')).toEqual(['45']);
    expect(rows.texts('.lc-bar-chart__row-label')).toEqual(['Oct', 'Nov', 'Dec']);
  });

  it('negative values and targets: on their side of the baseline, inside the scale', () => {
    const { bars, ticks } = render({ data: [{ value: -20, target: -30 }, { value: 10, target: -5 }, { value: -5, target: 8 }] });
    // Scale -30 to 10, top 18, bottom 30 + 14: 138 px.
    const at = (value: number) => 18 + ((10 - value) / 40) * 138;
    expect(ticks().map((t) => t.y + 1)).toEqual([at(-30), at(-5), at(8)].map((y) => expect.closeTo(y, 5)));
    expect(bars()[0].y).toBeCloseTo(at(0), 5);
    expect(bars()[1].y).toBeCloseTo(at(10), 5);
  });

  it('a value label within 2 px of the tick moves past it', () => {
    const y = (inputs: Record<string, unknown>) => {
      const { all, ticks } = render(inputs);
      return { label: Number(all('.lc-bar-chart__value')[0].getAttribute('y')), tick: ticks()[0].y + 1 };
    };
    // Counted with the size of the value labels, 1.38 × the 10 px of a tick label (4.0; the tick's own size before).
    const near = y({ data: [{ value: 45, target: 46 }] });
    expect(near.label).toBeCloseTo(near.tick - 3 - 0.2 * 13.8, 5);
    const negative = y({ data: [{ value: -45, target: -46 }] });
    expect(negative.label).toBeCloseTo(negative.tick + 4 + 0.9 * 13.8, 5);
    const far = render({ data: [{ value: 10, target: 40 }] });
    expect(Number(far.all('.lc-bar-chart__value')[0].getAttribute('y'))).toBeCloseTo(far.bars()[0].y - 6, 5);
    const horizontal = render({ data: [{ value: 45, target: 47 }], orientation: 'horizontal' });
    expect(Number(horizontal.all('.lc-bar-chart__value')[0].getAttribute('x'))).toBeCloseTo(horizontal.ticks()[0].x + 1 + 6, 5);
  });

  it('horizontal: the value label of a negative bar has room of its own beside the category labels', () => {
    const inputs = { orientation: 'horizontal', data: [{ value: 24, label: 'Q1', target: 20 }, { value: -18, label: 'Q2', target: -20 }] };
    const { all } = render(inputs);
    const negative = Number(all('.lc-bar-chart__value')[1].getAttribute('x'));
    const category = Number(all('.lc-bar-chart__label')[1].getAttribute('x'));
    expect(negative - category).toBeGreaterThanOrEqual(18);
    // Without a negative value the category labels keep their 34 px.
    const positive = render({ ...inputs, data: [{ value: 24, label: 'Q1', target: 20 }] });
    expect(positive.all('.lc-bar-chart__label')[0].getAttribute('x')).toBe('34');
  });

  it('name: both numbers through formatValue(value, item), with the label inputs', () => {
    const data: BarChartItem[] = [{ value: 45, label: 'March', target: 50 }, { value: 0, noValue: true, label: 'November', target: 58 }];
    expect(render({ data }).name()).toBe('Bar chart: March 45, Target 50, November no value, Target 58');
    expect(render({ data, targetLabel: 'Plan', noValueLabel: 'kein Wert', formatValue: (v: number) => `${v} €` }).name()).toBe(
      'Bar chart: March 45 €, Plan 50 €, November kein Wert, Plan 58 €'
    );
    expect(render({ data: [{ value: 45, label: 'March', valueText: '45 of 60', target: 50 }] }).name()).toBe('Bar chart: March 45 of 60, Target 50');
    expect(render({ data, ariaLabel: 'Hours per month' }).name()).toBe('Hours per month');
  });

  it('name: every built-in word is an input, and the defaults are English', () => {
    const data: BarChartItem[] = [{ value: 45, label: 'März', target: 50 }, { value: 3 }];
    const german = { chartLabel: 'Balkendiagramm', emptyMessage: 'keine Daten', unnamedBarLabel: 'Balken {n}', targetLabel: 'Plan' };
    expect(render({ data }).name()).toBe('Bar chart: März 45, Target 50, Bar 2 3');
    expect(render({ data, ...german }).name()).toBe('Balkendiagramm: März 45, Plan 50, Balken 2 3');
    expect(render({ data, ...german, orientation: 'horizontal', labelLayout: 'wrap' }).name()).toBe('Balkendiagramm: März 45, Plan 50, Balken 2 3');
    expect(render({ data: [] }).name()).toBe('Bar chart: No data');
    expect(render({ data: [], ...german }).name()).toBe('Balkendiagramm: keine Daten');
    expect(render({ data, chartLabel: '' }).name()).toBe('März 45, Target 50, Bar 2 3');
    expect(render({ data, ...german, ariaLabel: 'Kosten' }).name()).toBe('Kosten');
  });

  it('a target that is no number draws nothing and stays out of the name', () => {
    const { ticks, name, host } = render({ data: [{ value: 45, label: 'March', target: NaN }] });
    expect(ticks()).toHaveLength(0);
    expect(name()).toBe('Bar chart: March 45');
    expect(host.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('without targets the scale, the plot and the DOM hold no target parts', () => {
    const { bars, host } = render({ data: [{ value: 45 }] });
    // Beside the hidden box that watches the text size (4.1).
    expect(host.querySelectorAll(':scope > :not(span[aria-hidden="true"])')).toHaveLength(1);
    expect(host.querySelector('.lc-bar-chart__target, .lc-bar-chart__no-value')).toBeNull();
    // 10 px above and 30 px below the plot.
    expect(bars()[0].y + bars()[0].h).toBeCloseTo(170, 5);
  });

  describe('legend', () => {
    it('off by default; names value and target with a swatch and a tick', () => {
      expect(render({ data: YEAR }).all('.lc-bar-chart__legend')).toHaveLength(0);
      const { texts, all } = render({ data: YEAR, showLegend: true, color: 'var(--lc-mark)', valueLegend: 'Ist', targetLabel: 'Plan' });
      expect(texts('.lc-bar-chart__legend-item')).toEqual(['Ist', 'Plan']);
      expect(all('.lc-bar-chart__legend-swatch')[0].getAttribute('fill')).toBe('var(--lc-mark)');
      expect(all('.lc-bar-chart__legend-tick')).toHaveLength(1);
      expect(all('[role="img"] .lc-bar-chart__legend')).toHaveLength(0);
    });

    // Since 4.2 the sheet places each beside the first line of its name, by its height (`chart-large-text.spec.ts`).
    it('the swatch is 10 px high, the tick 12 px, which its class says', () => {
      const { all } = render({ data: YEAR, showLegend: true });
      expect(all('.lc-bar-chart__legend-glyph').map((glyph) => [glyph.getAttribute('height'), glyph.classList.contains('lc-bar-chart__legend-glyph--tick')])).toEqual([
        ['10', false],
        ['12', true],
      ]);
    });

    it('bars in several colours: the swatch is a colour a bar has; no targets: no tick entry', () => {
      const { texts, all } = render({ data: [{ value: 1, color: 'red' }, { value: 2, color: 'blue' }], showLegend: true });
      expect(texts('.lc-bar-chart__legend-item')).toEqual(['Value']);
      expect(all('.lc-bar-chart__legend-swatch')[0].getAttribute('fill')).toBe('red');
    });

    it('one entry per group, named by it, with the group colour; the target after them', () => {
      const { texts, all } = render({
        data: [{ value: 5, group: 'Actual', color: 'var(--lc-area-1)' }, { value: 7, group: 'Forecast', color: 'var(--lc-area-2)' }, { value: 6, group: 'Actual', color: 'var(--lc-area-1)', target: 8 }],
        showLegend: true,
        targetLabel: 'Plan',
      });
      expect(texts('.lc-bar-chart__legend-item')).toEqual(['Actual', 'Forecast', 'Plan']);
      expect(all('.lc-bar-chart__legend-swatch').map((s) => s.getAttribute('fill'))).toEqual(['var(--lc-area-1)', 'var(--lc-area-2)']);
    });

    it('colours bars by group in palette order when no colour is given', () => {
      const { all } = render({ data: [{ value: 5, group: 'A' }, { value: 7, group: 'B' }, { value: 6, group: 'A' }] });
      expect(all('.lc-bar-chart__bar').map((bar) => bar.getAttribute('fill'))).toEqual(['var(--lc-area-1)', 'var(--lc-area-2)', 'var(--lc-area-1)']);
    });
  });

  it('the tick is a line in the text colour with a halo; forced colours CanvasText on Canvas', () => {
    expect(css).toMatch(/\.lc-bar-chart__target \{\s*fill: var\(--lc-ink\);/);
    expect(css).toMatch(/stroke: var\(--lc-surface\);\s*stroke-width: 3px;\s*paint-order: stroke;/);
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-bar-chart__target \{\s*fill: CanvasText;/);
  });
});
