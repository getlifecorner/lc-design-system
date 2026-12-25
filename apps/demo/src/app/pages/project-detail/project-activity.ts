import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { LogViewerComponent, type LogLine } from '@lifecorner/angular-ui-kit/log-viewer';
import { TimelineComponent, type TimelineItem } from '@lifecorner/angular-ui-kit/timeline';
import { referenceDate, taskStatus, tasks, visits, type Project } from '../../data/sample';
import { TASK_TONE } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

/** The fourth tab: what happened, and what the irrigation did last night. */
@Component({
  selector: 'demo-project-activity',
  imports: [CardComponent, LogViewerComponent, TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-activity.html',
})
export class ProjectActivity {
  readonly project = input.required<Project>();

  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().detail);
  protected readonly kit = this.lang.kit;

  /** Visits that took place and tasks that somebody works on, the newest first. */
  protected readonly history = computed((): TimelineItem[] => {
    const slug = this.project().slug;
    const past = visits.filter((visit) => visit.project === slug && visit.start <= referenceDate);
    const running = tasks.filter((task) => task.project === slug && task.status !== 'todo' && task.plan.from <= referenceDate.getDate());
    return [
      ...past.map((visit) => ({ date: visit.start, item: { id: visit.id, title: this.lang.text(visit.title), meta: visit.person, icon: 'calendar', tone: 'success' as const } })),
      ...running.map((task) => ({
        date: new Date(2026, 10, task.status === 'done' ? task.plan.to : task.plan.from, 12),
        item: {
          id: task.id, title: this.lang.text(task.title), meta: task.assignee, badge: this.lang.text(taskStatus[task.status]), badgeTone: TASK_TONE[task.status],
          tone: task.status === 'done' ? ('success' as const) : ('primary' as const),
          running: task.status !== 'done',
        },
      })),
    ]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .map(({ date, item }) => ({ ...item, timestamp: this.lang.day(date) }));
  });

  protected readonly log = computed((): LogLine[] => {
    const t = this.t();
    const at = (hour: number, minute: number) => new Date(2026, 10, 17, hour, minute);
    return [
      { text: t.log1, level: 'info', timestamp: at(4, 0), source: 'zone-1' },
      { text: t.log2, level: 'info', timestamp: at(4, 12), source: 'zone-2' },
      { text: t.log3, level: 'debug', timestamp: at(4, 21), source: 'sensor' },
      { text: t.log4, level: 'warn', timestamp: at(4, 22), source: 'zone-3' },
      { text: t.log5, level: 'error', timestamp: at(4, 30), source: 'flow' },
    ];
  });
}
