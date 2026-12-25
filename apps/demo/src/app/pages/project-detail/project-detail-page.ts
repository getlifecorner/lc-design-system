import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BreadcrumbsComponent, type BreadcrumbItem } from '@lifecorner/angular-ui-kit/breadcrumbs';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PageLayoutComponent } from '@lifecorner/angular-ui-kit/page-layout';
import { PipelineComponent, type PipelineStatus, type PipelineStep } from '@lifecorner/angular-ui-kit/pipeline';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { TabComponent, TabsComponent } from '@lifecorner/angular-ui-kit/tabs';
import { customerById, projectBySlug, projectStatus, projects, type Project, type ProjectStatus } from '../../data/sample';
import { PROJECT_TONE } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';
import { ProjectActivity } from './project-activity';
import { ProjectAssistant } from './project-assistant';
import { ProjectFiles } from './project-files';
import { ProjectOverview } from './project-overview';
import { ProjectPlan } from './project-plan';

/** Visit · Planning · Offer · Construction · Care, by the status of the project. */
const PHASES: Readonly<Record<ProjectStatus, readonly PipelineStatus[]>> = {
  proposal: ['complete', 'complete', 'current', 'pending', 'pending'],
  planning: ['complete', 'current', 'pending', 'pending', 'pending'],
  progress: ['complete', 'complete', 'complete', 'current', 'pending'],
  delayed: ['complete', 'complete', 'complete', 'warning', 'pending'],
  completed: ['complete', 'complete', 'complete', 'complete', 'current'],
};
/** Index of the tab with the plan. */
const PLAN = 1;

/** One project: where it stands, four tabs, and an assistant that docks beside them on a wide screen. */
@Component({
  selector: 'demo-project-detail-page',
  imports: [
    RouterLink, AppPageComponent, BreadcrumbsComponent, ButtonComponent, ButtonLinkComponent, CardComponent, DrawerComponent, IconComponent, PageHeaderComponent, PageLayoutComponent, PipelineComponent,
    ProjectActivity, ProjectAssistant, ProjectFiles, ProjectOverview, ProjectPlan, StatusDotComponent, TabComponent, TabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-detail-page.html',
  styleUrl: './project-detail-page.scss',
})
export class ProjectDetailPage {
  /** The route's `:slug` (component input binding). */
  readonly slug = input('');

  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly window = inject(DOCUMENT).defaultView;
  protected readonly t = computed(() => this.lang.t().detail);
  protected readonly tone = PROJECT_TONE;
  protected readonly project = computed((): Project => projectBySlug(this.slug()) ?? projects[0]);
  protected readonly name = computed(() => this.lang.text(this.project().name));
  protected readonly status = computed(() => this.lang.text(projectStatus[this.project().status]));
  protected readonly lead = computed(() => this.t().lead.replace('{customer}', this.lang.text(customerById(this.project().customer).name)).replace('{lead}', this.project().lead));
  protected readonly crumbs = computed((): BreadcrumbItem[] => [{ label: this.lang.t().nav.projects, href: '/demo/projects' }, { label: this.name() }]);

  protected readonly stage = computed(() => {
    const p = this.project();
    const t = this.t();
    return `${t.done.replace('{share}', this.lang.percent(p.progress))} · ${(p.status === 'completed' ? t.finished : t.due).replace('{date}', this.lang.day(p.due))}`;
  });
  protected readonly phases = computed((): PipelineStep[] => this.t().phases.map((label, i) => ({ label, status: PHASES[this.project().status][i] })));
  protected readonly phaseWords = computed(() =>
    this.lang.lang() === 'de'
      ? { complete: 'Erledigt', current: 'Aktuell', pending: 'Offen', warning: 'Verzögert', error: 'Fehler' }
      : { complete: 'Done', current: 'Current', pending: 'Open', warning: 'Delayed', error: 'Error' },
  );

  protected readonly tab = signal(0);

  /** Beside the page from 1280 px on, in a drawer below that. */
  protected readonly docked = signal(false);
  protected readonly drawer = signal(false);
  protected toggleAssistant(): void {
    if (this.docked()) return this.docked.set(false);
    (this.window?.matchMedia('(min-width: 1280px)').matches ? this.docked : this.drawer).set(true);
  }
  protected showPlan(): void {
    this.drawer.set(false);
    this.tab.set(PLAN);
  }
  protected showTasks(): void {
    this.router.navigateByUrl(`/tasks?project=${this.project().slug}`);
  }
}
