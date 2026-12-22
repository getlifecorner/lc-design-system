import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AreaChartComponent } from '@lifecorner/angular-ui-kit/area-chart';
import { BarChartComponent } from '@lifecorner/angular-ui-kit/bar-chart';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CalendarComponent, type CalendarEvent } from '@lifecorner/angular-ui-kit/calendar';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DateRangePickerComponent } from '@lifecorner/angular-ui-kit/date-range-picker';
import { DonutChartComponent } from '@lifecorner/angular-ui-kit/donut-chart';
import { FunnelChartComponent } from '@lifecorner/angular-ui-kit/funnel-chart';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { HeatmapComponent } from '@lifecorner/angular-ui-kit/heatmap';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { LineChartComponent } from '@lifecorner/angular-ui-kit/line-chart';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { MonthGridComponent, type MonthGridMonth } from '@lifecorner/angular-ui-kit/month-grid';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PieChartComponent } from '@lifecorner/angular-ui-kit/pie-chart';
import { PopoverComponent } from '@lifecorner/angular-ui-kit/popover';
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
import { TargetBarComponent } from '@lifecorner/angular-ui-kit/target-bar';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import {
  budgetTotalMinor,
  costCentres,
  costsMinor,
  costsTotalMinor,
  customerById,
  invoiceNumber,
  invoices,
  me,
  projects,
  services,
  taskStatus,
  tasks,
  ticketPriority,
  tickets,
} from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The signed-in start: what is due, the figures and the latest activity. */
@Component({
  selector: 'demo-overview-page',
  imports: [
    AlertComponent,
    AppPageComponent,
    AreaChartComponent,
    BarChartComponent,
    ButtonComponent,
    CalendarComponent,
    CardComponent,
    DateRangePickerComponent,
    DonutChartComponent,
    FunnelChartComponent,
    GaugeComponent,
    HeatmapComponent,
    IconComponent,
    LineChartComponent,
    ListComponent,
    MonthGridComponent,
    NextStepCardComponent,
    PageHeaderComponent,
    PieChartComponent,
    PopoverComponent,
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
    TargetBarComponent,
    ToggleGroupComponent,
    TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page class="demo-overview" columns="main-side">
      <lc-page-header class="demo-band-head" size="title" [noPaddingX]="true" paddingTop="none" [title]="t().overview.greeting" [subtitle]="t().overview.date" [overline]="t().overview.title" />

      <lc-alert variant="error" [title]="t().overview.overdueTitle" [message]="t().overview.overdueText" role="status">
        <lc-button slot="action" variant="outline" size="sm" hitArea="touch" (clicked)="go('/projects')">{{ t().overview.remind }}</lc-button>
      </lc-alert>

      <div class="demo-steps">
        <lc-next-step-card
          layout="row"
          variant="soft"
          actionSize="lg"
          tone="warning"
          icon="alert-triangle"
          titleTag="h2"
          [cardTitle]="t().overview.next1"
          [message]="t().overview.next1Text"
          [primaryLabel]="t().overview.next1Primary"
          [secondaryLabel]="t().overview.next1Secondary"
          (primaryClick)="go('/projects/halmgrund-green-roof')"
        />
        <lc-next-step-card
          layout="row"
          variant="soft"
          actionSize="lg"
          tone="info"
          icon="info-circle"
          titleTag="h2"
          [cardTitle]="t().overview.next2"
          [message]="t().overview.next2Text"
          [primaryLabel]="t().overview.next2Primary"
          (primaryClick)="go('/projects/ostkai-courtyard')"
        />
      </div>

      <section class="demo-block" page-column aria-labelledby="figures-title">
        <div class="demo-block__head">
          <h2 id="figures-title" class="demo-h2">{{ t().overview.figures }}</h2>
          <lc-popover align="end">
            <lc-button popover-trigger variant="ghost" size="sm" hitArea="touch" [iconOnly]="true" [ariaLabel]="t().overview.details"
              ><lc-icon name="info-circle" [decorative]="true"
            /></lc-button>
            <div popover-content class="demo-popover">
              <p class="demo-strong">{{ t().overview.detailsTitle }}</p>
              <p>{{ t().overview.detailsText }}</p>
            </div>
          </lc-popover>
        </div>
        <div class="demo-toolbar-row">
          <lc-toggle-group [options]="periods()" [(selected)]="period" [ariaLabel]="t().overview.period" [touchTarget]="true" />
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
          <lc-stat-trend [fullWidth]="true" [label]="t().overview.budget" [value]="compact(budgetTotalMinor)" [change]="budgetChange()" direction="up" sentiment="positive" [labels]="trendLabels()" [sparklineData]="trends.budget" [sparklineAriaLabel]="trendName(trends.budget)" />
          <lc-stat-trend [fullWidth]="true" [label]="t().overview.openInvoices" [value]="'' + openInvoices" change="+1" direction="up" sentiment="negative" [labels]="trendLabels()" [sparklineData]="trends.invoices" [sparklineAriaLabel]="trendName(trends.invoices)" />
          <lc-stat-trend [fullWidth]="true" [label]="t().overview.tasksOpen" [value]="'' + openTasks" change="−2" direction="down" sentiment="positive" [labels]="trendLabels()" [sparklineData]="trends.tasks" [sparklineAriaLabel]="trendName(trends.tasks)" />
          <lc-stat-trend [fullWidth]="true" [label]="t().overview.tickets" [value]="'' + openTickets" change="0" direction="neutral" sentiment="neutral" [labels]="trendLabels()" [sparklineData]="trends.tickets" [sparklineAriaLabel]="trendName(trends.tickets)" />
        </div>
        <h3 class="demo-h3">{{ t().overview.strip }}</h3>
        <lc-state-strip [segments]="nights()" [stateLabels]="kit().states" [ariaLabel]="t().overview.strip" />
        <div class="demo-row">
          <lc-status-dot tone="run" [label]="lang.lang() === 'de' ? 'Läuft' : 'Running'" />
          <span [lcTooltip]="t().overview.infoTip" tabindex="0" class="demo-muted">{{ lang.text(projects[0].name) }}</span>
        </div>
      </section>

      <div page-column>
        <lc-card [title]="t().overview.visitTitle" variant="outlined" [headingLevel]="2" footerLayout="equal-inline">
          <p class="demo-muted">{{ t().overview.visitText }}</p>
          <div card-footer>
            <lc-button variant="outline" size="lg" [fullWidth]="true" (clicked)="answer(true)">{{ t().overview.visitYes }}</lc-button>
            <lc-button variant="outline" size="lg" [fullWidth]="true" (clicked)="answer(false)">{{ t().overview.visitOther }}</lc-button>
          </div>
        </lc-card>
        <lc-card [title]="t().overview.budget" variant="outlined" [headingLevel]="2">
          <div class="demo-budget">
            <p class="demo-muted">{{ budgetLine() }}</p>
            <lc-target-bar
              size="lg"
              [value]="costsTotalMinor / 100"
              [target]="budgetTotalMinor / 100"
              [formatValue]="wholeEuro()"
              [valueLabel]="t().overview.costsToDate"
              [targetLabel]="kit().targetBar.target"
            />
            <div class="demo-row">
              <lc-gauge [value]="budgetShare" [max]="100" suffix="%" [label]="t().detail.budgetUse" [ariaLabel]="lang.gaugeName(t().detail.budgetUse, budgetShare)" />
              <lc-sparkline [data]="trends.budget" color="primary" [width]="120" [height]="40" [ariaLabel]="t().overview.budget" />
            </div>
          </div>
        </lc-card>
      </div>

      @defer (on idle) {
        <div class="demo-charts">
          <lc-card [title]="t().overview.hoursByMonth" variant="outlined" [headingLevel]="3">
            <lc-line-chart [series]="hoursSeries()" [labels]="months()" [showLegend]="true" [ariaLabel]="t().overview.hoursByMonth" />
          </lc-card>
          <lc-card [title]="t().overview.services" variant="outlined" [headingLevel]="3">
            <lc-area-chart [series]="serviceSeries()" [labels]="months()" [stacked]="true" [showLegend]="true" [ariaLabel]="t().overview.services" />
          </lc-card>
          <lc-card [title]="t().overview.budgetByProject" variant="outlined" [headingLevel]="3">
            <lc-bar-chart
              [data]="budgetBars()"
              orientation="horizontal"
              labelLayout="wrap"
              [formatValue]="wholeEuro()"
              [showLegend]="true"
              [valueLegend]="t().overview.costsToDate"
              [targetLegend]="t().overview.budgetLegend"
              [chartLabel]="t().overview.budgetByProject"
              [targetLabel]="kit().targetBar.target"
              [noValueLabel]="kit().barChart.noValue"
            />
          </lc-card>
          <lc-card [title]="t().overview.costs" variant="outlined" [headingLevel]="3">
            <lc-stacked-bar-chart [categories]="costCategories()" [legends]="costLegends()" [showLegend]="true" [ariaLabel]="t().overview.costs" />
          </lc-card>
          <lc-card [title]="t().overview.tasksByStatus" variant="outlined" [headingLevel]="3">
            <lc-donut-chart [segments]="taskSegments()" [centerValue]="'' + tasks.length" [centerLabel]="t().overview.tasksAll" [showLegend]="true" [ariaLabel]="t().overview.tasksByStatus" />
          </lc-card>
          <lc-card [title]="t().overview.ticketsByPriority" variant="outlined" [headingLevel]="3">
            <lc-pie-chart [segments]="ticketSegments()" [showLegend]="true" [ariaLabel]="t().overview.ticketsByPriority" />
          </lc-card>
          <lc-card [title]="t().overview.pipeline" variant="outlined" [headingLevel]="3">
            <lc-funnel-chart [steps]="funnel()" [showValues]="true" [ariaLabel]="t().overview.pipeline" />
          </lc-card>
          <lc-card [title]="t().overview.services" variant="outlined" [headingLevel]="3">
            <lc-radar-chart [series]="radarSeries()" [axes]="radarAxes()" [size]="220" [ariaLabel]="t().overview.services" />
          </lc-card>
          <lc-card [title]="t().overview.hoursVsArea" variant="outlined" [headingLevel]="3">
            <lc-scatter-plot [series]="scatter()" [width]="280" [height]="220" [interactive]="false" xAxisLabel="m²" [yAxisLabel]="lang.lang() === 'de' ? 'Stunden' : 'Hours'" [ariaLabel]="t().overview.hoursVsArea" />
          </lc-card>
          <lc-card [title]="t().overview.activityHeat" variant="outlined" [headingLevel]="3">
            <lc-heatmap [data]="heat" [rowLabels]="weeks()" [colLabels]="weekdays()" [ariaLabel]="t().overview.activityHeat" />
          </lc-card>
          <lc-card [title]="t().overview.progress" variant="outlined" [headingLevel]="3">
            <lc-progress-ring [value]="72" [showValue]="true" size="lg" [ariaLabel]="t().overview.progress" />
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

      <section class="demo-block" aria-labelledby="months-title">
        <h2 id="months-title" class="demo-h2">{{ t().overview.invoicesMonths }}</h2>
        <lc-month-grid [year]="2026" [months]="invoiceMonths()" [stateLabels]="monthLabels()" [locale]="lang.locale()" [ariaLabel]="t().overview.invoicesMonths" />
      </section>

      <section class="demo-block" aria-labelledby="calendar-title">
        <h2 id="calendar-title" class="demo-h2">{{ t().overview.calendar }}</h2>
        @defer (on idle) {
          <lc-calendar [events]="visits()" [locale]="lang.locale()" [labels]="calendarLabels()" view="month" />
        } @placeholder {
          <lc-skeleton variant="rect" height="360px" />
        }
      </section>

      <section class="demo-block" aria-labelledby="activity-title">
        <h2 id="activity-title" class="demo-h2">{{ t().overview.activity }}</h2>
        <lc-list [items]="activity()" [showDividers]="true" />
      </section>
    </lc-app-page>
  `,
})
export class OverviewPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly me = me;
  protected readonly projects = projects;
  protected readonly tasks = tasks;
  protected readonly budgetTotalMinor = budgetTotalMinor;
  protected readonly costsTotalMinor = costsTotalMinor;
  /** Costs so far in percent of all budgets. */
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

  protected readonly calendarLabels = computed(() =>
    this.lang.lang() === 'de'
      ? { today: 'Heute', day: 'Tag', week: 'Woche', month: 'Monat', previous: 'Zurück', next: 'Weiter' }
      : { today: 'Today', day: 'Day', week: 'Week', month: 'Month', previous: 'Previous', next: 'Next' },
  );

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

  /** "€140,005 of €308,600". */
  protected readonly budgetLine = computed(() => {
    const euro = this.wholeEuro();
    return this.t().overview.ofBudget.replace('{costs}', euro(costsTotalMinor / 100)).replace('{budget}', euro(budgetTotalMinor / 100));
  });

  /** Whole euros for the charts. */
  protected readonly wholeEuro = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  });

  protected readonly costLegends = computed(() => costCentres.map((c) => ({ label: this.lang.text(c) })));

  protected readonly costCategories = computed(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { month: 'short' });
    return [8, 9, 10].map((m, i) => ({ label: f.format(new Date(2026, m, 1)), values: [8 + i, 5 + i, 18 - i, 4] }));
  });

  protected readonly taskSegments = computed(() =>
    (Object.keys(taskStatus) as (keyof typeof taskStatus)[]).map((status) => ({
      label: this.lang.text(taskStatus[status]),
      value: tasks.filter((x) => x.status === status).length,
    })),
  );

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

  protected readonly invoiceMonths = computed<MonthGridMonth[]>(() =>
    Array.from({ length: 12 }, (_, m) => {
      if (m < 8) return { state: 'before' };
      if (m > 10) return { state: 'neutral' };
      const inMonth = invoices.filter((i) => new Date(i.date).getMonth() === m);
      return { state: inMonth.every((i) => i.status === 'paid') ? 'covered' : 'missing' };
    }),
  );

  protected readonly monthLabels = computed(() => ({
    covered: this.t().overview.stateCovered,
    missing: this.t().overview.stateMissing,
    before: this.t().overview.stateBefore,
  }));

  protected readonly nights = computed<StateStripSegment[]>(() => {
    const f = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short', day: 'numeric' });
    const states: StateStripSegment['state'][] = ['success', 'success', 'warning', 'success', 'success', 'error', 'success'];
    return states.map((state, i) => ({ state, label: f.format(new Date(2026, 10, 10 + i)) }));
  });

  /** Visits in the month the calendar shows (the visitor's current month). */
  protected readonly visits = computed<CalendarEvent[]>(() => {
    const now = new Date();
    const at = (day: number, hour: number) => new Date(now.getFullYear(), now.getMonth(), day, hour);
    return projects.slice(0, 4).map((p, i) => ({
      id: `v${i}`,
      title: this.lang.text(p.name),
      start: at(3 + i * 6, 9),
      end: at(3 + i * 6, 11),
      color: (['primary', 'info', 'success', 'warning'] as const)[i],
    }));
  });

  protected readonly activity = computed<ListItem[]>(() => {
    const de = this.lang.lang() === 'de';
    const overdue = invoices.find((i) => i.status === 'overdue')!;
    return [
      { id: 'a1', label: this.lang.text(tasks[8].title), subtitle: 'Jonas Weber', icon: 'check-circle', metadata: de ? 'heute' : 'today' },
      { id: 'a2', label: invoiceNumber(overdue, this.lang.lang()), subtitle: this.lang.text(customerById(overdue.customer).name), icon: 'wallet', badge: de ? 'Überfällig' : 'Overdue', badgeVariant: 'error' },
      { id: 'a3', label: this.lang.text(tickets[0].title), subtitle: 'Ravi Menon', icon: 'bell-alert', metadata: tickets[0].id },
      { id: 'a4', label: de ? 'Aylin Demir möchte beitreten' : 'Aylin Demir would like to join', icon: 'users' },
    ];
  });

  /** A short amount for the tiles ("€309K", "309.000 €" → "309 Tsd. €"). */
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

  /** Answers the suggested site visit. */
  protected answer(works: boolean): void {
    this.toasts.show({ message: works ? this.t().overview.visitYesDone : this.t().overview.visitOtherDone, variant: 'success' });
  }

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
