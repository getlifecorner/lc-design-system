import { ChangeDetectionStrategy, Component, afterRenderEffect, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ChipComponent } from '@lifecorner/angular-ui-kit/chip';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { FilterBarComponent, type FilterConfig, type FilterValues } from '@lifecorner/angular-ui-kit/filter-bar';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { MenuComponent, type MenuItem } from '@lifecorner/angular-ui-kit/menu';
import { MoneyComponent } from '@lifecorner/angular-ui-kit/money';
import { MonthGridComponent, type MonthGridMonth } from '@lifecorner/angular-ui-kit/month-grid';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PaginationComponent } from '@lifecorner/angular-ui-kit/pagination';
import { PopoverComponent } from '@lifecorner/angular-ui-kit/popover';
import { StackedBarChartComponent } from '@lifecorner/angular-ui-kit/stacked-bar-chart';
import { StatusDotComponent } from '@lifecorner/angular-ui-kit/status-dot';
import { TableCellDirective, TableComponent, TableHeadDirective, type TableColumn } from '@lifecorner/angular-ui-kit/table';
import { TargetBarComponent } from '@lifecorner/angular-ui-kit/target-bar';
import { TermBandComponent, TermScaleComponent, type TermMarker } from '@lifecorner/angular-ui-kit/term-band';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { ToolbarComponent } from '@lifecorner/angular-ui-kit/toolbar';
import { costCentreList, customerById, dueDate, invoiceNumber, invoiceStatus, invoices, projects, referenceDate, type Invoice, type InvoiceStatus } from '../../data/sample';
import { INVOICE_COLOR, INVOICE_TONE, areaColor } from '../../data/tones';
import { LangService } from '../../i18n/lang.service';

const STATUS_ORDER: readonly InvoiceStatus[] = ['paid', 'open', 'overdue', 'draft'];
const PAGE_SIZE = 5;
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);
const monthOf = ({ date }: Invoice): number => Number(date.slice(5, 7));

