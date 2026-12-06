import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { LineChartComponent } from './line-chart.component';
import { DonutChartComponent } from '../donut-chart/donut-chart.component';
import { StackedBarChartComponent } from '../stacked-bar-chart/stacked-bar-chart.component';
import { installFakeCanvas } from '../../testing/axe-jsdom';

/**
 * 3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 4,
 * AC-28): `legendAlign` 'center' (default, as before) | 'start' on the line,
 * donut and stacked-bar charts. The left offset is measured in the browser
 * (build.md); this pins the class and the rule.
 */
describe('chart legendAlign (3.53, request 074)', () => {
  let restoreCanvas: () => void;
  beforeAll(() => (restoreCanvas = installFakeCanvas()));
  afterAll(() => restoreCanvas());

  const cases = [
    {
      name: 'line',
      type: LineChartComponent,
      inputs: { series: [{ label: 'Ist', data: [1, 2, 3] }, { label: 'Plan', data: [2, 2, 2] }], showLegend: true },
      legend: '.lc-line-chart__legend',
      scss: 'line-chart.component.scss',
    },
    {
      name: 'donut',
      type: DonutChartComponent,
      inputs: { segments: [{ value: 2, label: 'A' }, { value: 1, label: 'B' }], showLegend: true },
      legend: '.lc-donut-chart__legend',
      scss: '../donut-chart/donut-chart.component.scss',
    },
    {
      name: 'stacked-bar',
      type: StackedBarChartComponent,
      inputs: { categories: [{ label: 'Q1', values: [1, 2] }], legends: [{ label: 'A' }, { label: 'B' }] },
      legend: '.lc-stacked-bar-chart__legend',
      scss: '../stacked-bar-chart/stacked-bar-chart.component.scss',
    },
  ] as const;

  const render = (c: (typeof cases)[number], align?: string) => {
    const fixture = TestBed.createComponent(c.type as never);
    for (const [name, value] of Object.entries(c.inputs)) fixture.componentRef.setInput(name, value);
    if (align) fixture.componentRef.setInput('legendAlign', align);
    fixture.detectChanges();
    return fixture;
  };

  it.each(cases)('$name: center by default, with the legend classes as before', (c) => {
    const fixture = render(c);
    expect((fixture.componentInstance as { legendAlign: () => string }).legendAlign()).toBe('center');
    expect((fixture.nativeElement as HTMLElement).querySelector(c.legend)?.className).toBe(c.legend.slice(1));
  });

  it.each(cases)("$name: 'start' adds the modifier, items and order unchanged", (c) => {
    const el = render(c, 'start').nativeElement as HTMLElement;
    const legend = el.querySelector(c.legend) as HTMLElement;
    expect(legend.className).toBe(`${c.legend.slice(1)} ${c.legend.slice(1)}--start`);
    expect(legend.children.length).toBe(2);
  });

  it.each(cases)('$name: the modifier starts the legend at the start edge and stretches it', (c) => {
    const css = compile(resolve(__dirname, c.scss)).css;
    expect(css).toMatch(new RegExp(`\\n\\${c.legend}--start \\{\\s*justify-content: flex-start;\\s*align-self: stretch;\\s*\\}`));
  });
});
