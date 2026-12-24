import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { BarChartComponent, type BarChartItem } from '@lifecorner/angular-ui-kit/bar-chart';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { FilterBarComponent, type FilterConfig, type FilterValues } from '@lifecorner/angular-ui-kit/filter-bar';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent, type IconTileAccent } from '@lifecorner/angular-ui-kit/icon-tile';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { MenuComponent, type MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';
import { SelectComponent, type SelectOption } from '@lifecorner/angular-ui-kit/select';
import { SplitButtonComponent } from '@lifecorner/angular-ui-kit/split-button';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { StepperComponent } from '@lifecorner/angular-ui-kit/stepper';
import { TableCellDirective, TableComponent, TableRowLinkDirective, TableSelectionBarDirective, type TableColumn } from '@lifecorner/angular-ui-kit/table';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { ToolbarComponent } from '@lifecorner/angular-ui-kit/toolbar';
import {
  budgetTotalMinor, costsMinor, costsTotalMinor, customerById, customers, openTasks, people, personByName, projectStatus, projects, type ProjectStatus,
} from '../../data/sample';
import { PROJECT_TONE } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

/** A project of the table; a new one has no page yet, so no link. */
interface ProjectEntry {
  readonly id: string;
  readonly linked: boolean;
  readonly name: string | null;
  readonly customer: string;
  readonly lead: string;
  readonly status: ProjectStatus;
  readonly progress: number;
  readonly budgetMinor: number;
  readonly costsMinor: number;
  readonly due: string;
  readonly icon: string;
  readonly accent: IconTileAccent;
}

const STATUS_ORDER: readonly ProjectStatus[] = ['progress', 'planning', 'delayed', 'proposal', 'completed'];

/** Every project: find one, open it, start a new one. Below, how the money and the work spread. */
@Component({
  selector: 'demo-projects-page',
  imports: [
    RouterLink, AppPageComponent, AvatarComponent, BarChartComponent, BarListComponent, ButtonComponent, CardComponent, EmptyStateComponent, FilterBarComponent, IconComponent, IconTileComponent,
    InputComponent, MenuComponent, ModalComponent, NumberInputComponent, PageHeaderComponent, ProgressBarComponent, SelectComponent, SplitButtonComponent, StatusDotComponent, StepperComponent,
    TableCellDirective, TableComponent, TableRowLinkDirective, TableSelectionBarDirective, ToolbarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.scss',
})
export class ProjectsPage {
  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly t = computed(() => this.lang.t().projects);
  protected readonly kit = this.lang.kit;
  protected readonly tone = PROJECT_TONE;
  protected readonly lead = computed(() =>
    this.t().lead.replace('{spent}', this.lang.money(costsTotalMinor, false)).replace('{budget}', this.lang.money(budgetTotalMinor, false)),
  );

  // ── The list ──
  private readonly entries = signal<readonly ProjectEntry[]>(
    projects.map((p) => ({
      id: p.slug, linked: true, name: null, customer: p.customer, lead: p.lead, status: p.status, progress: p.progress, budgetMinor: p.budgetMinor, costsMinor: costsMinor(p), due: p.due, icon: p.icon,
      accent: p.accent,
    })),
  );
  protected readonly values = signal<FilterValues>({});
  protected readonly menuFor = signal('');

  /** No labels above the fields: the placeholder names the filter and is its accessible name. */
  protected readonly filters = computed<FilterConfig[]>(() => {
    const t = this.t();
    const leads = [...new Set(projects.map((p) => p.lead))];
    return [
      { key: 'search', label: '', placeholder: t.search, type: 'search' },
      { key: 'status', label: '', placeholder: t.status, type: 'select', options: STATUS_ORDER.map((status) => ({ value: status, label: this.lang.text(projectStatus[status]) })) },
      { key: 'lead', label: '', placeholder: t.lead_, type: 'select', options: leads.map((name) => ({ value: name, label: name })) },
    ];
  });

  protected readonly columns = computed<TableColumn[]>(() => {
    const t = this.t();
    return [
      { key: 'name', label: t.name, sortable: true, phone: 'title' },
      { key: 'lead', label: t.lead_, hideBelow: 'lg' },
      { key: 'status', label: t.status, phone: 'meta' },
      { key: 'progress', label: t.progress, sortable: true, width: '168px', phone: 'detail' },
      { key: 'budget', label: t.budget, sortable: true, align: 'end', phone: 'detail' },
      { key: 'due', label: t.due, sortable: true, align: 'end', width: '108px', phone: 'meta' },
      { key: 'actions', label: '', width: '56px', align: 'end' },
    ];
  });

  private readonly rows = computed(() =>
    this.entries().map((entry) => {
      const project = projects.find((p) => p.slug === entry.id);
      const customer = customerById(entry.customer);
      return {
        id: entry.id,
        linked: entry.linked,
        name: entry.name ?? (project ? this.lang.text(project.name) : ''),
        customer: this.lang.text(customer.name),
        lead: entry.lead,
        initials: personByName(entry.lead).initials,
        color: personByName(entry.lead).color,
        status: entry.status,
        statusText: this.lang.text(projectStatus[entry.status]),
        progress: entry.progress,
        share: this.lang.percent(entry.progress),
        budget: entry.budgetMinor,
        budgetText: this.lang.money(entry.budgetMinor, false),
        spentText: this.t().spent.replace('{amount}', this.lang.money(entry.costsMinor, false)),
        due: entry.due,
        dueText: this.lang.day(entry.due),
        icon: entry.icon,
        accent: entry.accent,
      };
    }),
  );
  protected readonly filtered = computed(() => {
    const { search = '', status, lead } = this.values();
    const query = search.trim().toLowerCase();
    return this.rows().filter(
      (row) => (!query || `${row.name} ${row.customer} ${row.lead}`.toLowerCase().includes(query)) && (!status || row.status === status) && (!lead || row.lead === lead),
    );
  });
  protected readonly shown = computed(() => this.t().shown.replace('{n}', String(this.filtered().length)).replace('{total}', String(this.rows().length)));
  protected readonly selectRow = computed(() => {
    const text = this.kit().table.selectRow;
    return (row: Record<string, unknown>) => `${text} ${row['name']}`;
  });
  protected readonly selectedText = computed(() => {
    const text = this.t().selected;
    return (count: number) => text.replace('{n}', String(count));
  });

  protected readonly rowMenu = computed<MenuItem[]>(() => {
    const t = this.t();
    return [
      { id: 'open', label: t.open, icon: 'folder' },
      { id: 'tasks', label: t.showTasks, icon: 'checklist', dividerAfter: true },
      { id: 'archive', label: t.archive, icon: 'trash', variant: 'danger' },
    ];
  });

  protected menuName(name: unknown): string {
    return this.t().more.replace('{name}', String(name));
  }

  protected rowAction(item: MenuItem, id: string, name: string): void {
    this.menuFor.set('');
    if (item.id === 'open') void this.router.navigate(['/projects', id]);
    else if (item.id === 'tasks') void this.router.navigate(['/tasks'], { queryParams: { project: id } });
    else this.archive(id, name);
  }

  private archive(id: string, name: string): void {
    const before = this.entries();
    this.entries.set(before.filter((entry) => entry.id !== id));
    this.toasts.show({
      message: this.t().archived.replace('{name}', name),
      tone: 'success',
      duration: 6000,
      action: { label: this.t().undo, onClick: () => this.entries.set(before) },
    });
  }

  protected export(rows: readonly unknown[], clear: () => void): void {
    this.toasts.show({ message: this.t().exported.replace('{n}', String(rows.length)), tone: 'success', duration: 4000 });
    clear();
  }

  // ── Money and work ──
  protected readonly budgets = computed<BarChartItem[]>(() =>
    projects.map((p) => ({ label: this.lang.text(p.name), value: costsMinor(p) / 100, target: p.budgetMinor / 100 })),
  );
  protected readonly euros = computed(() => {
    this.lang.lang();
    return (value: number) => this.lang.money(value * 100, false);
  });
  protected readonly workload = computed<BarListItem[]>(() =>
    people
      .map((person) => ({ id: person.id, label: person.name, value: openTasks.filter((task) => task.assignee === person.name).length }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value),
  );
  protected readonly taskName = computed(() => {
    const t = this.t();
    return (value: number) => (value === 1 ? t.task : t.tasks.replace('{n}', String(value)));
  });

  // ── A new project ──
  protected readonly newItems = computed<MenuItem[]>(() => [
    { id: 'template', label: this.t().newFromTemplate, icon: 'copy' },
    { id: 'import', label: this.t().importTasks, icon: 'cloud-upload' },
  ]);
  protected readonly dialog = signal(false);
  protected readonly step = signal(0);
  protected readonly customer = signal<string>(customers[5].id);
  protected readonly projectName = signal('');
  protected readonly budget = signal<number | null>(24000);
  protected readonly leader = signal<string>('Ben Ito');
  protected readonly tried = signal(false);
  protected readonly steps = computed(() => [{ label: this.t().stepCustomer }, { label: this.t().stepScope }, { label: this.t().stepTeam }]);
  protected readonly customerOptions = computed<SelectOption[]>(() => customers.map((c) => ({ value: c.id, label: this.lang.text(c.name), description: this.lang.text(c.sector) })));
  protected readonly leadOptions = computed<SelectOption[]>(() => people.slice(1, 5).map((p) => ({ value: p.name, label: p.name, description: this.lang.text(p.role) })));
  protected readonly nameError = computed(() => (this.tried() && !this.projectName().trim() ? this.t().nameMissing : undefined));

  protected start(item?: MenuItem): void {
    if (item?.id === 'import') {
      void this.router.navigateByUrl('/tasks/import');
      return;
    }
    this.step.set(0);
    this.projectName.set('');
    this.tried.set(false);
    this.dialog.set(true);
  }

  protected forward(): void {
    if (this.step() === 1) {
      this.tried.set(true);
      if (!this.projectName().trim()) return;
    }
    if (this.step() < 2) this.step.update((step) => step + 1);
    else this.create();
  }

  private create(): void {
    const name = this.projectName().trim();
    this.entries.update((entries) => [
      {
        id: `new-${entries.length}`, linked: false, name, customer: this.customer(), lead: this.leader(), status: 'proposal', progress: 0, budgetMinor: (this.budget() ?? 0) * 100, costsMinor: 0,
        due: '2027-05-31', icon: 'sun', accent: 6,
      },
      ...entries,
    ]);
    this.values.set({});
    this.dialog.set(false);
    this.toasts.show({ message: this.t().created.replace('{name}', name), tone: 'success', duration: 4000 });
  }
}
