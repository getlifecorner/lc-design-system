import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { BarChartComponent, type BarChartItem } from '@lifecorner/angular-ui-kit/bar-chart';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DateRangePickerComponent, type DateRange } from '@lifecorner/angular-ui-kit/date-range-picker';
import { DonutChartComponent } from '@lifecorner/angular-ui-kit/donut-chart';
import { FunnelChartComponent } from '@lifecorner/angular-ui-kit/funnel-chart';
import { HeatmapComponent } from '@lifecorner/angular-ui-kit/heatmap';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { ProgressRingComponent } from '@lifecorner/angular-ui-kit/progress-ring';
import { RadarChartComponent } from '@lifecorner/angular-ui-kit/radar-chart';
import { ScatterPlotComponent } from '@lifecorner/angular-ui-kit/scatter-plot';
import { SkeletonComponent } from '@lifecorner/angular-ui-kit/skeleton';
import { SparklineComponent } from '@lifecorner/angular-ui-kit/sparkline';
import { SpinnerComponent } from '@lifecorner/angular-ui-kit/spinner';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { StatTrendComponent } from '@lifecorner/angular-ui-kit/stat-trend';
import { StateStripComponent, type StateStripSegment } from '@lifecorner/angular-ui-kit/state-strip';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import { MONTHS, areaAndHours, costSeries, hours, load, nights, onSite, pipeline, serviceShare, trends } from '../../data/report';
import { budgetTotalMinor, costsMinor, invoices, openTasks, openTickets, projects, referenceDate, services, ticketPriority, tickets, type TicketPriority } from '../../data/sample';
import { PRIORITY_COLOR, areaColor } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);
const PERIODS: Readonly<Record<string, number>> = { three: 3, six: 6, year: MONTHS };

