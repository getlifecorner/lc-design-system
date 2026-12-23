import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AssignmentComponent, type AssignmentItem, type AssignmentSlot, type AssignmentValue } from '@lifecorner/angular-ui-kit/assignment';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { BadgeComponent, type BadgeTone } from '@lifecorner/angular-ui-kit/badge';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { ChipComponent } from '@lifecorner/angular-ui-kit/chip';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { FilterBarComponent, type FilterConfig, type FilterValues } from '@lifecorner/angular-ui-kit/filter-bar';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { KanbanBoardComponent, type KanbanColumn, type KanbanMoveEvent } from '@lifecorner/angular-ui-kit/kanban-board';
import { MenuComponent, type MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { MoneyComponent } from '@lifecorner/angular-ui-kit/money';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PaginationComponent } from '@lifecorner/angular-ui-kit/pagination';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SplitButtonComponent } from '@lifecorner/angular-ui-kit/split-button';
import { StepperComponent, type StepperStep } from '@lifecorner/angular-ui-kit/stepper';
import {
  TableCellDirective,
  TableComponent,
  TableHeadDirective,
  TableRowLinkDirective,
  TableSelectionBarDirective,
  type TableBarTone,
  type TableColumn,
} from '@lifecorner/angular-ui-kit/table';
import { TargetBarComponent } from '@lifecorner/angular-ui-kit/target-bar';
import { TermBandComponent, TermScaleComponent, type TermMarker } from '@lifecorner/angular-ui-kit/term-band';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { ToolbarComponent } from '@lifecorner/angular-ui-kit/toolbar';
import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';
import {
  costCentreList,
  customerById,
  customers,
  extreme,
  people,
  personByName,
  projectStatus,
  projects,
  taskImport,
  taskStatus,
  tasks,
  type CostCentre,
  type Project,
  type ProjectStatus,
  type TaskStatus,
} from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** One table row: a sample project, or the long-text row of the sample page. */
interface Row extends Record<string, unknown> {
  readonly slug: string;
  readonly name: string;
  readonly customer: string;
  readonly lead: string;
  readonly status: ProjectStatus;
  readonly progress: number;
  readonly budgetMinor: number;
  readonly due: string;
}

/** One row of the cost centre table. */
interface CentreRow extends Omit<CostCentre, 'name'>, Record<string, unknown> {
  readonly name: string;
  readonly variance: number;
  readonly markers: TermMarker[];
}

const STATUS_BADGE: Readonly<Record<ProjectStatus, BadgeTone>> = {
  progress: 'primary',
  planning: 'info',
  completed: 'success',
  delayed: 'danger',
  proposal: 'neutral',
};

const PAGE_SIZE = 4;

