import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CalendarComponent, type CalendarEvent } from '@lifecorner/angular-ui-kit/calendar';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DonutChartComponent, type DonutSegment } from '@lifecorner/angular-ui-kit/donut-chart';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { MonthGridComponent, type MonthGridMonth } from '@lifecorner/angular-ui-kit/month-grid';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PopoverComponent } from '@lifecorner/angular-ui-kit/popover';
import { SkeletonComponent } from '@lifecorner/angular-ui-kit/skeleton';
import { SpinnerComponent } from '@lifecorner/angular-ui-kit/spinner';
import { SummaryBandComponent } from '@lifecorner/angular-ui-kit/summary-band';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import {
  budgetTotalMinor,
  costsTotalMinor,
  customerById,
  invoiceNumber,
  invoices,
  me,
  projects,
  taskStatus,
  tasks,
  type TaskStatus,
  tickets,
} from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The start after sign-in: the budget at a glance, what is due, the visits and the latest activity. */
@Component({
  selector: 'demo-overview-page',
  imports: [
    AlertComponent,
    AppPageComponent,
    BarListComponent,
    ButtonComponent,
    CalendarComponent,
    CardComponent,
    DonutChartComponent,
    IconComponent,
    IconTileComponent,
    ListComponent,
    MonthGridComponent,
    NextStepCardComponent,
    PageHeaderComponent,
    PopoverComponent,
    SkeletonComponent,
    SpinnerComponent,
    SummaryBandComponent,
    TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page contentMaxWidth="1120px">
      <lc-page-header [noPaddingX]="true" paddingTop="none" [title]="t().overview.greeting" [subtitle]="t().overview.date" [overline]="t().overview.title" />

      <lc-summary-band
        [label]="t().overview.spent"
        [value]="wholeEuro()(costsTotalMinor / 100)"
        [note]="budgetLine()"
        [progress]="budgetShare"
        [progressLabel]="t().overview.budgetUsed"
      >
        <lc-popover slot="action" align="end">
          <lc-button popover-trigger variant="ghost" tone="neutral" size="sm" hitArea="touch" [iconOnly]="true" [ariaLabel]="t().overview.details"
            ><lc-icon name="info-circle" [decorative]="true"
          /></lc-button>
          <div popover-content class="demo-popover">
            <p class="demo-strong">{{ t().overview.detailsTitle }}</p>
            <p>{{ t().overview.detailsText }}</p>
          </div>
        </lc-popover>
      </lc-summary-band>

      <lc-alert tone="danger" [title]="t().overview.overdueTitle" [message]="t().overview.overdueText" role="status">
        <lc-button slot="action" variant="outline" size="sm" hitArea="touch" (clicked)="go('/projects')">{{ t().overview.remind }}</lc-button>
      </lc-alert>

      <ul class="demo-tiles">
        @for (tile of tiles(); track tile.label) {
          <li class="demo-tile">
            <lc-icon-tile [name]="tile.icon" [accent]="tile.accent" size="md" />
            <div>
              <p class="demo-muted">{{ tile.label }}</p>
              <p class="demo-figure">{{ tile.value }}</p>
            </div>
          </li>
        }
      </ul>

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

      <div class="demo-two">
        <lc-card [title]="t().overview.openByProject" variant="outlined" [headingLevel]="2">
          <lc-bar-list [items]="openByProject()" [ariaLabel]="t().overview.openByProject" [valueAriaLabel]="openTaskName()" />
        </lc-card>
        <lc-card [title]="t().overview.tasksByStatus" variant="outlined" [headingLevel]="2">
          <lc-donut-chart [segments]="taskSegments()" [centerValue]="'' + tasks.length" [centerLabel]="t().overview.tasksAll" [showLegend]="true" [ariaLabel]="t().overview.tasksByStatus" />
        </lc-card>
      </div>

      <section class="demo-block" aria-labelledby="visits-title">
        <h2 id="visits-title" class="demo-h2">{{ t().overview.calendar }}</h2>
        @defer (on idle) {
          <lc-calendar [events]="visits()" [locale]="lang.locale()" [labels]="calendarLabels()" view="month" />
        } @placeholder {
          <lc-skeleton variant="rect" height="360px" />
        }
      </section>

      <div class="demo-two">
        <section class="demo-block" aria-labelledby="months-title">
          <h2 id="months-title" class="demo-h2">{{ t().overview.invoicesMonths }}</h2>
          <lc-month-grid [year]="2026" [months]="invoiceMonths()" [stateLabels]="monthLabels()" [locale]="lang.locale()" [ariaLabel]="t().overview.invoicesMonths" />
        </section>
        <section class="demo-block" aria-labelledby="activity-title">
          <h2 id="activity-title" class="demo-h2">{{ t().overview.activity }}</h2>
          <lc-list [items]="activity()" [showDividers]="true" />
        </section>
      </div>
    </lc-app-page>
  `,
})
export class OverviewPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  protected readonly me = me;
  protected readonly tasks = tasks;
  protected readonly costsTotalMinor = costsTotalMinor;
  /** Costs so far in percent of all budgets. */
  protected readonly budgetShare = Math.round((100 * costsTotalMinor) / budgetTotalMinor);

  protected readonly openInvoices = invoices.filter((i) => i.status === 'open' || i.status === 'overdue').length;
  protected readonly openTasks = tasks.filter((x) => x.status !== 'done').length;
  protected readonly openTickets = tickets.filter((x) => x.status !== 'solved').length;

  /** Whole euros. */
  protected readonly wholeEuro = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  });

  /** "€140,005 of €308,600 budget". */
  protected readonly budgetLine = computed(() =>
    this.t().overview.ofBudget.replace('{budget}', this.wholeEuro()(budgetTotalMinor / 100)),
  );

  /** The three figures of the quick row (the icon tile's colour is the area it belongs to). */
  protected readonly tiles = computed(() => [
    { icon: 'wallet', accent: 1 as const, label: this.t().overview.openInvoices, value: `${this.openInvoices}` },
    { icon: 'check-circle', accent: 2 as const, label: this.t().overview.tasksOpen, value: `${this.openTasks}` },
    { icon: 'bell-alert', accent: 3 as const, label: this.t().overview.tickets, value: `${this.openTickets}` },
  ]);

  /** Open tasks per project, the bar's length is the count. */
  protected readonly openByProject = computed<BarListItem[]>(() =>
    projects.map((p, i) => ({
      id: p.slug,
      label: this.lang.text(p.name),
      value: tasks.filter((x) => x.project === p.slug && x.status !== 'done').length,
      accent: ((i % 6) + 1) as BarListItem['accent'],
    })),
  );

  /** The accessible value of a bar: "Dachgarten Morgenbucht: 3 open tasks". */
  protected readonly openTaskName = computed(() => {
    const word = this.lang.lang() === 'de' ? 'offene Aufgaben' : 'open tasks';
    return (value: number, item: BarListItem) => `${item.label}: ${value} ${word}`;
  });

  protected readonly taskSegments = computed<DonutSegment[]>(() =>
    (Object.keys(taskStatus) as TaskStatus[]).map((status) => ({
      label: this.lang.text(taskStatus[status]),
      value: tasks.filter((x) => x.status === status).length,
    })),
  );

  protected readonly calendarLabels = computed(() =>
    this.lang.lang() === 'de'
      ? { today: 'Heute', day: 'Tag', week: 'Woche', month: 'Monat', previous: 'Zurück', next: 'Weiter' }
      : { today: 'Today', day: 'Day', week: 'Week', month: 'Month', previous: 'Previous', next: 'Next' },
  );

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

  protected go(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
