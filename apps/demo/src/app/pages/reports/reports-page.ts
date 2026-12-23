import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { BarChartComponent } from '@lifecorner/angular-ui-kit/bar-chart';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { FunnelChartComponent } from '@lifecorner/angular-ui-kit/funnel-chart';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { HeatmapComponent } from '@lifecorner/angular-ui-kit/heatmap';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { DonutChartComponent } from '@lifecorner/angular-ui-kit/donut-chart';
import { ProgressRingComponent } from '@lifecorner/angular-ui-kit/progress-ring';
import { RadarChartComponent } from '@lifecorner/angular-ui-kit/radar-chart';
import { ScatterPlotComponent } from '@lifecorner/angular-ui-kit/scatter-plot';
import { SkeletonComponent } from '@lifecorner/angular-ui-kit/skeleton';
import { SparklineComponent } from '@lifecorner/angular-ui-kit/sparkline';
import { SpinnerComponent } from '@lifecorner/angular-ui-kit/spinner';
import { StackedBarChartComponent, type StackedBarCategory, type StackedBarLegend } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { StatTrendComponent } from '@lifecorner/angular-ui-kit/stat-trend';
import { StateStripComponent, type StateStripSegment } from '@lifecorner/angular-ui-kit/state-strip';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { budgetTotalMinor, costCentres, costsMinor, costsTotalMinor, invoices, projects, services, tasks, ticketPriority, tickets } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The figures behind the overview: how hours, costs, the pipeline and the work develop. */
@Component({
  selector: 'demo-reports-page',
  imports: [
    AppPageComponent,
    AreaChartComponent,
    BarChartComponent,
    CardComponent,
    DateRangePickerComponent,
    FunnelChartComponent,
    GaugeComponent,
    HeatmapComponent,
    LineChartComponent,
    PageHeaderComponent,
    DonutChartComponent,
    ProgressRingComponent,
    RadarChartComponent,
    ScatterPlotComponent,
    SkeletonComponent,
    SparklineComponent,
    SpinnerComponent,
    StackedBarChartComponent,
    StatTrendComponent,
    StateStripComponent,
    StatusDotComponent,
    ToggleGroupComponent,
    TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page contentMaxWidth="1120px">
      <lc-page-header [noPaddingX]="true" [title]="t().reports.title" [subtitle]="t().reports.lead" />

      <div class="demo-toolbar-row">
        <lc-toggle-group [options]="periods()" [(selected)]="period" [ariaLabel]="t().overview.period" />
        <lc-date-range-picker
          [label]="t().overview.range"
          [locale]="lang.locale()"
          [placeholder]="kit().dateRange.placeholder"
          [clearAriaLabel]="kit().dateRange.clear"
          [previousMonthAriaLabel]="kit().dateRange.previousMonth"
          [nextMonthAriaLabel]="kit().dateRange.nextMonth"
          [selectStartLabel]="kit().dateRange.selectStart"
          [selectEndLabel]="kit().dateRange.selectEnd"
        />
      </div>

      <div class="demo-stats">
        <lc-card variant="outlined"><lc-stat-trend [fullWidth]="true" [label]="t().overview.budget" [value]="compact(budgetTotalMinor)" [change]="budgetChange()" direction="up" tone="success" [labels]="trendLabels()" [sparklineData]="trends.budget" [sparklineAriaLabel]="trendName(trends.budget)" /></lc-card>
        <lc-card variant="outlined"><lc-stat-trend [fullWidth]="true" [label]="t().overview.openInvoices" [value]="'' + openInvoices" change="+1" direction="up" tone="danger" [labels]="trendLabels()" [sparklineData]="trends.invoices" [sparklineAriaLabel]="trendName(trends.invoices)" /></lc-card>
        <lc-card variant="outlined"><lc-stat-trend [fullWidth]="true" [label]="t().overview.tasksOpen" [value]="'' + openTasks" change="−2" direction="down" tone="success" [labels]="trendLabels()" [sparklineData]="trends.tasks" [sparklineAriaLabel]="trendName(trends.tasks)" /></lc-card>
        <lc-card variant="outlined"><lc-stat-trend [fullWidth]="true" [label]="t().overview.tickets" [value]="'' + openTickets" change="0" direction="neutral" tone="neutral" [labels]="trendLabels()" [sparklineData]="trends.tickets" [sparklineAriaLabel]="trendName(trends.tickets)" /></lc-card>
      </div>

      @defer (on idle) {
        <div class="demo-charts">
          <lc-card [title]="t().reports.hours" variant="outlined" [headingLevel]="2">
            <lc-line-chart [series]="hoursSeries()" [labels]="months()" [showLegend]="true" [ariaLabel]="t().reports.hours" />
          </lc-card>
          <lc-card [title]="t().reports.costs" variant="outlined" [headingLevel]="2">
            <lc-stacked-bar-chart [categories]="costCategories()" [legends]="costLegends()" [emphasized]="2" [showLegend]="true" [ariaLabel]="t().reports.costs" />
          </lc-card>
          <lc-card [title]="t().reports.budget" variant="outlined" [headingLevel]="2">
            <lc-bar-chart
              [data]="budgetBars()"
              orientation="horizontal"
              labelLayout="wrap"
              [formatValue]="wholeEuro()"
              [showLegend]="true"
              [valueLegend]="t().overview.costsToDate"
              [targetLegend]="t().overview.budgetLegend"
              [chartLabel]="t().reports.budget"
              [targetLabel]="kit().targetBar.target"
              [noValueLabel]="kit().barChart.noValue"
            />
          </lc-card>
          <lc-card [title]="t().reports.services" variant="outlined" [headingLevel]="2">
            <lc-area-chart [series]="serviceSeries()" [labels]="months()" [stacked]="true" [showLegend]="true" [ariaLabel]="t().reports.services" />
          </lc-card>
          <lc-card [title]="t().reports.pipeline" variant="outlined" [headingLevel]="2">
            <lc-funnel-chart [steps]="funnel()" [showValues]="true" [ariaLabel]="t().reports.pipeline" />
          </lc-card>
          <lc-card [title]="t().reports.heat" variant="outlined" [headingLevel]="2">
            <lc-heatmap [data]="heat" [rowLabels]="weeks()" [colLabels]="weekdays()" [ariaLabel]="t().reports.heat" />
          </lc-card>
          <lc-card [title]="t().reports.hoursVsArea" variant="outlined" [headingLevel]="2">
            <lc-scatter-plot [series]="scatter()" [width]="280" [height]="220" [interactive]="false" xAxisLabel="m²" [yAxisLabel]="lang.lang() === 'de' ? 'Stunden' : 'Hours'" [ariaLabel]="t().reports.hoursVsArea" />
          </lc-card>
          <lc-card [title]="t().reports.radar" variant="outlined" [headingLevel]="2">
            <lc-radar-chart [series]="radarSeries()" [axes]="radarAxes()" [size]="220" [ariaLabel]="t().reports.radar" />
          </lc-card>
          <lc-card [title]="t().reports.tickets" variant="outlined" [headingLevel]="2">
            <lc-donut-chart [segments]="ticketSegments()" [showLegend]="true" [ariaLabel]="t().reports.tickets" />
          </lc-card>
          <lc-card [title]="t().reports.budgetUse" variant="outlined" [headingLevel]="2">
            <div class="demo-row">
              <lc-progress-ring [value]="72" [showValue]="true" size="lg" [ariaLabel]="t().reports.progress" />
              <lc-gauge [value]="budgetShare" [max]="100" suffix="%" [label]="t().detail.budgetUse" [ariaLabel]="lang.gaugeName(t().detail.budgetUse, budgetShare)" />
              <lc-sparkline [data]="trends.budget" tone="primary" [width]="120" [height]="40" [ariaLabel]="t().overview.budget" />
            </div>
            <p class="demo-muted">{{ t().reports.progressText }}</p>
          </lc-card>
          <lc-card [title]="t().reports.watering" variant="outlined" [headingLevel]="2">
            <lc-state-strip [segments]="nights()" [stateLabels]="kit().states" [ariaLabel]="t().reports.watering" />
            <div class="demo-row">
              <lc-status-dot tone="primary" [label]="lang.lang() === 'de' ? 'Läuft' : 'Running'" />
              <span [lcTooltip]="t().overview.infoTip" tabindex="0" class="demo-muted">{{ lang.text(projects[0].name) }}</span>
            </div>
          </lc-card>
        </div>
      } @placeholder {
        <div class="demo-charts" [attr.aria-label]="t().overview.loading" role="status">
          <lc-spinner size="sm" [loadingLabel]="t().overview.loading" />
          @for (i of [1, 2, 3, 4]; track i) {
            <lc-skeleton variant="rect" height="220px" />
          }
        </div>
      }
    </lc-app-page>
  `,
})
export class ReportsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  protected readonly projects = projects;
  protected readonly budgetTotalMinor = budgetTotalMinor;
  protected readonly budgetShare = Math.round((100 * costsTotalMinor) / budgetTotalMinor);
  protected readonly openInvoices = invoices.filter((i) => i.status === 'open' || i.status === 'overdue').length;
  protected readonly openTasks = tasks.filter((x) => x.status !== 'done').length;
  protected readonly openTickets = tickets.filter((x) => x.status !== 'solved').length;
  protected readonly period = signal('month');

  /** The tiles' figures of the last six months (the budget in thousands of euros). */
  protected readonly trends = {
    budget: [248, 262, 271, 280, 296, 308.6],
    invoices: [2, 3, 3, 4, 3, 4],
    tasks: [12, 11, 11, 10, 9, 8],
    tickets: [5, 6, 5, 6, 5, 5],
  };

  /** "+4.2 %" in English, "+4,2 %" in German. */
  protected readonly budgetChange = computed(() => `${new Intl.NumberFormat(this.lang.locale(), { signDisplay: 'always' }).format(4.2)} %`);

  /** Site visits per weekday (Mon–Fri) over four weeks. */
  protected readonly heat = [
    [3, 4, 2, 5, 1],
    [2, 5, 3, 4, 2],
    [4, 3, 4, 6, 1],
    [1, 4, 2, 3, 2],
  ];

  protected readonly periods = computed<ToggleOption[]>(() => [
    { value: 'week', label: this.t().overview.week },
    { value: 'month', label: this.t().overview.month },
    { value: 'year', label: this.t().overview.year },
  ]);

  protected readonly trendLabels = computed(() =>
    this.lang.lang() === 'de'
      ? { up: 'gestiegen', down: 'gesunken', unchanged: 'unverändert', positive: 'günstig', negative: 'ungünstig', neutral: 'neutral' }
      : {},
  );

  protected readonly months = computed(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { month: 'short' });
    return [5, 6, 7, 8, 9, 10].map((m) => f.format(new Date(2026, m, 1)));
  });

  protected readonly weekdays = computed(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short' });
    return [2, 3, 4, 5, 6].map((d) => f.format(new Date(2026, 10, d)));
  });

  protected readonly weeks = computed(() => (this.lang.lang() === 'de' ? ['KW 44', 'KW 45', 'KW 46', 'KW 47'] : ['Week 44', 'Week 45', 'Week 46', 'Week 47']));

  /** Green roofs first: the longest German name („Dachbegrünung“) sits on the top axis, where it has the card's width. */
  protected readonly radarAxes = computed(() =>
    [...services].sort((a, b) => Number(b.id === 'green-roofs') - Number(a.id === 'green-roofs')).map((s) => this.lang.text(s.name)),
  );

  protected readonly hoursSeries = computed(() => [
    { label: this.lang.lang() === 'de' ? 'Stunden 2026' : 'Hours 2026', data: [410, 455, 498, 520, 486, 462] },
    { label: this.lang.lang() === 'de' ? 'Plan' : 'Plan', data: [420, 440, 480, 500, 480, 460], dashed: true },
  ]);

  protected readonly serviceSeries = computed(() =>
    services.slice(0, 3).map((s, i) => ({ label: this.lang.text(s.name), data: [120, 130, 150, 160, 140, 130].map((v) => v - i * 30) })),
  );

  protected readonly budgetBars = computed(() =>
    projects.map((p) => ({ label: this.lang.text(p.name), value: costsMinor(p) / 100, target: p.budgetMinor / 100, noValue: p.status === 'proposal' })),
  );

  /** Whole euros for the charts. */
  protected readonly wholeEuro = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  });

  /** The cost centres per month; the legend shows each centre's share of the year. */
  private readonly costRows = [
    { month: 8, values: [8, 5, 18, 4] },
    { month: 9, values: [9, 6, 17, 4] },
    { month: 10, values: [10, 7, 16, 4] },
  ];

  protected readonly costCategories = computed<StackedBarCategory[]>(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { month: 'short' });
    return this.costRows.map((r) => ({ label: f.format(new Date(2026, r.month, 1)), values: r.values }));
  });

  protected readonly costLegends = computed<StackedBarLegend[]>(() => {
    const sums = costCentres.map((_, c) => this.costRows.reduce((sum, r) => sum + r.values[c], 0));
    const total = sums.reduce((a, b) => a + b, 0);
    return costCentres.map((c, i) => ({ label: this.lang.text(c), value: `${Math.round((100 * sums[i]) / total)} %` }));
  });

  protected readonly ticketSegments = computed(() =>
    (Object.keys(ticketPriority) as (keyof typeof ticketPriority)[]).map((priority) => ({
      label: this.lang.text(ticketPriority[priority]),
      value: tickets.filter((x) => x.priority === priority).length,
    })),
  );

  protected readonly funnel = computed(() => {
    const de = this.lang.lang() === 'de';
    return [
      { label: de ? 'Kunden' : 'Customers', value: 6 },
      { label: de ? 'Angebote' : 'Proposals', value: 5 },
      { label: de ? 'Aufträge' : 'Contracts', value: 4 },
      { label: de ? 'Abgeschlossen' : 'Completed', value: 1 },
    ];
  });

  protected readonly radarSeries = computed(() => [{ label: this.lang.lang() === 'de' ? 'Stunden' : 'Hours', data: [85, 60, 70, 55, 30, 75] }]);

  protected readonly scatter = computed(() => [
    {
      label: this.t().nav.projects,
      data: projects.map((p, i) => ({ x: [420, 260, 180, 640, 90][i], y: [380, 120, 210, 450, 20][i], label: this.lang.text(p.name) })),
    },
  ]);

  protected readonly nights = computed<StateStripSegment[]>(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short', day: 'numeric' });
    const tones: StateStripSegment['tone'][] = ['success', 'success', 'warning', 'success', 'success', 'danger', 'success'];
    return tones.map((tone, i) => ({ tone, label: f.format(new Date(2026, 10, 10 + i)) }));
  });

  /** A short amount for the tiles ("€309K"). */
  protected compact(minor: number): string {
    return new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 }).format(minor / 100);
  }

  /** The accessible name of a tile's sparkline ("Last 6 months: min 2, max 4, last 4"). */
  protected trendName(data: number[]): string {
    const format = (value: number) => value.toLocaleString(this.lang.locale());
    return this.kit()
      .trend.name.replace('{n}', String(data.length))
      .replace('{min}', format(Math.min(...data)))
      .replace('{max}', format(Math.max(...data)))
      .replace('{last}', format(data[data.length - 1]));
  }
}