/** The project list: filters, table, pagination and the task board. */
@Component({
  selector: 'demo-projects-page',
  imports: [
    RouterLink,
    AppPageComponent,
    AssignmentComponent,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    ChipComponent,
    DrawerComponent,
    EmptyStateComponent,
    FilterBarComponent,
    IconComponent,
    InputComponent,
    KanbanBoardComponent,
    MenuComponent,
    ModalComponent,
    MoneyComponent,
    PageHeaderComponent,
    PaginationComponent,
    ProgressBarComponent,
    SearchInputComponent,
    SplitButtonComponent,
    StepperComponent,
    TableCellDirective,
    TableComponent,
    TableHeadDirective,
    TableRowLinkDirective,
    TableSelectionBarDirective,
    TargetBarComponent,
    TermBandComponent,
    TermScaleComponent,
    ToolbarComponent,
    TooltipDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-app-page contentMaxWidth="1120px">
      <lc-page-header [noPaddingX]="true" [title]="t().projects.title" [subtitle]="t().projects.lead">
        <lc-split-button
          slot="actions"
          variant="primary"
          size="sm"
          [items]="newItems()"
          [menuAriaLabel]="t().projects.more + ' ' + t().projects.new"
          (clicked)="openStepper()"
          (itemClick)="openStepper()"
        ><lc-icon slot="icon-before" name="plus" size="sm" [decorative]="true" />{{ t().projects.new }}</lc-split-button>
      </lc-page-header>

      <lc-toolbar align="end" [wrap]="true" [inset]="false" [attr.aria-label]="t().projects.toolbar">
        <lc-search-input slot="start" [placeholder]="t().projects.search" [ariaLabel]="t().projects.search" [value]="query()" [clearAriaLabel]="kit().search.clear" (searchChange)="query.set($event); page.set(1)" />
        <div class="demo-filters-inline">
          <lc-filter-bar [filters]="filters()" [values]="values()" [selectPlaceholder]="kit().select.placeholder" [searchPlaceholder]="kit().select.search" (valuesChange)="setValues($event)" />
        </div>
        <lc-button slot="end" class="demo-filters-button" variant="outline" size="sm" hitArea="touch" ariaHasPopup="dialog" (clicked)="filtersOpen.set(true)">
          {{ t().projects.showFilters }}
        </lc-button>
      </lc-toolbar>

      @if (activeChips().length) {
        <div class="demo-row demo-chips" role="list">
          @for (chip of activeChips(); track chip.key) {
            <lc-chip role="listitem" tone="primary" [removable]="true" [removeAriaLabel]="t().projects.reset + ': ' + chip.label" (remove)="clear(chip.key)">{{ chip.label }}</lc-chip>
          }
        </div>
      }

      <div class="demo-block">
        @if (filtered().length) {
          <lc-table [columns]="columns()" [data]="pageRows()" [caption]="t().projects.caption" [showCaption]="false" [framed]="true" [hoverable]="true" [selectable]="true" headStyle="sentence" idKey="name" [sortedAscendingLabel]="kit().table.ascending" [sortedDescendingLabel]="kit().table.descending" [selectAllAriaLabel]="kit().table.selectAll" [selectRowAriaLabel]="selectRow()" [selectionLabel]="kit().table.selected" [selectionSkipLabel]="kit().table.toActions">
            <ng-template lcTableSelectionBar let-rows let-clear="clear">
              <lc-button variant="outline" size="sm" hitArea="touch" (clicked)="exportRows(rows.length); clear()">{{ t().projects.exportSelected }}</lc-button>
              <lc-button variant="ghost" size="sm" hitArea="touch" (clicked)="clear()">{{ t().projects.clearSelection }}</lc-button>
            </ng-template>
            <ng-template lcTableCell="name" let-row>
              @let r = asRow(row);
              @if (r.slug) {
                <a lcTableRowLink class="demo-link" [routerLink]="['/projects', r.slug]">{{ r.name }}</a>
              } @else {
                <span class="demo-break">{{ r.name }}</span>
              }
            </ng-template>
            <ng-template lcTableCell="customer" let-row>
              <span class="demo-break">{{ asRow(row).customer }}</span>
            </ng-template>
            <ng-template lcTableCell="lead" let-row>
              @let r = asRow(row);
              <lc-avatar [lcTooltip]="r.lead" [name]="r.lead" size="xs" [color]="colorOf(r.lead)" />
            </ng-template>
            <ng-template lcTableCell="status" let-row>
              @let r = asRow(row);
              <lc-badge [tone]="badge(r.status)" size="sm">{{ lang.text(statusText[r.status]) }}</lc-badge>
            </ng-template>
            <ng-template lcTableCell="budgetMinor" let-row>
              <lc-money [amountMinor]="asRow(row).budgetMinor" currency="EUR" precision="whole" [locale]="lang.locale()" />
            </ng-template>
            <ng-template lcTableCell="progress" let-row>
              @let r = asRow(row);
              <lc-progress-bar [value]="r.progress" size="sm" [showLabel]="true" [ariaLabel]="t().projects.progress + ' ' + r.name" />
            </ng-template>
            <ng-template lcTableCell="due" let-row>
              {{ date(asRow(row).due) }}
            </ng-template>
            <ng-template lcTableCell="actions" let-row>
              @let r = asRow(row);
              <lc-menu [items]="rowMenu()" [isOpen]="menuFor() === r.slug + r.name" position="bottom-right" [ariaLabel]="t().projects.more + ' ' + r.name" (itemClick)="rowAction($event, r)" (closed)="menuFor.set('')">
                <lc-button trigger variant="ghost" size="sm" hitArea="touch" [iconOnly]="true" [ariaLabel]="t().projects.more + ' ' + r.name" ariaHasPopup="menu" [ariaExpanded]="menuFor() === r.slug + r.name" (clicked)="toggleMenu(r)"
                  ><lc-icon name="dots" [decorative]="true"
                /></lc-button>
              </lc-menu>
            </ng-template>
          </lc-table>
          <lc-pagination
            [currentPage]="page()"
            [totalItems]="filtered().length"
            [pageSize]="pageSize"
            [showInfo]="true"
            [infoText]="pageInfo()"
            [ariaLabel]="kit().pagination.nav"
            [previousLabel]="kit().pagination.previous"
            [nextLabel]="kit().pagination.next"
            [previousAriaLabel]="kit().pagination.previousPage"
            [nextAriaLabel]="kit().pagination.nextPage"
            [pageAriaLabel]="kit().pagination.page"
            (pageChange)="page.set($event)"
          />
        } @else {
          <lc-empty-state icon="search" [heading]="t().projects.empty" [message]="t().projects.emptyText" [headingLevel]="2">
            <lc-button variant="outline" size="sm" hitArea="touch" (clicked)="reset()">{{ t().projects.reset }}</lc-button>
          </lc-empty-state>
        }
      </div>

      <section class="demo-block" aria-labelledby="board-title">
        <h2 id="board-title" class="demo-h2">{{ t().projects.board }}</h2>
        <lc-kanban-board [columns]="board()" [showCardCount]="true" [emptyColumnLabel]="kit().board.empty" (cardMoved)="move($event)" />
      </section>

      <section class="demo-block" aria-labelledby="centres-title">
        <h2 id="centres-title" class="demo-h2">{{ t().projects.centres }}</h2>
        <div class="demo-centres" data-lc-density="compact">
          <lc-table [columns]="centreColumns()" [data]="centreRows()" [caption]="t().projects.centresCaption" [showCaption]="false" headStyle="sentence" [sortedAscendingLabel]="kit().table.ascending" [sortedDescendingLabel]="kit().table.descending">
            <ng-template lcTableCell="actual" let-row>
              @let c = asCentre(row);
              <lc-target-bar
                class="demo-centres__bar"
                size="sm"
                [value]="c.actual"
                [forecast]="c.forecast"
                [target]="c.budget"
                [max]="150000"
                [forecastTone]="c.forecast > c.budget ? 'warning' : undefined"
                [formatValue]="euro()"
                [valueLabel]="kit().targetBar.value"
                [forecastLabel]="kit().targetBar.forecast"
                [targetLabel]="kit().targetBar.target"
              />
            </ng-template>
            <ng-template lcTableHead="term">
              <lc-term-scale [scaleStart]="scaleStart" [scaleEnd]="scaleEnd" [today]="today" [locale]="lang.locale()" />
            </ng-template>
            <ng-template lcTableCell="term" let-row>
              @let c = asCentre(row);
              <lc-term-band [scaleStart]="scaleStart" [scaleEnd]="scaleEnd" [today]="today" [locale]="lang.locale()" [labels]="kit().termBand" [start]="c.start" [end]="c.end" [markers]="c.markers" />
            </ng-template>
          </lc-table>
        </div>
      </section>

      <section class="demo-block" aria-labelledby="import-title">
        <h2 id="import-title" class="demo-h2">{{ t().projects.taskImport }}</h2>
        <p class="demo-muted">{{ t().projects.taskImportText }}</p>
        <lc-assignment
          [items]="importColumns()"
          [slots]="importFields()"
          [(value)]="assignment"
          [invalidSlots]="missingFields()"
          [poolLabel]="t().projects.columns"
          [slotsLabel]="t().projects.fields"
          [labels]="kit().assignment"
        />
        <div class="demo-row">
          <lc-button variant="primary" size="md" hitArea="touch" (clicked)="startImport()">{{ t().projects.startImport }}</lc-button>
        </div>
      </section>
    </lc-app-page>

    <lc-drawer [open]="filtersOpen()" position="right" size="sm" [heading]="t().projects.filters" [closeAriaLabel]="t().projects.cancel" (closed)="filtersOpen.set(false)">
      <lc-filter-bar [filters]="filters()" [values]="values()" [selectPlaceholder]="kit().select.placeholder" [searchPlaceholder]="kit().select.search" (valuesChange)="setValues($event)" />
      <div><lc-button variant="primary" size="md" hitArea="touch" [fullWidth]="true" (clicked)="filtersOpen.set(false)">{{ t().projects.applyFilters }}</lc-button></div>
    </lc-drawer>

    <lc-modal [open]="stepperOpen()" size="md" [ariaLabel]="t().projects.stepper" [closeAriaLabel]="t().projects.cancel" (openChange)="stepperOpen.set($event)">
      <h2 slot="header" class="demo-modal-title">{{ t().projects.stepper }}</h2>
      <div slot="body">
        <lc-stepper [steps]="steps()" [(activeStep)]="step" [stepAriaLabel]="kit().stepper.step" />
        <div class="demo-step-body">
          @switch (step()) {
            @case (0) {
              <lc-input [label]="t().projects.customer" [value]="lang.text(customers[4].name)" />
            }
            @case (1) {
              <lc-input [label]="t().projects.name" [value]="lang.text(projects[4].name)" />
            }
            @default {
              <lc-input [label]="t().projects.lead_" [value]="projects[4].lead" />
            }
          }
        </div>
      </div>
      <div slot="footer" class="demo-row demo-row--end">
        <lc-button variant="ghost" size="md" hitArea="touch" (clicked)="step() === 0 ? stepperOpen.set(false) : step.set(step() - 1)">{{ step() === 0 ? t().projects.cancel : t().projects.back }}</lc-button>
        <lc-button variant="primary" size="md" hitArea="touch" (clicked)="step() < 2 ? step.set(step() + 1) : stepperOpen.set(false)">{{ step() < 2 ? t().projects.next : t().projects.create }}</lc-button>
      </div>
    </lc-modal>
  `,
})
export class ProjectsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly statusText = projectStatus;
  protected readonly customers = customers;
  protected readonly projects = projects;
  protected readonly pageSize = PAGE_SIZE;

  protected readonly query = signal('');
  protected readonly values = signal<FilterValues>({});
  protected readonly page = signal(1);
  protected readonly filtersOpen = signal(false);
  protected readonly stepperOpen = signal(false);
  protected readonly step = signal(0);
  protected readonly menuFor = signal('');
  private readonly taskState = signal<ReadonlyMap<string, TaskStatus>>(new Map(tasks.map((x) => [x.id, x.status])));

  protected readonly filters = computed<FilterConfig[]>(() => {
    const t = this.t().projects;
    return [
      {
        key: 'status',
        label: t.status,
        type: 'select',
        options: (Object.keys(projectStatus) as ProjectStatus[]).map((s) => ({ value: s, label: this.lang.text(projectStatus[s]) })),
      },
      {
        key: 'lead',
        label: t.lead_,
        type: 'select',
        options: [...new Set(projects.map((p) => p.lead))].map((name) => ({ value: name, label: name })),
      },
    ];
  });

  protected readonly rows = computed<Row[]>(() => {
    const list: Row[] = projects.map((p: Project) => ({
      slug: p.slug,
      name: this.lang.text(p.name),
      customer: this.lang.text(customerById(p.customer).name),
      lead: p.lead,
      status: p.status,
      progress: p.progress,
      budgetMinor: p.budgetMinor,
      due: p.due,
    }));
    // The sample page's long-text row: one long word, the longest customer and person.
    list.splice(2, 0, {
      slug: '',
      name: extreme.oneWordLonger,
      customer: extreme.longestCustomer,
      lead: extreme.longestPerson,
      status: 'proposal',
      progress: 0,
      budgetMinor: 0,
      due: '2027-05-31',
    });
    return list;
  });

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const v = this.values();
    return this.rows().filter(
      (r) =>
        (!q || `${r.name} ${r.customer} ${r.lead}`.toLowerCase().includes(q)) &&
        (!v['status'] || r.status === v['status']) &&
        (!v['lead'] || r.lead === v['lead']),
    );
  });

  protected readonly pageRows = computed(() => this.filtered().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE));

  protected readonly pageInfo = computed(() => {
    const total = this.filtered().length;
    const start = total ? (this.page() - 1) * PAGE_SIZE + 1 : 0;
    const end = Math.min(this.page() * PAGE_SIZE, total);
    return this.t().projects.pageInfo.replace('{start}', `${start}`).replace('{end}', `${end}`).replace('{total}', `${total}`);
  });

  protected readonly activeChips = computed(() => {
    const v = this.values();
    return this.filters()
      .filter((f) => v[f.key])
      .map((f) => ({ key: f.key, label: `${f.label}: ${f.options?.find((o) => o.value === v[f.key])?.label ?? v[f.key]}` }));
  });

  /** The name of a row's checkbox. */
  protected readonly selectRow = computed(() => {
    const text = this.kit().table.selectRow;
    return (row: Record<string, unknown>) => `${text} ${row['name']}`;
  });

  protected exportRows(count: number): void {
    this.toasts.show({ message: this.t().projects.exported.replace('{n}', `${count}`), tone: 'success' });
  }

  protected readonly columns = computed<TableColumn[]>(() => {
    const t = this.t().projects;
    return [
      { key: 'name', label: t.name, sortable: true, sticky: 'start', width: '180px', phone: 'title' },
      { key: 'customer', label: t.customer, phone: 'detail' },
      { key: 'lead', label: t.lead_, hideBelow: 'md' },
      { key: 'status', label: t.status, phone: 'meta' },
      { key: 'budgetMinor', label: t.budget, align: 'end' },
      { key: 'progress', label: t.progress, width: '8rem', hideBelow: 'md' },
      { key: 'due', label: t.due, phone: 'meta' },
      { key: 'actions', label: t.actions, align: 'end' },
    ];
  });

  // --- Cost centres: one time scale for the bands and the head (October 2026 to March 2028) ---

  protected readonly scaleStart = '2026-10-01';
  protected readonly scaleEnd = '2028-03-31';
  protected readonly today = '2026-11-17';

  /** Whole euros. */
  protected readonly euro = computed(() => {
    const format = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    return (value: number) => format.format(value);
  });

  protected readonly centreRows = computed<CentreRow[]>(() =>
    costCentreList.map((c) => ({
      ...c,
      name: this.lang.text(c.name),
      variance: c.forecast - c.budget,
      markers: c.notice ? [{ date: c.notice, label: this.t().projects.notice }] : [],
    })),
  );

  protected readonly centreColumns = computed<TableColumn[]>(() => {
    const t = this.t().projects;
    const euro = this.euro();
    const signed = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
    const tone = (_row: Record<string, unknown>, value: number): TableBarTone => (value > 0 ? 'warning' : 'neutral');
    return [
      { key: 'name', label: t.centre, sticky: 'start', sortable: true },
      { key: 'budget', label: t.budget, align: 'end', sortable: true, formatter: (value) => euro(Number(value)) },
      { key: 'actual', label: t.actual, width: '200px' },
      { key: 'variance', label: t.variance, align: 'end', sortable: true, width: '200px', bar: { diverging: true, tone, formatValue: (value) => signed.format(value).replace('-', '\u2212') } },
      { key: 'term', label: t.term, width: '232px' },
      { key: 'notice', label: t.notice, cellStyle: { whiteSpace: 'nowrap' }, formatter: (value) => (value ? this.date(String(value)) : '–') },
    ];
  });

  // --- Import: which column of the list fills which field ---

  protected readonly assignment = signal<AssignmentValue>({ title: 'title', person: 'responsible' });
  private readonly importTried = signal(false);

  protected readonly importColumns = computed<AssignmentItem[]>(() =>
    taskImport.columns.map((c) => ({ key: c.key, label: this.lang.text(c.label), sample: this.lang.text(c.sample) })),
  );

  protected readonly importFields = computed<AssignmentSlot[]>(() =>
    taskImport.fields.map((f) => ({ key: f.key, label: this.lang.text(f.label), required: f.required, description: f.description && this.lang.text(f.description) })),
  );

  /** After the first try, the required fields without a column. */
  protected readonly missingFields = computed<Record<string, string>>(() => {
    if (!this.importTried()) return {};
    const value = this.assignment();
    return Object.fromEntries(taskImport.fields.filter((f) => f.required && !value[f.key]).map((f) => [f.key, this.t().projects.missing]));
  });

  protected startImport(): void {
    this.importTried.set(true);
    if (Object.keys(this.missingFields()).length) return;
    this.toasts.show({ message: this.t().projects.imported, tone: 'success' });
  }

  protected readonly rowMenu = computed<MenuItem[]>(() => [
    { id: 'open', label: this.t().projects.open, icon: 'arrow-right' },
    { id: 'edit', label: this.t().projects.edit, icon: 'pencil' },
    { id: 'archive', label: this.t().projects.archive, icon: 'trash', variant: 'danger' },
  ]);

  protected readonly newItems = computed<MenuItem[]>(() => [
    { id: 'template', label: this.t().projects.newFromTemplate, icon: 'file' },
    { id: 'import', label: this.t().projects.import, icon: 'file-text' },
  ]);

  protected readonly steps = computed<StepperStep[]>(() => [
    { label: this.t().projects.stepCustomer },
    { label: this.t().projects.stepScope },
    { label: this.t().projects.stepTeam },
  ]);

  protected readonly board = computed<KanbanColumn[]>(() => {
    const state = this.taskState();
    const order: TaskStatus[] = ['todo', 'progress', 'review', 'done'];
    return order.map((status) => ({
      id: status,
      title: this.lang.text(taskStatus[status]),
      cards: tasks
        .filter((x) => state.get(x.id) === status)
        .map((x) => {
          const project = projects.find((p) => p.slug === x.project);
          return {
            id: x.id,
            title: this.lang.text(x.title),
            description: x.id === 't12' ? extreme.oneWordLong : undefined,
            assignee: x.assignee,
            labels: project ? [{ text: this.lang.text(project.name) }] : [],
          };
        }),
    }));
  });

  protected asRow(row: Record<string, unknown>): Row {
    return row as Row;
  }

  protected asCentre(row: Record<string, unknown>): CentreRow {
    return row as CentreRow;
  }

  protected badge(status: ProjectStatus): BadgeTone {
    return STATUS_BADGE[status];
  }

  protected colorOf(name: string) {
    return people.some((p) => p.name === name) ? personByName(name).color : 'default';
  }

  protected date(iso: string): string {
    return new Intl.DateTimeFormat(this.lang.locale(), { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
  }

  protected setValues(values: FilterValues): void {
    this.values.set(values);
    this.page.set(1);
  }

  protected clear(key: string): void {
    const { [key]: _removed, ...rest } = this.values();
    this.setValues(rest);
  }

  protected reset(): void {
    this.query.set('');
    this.setValues({});
  }

  protected toggleMenu(row: Row): void {
    const key = row.slug + row.name;
    this.menuFor.set(this.menuFor() === key ? '' : key);
  }

  protected rowAction(item: MenuItem, row: Row): void {
    this.menuFor.set('');
    if (item.id === 'open' && row.slug) void this.router.navigate(['/projects', row.slug]);
  }

  protected openStepper(): void {
    this.step.set(0);
    this.stepperOpen.set(true);
  }

  protected move(event: KanbanMoveEvent): void {
    const next = new Map(this.taskState());
    next.set(event.cardId, event.toColumnId as TaskStatus);
    this.taskState.set(next);
  }
}
