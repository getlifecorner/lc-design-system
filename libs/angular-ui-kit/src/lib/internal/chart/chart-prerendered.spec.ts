import { Component } from '@angular/core';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { DonutChartComponent } from '@lifecorner/angular-ui-kit/donut-chart';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { HeatmapComponent } from '@lifecorner/angular-ui-kit/heatmap';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { WaterfallChartComponent } from '@lifecorner/angular-ui-kit/waterfall-chart';
import { HydratedPage, PAGE, hydrate } from '../../../testing/hydrate';

const MONTHS = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
const TASKS = [48, 62, 55, 71, 68, 59, 43, 51, 76, 82, 69, 94];

@Component({
  selector: PAGE,
  imports: [AreaChartComponent, DonutChartComponent, GaugeComponent, HeatmapComponent, LineChartComponent, StackedBarChartComponent, WaterfallChartComponent],
  template: `
    <lc-area-chart [series]="tasks" [labels]="months" />
    <lc-line-chart [series]="tasks" [labels]="months" />
    <lc-heatmap [data]="grid" [rowLabels]="['Mo', 'Di']" [colLabels]="months" [showValues]="true" />
    <lc-gauge [value]="64" label="Auslastung" />
    <lc-donut-chart [segments]="teams" />
    <lc-stacked-bar-chart [categories]="year" [emphasized]="11" />
    <lc-waterfall-chart [data]="balance" layout="columns" />
    <lc-waterfall-chart class="costs" [data]="costs" />
  `,
})
class PageComponent {
  readonly months = MONTHS;
  readonly tasks = [{ label: 'Aufgaben', data: TASKS }];
  readonly grid = [TASKS, TASKS];
  readonly teams = [{ label: 'Planung', value: 12 }, { label: 'Gartenpflege', value: 30 }];
  readonly year = MONTHS.map((label, i) => ({ label, values: [TASKS[i], 20] }));
  readonly balance = [{ label: 'Umsatz', value: 420, type: 'total' as const }, { label: 'Material', value: -160 }, { label: 'Lohn', value: -140 }];
  readonly costs = [{ label: 'Angebotssumme', value: 48200, type: 'total' as const }, { label: 'Materialkosten', value: -21400 }, { label: 'Subunternehmer', value: -9800 }];
}

/** The server knows neither the width of a chart nor the size of the text: it draws for 100 % text, and the browser draws again once it has measured both. */
describe('prerendered charts', () => {
  let page: HydratedPage;
  let sent: Document;

  beforeAll(async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    page = await hydrate(PageComponent);
    sent = new DOMParser().parseFromString(page.html, 'text/html');
  }, 20_000);

  afterAll(() => jest.restoreAllMocks());

  const texts = (selector: string) => Array.from(sent.querySelectorAll(selector)).map((el) => (Array.from(el.childNodes).find((node) => node.nodeType === 3 && node.textContent?.trim())?.textContent ?? '').trim());

  it('start on the HTML they were sent with', () => {
    expect([page.errors, page.lost]).toEqual([[], []]);
  });

  it.each(['lc-area-chart', 'lc-line-chart', 'lc-heatmap'])('%s: every name is drawn', (chart) => {
    expect(texts(`${chart} svg text`)).toEqual(expect.arrayContaining(MONTHS));
  });

  // Since 4.3: at the 400 px that the server draws, the names of twelve months lay over each other.
  it('lc-stacked-bar-chart: names that would touch are thinned out already on the server, the emphasized one stays', () => {
    expect(texts('lc-stacked-bar-chart .lc-stacked-bar-chart__label')).toEqual(['Februar', 'April', 'Juni', 'August', 'Oktober', 'Dezember']);
  });

  it('no value of the heatmap is smaller, and the waterfall has the columns it was asked for', () => {
    expect(page.html).not.toContain('--_value-size');
    expect(texts('lc-waterfall-chart svg text')).toEqual(expect.arrayContaining(['Umsatz', 'Material', 'Lohn']));
    expect(sent.querySelector('lc-waterfall-chart:not(.costs) .lc-waterfall-chart__rows')).toBeNull();
  });

  it('a waterfall whose width decides sends both forms and the width, so the page keeps its height', () => {
    const chart = sent.querySelector('.costs') as HTMLElement;
    expect(chart.querySelector<HTMLElement>('.lc-waterfall-chart__unmeasured')?.style.getPropertyValue('--_columns-from')).toMatch(/^[\d.]+rem$/);
    expect(chart.querySelectorAll('[role=img]')).toHaveLength(1);
    expect(chart.querySelector('[aria-hidden=true] > * > .lc-waterfall-chart__rows')?.textContent).toContain('Materialkosten');
  });

  it.each([['lc-gauge', '160'], ['lc-donut-chart', '140']])('%s: the drawing has its width before a script runs', (chart, width) => {
    expect(sent.querySelector<SVGElement>(`${chart} svg`)?.style.getPropertyValue('--_width')).toBe(width);
  });
});
