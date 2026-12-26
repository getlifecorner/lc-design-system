import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { CopyFieldComponent } from '@lifecorner/angular-ui-kit/copy-field';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { MarkdownComponent } from '@lifecorner/angular-ui-kit/markdown';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { StepsComponent, type StepsStep } from '@lifecorner/angular-ui-kit/steps';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { WaterfallChartComponent, type WaterfallItem } from '@lifecorner/angular-ui-kit/waterfall-chart';
import { budgetUse, company, costsMinor, customerById, personByName, tasks, type Project } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** Hours of the five phases, the same mix for every project. */
const HOURS = [12, 40, 8, 120, 6];

/** The first tab: what comes next, the money, the facts, the people. */
@Component({
  selector: 'demo-project-overview',
  imports: [
    BarListComponent, CardComponent, CopyFieldComponent, DescriptionListComponent, GaugeComponent, IconTileComponent, ListComponent, MarkdownComponent, NextStepCardComponent, NoteComponent, StepsComponent, WaterfallChartComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-overview.html',
  styleUrl: './project-overview.scss',
})
export class ProjectOverview {
  readonly project = input.required<Project>();

  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly t = computed(() => this.lang.t().detail);
  protected readonly kit = this.lang.kit;
  private readonly tasks = computed(() => tasks.filter((task) => task.project === this.project().slug));

  /** The task that holds the others up: the one nobody has started, else the first open one. */
  protected readonly next = computed(() => {
    const open = this.tasks().filter((task) => task.status !== 'done');
    const task = open.find((entry) => entry.status === 'todo') ?? open[0];
    return (
      task && {
        title: this.lang.text(task.title),
        person: task.assignee,
        text: this.t().nextText.replace('{person}', task.assignee).replace('{date}', this.lang.day(new Date(2026, 10, task.plan.to))),
      }
    );
  });
  protected openTasks(): void {
    this.router.navigateByUrl(`/tasks?project=${this.project().slug}`);
  }
  protected remind(name: string): void {
    this.toasts.show({ message: this.t().reminded.replace('{name}', name), tone: 'success', duration: 4000 });
  }

  // ── Money ──
  protected readonly used = computed(() => budgetUse(this.project()));
  protected readonly spent = computed(() =>
    this.t().costsOf.replace('{spent}', this.lang.money(costsMinor(this.project()), false)).replace('{budget}', this.lang.money(this.project().budgetMinor, false)),
  );
  protected readonly thousands = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { maximumFractionDigits: 1 });
    return (value: number) => `${format.format(value / 1000).replace('-', '\u2212')} k`;
  });
  protected readonly costs = computed((): WaterfallItem[] => {
    const t = this.t();
    const budget = this.project().budgetMinor / 100;
    const used = costsMinor(this.project()) / 100;
    return [
      { label: t.budget, value: budget, type: 'total' },
      { label: t.planning, value: -used * 0.2, type: 'decrease' },
      { label: t.building, value: -used * 0.6, type: 'decrease' },
      { label: t.plants, value: -used * 0.2, type: 'decrease' },
      { label: t.rest, value: budget - used, type: 'total' },
    ];
  });

  // ── Facts and people ──
  protected readonly facts = computed((): DescriptionListItem[] => {
    const t = this.t();
    const p = this.project();
    const customer = customerById(p.customer);
    return [
      { term: t.customer, value: this.lang.text(customer.name) },
      // The sample's addresses are all first.last@example.com.
      { term: t.contact, value: customer.contact, action: t.email, actionHref: `mailto:${customer.contact.toLowerCase().replace(' ', '.')}@example.com` },
      { term: t.leadLabel, value: p.lead },
      { term: t.budget, value: this.lang.money(p.budgetMinor, false) },
      { term: t.dueLabel, value: this.lang.day(p.due), datetime: p.due },
    ];
  });
  protected readonly link = computed(() => `https://${company.web}/projects/${this.project().slug}`);
  protected readonly about = computed(() => (this.t().texts as Record<string, string>)[this.project().slug] ?? '');
  protected readonly team = computed((): ListItem[] =>
    [...new Set([this.project().lead, ...this.tasks().map((task) => task.assignee)])].map(personByName).map((person) => ({
      id: person.id, label: person.name, subtitle: this.lang.text(person.role), avatar: person.initials, avatarColor: person.color,
    })),
  );

  // ── Work ──
  protected readonly hours = computed((): BarListItem[] => this.t().phases.map((label, i) => ({ id: `h${i}`, label, value: HOURS[i], accent: this.project().accent })));
  protected readonly hoursTotal = computed(() => this.t().hoursTotal.replace('{n}', String(HOURS.reduce((sum, value) => sum + value, 0))));
  protected readonly hourText = computed(() => (value: number) => this.t().hour.replace('{n}', String(value)));
  protected readonly steps = computed((): StepsStep[] => {
    const t = this.t();
    return [
      { label: t.step1, description: t.step1Text },
      { label: t.step2, description: t.step2Text },
      { label: t.step3, description: t.step3Text },
    ];
  });
}
