import { ChangeDetectionStrategy, Component, afterRenderEffect, computed, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { FilterBarComponent, type FilterConfig, type FilterOption, type FilterValues } from '@lifecorner/angular-ui-kit/filter-bar';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { KanbanBoardComponent, type KanbanMoveEvent, type KanbanColumn } from '@lifecorner/angular-ui-kit/kanban-board';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { TableCellDirective, TableComponent, type TableColumn } from '@lifecorner/angular-ui-kit/table';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { ToolbarComponent } from '@lifecorner/angular-ui-kit/toolbar';
import { customerById, firstName, people, personByName, projectOf, projects, taskStatus, tasks, type Task, type TaskStatus } from '../../data/sample';
import { TASK_COLOR, TASK_TONE, areaColor } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

/** The columns of the board, in the order of the work. */
const ORDER: readonly TaskStatus[] = ['todo', 'progress', 'review', 'done'];

/** Every task as a board or as a list. A click opens the task beside it. */
@Component({
  selector: 'demo-tasks-page',
  imports: [
    RouterLink, AppPageComponent, AvatarComponent, ButtonComponent, ButtonLinkComponent, CardComponent, DrawerComponent, EmptyStateComponent, FilterBarComponent, IconComponent, IconTileComponent,
    InputComponent, KanbanBoardComponent, ListComponent, ModalComponent, PageHeaderComponent, SelectComponent, StatusDotComponent, TableCellDirective, TableComponent, ToggleGroupComponent, ToolbarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tasks-page.html',
  styleUrl: './tasks-page.scss',
})
export class TasksPage {
  /** From the address: `?project=<slug>` shows one project's tasks, `?new=1` opens the dialog. */
  readonly project = input<string>();
  readonly new = input<string>();

  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly t = computed(() => this.lang.t().tasks);
  protected readonly kit = this.lang.kit;
  protected readonly tone = TASK_TONE;

  private readonly entries = signal<readonly Task[]>(tasks);
  protected readonly lead = computed(() => {
    const all = this.entries();
    return this.t()
      .lead.replace('{total}', String(all.length))
      .replace('{projects}', String(new Set(all.map((task) => task.project)).size))
      .replace('{open}', String(all.filter((task) => task.status !== 'done').length));
  });

  // ── What is shown ──
  protected readonly view = signal('board');
  protected readonly views = computed((): ToggleOption[] => [
    { value: 'board', label: this.t().board },
    { value: 'list', label: this.t().list },
  ]);
  protected readonly values = signal<FilterValues>({});
  /** No labels above the fields: the placeholder names the filter and is its accessible name. */
  protected readonly filters = computed((): FilterConfig[] => [
    { key: 'search', label: '', placeholder: this.t().search, type: 'search' },
    { key: 'project', label: '', placeholder: this.t().project, type: 'select', options: this.projectOptions() },
    { key: 'person', label: '', placeholder: this.t().person, type: 'select', options: this.personOptions() },
  ]);
  protected readonly projectOptions = computed((): FilterOption[] => projects.map((p) => ({ value: p.slug, label: this.lang.text(p.name) })));
  protected readonly personOptions = computed((): FilterOption[] => people.map(({ name }) => ({ value: name, label: name })));

  private readonly filtered = computed(() => {
    const { search = '', project = '', person = '' } = this.values();
    const words = search.trim().toLowerCase();
    return this.entries().filter(
      (task) =>
        (!project || task.project === project) &&
        (!person || task.assignee === person) &&
        (!words || `${this.lang.text(task.title)} ${task.assignee} ${this.lang.text(projectOf(task.project).name)}`.toLowerCase().includes(words)),
    );
  });
  protected readonly shown = computed(() => this.t().shown.replace('{n}', String(this.filtered().length)).replace('{total}', String(this.entries().length)));

  protected readonly columns = computed((): KanbanColumn[] =>
    ORDER.map((status) => ({
      id: status,
      title: this.lang.text(taskStatus[status]),
      color: TASK_COLOR[status],
      ...(status === 'progress' ? { limit: 3 } : {}),
      cards: this.filtered()
        .filter((task) => task.status === status)
        .map((task) => {
          const project = projectOf(task.project);
          return {
            id: task.id,
            title: this.lang.text(task.title),
            labels: [{ text: project.short, color: areaColor(project.accent) }],
            assignee: firstName(task.assignee),
            assigneeColor: personByName(task.assignee).color,
          };
        }),
    })),
  );

  protected readonly tableColumns = computed((): TableColumn[] => {
    const t = this.t();
    return [
      { key: 'title', label: t.task, sortable: true, phone: 'title' },
      { key: 'assignee', label: t.assignee, sortable: true, phone: 'meta' },
      { key: 'order', label: t.status, sortable: true, width: '160px', phone: 'meta' },
    ];
  });
  protected readonly rows = computed(() =>
    this.filtered().map((task) => {
      const project = projectOf(task.project);
      return {
        id: task.id,
        title: this.lang.text(task.title),
        project: this.lang.text(project.name),
        icon: project.icon,
        accent: project.accent,
        assignee: task.assignee,
        color: personByName(task.assignee).color,
        status: task.status,
        // The table sorts by this: the order of the work, not of the words.
        order: ORDER.indexOf(task.status),
        statusText: this.lang.text(taskStatus[task.status]),
      };
    }),
  );

  /** A card keeps the place where it was dropped, also while filters hide its neighbours. */
  protected move({ cardId, toColumnId, toIndex }: KanbanMoveEvent): void {
    const status = toColumnId as TaskStatus;
    const next = this.filtered().filter((task) => task.status === status && task.id !== cardId)[toIndex];
    this.entries.update((entries) => {
      const moved = entries.find((task) => task.id === cardId);
      if (!moved) return entries;
      const rest = entries.filter((task) => task !== moved);
      const at = next ? rest.indexOf(next) : rest.length;
      return [...rest.slice(0, at), { ...moved, status }, ...rest.slice(at)];
    });
  }

  // ── One task ──
  protected readonly open = signal(false);
  private readonly current = signal(tasks[0].id);
  /** Stays after closing, so that the panel doesn't empty while it slides out. */
  protected readonly task = computed(() => this.entries().find((task) => task.id === this.current()) ?? this.entries()[0]);
  protected readonly states = computed((): ToggleOption[] => ORDER.map((status) => ({ value: status, label: this.lang.text(taskStatus[status]) })));
  protected readonly about = computed((): ListItem[] => {
    const person = personByName(this.task().assignee);
    const project = projectOf(this.task().project);
    return [
      { id: 'person', label: person.name, subtitle: this.lang.text(person.role), avatar: person.initials, avatarColor: person.color },
      {
        id: 'project', label: this.lang.text(project.name), icon: project.icon, iconAccent: project.accent,
        subtitle: this.t().projectLine.replace('{customer}', this.lang.text(customerById(project.customer).name)).replace('{date}', this.lang.day(project.due)),
      },
    ];
  });
  protected readonly siblings = computed((): ListItem[] =>
    this.entries()
      .filter((task) => task.project === this.task().project && task.id !== this.task().id)
      .map((task) => ({ id: task.id, label: this.lang.text(task.title), subtitle: task.assignee, badge: this.lang.text(taskStatus[task.status]), badgeTone: TASK_TONE[task.status] })),
  );

  protected show(id: string): void {
    this.current.set(id);
    this.open.set(true);
  }

  protected setStatus(status: string): void {
    const { id, title } = this.task();
    this.entries.update((entries) => entries.map((task) => (task.id === id ? { ...task, status: status as TaskStatus } : task)));
    if (status === 'done') this.toasts.show({ message: this.t().done.replace('{name}', this.lang.text(title)), tone: 'success', duration: 4000 });
  }

  // ── A new task ──
  protected readonly dialog = signal(false);
  protected readonly name = signal('');
  protected readonly inProject = signal(projects[0].slug);
  protected readonly person = signal(people[0].name);
  private readonly tried = signal(false);
  protected readonly nameError = computed(() => (this.tried() && !this.name().trim() ? this.t().nameMissing : ''));

  constructor() {
    // After the first paint: the page is prerendered without a query, with every task and no dialog.
    afterRenderEffect(() => {
      const project = this.project();
      this.values.set(project ? { project } : {});
    });
    afterRenderEffect(() => {
      if (this.new()) untracked(() => this.start());
    });
  }

  protected start(): void {
    this.name.set('');
    this.tried.set(false);
    this.inProject.set(this.values()['project'] || projects[0].slug);
    this.dialog.set(true);
  }

  /** The address forgets `?new=1`, so that the next link to it opens the dialog again. */
  protected onDialog(open: boolean): void {
    this.dialog.set(open);
    if (!open && this.new()) void this.router.navigate([], { queryParams: { new: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected create(): void {
    this.tried.set(true);
    const name = this.name().trim();
    if (!name) return;
    this.entries.update((entries) => [{ id: `new-${entries.length}`, title: { en: name, de: name }, project: this.inProject(), assignee: this.person(), status: 'todo', plan: { from: 18, to: 25, done: 0 } }, ...entries]);
    this.values.set({});
    this.onDialog(false);
    this.toasts.show({ message: this.t().created.replace('{name}', name), tone: 'success', duration: 4000 });
  }
}