/** The money: the cost centres against their budgets, and the invoices. `?view=invoices` opens the second. */
@Component({
  selector: 'demo-costs-page',
  imports: [
    AlertComponent, AppPageComponent, ButtonComponent, CardComponent, ChipComponent, EmptyStateComponent, FilterBarComponent, IconComponent, IconTileComponent, MenuComponent, MoneyComponent,
    MonthGridComponent, PageHeaderComponent, PaginationComponent, PopoverComponent, StackedBarChartComponent, StatusDotComponent, TableCellDirective, TableComponent, TableHeadDirective,
    TargetBarComponent, TermBandComponent, TermScaleComponent, ToggleGroupComponent, ToolbarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './costs-page.html',
  styleUrl: './costs-page.scss',
})
export class CostsPage {
  protected readonly lang = inject(LangService);
  private readonly toasts = inject(ToastService);
  protected readonly t = computed(() => this.lang.t().costs);
  protected readonly kit = this.lang.kit;

  readonly view = input<string>();
  protected readonly part = signal('centres');
  protected readonly parts = computed((): ToggleOption[] => [
    { value: 'centres', label: this.t().centres },
    { value: 'invoices', label: this.t().invoices },
  ]);
  constructor() {
    // The page is prerendered without a query: the other view follows the first render.
    afterRenderEffect(() => this.part.set(this.view() === 'invoices' ? 'invoices' : 'centres'));
  }

  protected readonly euro = (value: number): string => this.lang.money(value * 100, false);

  // ── Cost centres ──
  protected readonly budget = sum(costCentreList.map((c) => c.budget));
  protected readonly actual = sum(costCentreList.map((c) => c.actual));
  protected readonly forecast = sum(costCentreList.map((c) => c.forecast));
  protected readonly gap = computed(() => {
    const difference = this.forecast - this.budget;
    return (difference > 0 ? this.t().over : this.t().under).replace('{amount}', this.euro(Math.abs(difference)));
  });

  /** Five cost centres in their colours, the small ones as one share. The table repeats the colours. */
  protected readonly spent = computed(() => {
    const shown = costCentreList.filter((c) => c.accent).sort((a, b) => a.accent - b.accent);
    const rest = this.actual - sum(shown.map((c) => c.actual));
    return {
      categories: [{ label: this.t().spent, values: [...shown.map((c) => c.actual), rest] }],
      legends: [
        ...shown.map((c) => ({ label: this.lang.text(c.name), color: areaColor(c.accent), value: this.euro(c.actual) })),
        { label: this.t().others, color: areaColor(0), value: this.euro(rest) },
      ],
    };
  });

  protected readonly scaleStart = '2026-10-01';
  protected readonly scaleEnd = '2028-03-31';
  protected readonly today = '2026-11-17';
  protected readonly todayDate = referenceDate;
  /** One scale for all bars, so that their lengths can be compared. */
  protected readonly most = 150_000;

  protected readonly centreColumns = computed((): TableColumn[] => {
    const t = this.t();
    const signed = new Intl.NumberFormat(this.lang.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
    return [
      { key: 'name', label: t.centre, sortable: true, phone: 'title' },
      { key: 'bar', label: t.bar, width: '20%', hideBelow: 'md' },
      { key: 'actual', label: t.amount, sortable: true, align: 'end', phone: 'detail' },
      {
        key: 'variance', label: t.variance, sortable: true, align: 'end', width: '176px', phone: 'detail',
        bar: { diverging: true, tone: (_row, value) => (value > 0 ? 'warning' : 'neutral'), formatValue: (value) => signed.format(value).replace('-', '\u2212') },
      },
      { key: 'term', label: t.term, width: '21%', hideBelow: 'lg' },
      { key: 'notice', label: t.notice, sortable: true, align: 'end', width: '132px', hideBelow: 'lg', phone: 'meta' },
    ];
  });
  protected readonly centreRows = computed(() =>
    costCentreList.map((c) => ({
      id: c.id,
      name: this.lang.text(c.name),
      line: c.contract ? `${c.id} · ${this.lang.text(c.contract)}` : c.id,
      icon: c.icon,
      accent: c.accent,
      budget: c.budget,
      actual: c.actual,
      forecast: c.forecast,
      variance: c.forecast - c.budget,
      start: c.start,
      end: c.end,
      notice: c.notice ?? '',
      noticeText: c.notice ? this.lang.day(c.notice) : '',
      markers: c.notice ? ([{ date: c.notice, label: this.t().notice }] satisfies TermMarker[]) : [],
    })),
  );
  protected readonly centreTotal = computed(() => ({ name: this.t().total, actual: this.actual, budget: this.budget, variance: this.forecast - this.budget }));

  // ── Invoices ──
  private readonly entries = signal<readonly Invoice[]>(invoices);
  private readonly reminded = signal<readonly string[]>([]);
  /** The first overdue invoice that nobody has been reminded of. */
  protected readonly overdue = computed(() => {
    const invoice = this.entries().find((entry) => entry.status === 'overdue' && !this.reminded().includes(entry.number));
    return (
      invoice && {
        number: invoice.number,
        title: this.t().overdue.replace('{number}', invoiceNumber(invoice, this.lang.lang())).replace('{date}', this.lang.day(dueDate(invoice))),
        text: `${this.lang.text(customerById(invoice.customer).name)} · ${this.lang.money(invoice.amountMinor)}`,
      }
    );
  });

  protected readonly byStatus = computed(() => {
    const amounts = STATUS_ORDER.map((status) => sum(this.entries().filter((entry) => entry.status === status).map((entry) => entry.amountMinor)));
    return {
      categories: [{ label: this.t().byStatus, values: amounts.map((amount) => amount / 100) }],
      legends: STATUS_ORDER.map((status, i) => ({ label: this.lang.text(invoiceStatus[status]), color: INVOICE_COLOR[status], value: this.lang.money(amounts[i], false) })),
    };
  });

  /** A month is a filter too: pressed again it shows all of them. */
  protected readonly month = signal(0);
  protected readonly months = computed((): MonthGridMonth[] =>
    Array.from({ length: 12 }, (_, i) => {
      const inMonth = this.entries().filter((entry) => monthOf(entry) === i + 1);
      if (!inMonth.length) return { state: i < referenceDate.getMonth() ? 'before' : 'neutral' };
      return { state: inMonth.every((entry) => entry.status === 'paid') ? 'covered' : 'missing', label: String(inMonth.length) };
    }),
  );
  protected readonly monthWords = computed(() => ({ covered: this.t().stateDone, missing: this.t().stateOpen, before: this.t().stateNone }));
  protected readonly monthName = computed(() => new Intl.DateTimeFormat(this.lang.locale(), { month: 'long', year: 'numeric' }).format(new Date(2026, this.month() - 1, 1)));
  protected toggleMonth(month: number): void {
    this.month.update((now) => (now === month ? 0 : month));
  }

  protected readonly values = signal<FilterValues>({});
  protected readonly filters = computed((): FilterConfig[] => [
    { key: 'search', label: '', placeholder: this.t().search, type: 'search' },
    { key: 'status', label: '', placeholder: this.t().status, type: 'select', options: STATUS_ORDER.map((status) => ({ value: status, label: this.lang.text(invoiceStatus[status]) })) },
  ]);
  protected readonly tone = INVOICE_TONE;

  protected readonly invoiceColumns = computed((): TableColumn[] => {
    const t = this.t();
    return [
      { key: 'name', label: t.number, sortable: true, phone: 'title' },
      { key: 'date', label: t.date, sortable: true, hideBelow: 'sm', phone: 'meta' },
      { key: 'status', label: t.status, sortable: true, phone: 'meta' },
      { key: 'amount', label: t.amountOf, sortable: true, align: 'end', phone: 'detail' },
      { key: 'actions', label: '', width: '56px', align: 'end' },
    ];
  });
  private readonly invoiceRows = computed(() =>
    this.entries().map((entry) => {
      const project = projects.find((p) => p.customer === entry.customer);
      return {
        id: entry.number,
        name: invoiceNumber(entry, this.lang.lang()),
        customer: this.lang.text(customerById(entry.customer).name),
        icon: project?.icon ?? 'file-text',
        accent: project?.accent ?? 0,
        date: entry.date,
        dateText: this.lang.day(entry.date),
        dueText: this.t().due.replace('{date}', this.lang.day(dueDate(entry))),
        month: monthOf(entry),
        // Sorts by the order of the band above, the most urgent words together.
        status: STATUS_ORDER.indexOf(entry.status),
        state: entry.status,
        statusText: this.lang.text(invoiceStatus[entry.status]),
        amount: entry.amountMinor,
      };
    }),
  );
  /** The table sorts the page it shows; the list behind it follows, so that sorting covers all pages. */
  protected readonly order = signal<{ column: string; direction: 'asc' | 'desc' }>({ column: 'date', direction: 'desc' });
  private readonly found = computed(() => {
    const { search = '', status } = this.values();
    const query = search.trim().toLowerCase();
    const { column, direction } = this.order();
    const key = column as 'name' | 'date' | 'status' | 'amount';
    return this.invoiceRows()
      .filter((row) => (!query || `${row.name} ${row.customer}`.toLowerCase().includes(query)) && (!status || row.state === status) && (!this.month() || row.month === this.month()))
      .sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (direction === 'asc' ? 1 : -1));
  });
  protected readonly count = computed(() => this.found().length);
  protected readonly shown = computed(() => this.t().shown.replace('{n}', String(this.count())).replace('{total}', String(this.entries().length)));
  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = linkedSignal({ source: () => [this.values(), this.month()], computation: () => 1 });
  protected readonly invoicePage = computed(() => this.found().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE));
  protected readonly invoiceTotal = computed(() => ({ name: this.t().total, amount: sum(this.found().map((row) => row.amount)) }));

  protected resetFilters(): void {
    this.values.set({});
    this.month.set(0);
  }

  protected readonly menuFor = signal('');
  protected menuName(name: string): string {
    return this.t().actions.replace('{name}', name);
  }
  protected rowMenu(state: InvoiceStatus): MenuItem[] {
    const t = this.t();
    return [
      ...(state === 'open' || state === 'overdue' ? [{ id: 'paid', label: t.markPaid, icon: 'check' }] : []),
      ...(state === 'overdue' ? [{ id: 'remind', label: t.remind, icon: 'mail' }] : []),
      { id: 'download', label: t.download, icon: 'download' },
    ];
  }
  protected act(action: string, row: { id: string; name: string }): void {
    this.menuFor.set('');
    if (action === 'remind') return this.remind(row.id);
    if (action === 'paid') this.entries.update((entries) => entries.map((entry) => (entry.number === row.id ? { ...entry, status: 'paid' as const } : entry)));
    this.toasts.show({ message: (action === 'paid' ? this.t().paid : this.t().downloaded).replace('{name}', row.name), tone: action === 'paid' ? 'success' : 'info', duration: 4000 });
  }
  protected remind(number: string): void {
    const invoice = this.entries().find((entry) => entry.number === number);
    if (!invoice) return;
    this.reminded.update((sent) => [...sent, number]);
    this.toasts.show({ message: this.t().reminded.replace('{name}', this.lang.text(customerById(invoice.customer).name)), tone: 'success', duration: 4000 });
  }
}
