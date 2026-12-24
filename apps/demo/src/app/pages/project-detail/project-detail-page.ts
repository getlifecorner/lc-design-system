import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AreaMapComponent, type AreaMapGroup } from '@lifecorner/angular-ui-kit/area-map';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { BreadcrumbsComponent, type BreadcrumbItem } from '@lifecorner/angular-ui-kit/breadcrumbs';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { ChatComponent, type ChatMessage, type ChatSendEvent } from '@lifecorner/angular-ui-kit/chat';
import { ChoicePromptComponent, type ChoicePromptDecision, type ChoicePromptOption } from '@lifecorner/angular-ui-kit/choice-prompt';
import { CopyFieldComponent } from '@lifecorner/angular-ui-kit/copy-field';
import { DependencyViewerComponent, type DependencyNode } from '@lifecorner/angular-ui-kit/dependency-viewer';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';
import { DiffViewerComponent } from '@lifecorner/angular-ui-kit/diff-viewer';
import { DocumentViewerComponent } from '@lifecorner/angular-ui-kit/document-viewer';
import { FileUploadComponent, type FileUploadFile } from '@lifecorner/angular-ui-kit/file-upload';
import { GalleryComponent, type GalleryItem } from '@lifecorner/angular-ui-kit/gallery';
import { GanttChartComponent, type GanttTask } from '@lifecorner/angular-ui-kit/gantt-chart';
import { GaugeComponent } from '@lifecorner/angular-ui-kit/gauge';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { LogViewerComponent, type LogLine } from '@lifecorner/angular-ui-kit/log-viewer';
import { MarkdownComponent } from '@lifecorner/angular-ui-kit/markdown';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PageLayoutComponent } from '@lifecorner/angular-ui-kit/page-layout';
import { PipelineComponent, type PipelineStatus, type PipelineStep } from '@lifecorner/angular-ui-kit/pipeline';
import { SplitPaneComponent } from '@lifecorner/angular-ui-kit/split-pane';
import { StepsComponent, type StepsItem } from '@lifecorner/angular-ui-kit/steps';
import { TabComponent, TabsComponent } from '@lifecorner/angular-ui-kit/tabs';
import { TimelineComponent, type TimelineItem } from '@lifecorner/angular-ui-kit/timeline';
import { TreeViewComponent, type TreeNode } from '@lifecorner/angular-ui-kit/tree-view';
import { WaterfallChartComponent, type WaterfallItem } from '@lifecorner/angular-ui-kit/waterfall-chart';
import {
  budgetUse,
  company,
  customerById,
  me,
  other,
  personByName,
  projectBySlug,
  projectStatus,
  projects,
  taskStatus,
  tasks,
  type Project,
  type ProjectStatus,
} from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** Pipeline states per project status: Visit · Plan · Offer · Build · Care. */
const PHASES: Readonly<Record<ProjectStatus, readonly PipelineStatus[]>> = {
  proposal: ['complete', 'complete', 'current', 'pending', 'pending'],
  planning: ['complete', 'current', 'pending', 'pending', 'pending'],
  progress: ['complete', 'complete', 'complete', 'current', 'pending'],
  delayed: ['complete', 'complete', 'complete', 'warning', 'pending'],
  completed: ['complete', 'complete', 'complete', 'complete', 'current'],
};