/** How the company develops. The period on top counts for every chart over time. */
@Component({
  selector: 'demo-reports-page',
  imports: [
    AppPageComponent, AreaChartComponent, BarChartComponent, ButtonComponent, CardComponent, DateRangePickerComponent, DonutChartComponent, FunnelChartComponent, HeatmapComponent, IconComponent,
    LineChartComponent, PageHeaderComponent, ProgressRingComponent, RadarChartComponent, ScatterPlotComponent, SkeletonComponent, SparklineComponent, SpinnerComponent, StackedBarChartComponent,
    StatTrendComponent, StateStripComponent, StatusDotComponent, ToggleGroupComponent, TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
})
export class ReportsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().reports);
  protected readonly kit = this.lang.kit;
  protected readonly color = areaColor;
  protected readonly euro = (value: number): string => this.lang.money(value * 100, false);

  // ── The period ──
  protected readonly period = signal('six');
  protected readonly periods = computed((): ToggleOption[] => [
    { value: 'three', label: this.t().three },
    { value: 'six', label: this.t().six },
    { value: 'year', label: this.t().year },
  ]);
  /** The switch sets the days; days of the visitor's own switch it off. */
  protected readonly days = linkedSignal((): DateRange => ({ start: new Date(2026, MONTHS - PERIODS[this.period()], 1), end: referenceDate }));
  protected readonly firstDay = new Date(2026, 0, 1);
  protected readonly lastDay = referenceDate;
  protected pick(range: DateRange): void {
    this.days.set(range);
  }
  /** First and last month that the days touch. */
  private readonly span = computed(() => {
    const { start, end } = this.days();
    return { from: start?.getMonth() ?? 0, to: end?.getMonth() ?? MONTHS - 1 };
  });
  private cut<T>(values: readonly T[]): T[] {
    return values.slice(this.span().from, this.span().to + 1);
  }
  protected readonly months = computed(() => {
    const format = new Intl.DateTimeFormat(this.lang.locale(), { month: 'short' });
    return this.cut(Array.from({ length: MONTHS }, (_, month) => format.format(new Date(2026, month, 1))));
  });

  // ── Four figures ──
  protected readonly figures = computed(() => {
    const t = this.t();
    const openInvoices = invoices.filter(({ status }) => status === 'open' || status === 'overdue').length;
    const percent = new Intl.NumberFormat(this.lang.locale(), { style: 'percent', maximumFractionDigits: 1 });
    return [
      { id: 'budget', icon: 'wallet', label: t.budgetAll, value: this.lang.money(budgetTotalMinor, false), change: percent.format(308.6 / 296 - 1), direction: 'up' as const, tone: 'success' as const, data: trends.budget },
      { id: 'invoices', icon: 'file-text', label: t.invoices, value: String(openInvoices), change: '1', direction: 'up' as const, tone: 'danger' as const, data: trends.invoices },
      { id: 'tasks', icon: 'checklist', label: t.tasks, value: String(openTasks.length), change: '1', direction: 'down' as const, tone: 'success' as const, data: trends.tasks },
      { id: 'tickets', icon: 'mail', label: t.tickets, value: String(openTickets.length), change: '1', direction: 'down' as const, tone: 'success' as const, data: trends.tickets },
    ].map((figure) => ({ ...figure, data: [...figure.data], name: this.trendName(figure.data) }));
  });
  protected readonly trendWords = computed(() =>
    this.lang.lang() === 'de' ? { up: 'gestiegen', down: 'gesunken', unchanged: 'unverändert', success: 'günstig', danger: 'ungünstig', neutral: 'neutral' } : {},
  );
  private trendName(data: readonly number[]): string {
    const format = (value: number) => value.toLocaleString(this.lang.locale());
    return this.kit().trend.name.replace('{n}', String(data.length)).replace('{min}', format(Math.min(...data))).replace('{max}', format(Math.max(...data))).replace('{last}', format(data[data.length - 1]));
  }

  // ── Hours ──
  protected readonly hourSeries = computed(() => [
    { label: this.t().worked, data: this.cut(hours.worked) },
    { label: this.t().planned, data: this.cut(hours.planned), dashed: true },
  ]);
  protected readonly hoursTotal = computed(() => this.t().hoursTotal.replace('{n}', sum(this.cut(hours.worked)).toLocaleString(this.lang.locale())));
  /** Green roofs first: the longest German name sits on the top axis, where it has the width of the card. */
  private readonly loadOrder = services.map((service, i) => ({ service, value: load[i] })).sort((a, b) => Number(b.service.id === 'green-roofs') - Number(a.service.id === 'green-roofs'));
  protected readonly loadAxes = computed(() => this.loadOrder.map(({ service }) => this.lang.text(service.name)));
  protected readonly loadSeries = computed(() => [{ label: this.t().loadName, data: this.loadOrder.map(({ value }) => value) }]);
  protected readonly serviceSeries = computed(() => {
    const worked = this.cut(hours.worked);
    const named = serviceShare.map(({ id, share, accent }) => ({
      label: this.lang.text(services.find((service) => service.id === id)!.name), data: worked.map((value) => Math.round(value * share)), color: areaColor(accent),
    }));
    return [...named, { label: this.t().others, data: worked.map((value, i) => value - sum(named.map(({ data }) => data[i]))), color: areaColor(0) }];
  });

  // ── Costs ──
  protected readonly costMonths = computed(() => {
    const names = this.months();
    return names.map((label, i) => ({ label, values: costSeries.map(({ months }) => this.cut(months)[i]) }));
  });
  protected readonly costLegends = computed(() => costSeries.map(({ name, accent }) => ({ label: this.lang.text(name), color: areaColor(accent) })));
  protected readonly costsTotal = computed(() => this.euro(sum(costSeries.map(({ months }) => sum(this.cut(months))))));
  protected readonly shortEuro = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 });
    return (value: number) => format.format(value);
  });
  protected readonly centres = computed(() =>
    costSeries.map(({ id, name, accent, months }) => {
      const data = this.cut(months);
      return { id, name: this.lang.text(name), accent, data, total: this.euro(sum(data)), trend: this.t().centreTrend.replace('{name}', this.lang.text(name)) };
    }),
  );

  // ── Projects ──
  protected readonly rings = computed(() => projects.map((project) => ({ slug: project.slug, name: this.lang.text(project.name), value: project.progress, accent: project.accent })));
  protected readonly budgets = computed((): BarChartItem[] =>
    projects.map((project) => ({ label: project.short, value: costsMinor(project) / 100, target: project.budgetMinor / 100, noValue: project.status === 'proposal', color: areaColor(project.accent) })),
  );
  protected readonly areaSeries = areaAndHours.map(({ area, hours: y }, i) => ({ label: projects[i].short, color: areaColor(projects[i].accent), data: [{ x: area, y, label: projects[i].short }] }));

  // ── Offers, tickets, work on site ──
  protected readonly funnel = computed(() => [this.t().step1, this.t().step2, this.t().step3, this.t().step4].map((label, i) => ({ label, value: pipeline[i] })));
  protected readonly ticketCount = String(tickets.length);
  protected readonly priorities = computed(() =>
    (Object.keys(ticketPriority) as TicketPriority[]).map((priority) => ({
      label: this.lang.text(ticketPriority[priority]), value: tickets.filter((ticket) => ticket.priority === priority).length, color: PRIORITY_COLOR[priority],
    })),
  );
  protected readonly onSite = onSite.map((week) => [...week]);
  protected readonly weeks = computed(() => [44, 45, 46, 47].map((n) => this.t().week.replace('{n}', String(n))));
  protected readonly weekdays = computed(() => {
    const format = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short' });
    return [2, 3, 4, 5, 6].map((day) => format.format(new Date(2026, 10, day)));
  });
  protected readonly nights = computed(() => {
    const format = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short', day: 'numeric' });
    return nights.map(({ tone, fault }, i) => ({ tone, label: format.format(new Date(2026, 10, 10 + i)), fault: fault && this.lang.text(fault) }));
  });
  protected readonly strip = computed((): StateStripSegment[] => this.nights().map(({ tone, label }) => ({ tone, label })));
  protected readonly faults = computed(() => this.nights().filter(({ fault }) => fault));
}
