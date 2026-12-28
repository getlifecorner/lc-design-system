import { TestBed } from '@angular/core/testing';
import { estimateTextWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { BarChartComponent } from './bar-chart.component';

/**
 * The room of a horizontal chart in the `'axis'` layout (4.0): the category
 * labels, the value labels and the tick labels stay inside the chart and don't
 * touch each other or a target tick.
 */
const PROJECTS = [
  { label: 'Dachgarten Morgenbucht', value: 51240, target: 84000 },
  { label: 'Innenhof Ostkai', value: 9765, target: 46500 },
  { label: 'Lesegarten Talbrück', value: 26520, target: 31200 },
  { label: 'Gründach Halmgrund', value: 52480, target: 128000 },
  { label: 'Terrasse Rotkessel', value: 0, target: 18900 },
];
const euros = (value: number) => `${value.toLocaleString('de-DE')} €`;

/** Width of a value label as the browser draws it: 13 px, semibold figures of one width. */
const valueWidth = (text: string) => estimateTextWidth(text, 13) * 1.06;

function render(inputs: Record<string, unknown>, width = 292) {
  const fixture = TestBed.createComponent(BarChartComponent);
  for (const [name, value] of Object.entries({ orientation: 'horizontal', ...inputs })) fixture.componentRef.setInput(name, value);
  (fixture.componentInstance as unknown as { _containerWidth: { set(n: number): void } })._containerWidth.set(width);
  fixture.detectChanges();
  const texts = (name: string) =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(`.lc-bar-chart__${name}`)).map((el) => ({
      // Without the `<title>` that a cut name has (4.2).
      text: Array.from(el.childNodes).filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim(),
      x: Number(el.getAttribute('x')),
      anchor: el.getAttribute('text-anchor'),
    }));
  return {
    labels: texts('label'),
    values: texts('value'),
    grid: texts('grid-label'),
    targets: texts('target').map((t) => t.x + 1),
    plot: Number((fixture.nativeElement as HTMLElement).querySelector('.lc-bar-chart__axis')?.getAttribute('x1')),
    name: (fixture.nativeElement as HTMLElement).querySelector('[role="img"]')?.getAttribute('aria-label') ?? '',
  };
}

describe('BarChartComponent: room of a horizontal chart (4.0)', () => {
  it('the band follows the longest category label, and no label starts before the chart', () => {
    const { labels } = render({ data: PROJECTS, formatValue: euros }, 640);
    expect(labels.map((l) => l.text)).toEqual(PROJECTS.map((p) => p.label));
    for (const { text, x } of labels) expect(x - estimateTextWidth(text, 11)).toBeGreaterThanOrEqual(0);
  });

  it('short labels keep the band of 40 px', () => {
    expect(render({ data: [{ label: 'Q1', value: 3 }] }).labels[0].x).toBe(34);
  });

  it('a label longer than 40 % of the chart ends in an ellipsis; the name keeps all of it', () => {
    const { labels, name } = render({ data: PROJECTS, formatValue: euros });
    expect(labels[0].text).toMatch(/^Dachgarten Mor.*…$/);
    expect(labels[1].text).toBe('Innenhof Ostkai');
    for (const { text, x } of labels) {
      expect(x).toBeLessThanOrEqual(0.4 * 292);
      expect(x - estimateTextWidth(text, 11)).toBeGreaterThanOrEqual(0);
    }
    expect(name).toContain('Dachgarten Morgenbucht 51.240 €');
  });

  it('without the category labels the band stays 40 px', () => {
    expect(render({ data: PROJECTS, showLabels: false, formatValue: euros }).plot).toBe(40);
    expect(render({ data: PROJECTS, formatValue: euros }).plot).toBeGreaterThan(100);
  });

  it.each([292, 640, 900])('no value label touches a target tick or leaves the chart at %i px', (width) => {
    const { values, targets } = render({ data: PROJECTS, formatValue: euros }, width);
    values.forEach(({ text, x }, i) => {
      const end = x + valueWidth(text);
      expect(end).toBeLessThanOrEqual(width);
      expect(targets[i] <= x - 2 || targets[i] >= end + 2).toBe(true);
    });
  });

  it('without targets, too, the value label of the longest bar stays inside', () => {
    const { values } = render({ data: [{ label: 'A', value: 150000 }, { label: 'B', value: 20000 }], formatValue: euros });
    for (const { text, x } of values) expect(x + valueWidth(text)).toBeLessThanOrEqual(292);
  });

  it('a negative value label has room between the category label and the plot', () => {
    const { values, labels } = render({ data: [{ label: 'Lighting', value: -40000 }, { label: 'Courtyards', value: 40000 }], formatValue: euros });
    expect(values[0].anchor).toBe('end');
    expect(values[0].x - valueWidth(values[0].text)).toBeGreaterThanOrEqual(labels[0].x);
  });

  it('a negative value of ones stays 4 px clear of the names, one that fits keeps its band (4.2)', () => {
    const band = (value: number) => {
      const { plot, labels } = render({ data: [{ label: 'Q1', value }, { label: 'Q2', value: 40000 }], formatValue: (v: number) => v.toLocaleString('de-DE') });
      return plot - 6 - labels[0].x;
    };
    // The figures have one width: „-11.111“ is drawn as wide as „-00.000“.
    expect(band(-11111)).toBeGreaterThanOrEqual(1.04 * estimateTextWidth('-00.000', 13) + 4);
    expect(band(-18)).toBe(29);
  });

  it('tick labels that would touch are thinned, and zero keeps its label', () => {
    const wide = (value: number) => `${value.toLocaleString('de-DE')} Tokens`;
    const data = [{ label: 'Mo', value: -3400000 }, { label: 'Di', value: 2900000 }];
    const { grid } = render({ data, formatValue: wide, showValues: false });
    const shown = grid.filter((g) => g.text);
    expect(shown.length).toBeLessThan(grid.length);
    expect(shown.map((g) => g.text)).toContain('0 Tokens');
    shown.slice(1).forEach((tick, i) => {
      const before = shown[i];
      expect(tick.x - before.x).toBeGreaterThanOrEqual((estimateTextWidth(tick.text, 10) + estimateTextWidth(before.text, 10)) / 2 + 4);
    });
    const short = render({ data: PROJECTS, formatValue: (v: number) => `${v / 1000}` }, 640);
    expect(short.grid.every((g) => g.text)).toBe(true);
  });
});
