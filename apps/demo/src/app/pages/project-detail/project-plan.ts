import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AreaMapComponent, type AreaMapGroup } from '@lifecorner/angular-ui-kit/area-map';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DependencyViewerComponent, type DependencyNode, type DependencyNodeTone } from '@lifecorner/angular-ui-kit/dependency-viewer';
import { GanttChartComponent, type GanttDependency, type GanttTask } from '@lifecorner/angular-ui-kit/gantt-chart';
import { referenceDate, tasks, type Project, type TaskStatus } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

const NODE_TONE: Readonly<Record<TaskStatus, DependencyNodeTone>> = { done: 'success', progress: 'info', review: 'warning', todo: 'neutral' };

/** The second tab: when, what depends on what, and the areas. */
@Component({
  selector: 'demo-project-plan',
  imports: [AreaMapComponent, CardComponent, DependencyViewerComponent, GanttChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-plan.html',
})
export class ProjectPlan {
  readonly project = input.required<Project>();

  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().detail);
  protected readonly kit = this.lang.kit;
  protected readonly today = referenceDate;
  private readonly tasks = computed(() => tasks.filter((task) => task.project === this.project().slug).sort((a, b) => a.plan.from - b.plan.from || a.plan.to - b.plan.to));

  protected readonly schedule = computed((): GanttTask[] =>
    this.tasks().map(({ id, title, status, plan }) => ({
      id, title: this.lang.text(title), start: new Date(2026, 10, plan.from), end: new Date(2026, 10, plan.to), progress: plan.done, tone: status === 'done' ? 'success' : 'primary',
    })),
  );
  protected readonly links = computed((): GanttDependency[] => this.tasks().flatMap(({ id, plan }) => (plan.after ? [{ from: plan.after, to: id }] : [])));

  /** The customer's date is the last node; a task that nothing waits for leads to it. */
  protected readonly graph = computed((): DependencyNode[] => {
    const list = this.tasks();
    const waitedFor = new Set(list.map(({ plan }) => plan.after));
    return [
      ...list.map(({ id, title, assignee, status, plan }) => ({
        id, label: this.lang.text(title), description: assignee, tone: NODE_TONE[status], dependsOn: plan.after ? [{ id: plan.after }] : [],
      })),
      { id: 'end', label: this.lang.text(this.project().name), description: this.lang.day(this.project().due), tone: 'primary' as const, dependsOn: list.filter(({ id }) => !waitedFor.has(id)).map(({ id }) => ({ id })) },
    ];
  });

  protected readonly areas = computed((): AreaMapGroup[] => {
    const t = this.t();
    return [
      { status: t.areasPlanted, statusTone: 'success', areas: [t.area1, t.area2] },
      { status: t.areasWork, statusTone: 'warning', areas: [t.area3, t.area4] },
      { status: t.areasPlanned, statusTone: 'neutral', areas: [t.area5] },
    ];
  });
}
