import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { SummaryBandComponent, type SummaryBandFigure } from '@lifecorner/angular-ui-kit/summary-band';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import {
  budgetTotalMinor, costsTotalMinor, customerById, firstName, invoiceNumber, nextVisits, openTasks, openTickets, overdueInvoice, projectOf, projectStatus, projects, taskStatus, tasks, type TaskStatus,
} from '../../data/sample';
import { PROJECT_TONE } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

const STATUS_COLOR: Readonly<Record<TaskStatus, string>> = {
  done: 'var(--lc-signal-success)',
  progress: 'var(--lc-signal-info)',
  review: 'var(--lc-signal-warning)',
  todo: 'var(--lc-signal-neutral)',
};

/** The start after sign-in: how it stands, the projects, what comes next. */
@Component({
  selector: 'demo-overview-page',
  imports: [
    RouterLink, AppPageComponent, BarListComponent, ButtonLinkComponent, CardComponent, IconComponent, IconTileComponent, ListComponent, ProgressBarComponent, StackedBarChartComponent,
    StatusDotComponent, SummaryBandComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './overview-page.html',
  styleUrl: './overview-page.scss',
})
export class OverviewPage {
  private readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly o = computed(() => this.lang.t().overview);
  protected readonly openTasks = openTasks;

  protected readonly figures = computed<SummaryBandFigure[]>(() => {
    const o = this.o();
    return [
      { label: o.spentShare.replace('{share}', this.lang.percent((costsTotalMinor / budgetTotalMinor) * 100)), value: this.lang.money(costsTotalMinor, false) },
      { label: o.openTasks, value: String(openTasks.length) },
      { label: o.overdue, value: this.lang.money(overdueInvoice.amountMinor, false) },
      { label: o.openTickets, value: String(openTickets.length) },
    ];
  });

  protected readonly cards = computed(() => {
    const o = this.o();
    return projects.map((p) => {
      const name = this.lang.text(p.name);
      const status = this.lang.text(projectStatus[p.status]);
      const due = (p.status === 'completed' ? o.done : o.due).replace('{date}', this.lang.day(p.due));
      const share = this.lang.percent(p.progress);
      return { slug: p.slug, icon: p.icon, accent: p.accent, progress: p.progress, share, tone: PROJECT_TONE[p.status], name, status, due, label: `${name}, ${share}, ${status}, ${due}` };
    });
  });

  /** Rows that were answered on this page. */
  private readonly answered = signal<readonly string[]>([]);
  protected readonly next = computed<ListItem[]>(() => {
    const o = this.o();
    const customer = this.lang.text(customerById(overdueInvoice.customer).name);
    const overdueProject = projects.find((p) => p.customer === overdueInvoice.customer) ?? projects[0];
    const row = (id: string, action: string, line?: (name: string) => string): ListItem => {
      const task = tasks.find((x) => x.id === id) ?? tasks[0];
      const project = projectOf(task.project);
      const label = this.lang.text(task.title);
      return {
        id, label, icon: project.icon, iconAccent: project.accent, action, actionAriaLabel: `${action}: ${label}`,
        subtitle: `${this.lang.text(project.name)} · ${line ? line(task.assignee) : task.assignee}`,
      };
    };
    const invoice = o.invoiceRow.replace('{number}', invoiceNumber(overdueInvoice, this.lang.lang()));
    const rows: ListItem[] = [
      {
        id: 'invoice', icon: 'wallet', iconAccent: overdueProject.accent, label: invoice, subtitle: `${customer} · ${this.lang.money(overdueInvoice.amountMinor, false)}`,
        action: o.remindShort, actionAriaLabel: `${o.remindShort}: ${customer}`,
      },
      row('t10', o.markDone),
      row('t6', o.review, (name) => o.asksReview.replace('{name}', name)),
      row('t12', o.open),
    ];
    return rows.filter((x) => !this.answered().includes(x.id ?? ''));
  });

  protected readonly visits = computed<ListItem[]>(() =>
    nextVisits.map((v) => {
      const project = projectOf(v.project);
      return { id: v.id, icon: project.icon, iconAccent: project.accent, label: this.lang.text(v.title), subtitle: `${this.lang.weekday(v.start)} · ${this.lang.span(v.start, v.end)} · ${firstName(v.person)}` };
    }),
  );

  protected readonly taskCount = computed(() => this.o().taskCount.replace('{n}', String(tasks.length)));
  protected readonly statusBar = computed(() => {
    const order: readonly TaskStatus[] = ['done', 'progress', 'review', 'todo'];
    const count = (status: TaskStatus) => tasks.filter((task) => task.status === status).length;
    return {
      categories: [{ label: this.o().tasksByStatus, values: order.map(count) }],
      legends: order.map((status) => ({ label: this.lang.text(taskStatus[status]), color: STATUS_COLOR[status], value: String(count(status)) })),
    };
  });

  protected readonly perProject = computed<BarListItem[]>(() =>
    projects
      .map((p) => ({ id: p.slug, label: this.lang.text(p.name), value: openTasks.filter((task) => task.project === p.slug).length, route: `/projects/${p.slug}` }))
      .sort((a, b) => b.value - a.value),
  );
  protected readonly taskName = computed(() => {
    const o = this.o();
    return (value: number) => (value === 1 ? o.task : o.tasks.replace('{n}', String(value)));
  });

  /** Latest activity: the icon says what happened, the colour which project. */
  protected readonly activity = computed<ListItem[]>(() => {
    const o = this.o();
    const lang = this.lang.lang();
    const task = (id: string) => this.lang.text((tasks.find((x) => x.id === id) ?? tasks[0]).title);
    const row = (id: string, icon: string, slug: string, label: string, what: string, metadata: string): ListItem => {
      const project = projectOf(slug);
      return { id, icon, iconAccent: project.accent, label, subtitle: `${what} · ${this.lang.text(project.name)}`, metadata };
    };
    return [
      row('a1', 'check', 'ostkai-courtyard', o.act1, task('t5'), '8:40'),
      row('a2', 'wallet', 'ostkai-courtyard', o.act2, lang === 'de' ? 'RE-2026-0412' : 'INV-2026-0412', '8:15'),
      row('a3', 'mail', 'talbrueck-reading-garden', o.act3, '#2044', o.yesterday),
      row('a4', 'eye', 'halmgrund-green-roof', o.act4, task('t11'), o.yesterday),
    ];
  });

  protected act(item: ListItem): void {
    const o = this.o();
    if (item.id === 't6') void this.router.navigateByUrl('/projects/ostkai-courtyard');
    else if (item.id === 't12') void this.router.navigateByUrl('/tasks');
    else {
      const message = item.id === 'invoice' ? o.reminded.replace('{name}', this.lang.text(customerById(overdueInvoice.customer).name)) : o.craneDone;
      this.answered.update((ids) => [...ids, item.id ?? '']);
      this.toasts.show({ message, tone: 'success', duration: 4000 });
    }
  }
}