/** A project page: phases, tabs with plan, files, activity and team, and the assistant in the right column. */
@Component({
  selector: 'demo-project-detail-page',
  imports: [
    NgTemplateOutlet,
    AppPageComponent,
    AreaMapComponent,
    AvatarComponent,
    BreadcrumbsComponent,
    ButtonComponent,
    ChatComponent,
    ChoicePromptComponent,
    CopyFieldComponent,
    DependencyViewerComponent,
    DescriptionListComponent,
    DiffViewerComponent,
    DocumentViewerComponent,
    FileUploadComponent,
    GalleryComponent,
    GanttChartComponent,
    GaugeComponent,
    ListComponent,
    LogViewerComponent,
    MarkdownComponent,
    NoteComponent,
    PageHeaderComponent,
    PageLayoutComponent,
    PipelineComponent,
    SplitPaneComponent,
    BarListComponent,
    StepsComponent,
    TabComponent,
    TabsComponent,
    TimelineComponent,
    TreeViewComponent,
    WaterfallChartComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page [asideFill]="true" asideLabelledby="assistant-title">
      <lc-page-header [noPaddingX]="true" [title]="name()" [subtitle]="customerName()">
        <lc-breadcrumbs slot="breadcrumbs" [items]="crumbs()" [ariaLabel]="lang.lang() === 'de' ? 'Brotkrümelnavigation' : 'Breadcrumb'" />
      </lc-page-header>

      <lc-pipeline [steps]="phases()" [statusLabels]="statusLabels()" />

      <lc-tabs [ariaLabel]="name()" [(selectedIndex)]="tab">
        <lc-tab [label]="t().detail.tabs.overview" [accent]="1">
          <div class="demo-tab">
            <lc-description-list [items]="facts()" />
            <lc-markdown [content]="about()" />
            <div class="demo-grid-2">
              <lc-gauge [value]="budgetUse()" [max]="100" suffix="%" [label]="t().detail.budgetUse" [ariaLabel]="lang.gaugeName(t().detail.budgetUse, budgetUse())" />
              <lc-waterfall-chart [data]="costs()" [wrapLabels]="true" [formatValue]="thousands" [ariaLabel]="t().detail.costs" />
            </div>
            <section aria-labelledby="areas-title">
              <h2 id="areas-title" class="demo-h2">{{ t().detail.areas }}</h2>
              <lc-area-map [groups]="areas()" [layerTitle]="t().detail.areas" [ariaLabel]="kit().areaMap.name" />
            </section>
            <div class="demo-grid-2">
              <lc-steps [steps]="howItRuns()" [headingLevel]="3" />
              <section aria-labelledby="stages-title">
                <h2 id="stages-title" class="demo-h2">{{ t().detail.stages }}</h2>
                <lc-bar-list ariaLabelledby="stages-title" [items]="stages()" />
              </section>
            </div>
            <lc-note [title]="t().detail.noteTitle" [detail]="t().detail.noteDetail" />
            <lc-copy-field [label]="t().detail.copyLabel" [value]="link()" [copyLabel]="kit().copy.copy" [copiedLabel]="kit().copy.copied" [copiedAnnouncement]="kit().copy.announcement" />
          </div>
        </lc-tab>
        <lc-tab [label]="t().detail.tabs.plan" [accent]="2">
          <div class="demo-tab">
            <h2 class="demo-h2">{{ t().detail.gantt }}</h2>
            <lc-gantt-chart [tasks]="schedule()" [locale]="lang.locale()" [labelsHeader]="t().detail.gantt" />
            <h2 class="demo-h2">{{ t().detail.deps }}</h2>
            <lc-dependency-viewer
              [root]="deps()"
              height="320px"
              [regionLabel]="kit().graph.region"
              [zoomInLabel]="kit().graph.zoomIn"
              [zoomOutLabel]="kit().graph.zoomOut"
              [resetZoomLabel]="kit().graph.reset"
              [depthLabel]="kit().graph.depth"
              [childrenLabel]="kit().graph.children"
              [dependsOnLabel]="kit().graph.dependsOn"
              [dependenciesLabel]="kit().graph.dependencies"
            />
          </div>
        </lc-tab>
        <lc-tab [label]="t().detail.tabs.files" [accent]="3">
          <div class="demo-tab">
            <lc-file-upload
              [multiple]="true"
              accept=".pdf,image/*"
              [hint]="t().detail.uploadHint"
              [locale]="lang.locale()"
              [acceptedLabel]="kit().upload.accepted"
              [maxSizeLabel]="kit().upload.maxSize"
              [removeFileAriaLabel]="kit().upload.remove"
              [typeRejectedLabel]="kit().upload.typeRejected"
              [sizeRejectedLabel]="kit().upload.sizeRejected"
              (filesSelected)="addFiles($event)"
            />
            <lc-split-pane [initialSize]="240" [stackBelow]="640" [separatorLabel]="t().detail.files">
              <div slot="start">
                <lc-tree-view
                  [nodes]="tree()"
                  [showGuides]="true"
                  [expandAllLabel]="kit().tree.expandAll"
                  [collapseAllLabel]="kit().tree.collapseAll"
                  [expandAriaLabel]="kit().tree.expand"
                  [collapseAriaLabel]="kit().tree.collapse"
                />
              </div>
              <div slot="end">
                <lc-document-viewer
                  [content]="deliveryNote()"
                  type="markdown"
                  [filename]="lang.text(other.deliveryNote)"
                  height="280px"
                  [markdownTypeLabel]="kit().viewer.markdown"
                  [loadingLabel]="kit().viewer.loading"
                  [fullscreenAriaLabel]="kit().viewer.fullscreen"
                  [exitFullscreenAriaLabel]="kit().viewer.exitFullscreen"
                />
              </div>
            </lc-split-pane>
            <h2 class="demo-h2">{{ t().detail.gallery }}</h2>
            <lc-gallery
              [items]="photos()"
              [columns]="3"
              size="sm"
              [lightboxAriaLabel]="kit().gallery.dialog"
              [zoomInAriaLabel]="kit().gallery.zoomIn"
              [zoomOutAriaLabel]="kit().gallery.zoomOut"
              [resetZoomAriaLabel]="kit().gallery.reset"
              [downloadAriaLabel]="kit().gallery.download"
              [closeAriaLabel]="kit().gallery.close"
              [previousAriaLabel]="kit().gallery.previous"
              [nextAriaLabel]="kit().gallery.next"
              [imageFallbackLabel]="kit().gallery.image"
            />
            <h2 class="demo-h2">{{ t().detail.diff }}</h2>
            <lc-diff-viewer [oldText]="planV2()" [newText]="planV3()" [oldLabel]="t().detail.oldLabel" [newLabel]="t().detail.newLabel" mode="inline" />
          </div>
        </lc-tab>
        <lc-tab [label]="t().detail.tabs.activity" [accent]="4">
          <div class="demo-tab">
            <lc-timeline [items]="timeline()" [headingLevel]="3" />
            <h2 class="demo-h2">{{ t().detail.log }}</h2>
            <lc-log-viewer
              [lines]="log()"
              [showTimestamps]="true"
              height="220px"
              variant="log"
              [locale]="lang.locale()"
              [clearLabel]="kit().log.clear"
              [clearAriaLabel]="kit().log.clearName"
              [copyLabel]="kit().log.copy"
              [copyAriaLabel]="kit().log.copyName"
              [searchLabel]="kit().log.search"
              [searchAriaLabel]="kit().log.searchName"
              [searchInputLabel]="kit().log.searchField"
              [searchPlaceholder]="kit().log.searchPlaceholder"
              [errorsLabel]="logCount('error') === 1 ? kit().log.error : kit().log.errors"
              [warningsLabel]="logCount('warn') === 1 ? kit().log.warning : kit().log.warnings"
              [linesLabel]="kit().log.lines"
              [outputAriaLabel]="kit().log.output"
              [jumpToBottomLabel]="kit().log.jump"
            />
          </div>
        </lc-tab>
        <lc-tab [label]="t().detail.tabs.team" [accent]="5">
          <div class="demo-tab">
            <h2 class="demo-h2">{{ t().detail.team }}</h2>
            <div class="demo-row">
              @for (person of team(); track person.id) {
                <lc-avatar [name]="person.name" [color]="person.color" size="md" />
              }
            </div>
            <lc-list [items]="teamList()" [showDividers]="true" />
          </div>
        </lc-tab>
      </lc-tabs>

      <section class="demo-inline-chat" aria-labelledby="assistant-inline-title">
        <h2 id="assistant-inline-title" class="demo-h2">{{ t().detail.assistant }}</h2>
        <div class="demo-inline-chat__frame">
          <lc-page-layout fill="parent">
            <ng-container *ngTemplateOutlet="chat" />
          </lc-page-layout>
        </div>
      </section>

      <h2 page-aside id="assistant-title" class="demo-h2">{{ t().detail.assistant }}</h2>
      <div page-aside class="demo-aside-chat">
        <ng-container *ngTemplateOutlet="chat" />
      </div>
    </lc-app-page>

    <ng-template #chat>
      <lc-chat
        [title]="t().detail.assistant"
        [showHeader]="false"
        [messages]="messages()"
        [isStreaming]="streaming()"
        [placeholder]="t().detail.placeholder"
        [inputLabel]="t().detail.assistantLabel"
        [sendAriaLabel]="t().detail.send"
        [streamingLabel]="t().detail.thinking"
        [regionLabel]="t().detail.assistant"
        [locale]="lang.locale()"
        actionSize="touch"
        (messageSend)="send($event)"
      >
        <ng-template #messageFooter let-msg>
          @if (msg.role === 'agent' && msg.id === 'a1') {
            <lc-button variant="outline" size="sm" hitArea="touch" (clicked)="tabTo(3)">{{ t().detail.openTask }}</lc-button>
            <lc-button variant="ghost" size="sm" hitArea="touch" (clicked)="tabTo(1)">{{ t().detail.showPlan }}</lc-button>
          }
          @if (msg.role === 'agent' && msg.id === 'a2' && !decided()) {
            <lc-choice-prompt [options]="choices()" [promptLabel]="t().detail.choice" [submitLabel]="t().detail.choiceSubmit" [recommendedLabel]="lang.lang() === 'de' ? 'Empfehlung' : 'Recommended'" [customToggleLabel]="lang.lang() === 'de' ? 'Eigene Antwort …' : 'Own answer …'" [customPlaceholder]="t().detail.placeholder" size="sm" (decided)="decide($event)" />
          }
        </ng-template>
      </lc-chat>
    </ng-template>
  `,
})
export class ProjectDetailPage {
  /** The route's `:slug` (component input binding). */
  readonly slug = input('');

  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  protected readonly other = other;
  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly project = computed<Project>(() => projectBySlug(this.slug()) ?? projects[0]);
  protected readonly name = computed(() => this.lang.text(this.project().name));
  protected readonly customerName = computed(() => this.lang.text(customerById(this.project().customer).name));
  private readonly projectTasks = computed(() => tasks.filter((x) => x.project === this.project().slug));

  protected readonly extra = signal<ChatMessage[]>([]);
  protected readonly streaming = signal(false);
  protected readonly decided = signal(false);
  protected readonly uploaded = signal<string[]>([]);
  protected readonly tab = signal(0);

  protected readonly thousands = (value: number) => new Intl.NumberFormat(this.lang.locale(), { maximumFractionDigits: 1 }).format(value / 1000) + ' k';

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  protected readonly crumbs = computed<BreadcrumbItem[]>(() => [
    { label: this.t().detail.home, url: '/overview' },
    { label: this.t().detail.projects, url: '/projects' },
    { label: this.name() },
  ]);

  protected readonly statusLabels = computed(() =>
    this.lang.lang() === 'de'
      ? { complete: 'Erledigt', current: 'Aktuell', pending: 'Offen', warning: 'Verzögert', error: 'Fehler' }
      : { complete: 'Complete', current: 'Current', pending: 'Pending', warning: 'Delayed', error: 'Error' },
  );

  protected readonly phases = computed<PipelineStep[]>(() =>
    this.t().detail.phases.map((label, i) => ({ label, status: PHASES[this.project().status][i] })),
  );

  protected readonly facts = computed<DescriptionListItem[]>(() => {
    const p = this.project();
    const d = this.t().detail;
    const money = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR' }).format(p.budgetMinor / 100);
    const due = new Intl.DateTimeFormat(this.lang.locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${p.due}T00:00:00Z`));
    return [
      { term: d.customer, value: this.customerName() },
      { term: d.lead, value: p.lead },
      { term: d.status, value: this.lang.text(projectStatus[p.status]), badge: this.lang.text(projectStatus[p.status]), badgeVariant: p.status === 'delayed' ? 'error' : 'primary' },
      { term: d.budget, value: money, emphasis: 'strong' },
      { term: d.due, value: due, datetime: p.due },
      { term: d.progress, value: `${p.progress} %` },
    ];
  });

  protected readonly about = computed(() => {
    const p = this.project();
    const c = customerById(p.customer);
    const open = this.projectTasks().filter((x) => x.status !== 'done');
    const de = this.lang.lang() === 'de';
    const intro = de
      ? `**${this.name()}** für ${this.lang.text(c.name)} (${this.lang.text(c.sector)}), geleitet von ${p.lead}. Ansprechpartner: ${c.contact}.`
      : `**${this.name()}** for ${this.lang.text(c.name)} (${this.lang.text(c.sector)}), led by ${p.lead}. Contact: ${c.contact}.`;
    const list = open.map((x) => `- ${this.lang.text(x.title)} (${x.assignee}, ${this.lang.text(taskStatus[x.status])})`).join('\n');
    return `${intro}\n\n${list}`;
  });

  protected readonly budgetUse = computed(() => budgetUse(this.project()));

  protected readonly costs = computed<WaterfallItem[]>(() => {
    const budget = this.project().budgetMinor / 100;
    const de = this.lang.lang() === 'de';
    const used = budget * (this.budgetUse() / 100);
    return [
      { label: de ? 'Budget' : 'Budget', value: budget, type: 'total' },
      { label: de ? 'Planung' : 'Planning', value: -used * 0.2, type: 'decrease' },
      { label: de ? 'Bau' : 'Construction', value: -used * 0.6, type: 'decrease' },
      { label: de ? 'Pflanzen' : 'Plants', value: -used * 0.2, type: 'decrease' },
      { label: de ? 'Rest' : 'Remaining', value: budget - used, type: 'total' },
    ];
  });

  protected readonly areas = computed<AreaMapGroup[]>(() => {
    const d = this.t().detail;
    return [
      { status: d.areasPlanted, statusVariant: 'success', areas: [d.area1, d.area2] },
      { status: d.areasWork, statusVariant: 'warning', areas: [d.area3, d.area4] },
      { status: d.areasPlanned, statusVariant: 'default', areas: [d.area5] },
    ];
  });

  protected readonly howItRuns = computed<StepsItem[]>(() => [
    { label: this.t().detail.step1 },
    { label: this.t().detail.step2 },
    { label: this.t().detail.step3 },
  ]);

  protected readonly stages = computed<BarListItem[]>(() => {
    const hours = [12, 40, 8, 120, 6];
    return this.t().detail.phases.map((label, i) => ({ label, value: hours[i], id: `s${i}` }));
  });

  protected readonly link = computed(() => `https://${company.web}/projects/${this.project().slug}`);

  protected readonly schedule = computed<GanttTask[]>(() =>
    this.projectTasks().map((x, i) => ({
      id: x.id,
      title: this.lang.text(x.title),
      start: new Date(2026, 10, 2 + i * 5),
      end: new Date(2026, 10, 8 + i * 5),
      progress: x.status === 'done' ? 100 : x.status === 'todo' ? 0 : 50,
      color: x.status === 'done' ? 'success' : 'primary',
    })),
  );

  protected readonly deps = computed<DependencyNode>(() => ({
    id: this.project().slug,
    label: this.name(),
    status: 'active',
    children: this.projectTasks().map((x) => ({
      id: x.id,
      label: this.lang.text(x.title),
      description: x.assignee,
      status: x.status === 'done' ? 'success' : x.status === 'review' ? 'warning' : 'default',
    })),
  }));

  protected readonly tree = computed<TreeNode[]>(() => {
    const d = this.t().detail;
    return [
      {
        name: d.plans,
        type: 'folder',
        expanded: true,
        children: [
          { name: this.lang.lang() === 'de' ? 'pflanzplan-v3.pdf' : 'planting-plan-v3.pdf', type: 'file' },
          { name: this.lang.lang() === 'de' ? 'pflanzplan-v2.pdf' : 'planting-plan-v2.pdf', type: 'file', status: 'muted' },
        ],
      },
      {
        name: d.notes,
        type: 'folder',
        expanded: true,
        children: [{ name: this.lang.text(other.deliveryNote), type: 'file' }, ...this.uploaded().map((name) => ({ name, type: 'file', status: 'added' as const }))],
      },
    ];
  });

  protected readonly deliveryNote = computed(() => {
    const de = this.lang.lang() === 'de';
    return de
      ? `## Lieferschein November 2026\n\n${this.lang.text(other.supplier)} an Farnholm, ${this.name()}.\n\n| Position | Menge |\n|---|---|\n| Substrat | 12 Paletten |\n| Gräser | 240 Stück |`
      : `## Delivery note November 2026\n\n${this.lang.text(other.supplier)} to Farnholm, ${this.name()}.\n\n| Item | Quantity |\n|---|---|\n| Substrate | 12 pallets |\n| Grasses | 240 pieces |`;
  });

  protected readonly photos = computed<GalleryItem[]>(() => [
    { src: 'sample/figure.svg', alt: this.t().start.figureAlt, caption: this.name() },
    { src: 'sample/portrait.svg', alt: me.name, caption: me.name },
    { src: 'sample/mark.svg', alt: 'Farnholm', caption: 'Farnholm' },
  ]);

  protected readonly planV2 = computed(() => {
    const d = this.t().detail;
    return [`${d.area1}: 12 m²`, `${d.area2}: 40 m²`, `${d.area3}: 18 m²`, `${d.area4}: 4`].join('\n');
  });

  protected readonly planV3 = computed(() => {
    const d = this.t().detail;
    return [`${d.area1}: 16 m²`, `${d.area2}: 36 m²`, `${d.area3}: 18 m²`, `${d.area4}: 6`, `${d.area5}: 2`].join('\n');
  });

  protected readonly timeline = computed<TimelineItem[]>(() =>
    this.projectTasks().map((x, i) => ({
      id: x.id,
      title: this.lang.text(x.title),
      meta: x.assignee,
      badge: this.lang.text(taskStatus[x.status]),
      badgeVariant: x.status === 'done' ? 'success' : x.status === 'review' ? 'warning' : 'default',
      state: x.status === 'done' ? 'success' : x.status === 'todo' ? 'pending' : 'running',
      timestamp: new Intl.DateTimeFormat(this.lang.locale(), { day: 'numeric', month: 'short' }).format(new Date(2026, 10, 16 - i * 3)),
    })),
  );

  protected readonly log = computed<LogLine[]>(() => {
    const d = this.t().detail;
    return [
      { text: d.log1, level: 'info', timestamp: new Date(2026, 10, 17, 4, 0), source: 'zone-1' },
      { text: d.log2, level: 'info', timestamp: new Date(2026, 10, 17, 4, 12), source: 'zone-2' },
      { text: d.log3, level: 'debug', timestamp: new Date(2026, 10, 17, 4, 21), source: 'sensor' },
      { text: d.log4, level: 'warn', timestamp: new Date(2026, 10, 17, 4, 22), source: 'zone-3' },
      { text: d.log5, level: 'error', timestamp: new Date(2026, 10, 17, 4, 30), source: 'flow' },
    ];
  });

  /** Lines of a level: the log's pills read "1 error", not "1 errors". */
  protected logCount(level: LogLine['level']): number {
    return this.log().filter((line) => line.level === level).length;
  }

  protected readonly team = computed(() => {
    const names = new Set([this.project().lead, ...this.projectTasks().map((x) => x.assignee)]);
    return [...names].map(personByName);
  });

  protected readonly teamList = computed<ListItem[]>(() =>
    this.team().map((p) => ({ id: p.id, label: p.name, subtitle: this.lang.text(p.role), avatar: p.name, avatarColor: p.color })),
  );

  protected readonly choices = computed<ChoicePromptOption[]>(() => {
    const de = this.lang.lang() === 'de';
    return [
      { id: 'remind', label: de ? 'Jonas Weber erinnern' : 'Remind Jonas Weber', recommended: true },
      { id: 'plan', label: de ? 'Im Plan zeigen' : 'Show in plan' },
    ];
  });

  /** The scripted conversation: a question, the answer with its actions, a choice, then the visitor's turns. */
  protected readonly messages = computed<ChatMessage[]>(() => {
    const de = this.lang.lang() === 'de';
    const open = this.projectTasks().filter((x) => x.status !== 'done');
    const answer =
      this.project().slug === 'halmgrund-green-roof'
        ? de
          ? 'Noch nicht: Die Aufgabe „Kran für Montag buchen“ ist offen und liegt bei Jonas Weber. Vorher nimmt Emil Sandoval die Abdichtung ab.'
          : 'Not yet: the task "Book the crane for Monday" is open and assigned to Jonas Weber. First, Emil Sandoval signs off the waterproofing.'
        : de
          ? `Dafür ist kein Kran nötig. Offen: ${open.map((x) => `„${this.lang.text(x.title)}“ (${x.assignee})`).join(', ') || 'nichts'}.`
          : `No crane is needed here. Open: ${open.map((x) => `"${this.lang.text(x.title)}" (${x.assignee})`).join(', ') || 'nothing'}.`;
    const at = new Date(2026, 10, 17, 9, 15);
    return [
      { id: 'q1', role: 'user', content: this.t().detail.question, name: me.name, timestamp: at },
      { id: 'a1', role: 'agent', content: answer, name: this.t().detail.assistant, timestamp: at },
      { id: 'a2', role: 'agent', content: this.t().detail.choice, name: this.t().detail.assistant, timestamp: at },
      ...this.extra(),
    ];
  });

  protected send(event: ChatSendEvent): void {
    const now = new Date();
    this.extra.update((list) => [...list, { id: `u${list.length}`, role: 'user', content: event.content, name: me.name, timestamp: now }]);
    this.reply();
  }

  protected decide(decision: ChoicePromptDecision): void {
    this.decided.set(true);
    const label = this.choices().find((c) => c.id === decision.optionId)?.label ?? decision.customText ?? '';
    this.extra.update((list) => [...list, { id: `u${list.length}`, role: 'user', content: label, name: me.name, timestamp: new Date() }]);
    this.reply();
  }

  /** "Open task" shows the activity, "Show in plan" the plan. */
  protected tabTo(index: number): void {
    this.tab.set(index);
  }

  protected addFiles(files: FileUploadFile[]): void {
    this.uploaded.update((list) => [...list, ...files.map((f) => f.name)]);
  }

  /** A scripted answer after a short pause; nothing leaves the page. */
  private reply(): void {
    this.streaming.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const de = this.lang.lang() === 'de';
      const p = this.project();
      const content = de
        ? `${this.name()} steht bei ${p.progress} % (${this.lang.text(projectStatus[p.status])}). ${p.lead} kümmert sich darum.`
        : `${this.name()} is at ${p.progress} % (${this.lang.text(projectStatus[p.status])}). ${p.lead} is on it.`;
      this.extra.update((list) => [...list, { id: `r${list.length}`, role: 'agent', content, name: this.t().detail.assistant, timestamp: new Date() }]);
      this.streaming.set(false);
    }, 900);
  }
}
