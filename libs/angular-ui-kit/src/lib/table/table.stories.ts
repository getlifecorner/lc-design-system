import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChangeDetectionStrategy, Component, computed, input, output, signal, type OnDestroy } from '@angular/core';
import { TableComponent, type ActionClickEvent, type RowToggleEvent, type SortEvent, type TableAction, type TableBarTone, type TableColumn } from './table.component';
import { TableCellDirective } from './table-cell.directive';
import { TableHeadDirective } from './table-head.directive';
import { TableRowLinkDirective } from './table-row-link.directive';
import { TableSelectionBarDirective } from './table-selection-bar.directive';
import { SortableHeadComponent } from './sortable-head.component';
import { BadgeComponent } from '../badge/badge.component';
import { AvatarComponent } from '../avatar/avatar.component';
import { ChipComponent } from '../chip/chip.component';
import { ButtonComponent } from '../button/button.component';
import { MoneyComponent } from '../money/money.component';
import { StatusDotComponent, type StatusDotTone } from '../status-dot/status-dot.component';
import { SwitchComponent } from '../switch/switch.component';
import { CardComponent } from '../card/card.component';
import { TargetBarComponent } from '../target-bar/target-bar.component';
import { TermBandComponent } from '../term-band/term-band.component';
import { TermScaleComponent } from '../term-band/term-scale.component';

/** Texts of the lazy-tree page, English and German. */
const LAZY_TEXTS = {
  en: {
    columns: [
      { key: 'name', label: 'Budget' },
      { key: 'plan', label: 'Plan (€)', align: 'end' },
      { key: 'actual', label: 'Actual (€)', align: 'end' },
    ] as TableColumn[],
    caption: 'Budgets with plan items',
    rows: [
      { id: 'b1', parentId: '', name: 'Garden care', plan: '120,000', actual: '98,400', hasPlanItems: true },
      { id: 'b2', parentId: '', name: 'Licences', plan: '80,000', actual: '81,200', hasPlanItems: true },
      { id: 'b3', parentId: '', name: 'Hardware', plan: '45,000', actual: '39,900', hasPlanItems: true },
      { id: 'b4', parentId: '', name: 'Consulting', plan: '20,000', actual: '15,000', hasPlanItems: false },
    ],
    items: [
      ['Maintenance contracts', '40,000', '38,100'],
      ['Cloud subscriptions', '25,000', '27,300'],
      ['Support hours', '15,000', '15,800'],
    ],
    loading: 'Loading plan items…',
    loaded: (n: number) => `${n} plan items loaded`,
    expand: 'Expand:',
    collapse: 'Collapse:',
  },
  de: {
    columns: [
      { key: 'name', label: 'Budget' },
      { key: 'plan', label: 'Plan (€)', align: 'end' },
      { key: 'actual', label: 'Ist (€)', align: 'end' },
    ] as TableColumn[],
    caption: 'Budgets mit Planposten',
    rows: [
      { id: 'b1', parentId: '', name: 'Gartenpflege', plan: '120.000', actual: '98.400', hasPlanItems: true },
      { id: 'b2', parentId: '', name: 'Lizenzen', plan: '80.000', actual: '81.200', hasPlanItems: true },
      { id: 'b3', parentId: '', name: 'Hardware', plan: '45.000', actual: '39.900', hasPlanItems: true },
      { id: 'b4', parentId: '', name: 'Beratung', plan: '20.000', actual: '15.000', hasPlanItems: false },
    ],
    items: [
      ['Wartungsverträge', '40.000', '38.100'],
      ['Cloud-Abonnements', '25.000', '27.300'],
      ['Supportstunden', '15.000', '15.800'],
    ],
    loading: 'Planposten werden geladen …',
    loaded: (n: number) => `${n} Planposten geladen`,
    expand: 'Aufklappen:',
    collapse: 'Einklappen:',
  },
};

/**
 * The page side of a lazy tree: on the first open of a budget it "loads" three
 * plan items (500 ms) and adds them to `data`, and it announces the loading in
 * its own `role="status"`. The table only shows the chevron.
 */
@Component({
  selector: 'lc-table-lazy-tree-demo',
  standalone: true,
  imports: [TableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.lang]="lang()" style="display: flex; flex-direction: column; gap: 8px;">
      <lc-table
        [columns]="texts().columns"
        [data]="data()"
        [caption]="texts().caption"
        [size]="size()"
        idKey="id"
        parentKey="parentId"
        treeColumn="name"
        hasChildrenKey="hasPlanItems"
        [expandRowAriaLabel]="texts().expand"
        [collapseRowAriaLabel]="texts().collapse"
        (rowToggle)="onToggle($event)"
      ></lc-table>
      <p role="status" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">{{ status() }}</p>
    </div>
  `,
})
class TableLazyTreeDemoComponent {
  /** Language of the texts. */
  readonly lang = input<'en' | 'de'>('en');
  /** Table size. */
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  protected readonly texts = computed(() => LAZY_TEXTS[this.lang()]);
  private readonly children = signal<Record<string, unknown>[]>([]);
  private readonly requested = new Set<string>();
  protected readonly data = computed(() => [...this.texts().rows, ...this.children()]);
  protected readonly status = signal('');

  protected onToggle(event: RowToggleEvent): void {
    if (!event.expanded || !event.row['hasPlanItems'] || this.requested.has(event.id)) return;
    this.requested.add(event.id);
    const texts = this.texts();
    this.status.set(texts.loading);
    setTimeout(() => {
      const items = texts.items.map(([name, plan, actual], i) => ({
        id: `${event.id}-${i + 1}`,
        parentId: event.id,
        name,
        plan,
        actual,
      }));
      this.children.update((list) => [...list, ...items]);
      this.status.set(texts.loaded(items.length));
    }, 500);
  }
}

const meta: Meta<TableComponent> = {
  title: 'Data Display/Table',
  component: TableComponent,
  decorators: [
    moduleMetadata({
      imports: [
        TableComponent,
        TableCellDirective,
        TableRowLinkDirective,
        TableHeadDirective,
        TargetBarComponent,
        TermBandComponent,
        TermScaleComponent,
        BadgeComponent,
        AvatarComponent,
        ChipComponent,
        ButtonComponent,
        MoneyComponent,
        SwitchComponent,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `
The Table component displays structured data in rows and columns with advanced data management capabilities.

Use for rows with columns to compare, sort, filter or select; one name per item is \`lc-list\`, a few names with one number each \`lc-bar-list\`.

**Key Features:**
- 3 visual variants (default, striped, bordered)
- 3 sizes (sm, md, lg)
- Column-level sort configuration
- Per-column cell formatting via formatter callbacks
- Conditional cell styling via cellClass/cellStyle
- Custom lcTableCell templates for composed cells
- Rich examples with avatars, badges, chips and row actions
- Hoverable rows with click events
- Empty state with custom message
- Pagination with configurable page sizes
- Row selection with select-all checkbox
- Per-column text filtering
- Inline cell editing via double-click
- Clickable rows (\`clickable\`, since 3.16): every flat row is a tab stop, Enter and Space emit \`rowClick\`; clicks and keys from a link, button or switch inside a row emit nothing. A focused row is announced by its cells, so let the row action open something that announces itself (a dialog, a page)
- A caption (\`caption\`, since 3.16) names the table; \`showCaption=false\` keeps it for screen readers only
- Number columns (\`TableColumn.align: 'end'\`, since 3.17): header and cells at the end edge with tabular figures; a sort arrow sits before the label
- Since 3.36: \`footerRow\`, a sum row in \`<tfoot>\` outside sorting, filtering, paging and the tree (see *Footer Row*), and \`TableAction.ariaLabel\`, a name per row for a row action (see *Row Action Names*)
- Since 3.37: \`TableAction.size\`, the kit size of a row action (default \`xs\`; see *Action Sizes*)
- Since 3.65: \`TableColumn.sticky: 'start'\` keeps the first column (and the selection column) at the start edge while the table scrolls sideways (see *Sticky First Column De*)
- Since 3.65: \`TableColumn.bar\` draws a bar beside a number on one scale for the column, with a common zero line for negative numbers (see *Bar Column States*), and an \`lcTableHead\` template puts content under a column's label, for example the time scale of an \`lc-term-band\` column (see *Variance Table*)
- Since 4.0: a table that fits its place: \`TableColumn.hideBelow\` drops a column when the table itself gets narrow, \`TableColumn.phone\` turns the rows into a list below 560 px, and the table is a card of its own, but not inside one (see *Worklist De* and *In a card*)
- Since 4.0: \`loadOnScroll\`, one list that goes on instead of pages: the next \`pageSize\` rows come when the end is near, or with the button below (see *Load On Scroll De*)
- Since 4.0: \`<a lcTableRowLink>\` makes a whole row the target of its link, and \`lcTableSelectionBar\` holds the actions for the selected rows (see *Worklist De*)
- Since 4.1: \`rowHeaderKey\` names the column whose cells are the row headers, so a screen reader says the project or the cost centre with every number of its row; the cells look like the others (see *Row Header De*)
- Since 4.1: a table that is wider than its place is a tab stop with a name (\`regionLabel\`, else the \`caption\`), and the arrow keys scroll it; a table that fits is none (see *Scroll Region De*)
- Since 4.1: the CSS hook \`--lc-table-edge-padding\` is the distance of the first and last cell, the caption and the pagination from the table's edge. Not set, it is \`--lc-card-padding\` where the table is a card or stands directly in one, and \`--lc-cell-padding\` in an element of its own there. Set it on the card or the table, for example to \`var(--lc-card-padding)\` below a head of your own in a card with \`padding="none"\` (see *Edge Padding De*). Write \`0px\`, not \`0\`
- Since 4.1: \`size="sm"\` has the documented rows: 34 px with a mouse, 48 px roomy, 44 px to touch, the head as low as the rows (before, 42, 56 and 48 px)
- Since 4.1: \`focusRow()\` reaches a row that isn't clickable too, and its ring shows after a click as well (see *Focus A Plain Row*)
- Since 4.1: \`TableColumn.labelHidden\` hides the label of a column that holds only a button, a link or an icon. Screen readers still read it, and a sortable column shows an arrow (see *Hidden Column Heads (EN, DE)*)
- Since 4.2: the caption of a table that scrolls sideways stays in view (see *Scroll Region De*)
- Since 4.2: the \`footerRow\` follows \`size\`: 38, 46 and 60 px with a mouse, 4 px higher than a row (see *Footer Row Sizes De*)
- Since 4.2: \`TableColumn.nowrap\` keeps the cells of a column on one line, for a state, a date or an amount in a narrow table (see *Nowrap Columns De*)
        `,
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'striped', 'bordered'],
      description: 'Visual style: `default`, `striped` (every second row on the field ground) or `bordered` (a frame and a rule between the cells)',
      table: { defaultValue: { summary: 'default' } },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Row height and padding: `sm` 34 px, `md` 42 px (default) and `lg` 56 px with a mouse; a touch device makes every row taller. A row with two-line cells grows. The `footerRow` is 4 px higher than a row (in every size since 4.2)',
      table: { defaultValue: { summary: 'md' } },
    },
    hoverable: { control: 'boolean', description: 'Highlight rows on hover', table: { defaultValue: { summary: 'false' } } },
    paginate: { control: 'boolean', description: 'Enable pagination', table: { defaultValue: { summary: 'false' } } },
    pageSize: { control: 'number', description: 'Rows per page', table: { defaultValue: { summary: '10' } } },
    pageSizeLabel: {
      control: 'text',
      description: "Pagination: the text after the number in each page-size option (`10 / page`); German '/ Seite' (since 3.19)",
      table: { defaultValue: { summary: "'/ page'" } },
    },
    loadOnScroll: {
      control: 'boolean',
      description: 'Since 4.0: one list instead of pages; starts with `pageSize` rows and adds as many when the end comes near. Wins over `paginate`',
      table: { defaultValue: { summary: 'false' } },
    },
    visibleRows: {
      control: 'number',
      description: 'Since 4.0: with `loadOnScroll`, how many rows are shown (two-way), so a page can bring the reader back to the same place',
      table: { defaultValue: { summary: 'undefined' } },
    },
    visibleRowsLabel: {
      control: false,
      description: 'Since 4.0: with `loadOnScroll`, the text below the table, a function of the shown and all rows',
      table: { defaultValue: { summary: '(visible, total) => `${visible} of ${total} rows`' } },
    },
    loadMoreLabel: {
      control: 'text',
      description: 'Since 4.0: with `loadOnScroll`, the button for the next rows; it moves the focus to the first new one',
      table: { defaultValue: { summary: "'Load more'" } },
    },
    selectable: { control: 'boolean', description: 'Enable row selection checkboxes', table: { defaultValue: { summary: 'false' } } },
    framed: {
      control: 'boolean',
      description: 'Since 4.0: the table as a card, with caption, selection bar and pagination inside. Not set, it has no frame in a card, a drawer, a dialog or a popover (see *In a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    phoneSelect: {
      control: 'boolean',
      description: 'Since 4.0: shows the row checkboxes in the phone list (`TableColumn.phone`); off, a tap opens the row',
      table: { defaultValue: { summary: 'false' } },
    },
    selectionLabel: {
      control: false,
      description: 'Since 4.0: the text of the selection bar, a function of the number of selected rows',
      table: { defaultValue: { summary: '(count) => `${count} selected`' } },
    },
    selectionSkipLabel: {
      control: 'text',
      description: 'Since 4.0: the shortcut from a selected row to the selection bar, shown while it has the focus',
      table: { defaultValue: { summary: "'Go to the actions'" } },
    },
    filterable: { control: 'boolean', description: 'Enable per-column text filters', table: { defaultValue: { summary: 'false' } } },
    editable: { control: 'boolean', description: 'Enable inline cell editing (double-click)', table: { defaultValue: { summary: 'false' } } },
    clickable: {
      control: 'boolean',
      description:
        'Rows are keyboard-operable (since 3.16): tabindex 0, Enter and Space emit rowClick; events from controls inside a row emit nothing',
      table: { defaultValue: { summary: 'false' } },
    },
    rowClickable: {
      control: false,
      description: 'Since 4.0: `(row) => boolean`, which rows take a click (with `clickable`); the others have no pointer, hover, tab stop or rowClick',
      table: { defaultValue: { summary: 'undefined' } },
    },
    caption: {
      control: 'text',
      description: 'Caption that names the table, rendered as its first child (since 3.16); empty renders none',
      table: { defaultValue: { summary: "''" } },
    },
    showCaption: {
      control: 'boolean',
      description: 'false keeps the caption for screen readers only (since 3.16)',
      table: { defaultValue: { summary: 'true' } },
    },
    rowHeaderKey: {
      control: 'text',
      description: 'Since 4.1: the `key` of the column whose cells name their row; they become `<th scope="row">` and look like the other cells',
      table: { defaultValue: { summary: 'undefined' } },
    },
    regionLabel: {
      control: 'text',
      description: "Since 4.1: the name of the table's scroll area, a tab stop only while the table is wider than its place. Unset, the `caption` names it, else `Table`; German 'Tabelle'",
      table: { defaultValue: { summary: 'undefined' } },
    },
    showActionsLabel: {
      control: 'boolean',
      description:
        'Since 3.48: `false` keeps `actionsLabel` as the actions head\'s name in visually hidden text and shows none; the column keeps `actionsWidth`. `th[lcSortableHead]` (since 3.48): `loading` (aria-busy, a 12 px ring instead of the arrow, clicks still emit) and the hooks `--lc-sortable-head-padding-block`, `--lc-sortable-head-padding-inline`, `--lc-sortable-head-border-bottom`',
      table: { defaultValue: { summary: 'true' } },
    },
    footerRow: {
      control: 'object',
      description:
        'Since 3.36: one `<tfoot>` row below all data rows (a record of the data shape, e.g. a sum), with the columns, formatters and `lcTableCell` templates (`footer: true`); never sorted, filtered, paged, selected or counted; first cell is the row header',
      table: { defaultValue: { summary: 'undefined' } },
    },
    currentRowKey: {
      control: 'text',
      description:
        'Since 3.61: the row whose `idKey` value equals it (as text) is the current one: `aria-current="true"` and a 3 px `--lc-mark` bar at its inline-start edge (right in RTL; `Highlight` in forced colours). Not selection; it never pages, filters or scrolls. Needs `idKey`; unset, empty or unknown marks nothing',
      table: { defaultValue: { summary: 'undefined' } },
    },
    hasChildrenKey: {
      control: 'text',
      description:
        'Since 3.43: tree mode, a row field that marks a row as expandable before its children are loaded. A truthy field shows the chevron (`aria-expanded="false"`, collapsed whatever `defaultExpanded` says); the first open emits `rowToggle` and the page adds the children to `data`. No loading state in the table: announce it in the page (`role="status"`)',
      table: { defaultValue: { summary: 'undefined' } },
    },
  },
};

export default meta;
type Story = StoryObj<TableComponent>;

const userColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
];

const userData = [
  { name: 'Marlene Lindqvist', email: 'marlene.lindqvist@example.com', role: 'Admin', status: 'Active' },
  { name: 'Ben Ito', email: 'ben.ito@example.com', role: 'Editor', status: 'Active' },
  { name: 'Aylin Demir', email: 'aylin.demir@example.com', role: 'Viewer', status: 'Inactive' },
  { name: 'Jonas Weber', email: 'jonas.weber@example.com', role: 'Editor', status: 'Active' },
  { name: 'Nora Castellan', email: 'nora.castellan@example.com', role: 'Admin', status: 'Active' },
];

export const Default: Story = {
  args: { columns: userColumns, data: userData, variant: 'default', size: 'md', hoverable: true },
};

export const Striped: Story = {
  parameters: {
    docs: { description: { story: 'Striped variant alternates row backgrounds for better readability in dense tables.' } },
  },
  args: { columns: userColumns, data: userData, variant: 'striped', size: 'md', hoverable: true },
};

export const Bordered: Story = {
  parameters: {
    docs: { description: { story: 'Bordered variant adds cell borders for strict grid-style tables.' } },
  },
  args: { columns: userColumns, data: userData, variant: 'bordered', size: 'md' },
};

export const Compact: Story = {
  parameters: {
    docs: { description: { story: 'Small size reduces row height for data-dense views.' } },
  },
  args: { columns: userColumns, data: userData, variant: 'default', size: 'sm', hoverable: true },
};

export const Large: Story = {
  parameters: {
    docs: { description: { story: 'Large size increases row height for primary data tables.'},  } },
  args: { columns: userColumns, data: userData, variant: 'default', size: 'lg', hoverable: true },
};

export const Empty: Story = {
  parameters: {
    docs: { description: { story: 'Empty state when no data matches filters or the dataset is empty.' } },
  },
  args: { columns: userColumns, data: [], emptyMessage: 'No users found. Try adjusting your filters or invite new team members.' },
};

export const ProjectTable: Story = {
  parameters: {
    docs: { description: { story: 'Real-world example: a project list with various data types.' } },
  },
  args: {
    columns: [
      { key: 'name', label: 'Project', sortable: true },
      { key: 'owner', label: 'Owner' },
      { key: 'progress', label: 'Progress', sortable: true },
      { key: 'deadline', label: 'Deadline', sortable: true },
    ],
    data: [
      { name: 'Website Redesign', owner: 'Marlene Lindqvist', progress: '75%', deadline: '2026-05-15' },
      { name: 'Mobile App v2', owner: 'Ben Ito', progress: '40%', deadline: '2026-06-30' },
      { name: 'API Migration', owner: 'Aylin Demir', progress: '90%', deadline: '2026-04-30' },
      { name: 'Analytics Dashboard', owner: 'Jonas Weber', progress: '20%', deadline: '2026-07-15' },
      { name: 'Security Audit', owner: 'Nora Castellan', progress: '100%', deadline: '2026-04-01' },
    ],
    variant: 'default',
    size: 'md',
    hoverable: true,
  },
};

// -- Advanced Feature Stories --

const TIMED_TASKS = [
  ['Have the roof load checked', 'Morgenbucht roof garden', 'Jonas Weber'],
  ['Agree the planting plan', 'Morgenbucht roof garden', 'Aylin Demir'],
  ['Order the raised beds', 'Morgenbucht roof garden', 'Ben Ito'],
  ['Choose the lighting', 'Morgenbucht roof garden', 'Ben Ito'],
  ['Survey the courtyard', 'Ostkai courtyard', 'Aylin Demir'],
  ['Plan the irrigation', 'Ostkai courtyard', 'Emil Sandoval'],
  ['Send the interim invoice', 'Ostkai courtyard', 'Nora Castellan'],
  ['Offer a maintenance contract', 'Talbrück reading garden', 'Ravi Menon'],
  ['Have the substrate delivered', 'Halmgrund green roof', 'Jonas Weber'],
  ['Book the crane for Monday', 'Halmgrund green roof', 'Jonas Weber'],
  ['Sign off the waterproofing', 'Halmgrund green roof', 'Emil Sandoval'],
  ['Write the terrace proposal', 'Rotkessel terrace', 'Aylin Demir'],
];

/** Fifty time entries, the same in every run. */
const largeDataset = Array.from({ length: 50 }, (_, i) => {
  const [task, project, person] = TIMED_TASKS[(i * 5) % TIMED_TASKS.length];
  return { id: i + 1, task, project, person, hours: [1.5, 3, 4, 2.5, 6, 7.5, 2][i % 7] };
});

const largeColumns = [
  { key: 'id', label: 'No.', sortable: true },
  { key: 'task', label: 'Task', sortable: true },
  { key: 'project', label: 'Project', sortable: true },
  { key: 'person', label: 'Person', sortable: true },
  { key: 'hours', label: 'Hours', sortable: true, align: 'end' as const },
];

export const WithPagination: Story = {
  parameters: {
    docs: { description: { story: 'Pagination splits large datasets into pages. Configure page size and navigate between pages.' } },
  },
  args: {
    columns: largeColumns,
    data: largeDataset,
    paginate: true,
    pageSize: 10,
    pageSizeOptions: [5, 10, 25, 50],
    variant: 'striped',
    hoverable: true,
  },
};

// Since 3.19: the pager follows the table size, beside a select of the same height.
const pagedRows = Array.from({ length: 12 }, (_, i) => ({
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: ['Admin', 'Editor', 'Viewer'][i % 3],
  status: i % 4 === 3 ? 'Inactive' : 'Active',
}));

export const PaginationSizes: Story = {
  name: 'Pagination Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'The pagination follows `size` (since 3.19): previous and next are 32, 36 or 44 px squares beside a page-size select of the same height, ' +
          'each with a 44 px tap area and a focus ring. The page-size select has no clear (×) control, because a page size cannot be empty. ' +
          'The option text comes from `pageSizeLabel` (default `/ page`).',
      },
    },
  },
  render: () => ({
    props: { columns: userColumns, data: pagedRows },
    template: `
      <div style="display: flex; flex-direction: column; gap: 32px;">
        <lc-table [columns]="columns" [data]="data" size="sm" caption="size sm" [paginate]="true" [pageSize]="5"></lc-table>
        <lc-table [columns]="columns" [data]="data" size="md" caption="size md" [paginate]="true" [pageSize]="5"></lc-table>
        <lc-table [columns]="columns" [data]="data" size="lg" caption="size lg" [paginate]="true" [pageSize]="5"></lc-table>
      </div>
    `,
  }),
};

export const WithSelection: Story = {
  parameters: {
    docs: { description: { story: 'Row selection adds checkboxes for each row and a select-all checkbox in the header. Selected rows are highlighted.' } },
  },
  args: {
    columns: userColumns,
    data: userData,
    selectable: true,
    hoverable: true,
    variant: 'default',
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27: the first row\'s selection checkbox is focused as Tab would focus it (in the story view). The checkboxes show the kit ring instead of the browser default (2.29:1 in dark): 2 px `--lc-mark`, 2 px outside (at least 3:1 in both themes on the table), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  args: {
    columns: userColumns,
    data: userData.slice(0, 3),
    selectable: true,
    hoverable: true,
    variant: 'default',
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('tbody .lc-table__checkbox')?.focus({ preventScroll: true });
  },
};

/** Since 3.27.1: the selection cell is the checkbox's hit area. */
export const TouchTargets: Story = {
  name: 'Touch Targets',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.27.1: the selection column is 44 px wide at every width (was 40, squeezed to 32 at 360 px), and the whole cell is the checkbox\'s hit area: 44 × 42 px in `md`. `size="sm"` rows are 34 px, so the cell area is 44 × 34 px there: below 44 px high, WCAG 2.5.8 met by size (at least 24 px), because the row height is the density the consumer chose. The box stays 16 px and keeps its name and ring; a click anywhere in the cell toggles it and never reaches a clickable row.',
      },
    },
  },
  render: () => ({
    props: { columns: userColumns, data: userData.slice(0, 4) },
    template: `
      <div style="display: flex; flex-direction: column; gap: 32px;">
        <lc-table [columns]="columns" [data]="data" [selectable]="true" [hoverable]="true" caption="size md"></lc-table>
        <lc-table [columns]="columns" [data]="data" [selectable]="true" [hoverable]="true" size="sm" caption="size sm"></lc-table>
      </div>
    `,
  }),
};

export const WithRowActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A trailing actions column renders per-row buttons such as **Freigeben** and **Ablehnen**. ' +
          'Action clicks emit `actionClick` and stop propagation, so the row `rowClick` is never triggered. ' +
          'Click a row vs. an action button and watch the event log to see they do not collide. ' +
          'Use the `hidden`/`disabled` predicates to control actions per row (here, already-approved rows hide both actions).',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status', sortable: true },
      ],
      data: [
        { name: 'Marlene Lindqvist', email: 'marlene.lindqvist@example.com', status: 'Ausstehend' },
        { name: 'Ben Ito', email: 'ben.ito@example.com', status: 'Ausstehend' },
        { name: 'Aylin Demir', email: 'aylin.demir@example.com', status: 'Freigegeben' },
        { name: 'Jonas Weber', email: 'jonas.weber@example.com', status: 'Ausstehend' },
      ],
      actions: [
        { id: 'approve', label: 'Freigeben', icon: 'check', variant: 'primary' as const, hidden: (row: Record<string, unknown>) => row['status'] === 'Freigegeben' },
        { id: 'reject', label: 'Ablehnen', icon: 'x-mark', tone: 'danger', hidden: (row: Record<string, unknown>) => row['status'] === 'Freigegeben' },
      ],
      lastEvent: 'Keine Aktion',
      onRowClick(row: Record<string, unknown>) {
        this['lastEvent'] = `Zeile geklickt: ${row['name']}`;
      },
      onActionClick(event: { action: string; row: Record<string, unknown> }) {
        const label = event.action === 'approve' ? 'Freigeben' : 'Ablehnen';
        this['lastEvent'] = `Aktion „${label}" für ${event.row['name']}`;
      },
    },
    template: `
      <lc-table
        [columns]="columns"
        [data]="data"
        [actions]="actions"
        actionsLabel="Aktionen"
        [hoverable]="true"
        variant="default"
        (rowClick)="onRowClick($event)"
        (actionClick)="onActionClick($event)"
      ></lc-table>
      <p style="margin-top: 1rem; font-family: monospace; color: var(--lc-ink-2);">
        Letztes Ereignis: <strong>{{ lastEvent }}</strong>
      </p>
    `,
  }),
};

export const WithIconOnlyActions: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Omit the `label` to render compact icon-only action buttons. Always provide a `tooltip` ' +
          '(used as the accessible label). Here the actions are right-aligned via `actionsAlign="end"` — ' +
          'the header label follows the same alignment so it stays in sync with the buttons.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status', sortable: true },
      ],
      data: [
        { name: 'Marlene Lindqvist', email: 'marlene.lindqvist@example.com', status: 'Ausstehend' },
        { name: 'Ben Ito', email: 'ben.ito@example.com', status: 'Ausstehend' },
        { name: 'Jonas Weber', email: 'jonas.weber@example.com', status: 'Ausstehend' },
      ],
      actions: [
        { id: 'approve', icon: 'check', variant: 'ghost' as const, tooltip: 'Freigeben' },
        { id: 'reject', icon: 'x-mark', variant: 'ghost' as const, tooltip: 'Ablehnen' },
      ],
    },
    template: `
      <lc-table
        [columns]="columns"
        [data]="data"
        [actions]="actions"
        actionsLabel="Aktionen"
        actionsAlign="end"
        [hoverable]="true"
        variant="default"
      ></lc-table>
    `,
  }),
};

export const WithFiltering: Story = {
  parameters: {
    docs: { description: { story: 'Per-column text filters allow users to narrow results. Filters are applied across all columns simultaneously.' } },
  },
  args: {
    columns: largeColumns,
    data: largeDataset,
    filterable: true,
    paginate: true,
    pageSize: 10,
    variant: 'default',
    hoverable: true,
  },
};

export const WithInlineEditing: Story = {
  parameters: {
    docs: { description: { story: 'Double-click any cell to edit its value inline. Press Enter to confirm or Escape to cancel.' } },
  },
  args: {
    columns: [
      { key: 'name', label: 'Name', sortable: true, editable: true },
      { key: 'email', label: 'Email', editable: true },
      { key: 'role', label: 'Role', editable: true },
      { key: 'status', label: 'Status', editable: true },
    ],
    data: userData,
    editable: true,
    hoverable: true,
    variant: 'bordered',
  },
};

export const WithCellFormatting: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Define a formatter per column to format values (for example currency, dates, or labels) without writing custom templates.',
      },
    },
  },
  args: {
    columns: [
      { key: 'invoice', label: 'Invoice', sortable: true },
      {
        key: 'total',
        label: 'Total',
        sortable: true,
        formatter: (value: unknown) =>
          new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
            Number(value ?? 0)
          ),
      },
      {
        key: 'dueDate',
        label: 'Due Date',
        sortable: true,
        formatter: (value: unknown) =>
          new Intl.DateTimeFormat('de-DE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).format(new Date(String(value))),
      },
      {
        key: 'status',
        label: 'Status',
        formatter: (value: unknown) => String(value).toUpperCase(),
      },
    ],
    data: [
      { invoice: 'INV-2026-0409', total: 1240.5, dueDate: '2026-11-18', status: 'open' },
      { invoice: 'INV-2026-0405', total: 12480, dueDate: '2026-10-01', status: 'paid' },
      { invoice: 'INV-2026-0408', total: 38400, dueDate: '2026-11-11', status: 'overdue' },
    ],
    variant: 'striped',
    hoverable: true,
  },
};

export const WithCellFormattingAndStyling: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Combine formatter callbacks with cellClass/cellStyle to highlight KPI states directly in the table. ' +
          "Since 3.19 a `cellClass` colour or font size wins over the kit's cell defaults: Margin is coloured by its class " +
          '(`--lc-tone-success`, `-warning`, `-error`) and Account is 16 px through `lc-table-story__cell--account`. ' +
          '`cellStyle` (inline) still wins over a class: Margin is bold, SLA under 99 % fades. ' +
          "The classes are global CSS (here `::ng-deep` in the story's `<style>`), because the cells are inside the table's view. " +
          "ARR and SLA are `align: 'end'` columns (since 3.17): header and figures end at the same edge, with tabular figures.",
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'account', label: 'Account', sortable: true, cellClass: 'lc-table-story__cell--account' },
        {
          key: 'arr',
          label: 'ARR',
          sortable: true,
          align: 'end' as const,
          formatter: (value: unknown) =>
            new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(
              Number(value ?? 0)
            ),
        },
        {
          key: 'margin',
          label: 'Margin',
          sortable: true,
          formatter: (value: unknown) => `${Number(value ?? 0).toFixed(1)}%`,
          cellClass: (value: unknown) => {
            const numberValue = Number(value ?? 0);
            if (numberValue < 10) return 'lc-table-story__cell--danger';
            if (numberValue < 20) return 'lc-table-story__cell--warning';
            return 'lc-table-story__cell--success';
          },
          cellStyle: { fontWeight: '700' },
        },
        {
          key: 'sla',
          label: 'SLA',
          sortable: true,
          formatter: (value: unknown) => `${Number(value ?? 0).toFixed(2)}%`,
          align: 'end' as const,
          cellStyle: (value: unknown) => ({
            opacity: Number(value ?? 0) < 99.0 ? '0.85' : '1',
          }),
        },
      ],
      data: [
        { account: 'Halmgrund', arr: 185000, margin: 23.4, sla: 99.82 },
        { account: 'Tannlicht', arr: 123500, margin: 14.2, sla: 99.12 },
        { account: 'Ostkai', arr: 87000, margin: 7.8, sla: 98.74 },
      ],
    },
    template: `
      <style>
        ::ng-deep .lc-table-story__cell--success {
          color: var(--lc-tone-success);
        }

        ::ng-deep .lc-table-story__cell--warning {
          color: var(--lc-tone-warning);
        }

        ::ng-deep .lc-table-story__cell--danger {
          color: var(--lc-tone-danger);
        }

        ::ng-deep .lc-table-story__cell--account {
          font-size: var(--lc-font-size-base);
        }
      </style>

      <lc-table [columns]="columns" [data]="data" variant="striped" [hoverable]="true" size="md"></lc-table>
    `,
  }),
};

export const WithBadgesAndAvatars: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Richer table cells with `lc-avatar` and `lc-badge` via `lcTableCell` templates. Use this style for user/admin lists.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'user', label: 'User', sortable: true },
        { key: 'team', label: 'Team', sortable: true },
        {
          key: 'mrr',
          label: 'MRR',
          sortable: true,
          formatter: (value: unknown) =>
            new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(
              Number(value ?? 0)
            ),
        },
        { key: 'status', label: 'Status', sortable: true },
        {
          key: 'lastSeen',
          label: 'Last Seen',
          sortable: true,
          formatter: (value: unknown) =>
            new Intl.DateTimeFormat('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            }).format(new Date(String(value))),
        },
      ],
      data: [
        {
          user: 'Marlene Lindqvist',
          email: 'marlene.lindqvist@example.com',
          avatar: '',
          avatarStatus: 'online',
          team: 'Platform',
          mrr: 12500,
          status: 'active',
          lastSeen: '2026-06-17',
        },
        {
          user: 'Ben Ito',
          email: 'ben.ito@example.com',
          avatar: '',
          avatarStatus: 'away',
          team: 'Sales',
          mrr: 8700,
          status: 'trial',
          lastSeen: '2026-06-16',
        },
        {
          user: 'Aylin Demir',
          email: 'aylin.demir@example.com',
          avatar: '',
          avatarStatus: 'busy',
          team: 'Support',
          mrr: 4300,
          status: 'at risk',
          lastSeen: '2026-06-14',
        },
        {
          user: 'Jonas Weber',
          email: 'jonas.weber@example.com',
          avatar: '',
          avatarStatus: 'offline',
          team: 'Engineering',
          mrr: 15200,
          status: 'inactive',
          lastSeen: '2026-06-02',
        },
      ],
      statusTone: (status: unknown) => {
        const normalized = String(status ?? '').toLowerCase();
        switch (normalized) {
          case 'active':
            return 'success';
          case 'trial':
            return 'info';
          case 'at risk':
            return 'warning';
          case 'inactive':
            return 'neutral';
          default:
            return 'neutral';
        }
      },
      statusLabel: (status: unknown) => {
        const value = String(status ?? '');
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : '-';
      },
    },
    template: `
      <lc-table [columns]="columns" [data]="data" variant="striped" [hoverable]="true" size="md">
        <ng-template lcTableCell="user" let-row>
          <div style="display:flex; align-items:center; gap:10px; min-width:220px;">
            <lc-avatar
              [name]="row.user"
              [status]="row.avatarStatus"
              size="sm"
              [src]="row.avatar"
            ></lc-avatar>
            <div style="display:flex; flex-direction:column; line-height:1.2;">
              <span style="font-weight:600; color: var(--lc-ink);">{{ row.user }}</span>
              <span style="font-size:12px; color: var(--lc-ink-2);">{{ row.email }}</span>
            </div>
          </div>
        </ng-template>

        <ng-template lcTableCell="status" let-row>
          <lc-badge [tone]="statusTone(row.status)">
            {{ statusLabel(row.status) }}
          </lc-badge>
        </ng-template>
      </lc-table>
    `,
  }),
};

export const EnterpriseUsers: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Premium example with composed cells: avatar profiles, team chips, status badges, trend indicator and row actions.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'user', label: 'User', sortable: true, width: '280px' },
        { key: 'team', label: 'Team', sortable: true, width: '140px' },
        {
          key: 'arr',
          label: 'ARR',
          sortable: true,
          formatter: (value: unknown) =>
            new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(
              Number(value ?? 0)
            ),
        },
        { key: 'status', label: 'Status', sortable: true, width: '130px' },
        { key: 'trend', label: 'Trend', sortable: true, width: '120px' },
        {
          key: 'renewal',
          label: 'Renewal',
          sortable: true,
          formatter: (value: unknown) =>
            new Intl.DateTimeFormat('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            }).format(new Date(String(value))),
        },
        { key: 'actions', label: 'Actions', width: '190px' },
      ],
      data: [
        {
          user: 'Marlene Lindqvist',
          email: 'marlene.lindqvist@example.com',
          avatarStatus: 'online',
          team: 'Platform',
          arr: 182400,
          status: 'healthy',
          trend: 8.2,
          renewal: '2026-11-30',
        },
        {
          user: 'Ben Ito',
          email: 'ben.ito@example.com',
          avatarStatus: 'away',
          team: 'Sales',
          arr: 141600,
          status: 'watch',
          trend: -1.5,
          renewal: '2026-09-15',
        },
        {
          user: 'Aylin Demir',
          email: 'aylin.demir@example.com',
          avatarStatus: 'busy',
          team: 'Support',
          arr: 97800,
          status: 'risk',
          trend: -6.9,
          renewal: '2026-08-10',
        },
      ],
      statusTone: (status: unknown) => {
        const normalized = String(status ?? '').toLowerCase();
        switch (normalized) {
          case 'healthy':
            return 'success';
          case 'watch':
            return 'warning';
          case 'risk':
            return 'danger';
          default:
            return 'neutral';
        }
      },
      statusLabel: (status: unknown) => {
        const value = String(status ?? '');
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : '-';
      },
      teamTone: (team: unknown) => {
        const normalized = String(team ?? '').toLowerCase();
        switch (normalized) {
          case 'platform':
            return 'primary';
          case 'sales':
            return 'info';
          case 'support':
            return 'warning';
          default:
            return 'neutral';
        }
      },
      trendColor: (trend: unknown) => (Number(trend ?? 0) >= 0 ? 'var(--lc-tone-success)' : 'var(--lc-tone-danger)'),
      trendPrefix: (trend: unknown) => (Number(trend ?? 0) >= 0 ? '+' : ''),
      onDetails: (row: Record<string, unknown>) => {
        // Demo handler for Storybook interaction
        console.info('Details clicked', row);
      },
      onSuspend: (row: Record<string, unknown>) => {
        // Demo handler for Storybook interaction
        console.info('Suspend clicked', row);
      },
    },
    template: `
      <lc-table [columns]="columns" [data]="data" variant="bordered" [hoverable]="true" size="md">
        <ng-template lcTableCell="user" let-row>
          <div style="display:flex; align-items:center; gap:10px; min-width:250px;">
            <lc-avatar [name]="row.user" [status]="row.avatarStatus" size="sm"></lc-avatar>
            <div style="display:flex; flex-direction:column; line-height:1.2;">
              <span style="font-weight:600; color: var(--lc-ink);">{{ row.user }}</span>
              <span style="font-size:12px; color: var(--lc-ink-2);">{{ row.email }}</span>
            </div>
          </div>
        </ng-template>

        <ng-template lcTableCell="team" let-row>
          <lc-chip [tone]="teamTone(row.team)" size="sm">{{ row.team }}</lc-chip>
        </ng-template>

        <ng-template lcTableCell="status" let-row>
          <lc-badge [tone]="statusTone(row.status)">{{ statusLabel(row.status) }}</lc-badge>
        </ng-template>

        <ng-template lcTableCell="trend" let-row>
          <span [style.color]="trendColor(row.trend)" style="font-weight:600;">
            {{ trendPrefix(row.trend) }}{{ row.trend }}%
          </span>
        </ng-template>

        <ng-template lcTableCell="actions" let-row>
          <div style="display:flex; gap:8px;">
            <lc-button variant="ghost" size="xs" (clicked)="onDetails(row)">Details</lc-button>
            <lc-button variant="outline" size="xs" (clicked)="onSuspend(row)">Suspend</lc-button>
          </div>
        </ng-template>
      </lc-table>
    `,
  }),
};

export const TreeGroupedRows: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Hierarchical rows via `idKey` + `parentKey`. Children are indented beneath their parent ' +
          'and connected by an indent guide; parent rows show an expand/collapse chevron. ' +
          'Sorting sorts siblings within each group (the tree is never flattened), and the chevron ' +
          'click toggles a group without firing `rowClick`.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'status', label: 'Status', sortable: true },
        { key: 'value', label: 'Value' },
      ],
      // parentId points at the group row's id; roots have an empty parentId.
      data: [
        { id: 'group-1', parentId: '', kind: 'group', name: 'Group A', status: 'Active', value: '—' },
        { id: 'item-1', parentId: 'group-1', kind: 'item', name: 'Item A1', status: 'Active', value: '42' },
        { id: 'item-2', parentId: 'group-1', kind: 'item', name: 'Item A2', status: 'Blocked', value: '17' },
        { id: 'group-2', parentId: '', kind: 'group', name: 'Group B', status: 'Blocked', value: '—' },
        { id: 'item-3', parentId: 'group-2', kind: 'item', name: 'Item B1', status: 'Blocked', value: '8' },
        { id: 'item-4', parentId: '', kind: 'item', name: 'Standalone item', status: 'Pending', value: '3' },
      ],
      statusTone: (status: unknown) => {
        switch (String(status ?? '')) {
          case 'Active':
            return 'info';
          case 'Blocked':
            return 'danger';
          case 'Pending':
            return 'warning';
          default:
            return 'neutral';
        }
      },
    },
    template: `
      <lc-table
        [columns]="columns"
        [data]="data"
        idKey="id"
        parentKey="parentId"
        treeColumn="name"
        variant="bordered"
        [hoverable]="true"
        size="md"
      >
        <ng-template lcTableCell="name" let-row>
          <span style="display:inline-flex; align-items:center; gap:8px;">
            <span>{{ row.name }}</span>
            <lc-badge [tone]="row.kind === 'group' ? 'primary' : 'neutral'">
              {{ row.kind === 'group' ? 'Group' : 'Item' }}
            </lc-badge>
          </span>
        </ng-template>

        <ng-template lcTableCell="status" let-row>
          <lc-badge [tone]="statusTone(row.status)">{{ row.status }}</lc-badge>
        </ng-template>
      </lc-table>
    `,
  }),
};

/** The open state and indent of a tree table, and the labels of its filter. */
export const TreeOpenStateAndIndent: Story = {
  name: 'Tree Open State and Indent',
  parameters: {
    docs: {
      description: {
        story:
          '`defaultExpanded` (true by default) opens every group; with `false` the groups start closed, and `expandedIds` lists the ones that start open. `indentSize` (20 px by default) is the step of each level. `filterable` shows a filter whose placeholder and accessible name are `filterPlaceholderLabel` and `filterAriaLabel`.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'value', label: 'Value' },
      ],
      data: [
        { id: 'group-1', parentId: '', name: 'Group A', value: '—' },
        { id: 'item-1', parentId: 'group-1', name: 'Item A1', value: '42' },
        { id: 'group-2', parentId: '', name: 'Group B', value: '—' },
        { id: 'item-3', parentId: 'group-2', name: 'Item B1', value: '8' },
        { id: 'item-4', parentId: 'item-3', name: 'Sub-item B1a', value: '3' },
      ],
    },
    template: `
      <lc-table
        [columns]="columns"
        [data]="data"
        idKey="id"
        parentKey="parentId"
        treeColumn="name"
        [defaultExpanded]="false"
        [expandedIds]="['group-2']"
        [indentSize]="32"
        [filterable]="true"
        filterPlaceholderLabel="Search"
        filterAriaLabel="Search rows"
        caption="Groups, closed except Group B"
      />`,
  }),
};

export const FullFeatured: Story = {
  parameters: {
    docs: { description: { story: 'All advanced features combined: pagination, selection, filtering, and inline editing.' } },
  },
  args: {
    columns: [
      { key: 'id', label: 'No.', sortable: true, editable: false },
      { key: 'task', label: 'Task', sortable: true, editable: true },
      { key: 'project', label: 'Project', sortable: true },
      { key: 'person', label: 'Person', sortable: true, editable: true },
      { key: 'hours', label: 'Hours', sortable: true, editable: true, align: 'end' },
    ],
    data: largeDataset,
    paginate: true,
    pageSize: 10,
    pageSizeOptions: [5, 10, 25],
    selectable: true,
    filterable: true,
    editable: true,
    hoverable: true,
    variant: 'striped',
    size: 'md',
  },
};

// Since 3.16: clickable rows and the caption.
const transactionColumns = [
  { key: 'date', label: 'Datum' },
  { key: 'payee', label: 'Empfänger' },
  { key: 'category', label: 'Kategorie' },
  { key: 'status', label: 'Status' },
  { key: 'amount', label: 'Betrag', align: 'end' as const },
  { key: 'shared', label: 'Geteilt' },
];

const transactionData = [
  { id: 't1', date: '02.10.2026', payee: 'Baumschule Immergrund', category: 'Pflanzen', status: 'Gebucht', amount: -8450, shared: false },
  { id: 't2', date: '05.10.2026', payee: 'Hotel Morgenbucht', category: 'Abschlagszahlung', status: 'Gebucht', amount: 342500, shared: true },
  { id: 't3', date: '12.10.2026', payee: 'Rösterei Rotkessel', category: 'Bewirtung', status: 'Vorgemerkt', amount: -2389, shared: false },
  { id: 't4', date: '18.10.2026', payee: 'Baustoffgroßhandels-AG', category: 'Material', status: 'Gebucht', amount: -6712, shared: true },
];

const transactionActions = [{ key: 'more', icon: 'dots', variant: 'ghost' as const, tooltip: 'Mehr zu dieser Buchung' }];

const transactionTemplate = (extra: string) => `
  <div lang="de">
    <lc-table
      [columns]="columns"
      [data]="data"
      [actions]="actions"
      actionsLabel="Aktionen"
      actionsAlign="end"
      caption="Buchungen Oktober 2026"
      ${extra}
      (rowClick)="rowClick($event)"
      (actionClick)="actionClick($event)"
    >
      <ng-template lcTableCell="status" let-row>
        <lc-badge [tone]="row.status === 'Gebucht' ? 'success' : 'warning'">{{ row.status }}</lc-badge>
      </ng-template>
      <ng-template lcTableCell="amount" let-row>
        <lc-money [amountMinor]="row.amount" currency="EUR" locale="de-DE" />
      </ng-template>
      <ng-template lcTableCell="shared" let-row>
        <lc-switch size="sm" [checked]="row.shared" [ariaLabel]="'Mit dem Projektraum teilen: ' + row.payee" />
      </ng-template>
    </lc-table>
  </div>
`;

export const ClickableRows: Story = {
  name: 'Clickable Rows',
  parameters: {
    docs: {
      description: {
        story:
          '`clickable` makes each row a tab stop: Enter and Space on the row emit `rowClick` (Space does not scroll). ' +
          'Clicks and keys from the switch and the action button inside a row emit nothing. ' +
          'The caption „Buchungen Oktober 2026“ names the table. The amounts are `lc-money` in an end-aligned column.',
      },
    },
  },
  args: { rowClick: fn(), actionClick: fn() },
  render: (args) => ({
    props: { ...args, columns: transactionColumns, data: transactionData, actions: transactionActions },
    template: transactionTemplate('[clickable]="true"'),
  }),
};

const taskColumns: TableColumn[] = [
  { key: 'name', label: 'Task', sortable: true },
  { key: 'owner', label: 'Owner' },
  { key: 'status', label: 'Status', sortable: true },
];

const taskRows = [
  { id: '1', name: 'Plan the planting', owner: 'Aylin Demir', status: 'Open', open: true },
  { id: '2', name: 'Order the raised beds', owner: 'Ben Ito', status: 'Done', open: false },
  { id: '3', name: 'Choose the lighting', owner: 'Ben Ito', status: 'Open', open: true },
  { id: '4', name: 'Plan the irrigation', owner: 'Emil Sandoval', status: 'Archived', open: false },
];

/** Since 4.0: `rowClickable`, row by row. */
export const RowClickable: Story = {
  name: 'Row Clickable',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `clickable` with `rowClickable`. The archived and done tasks have no pointer, no hover and no tab stop, and emit no `rowClick`; the open ones take a click, Enter and Space. The rows beside them keep working, also with the arrow keys in tree mode.',
      },
    },
  },
  args: { rowClick: fn() },
  render: (args) => ({
    props: { ...args, columns: taskColumns, data: taskRows, isOpen: (row: Record<string, unknown>) => row['open'] === true },
    template: `
      <lc-table
        caption="Tasks"
        idKey="id"
        [columns]="columns"
        [data]="data"
        [clickable]="true"
        [rowClickable]="isOpen"
        (rowClick)="rowClick($event)"
      ></lc-table>`,
  }),
};

/** Since 4.0: `focusRow()` moves the focus to a row, e.g. after a dialog closes. */
export const FocusRow: Story = {
  name: 'Focus Row',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `focusRow(rowId)` on the table moves the focus to the row whose `idKey` value is given, onto its link where it has one. The button stands for the step that brings the focus back, e.g. after a dialog closed. An unknown id does nothing.',
      },
    },
  },
  render: () => ({
    props: { columns: taskColumns, data: taskRows },
    template: `
      <div style="display: grid; gap: var(--lc-gap); max-width: 46rem">
        <lc-table #tasks caption="Tasks" idKey="id" [columns]="columns" [data]="data" [clickable]="true" />
        <div>
          <lc-button variant="outline" (clicked)="tasks.focusRow('3')">Go to task 3</lc-button>
        </div>
      </div>`,
  }),
};

export const HiddenCaption: Story = {
  name: 'Hidden Caption',
  parameters: {
    docs: {
      description: {
        story:
          "`showCaption=false` keeps the caption as the table's name for screen readers and hides it visually (here with `hoverable` rows).",
      },
    },
  },
  args: { rowClick: fn(), actionClick: fn() },
  render: (args) => ({
    props: { ...args, columns: transactionColumns, data: transactionData, actions: transactionActions },
    template: transactionTemplate('[showCaption]="false" [hoverable]="true"'),
  }),
};

// Since 3.17: end-aligned number columns.
const deCount = new Intl.NumberFormat('de-DE');
const deEuro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const dePercent = new Intl.NumberFormat('de-DE', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const sourceColumns = [
  { key: 'source', label: 'Quelle', sortable: true },
  { key: 'bookings', label: 'Buchungen', align: 'end' as const, formatter: (value: unknown) => deCount.format(Number(value ?? 0)) },
  {
    key: 'amount',
    label: 'Betrag',
    sortable: true,
    align: 'end' as const,
    formatter: (value: unknown) => deEuro.format(Number(value ?? 0)),
  },
  {
    key: 'change',
    label: 'Abweichung zum Vorjahreszeitraum',
    align: 'end' as const,
    formatter: (value: unknown) => dePercent.format(Number(value ?? 0)),
    cellStyle: (value: unknown): Record<string, string> =>
      Number(value ?? 0) < 0 ? { color: 'var(--lc-tone-danger)' } : {},
  },
];

const sourceData = [
  { source: 'Lieferscheine', bookings: 1111, amount: 1111.11, change: -0.125 },
  { source: 'Rechnungen', bookings: 8888, amount: 8888.88, change: 0.042 },
  { source: 'Zeiterfassung', bookings: 342, amount: 87000, change: 0.318 },
  { source: 'Lohnabrechnung', bookings: 24, amount: 45210.5, change: -0.031 },
  { source: 'Lager', bookings: 57, amount: 12.4, change: 0 },
  { source: 'Webshop', bookings: 1203, amount: 734.9, change: -0.27 },
  { source: 'Barkasse', bookings: 9, amount: 120, change: 1.5 },
];

const sourceActions = [{ key: 'more', icon: 'dots', variant: 'ghost' as const, tooltip: 'Mehr zu dieser Quelle' }];

export const NumberColumns: Story = {
  name: 'Number Columns',
  parameters: {
    docs: {
      description: {
        story:
          "`align: 'end'` on a column (since 3.17) aligns its header and cells at the end edge and sets tabular figures, so " +
          '„1.111“ and „8.888“ are equally wide and amounts line up digit by digit. Sorting puts the arrow before the label ' +
          '(sort „Betrag“), so the label stays flush with the figures. It works with `paginate`, `actions`, `cellClass` and ' +
          '`cellStyle` (here `cellStyle` colours the negative changes in `--lc-tone-danger`); ' +
          'the „Aktionen“ header follows `actionsAlign="end"`. ' +
          'A long header widens its column, and the table scrolls inside its wrapper on a phone. ' +
          'The pagination is German too (`pageSizeLabel="/ Seite"`, since 3.19); on a phone or at 200 % text it wraps: ' +
          'the range first, the page-size select and the pager at the end of the next lines.',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: { ...args, columns: sourceColumns, data: sourceData, actions: sourceActions },
    template: `
      <div lang="de">
        <lc-table
          [columns]="columns"
          [data]="data"
          [actions]="actions"
          actionsLabel="Aktionen"
          actionsAlign="end"
          caption="Quellen, Oktober 2026"
          [paginate]="true"
          [pageSize]="5"
          [hoverable]="true"
          rangeOfLabel="von"
          pageSizeLabel="/ Seite"
          rowsPerPageAriaLabel="Zeilen pro Seite"
          previousPageAriaLabel="Vorherige Seite"
          nextPageAriaLabel="Nächste Seite"
          sortedAscendingLabel="aufsteigend sortiert"
          sortedDescendingLabel="absteigend sortiert"
          (actionClick)="actionClick($event)"
        ></lc-table>
      </div>
    `,
  }),
};

// Since 3.36: costs per service.
const serviceColumns = [
  { key: 'name', label: 'Service', sortable: true },
  { key: 'actual', label: 'Ist', sortable: true, align: 'end' as const, formatter: (value: unknown) => deEuro.format(Number(value ?? 0)) },
  { key: 'plan', label: 'Plan', sortable: true, align: 'end' as const, formatter: (value: unknown) => deEuro.format(Number(value ?? 0)) },
];

const serviceData = [
  { id: 'net', parentId: '', name: 'Bewässerung', actual: 214300, plan: 230000 },
  { id: 'wan', parentId: 'net', name: 'Rohre und Ventile', actual: 128900, plan: 135000 },
  { id: 'lan', parentId: 'net', name: 'Tank und Pumpe', actual: 85400, plan: 95000 },
  { id: 'work', parentId: '', name: 'Gartenpflege', actual: 175730, plan: 210000 },
  { id: 'mail', parentId: 'work', name: 'Schnitt und Düngung', actual: 61230, plan: 70000 },
  { id: 'client', parentId: 'work', name: 'Laub und Schnee', actual: 114500, plan: 140000 },
  { id: 'none', parentId: '', name: 'Keinem Service zugeordnet', actual: 132500, plan: 160000 },
];

const serviceFooter = { name: 'Gesamtkosten Ist', actual: 522530, plan: 600000 };

const serviceActions = [
  { key: 'origin', label: 'Herkunft', variant: 'ghost' as const, ariaLabel: (row: Record<string, unknown>) => `Herkunft von ${row['name']}` },
];

/** Since 3.36: a sum row below a tree table, outside sorting and the tree. */
export const FooterRow: Story = {
  name: 'Footer Row',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.36: `footerRow` renders one row in `<tfoot>` below all data rows, with the table\'s columns, formatters and alignment (`align: \'end\'` amounts in tabular figures). Sort „Ist“ or „Plan“, or collapse a group: the sum stays last and unchanged. It is never sorted, filtered, paged, selected or counted. Its first cell is the row header (`<th scope="row">`), in tree mode a `rowheader` in a `row` of the treegrid, not in its keyboard model; its label starts at the head\'s edge. Since 4.0 a 2 px rule in the mark colour and the selected ground set it apart; its cells are semibold. Callbacks get `rowIndex` −1 and `lcTableCell` templates `footer: true`. On a phone the table scrolls, and the footer with it.',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: { ...args, columns: serviceColumns, data: serviceData, footer: serviceFooter, actions: serviceActions },
    template: `
      <div lang="de">
        <lc-table
          [columns]="columns"
          [data]="data"
          [footerRow]="footer"
          [actions]="actions"
          actionsLabel="Aktionen"
          actionsAlign="end"
          idKey="id"
          parentKey="parentId"
          treeColumn="name"
          caption="Kosten je Service, Oktober 2026"
          sortedAscendingLabel="aufsteigend sortiert"
          sortedDescendingLabel="absteigend sortiert"
          (actionClick)="actionClick($event)"
        ></lc-table>
      </div>
    `,
  }),
};

/** Since 3.36: each row's action names its object. */
export const RowActionNames: Story = {
  name: 'Row Action Names',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.36: `TableAction.ariaLabel` as a function of the row, `(row) => \'Herkunft von \' + row.name`. Every row shows the same „Herkunft“ button, but each one is named after its object: „Herkunft von Bewässerung“, „Herkunft von Gartenpflege“ … (WCAG 4.1.2), and the visible label stays part of the name (2.5.3). It wins over `tooltip`, `label` and `key`; an empty result falls back to them, and without it the name is as before. A string works too.',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: { ...args, columns: serviceColumns, data: serviceData.filter((row) => row.parentId === ''), actions: serviceActions },
    template: `
      <div lang="de">
        <lc-table
          [columns]="columns"
          [data]="data"
          [actions]="actions"
          actionsLabel="Aktionen"
          actionsAlign="end"
          caption="Services"
          (actionClick)="actionClick($event)"
        ></lc-table>
      </div>
    `,
  }),
};

const sizedActions = (size: 'sm' | 'lg') => [
  {
    key: 'origin',
    label: 'Herkunft',
    icon: 'information-circle',
    size,
    ariaLabel: (row: Record<string, unknown>) => `Herkunft von ${row['name']}`,
  },
  { key: 'details', icon: 'chevron-right', tooltip: 'Details', size },
];

/** Since 3.37: the row action in another kit size. */
export const ActionSizes: Story = {
  name: 'Action Sizes',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.37: `TableAction.size` sets the kit size of a row action\'s `lc-button`; without it the action stays `xs` (24 px). `sm` is 32 px high, `lg` 44 px; on a touch device all are at least 44 px high. The icon stays 20 px in every size, and text, alignment, the name per row and the row-click isolation are as before. The kit does not switch sizes per breakpoint: pass `lg` below 1024 px and `sm` from 1024 px yourself. Below: one table with `sm`, one with `lg`; „Herkunft“ with an icon and a label, „Details“ icon-only. The `lg` table shows only the „Service“ column, so its actions are in view on a phone (since 3.45; a wider table scrolls inside its wrapper as before).',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: {
      ...args,
      columns: serviceColumns,
      lgColumns: serviceColumns.slice(0, 1),
      data: serviceData.filter((row) => row.parentId === ''),
      smActions: sizedActions('sm'),
      lgActions: sizedActions('lg'),
    },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-table
          [columns]="columns"
          [data]="data"
          [actions]="smActions"
          actionsLabel="Aktionen"
          actionsAlign="end"
          caption="Services, Aktionen sm"
          (actionClick)="actionClick($event)"
        ></lc-table>
        <lc-table
          [columns]="lgColumns"
          [data]="data"
          [actions]="lgActions"
          actionsLabel="Aktionen"
          actionsAlign="end"
          caption="Services, Aktionen lg"
          (actionClick)="actionClick($event)"
        ></lc-table>
      </div>
    `,
  }),
};

/** Since 3.45: an app-drawn table with `th[lcSortableHead]`. */
@Component({
  selector: 'lc-table-sortable-head-demo',
  standalone: true,
  imports: [SortableHeadComponent, TableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; background: var(--lc-surface); color: var(--lc-ink); font-family: var(--lc-font-sans);">
          <caption style="text-align: start; padding-bottom: 12px; font-weight: 600;">Eigene Tabelle der App</caption>
          <thead>
            <tr>
              @for (column of columns; track column.key) {
                <th
                  scope="col"
                  [lcSortableHead]="column.key"
                  [align]="column.align ?? 'start'"
                  [sortDirection]="sort().column === column.key ? sort().direction : null"
                  sortedAscendingLabel="aufsteigend sortiert"
                  sortedDescendingLabel="absteigend sortiert"
                  (sortChange)="sort.set($event)"
                >
                  {{ column.label }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track row.id) {
              <tr style="border-bottom: 1px solid var(--lc-divider);">
                <td style="padding: 12px 16px; font-size: var(--lc-font-size-sm);">{{ row.name }}</td>
                <td style="padding: 12px 16px; font-size: var(--lc-font-size-sm); text-align: end; font-variant-numeric: tabular-nums;">{{ euro(row.actual) }}</td>
                <td style="padding: 12px 16px; font-size: var(--lc-font-size-sm); text-align: end; font-variant-numeric: tabular-nums;">{{ euro(row.plan) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <lc-table
        [columns]="columns"
        [data]="data"
        caption="lc-table mit denselben Spalten"
        sortedAscendingLabel="aufsteigend sortiert"
        sortedDescendingLabel="absteigend sortiert"
      ></lc-table>
    </div>
  `,
})
class TableSortableHeadDemoComponent {
  protected readonly columns = serviceColumns;
  protected readonly data = serviceData.filter((row) => row.parentId === '');
  protected readonly sort = signal<SortEvent>({ column: 'name', direction: 'asc' });
  protected readonly rows = computed(() => {
    const { column, direction } = this.sort();
    const factor = direction === 'asc' ? 1 : -1;
    return [...this.data].sort((a, b) => {
      const x = a[column as keyof typeof a];
      const y = b[column as keyof typeof b];
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'de')) * factor;
    });
  });
  protected euro(value: number): string {
    return deEuro.format(value);
  }
}

export const SortableHeadOutsideTheTable: Story = {
  name: 'Sortable Head Outside The Table',
  decorators: [moduleMetadata({ imports: [TableSortableHeadDemoComponent] })],
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.45: `th[lcSortableHead]` gives a table the app draws itself the header cell of `lc-table`: the same padding, text, colours, hover and sorted fill, the arrow 12 px from the end (before the label in an `align="end"` column), `aria-sort`, a tab stop and Enter/Space. The app owns the state: `[sortDirection]` of the column and `(sortChange)` with the next direction. The state is read as hidden text after the label („Service aufsteigend sortiert“). Above: the app table sorted by „Service“; below: an `lc-table` with the same columns, sorted the same way at load, for comparison.',
      },
    },
  },
  render: () => ({ template: `<lc-table-sortable-head-demo />` }),
  play: async ({ canvasElement }) => {
    // Sort the lc-table by its first column too, so both heads show the same state.
    (canvasElement.querySelector('lc-table th.sortable') as HTMLElement | null)?.click();
  },
};

const lazyTreeDecorator = moduleMetadata({ imports: [TableLazyTreeDemoComponent] });

export const TreeLazyRows: Story = {
  name: 'Tree Lazy Rows',
  decorators: [lazyTreeDecorator],
  parameters: {
    controls: { include: ['hasChildrenKey'] },
    docs: {
      description: {
        story:
          'Since 3.43: `hasChildrenKey="hasPlanItems"` gives the budgets a chevron before their plan items are loaded. Opening one emits `rowToggle` once; the row is `aria-expanded="true"` and stays one row high while it has no children. The page then adds three plan items to `data` (here after 500 ms), and they render indented under it with no second `rowToggle`. The table shows no loading state: the page announces "Loading plan items…" and "3 plan items loaded" in its own `role="status"`. *Consulting* has no plan items, so it has no chevron. The chevron has a 32 × 44 px hit area (32 × 36 at `sm`) that never covers the cell content.',
      },
    },
  },
  render: () => ({
    template: `<lc-table-lazy-tree-demo lang="en" size="md" />`,
  }),
};

export const TreeLazyRowsDe: Story = {
  name: 'Tree Lazy Rows (DE)',
  decorators: [lazyTreeDecorator],
  parameters: {
    controls: { include: ['hasChildrenKey'] },
    docs: {
      description: {
        story:
          'Since 3.43: the same page in German at `sm`: „Budgets mit Planposten“, Gartenpflege, Lizenzen and Hardware open lazily, Beratung has no Planposten. The page writes „Planposten werden geladen …“ and „3 Planposten geladen“ to its `role="status"`.',
      },
    },
  },
  render: () => ({
    template: `<lc-table-lazy-tree-demo lang="de" size="sm" />`,
  }),
};

/** Since 3.48: open rows whose buttons say what they do. */
const HIDDEN_HEAD_FIXTURE = {
  caption: 'Offene Positionen',
  columns: [
    { key: 'position', label: 'Position', sortable: true },
    { key: 'kostenstelle', label: 'Kostenstelle' },
    { key: 'betrag', label: 'Betrag', align: 'end', sortable: true },
  ] as TableColumn[],
  data: [
    { id: 1, position: 'Lizenzverlängerung', kostenstelle: '4711 Gartenpflege', betrag: '1.200,00 €' },
    { id: 2, position: 'Wartungsvertrag Drucker', kostenstelle: '4712 Büro', betrag: '480,00 €' },
    { id: 3, position: 'Einmalige Beratung', kostenstelle: '4720 Projekte', betrag: '2.960,00 €' },
  ],
  actions: [
    { id: 'explain', label: 'Erklären', variant: 'ghost' },
    { id: 'once', label: 'Als einmalig kennzeichnen', variant: 'ghost' },
    { id: 'withdraw', label: 'Zurückziehen', variant: 'ghost' },
  ] as TableAction[],
};

export const HiddenActionsHead: Story = {
  name: 'Hidden Actions Head',
  args: {
    actionsLabel: 'Aktionen',
    showActionsLabel: false,
    actionsWidth: '420px',
    actionsAlign: 'end',
  },
  parameters: {
    controls: { include: ['showActionsLabel', 'actionsLabel', 'actionsWidth', 'actionsAlign', 'size'] },
    docs: {
      description: {
        story:
          'Since 3.48: each row carries buttons that say what they do („Erklären“, „Als einmalig kennzeichnen“, „Zurückziehen“), so a visible „Aktionen“ repeats them. `actionsLabel="Aktionen"` with `[showActionsLabel]="false"`: the head shows no text, keeps the name „Aktionen“ as visually hidden text in the `th` (axe `empty-table-header` passes) and keeps its width from `actionsWidth`. Sorting, the other heads and the row actions are unchanged.',
      },
    },
  },
  // Args outside `controls.include` arrive undefined in a custom render: the
  // fixed rows come as props of their own.
  render: (args) => ({
    props: {
      ...args,
      fixedCaption: HIDDEN_HEAD_FIXTURE.caption,
      fixedColumns: HIDDEN_HEAD_FIXTURE.columns,
      fixedData: HIDDEN_HEAD_FIXTURE.data,
      fixedActions: HIDDEN_HEAD_FIXTURE.actions,
    },
    template: `
      <div lang="de">
        <lc-table
          [caption]="fixedCaption"
          [columns]="fixedColumns"
          [data]="fixedData"
          [actions]="fixedActions"
          [actionsLabel]="actionsLabel"
          [showActionsLabel]="showActionsLabel"
          [actionsWidth]="actionsWidth"
          [actionsAlign]="actionsAlign"
          [size]="size || 'md'"
          sortedAscendingLabel="aufsteigend sortiert"
          sortedDescendingLabel="absteigend sortiert"
        ></lc-table>
      </div>`,
  }),
};

/** Invoices to approve, English and German: what a row holds besides its text is an icon, a link and a button. */
const APPROVAL_TEXTS = {
  en: {
    locale: 'en-GB',
    caption: 'Invoices to approve',
    heads: { number: 'Invoice', customer: 'Customer', amount: 'Amount', attachment: 'Attachment', document: 'Document', approve: 'Approve' },
    button: 'Approve',
    pdfOf: 'PDF of',
    sorted: ['sorted ascending', 'sorted descending'],
    rows: [
      { number: 'INV-2026-0408', customer: 'Halmgrund Housing', amount: 38400, attachment: 'Site report', icon: 'clipboard' },
      { number: 'INV-2026-0409', customer: 'Tannlicht Cinema', amount: 1240.5, attachment: 'Delivery note', icon: 'file-text' },
      { number: 'INV-2026-0410', customer: 'Hotel Morgenbucht', amount: 29400, attachment: 'Photos', icon: 'photo' },
      { number: 'INV-2026-0411', customer: 'Rotkessel Coffee Roasters', amount: 890, attachment: 'Delivery note', icon: 'file-text' },
    ],
  },
  de: {
    locale: 'de-DE',
    caption: 'Rechnungen zur Freigabe',
    heads: { number: 'Rechnung', customer: 'Kunde', amount: 'Betrag', attachment: 'Anhang', document: 'Beleg', approve: 'Freigabe' },
    button: 'Freigeben',
    pdfOf: 'PDF zu',
    sorted: ['aufsteigend sortiert', 'absteigend sortiert'],
    rows: [
      { number: 'RE-2026-0408', customer: 'Wohnbau Halmgrund', amount: 38400, attachment: 'Baustellenbericht', icon: 'clipboard' },
      { number: 'RE-2026-0409', customer: 'Tannlicht Lichtspiele', amount: 1240.5, attachment: 'Lieferschein', icon: 'file-text' },
      { number: 'RE-2026-0410', customer: 'Hotel Morgenbucht', amount: 29400, attachment: 'Fotos', icon: 'photo' },
      { number: 'RE-2026-0411', customer: 'Rösterei Rotkessel', amount: 890, attachment: 'Lieferschein', icon: 'file-text' },
    ],
  },
};

function approvalColumns(lang: 'en' | 'de', labelHidden: boolean): TableColumn[] {
  const { heads, locale } = APPROVAL_TEXTS[lang];
  const euro = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
  return [
    { key: 'number', label: heads.number, phone: 'title' },
    { key: 'customer', label: heads.customer, phone: 'meta' },
    { key: 'amount', label: heads.amount, align: 'end', formatter: (value) => euro.format(Number(value)), phone: 'detail' },
    { key: 'attachment', label: heads.attachment, labelHidden, sortable: true, width: '56px', phone: 'meta' },
    { key: 'document', label: heads.document, labelHidden, width: '72px', phone: 'detail' },
    { key: 'approve', label: heads.approve, labelHidden, width: '128px', phone: 'detail' },
  ];
}

/** Since 4.1: `TableColumn.labelHidden`, for a column whose cells say what they are. */
export const HiddenColumnHeads: StoryObj<TableComponent & { labelHidden: boolean }> = {
  name: 'Hidden Column Heads (EN, DE)',
  args: { labelHidden: true },
  argTypes: {
    labelHidden: {
      control: 'boolean',
      description: '`TableColumn.labelHidden` of the last three columns (since 4.1): the head shows no label and keeps it as its name',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    controls: { include: ['labelHidden'] },
    docs: {
      description: {
        story:
          'Since 4.1: a column that holds only an icon, a link or a button needs no visible label: `labelHidden: true` on the column hides it. The label stays the name of the column for screen readers, in the head and in the phone list. "Attachment" can be sorted: its head shows a quiet `↕`, and `↑` or `↓` once it is sorted, because without a label nothing else would say that the head can be pressed. Give such a column a `width` (56 px here): the head no longer widens it. Each control still names its row ("Approve INV-2026-0408"). The link "PDF" is as wide as a small control is high, so it is 44 × 44 px to touch. For the column of `actions` the same is `[showActionsLabel]="false"`.',
      },
    },
  },
  render: (args) => ({
    props: {
      tables: (['en', 'de'] as const).map((lang) => ({ lang, ...APPROVAL_TEXTS[lang], columns: approvalColumns(lang, args.labelHidden) })),
    },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px;">
        @for (table of tables; track table.lang) {
          <lc-table [attr.lang]="table.lang" idKey="number" [caption]="table.caption" [columns]="table.columns" [data]="table.rows" [framed]="true"
            [sortedAscendingLabel]="table.sorted[0]" [sortedDescendingLabel]="table.sorted[1]">
            <ng-template lcTableCell="attachment" let-row><lc-icon [name]="row.icon" size="sm" [ariaLabel]="row.attachment" style="display: flex;" /></ng-template>
            <ng-template lcTableCell="document" let-row>
              <a [href]="'#' + row.number" [attr.aria-label]="table.pdfOf + ' ' + row.number" style="display: inline-flex; align-items: center; min-height: var(--lc-control-height-sm); min-inline-size: var(--lc-control-height-sm); color: var(--lc-mark); text-decoration: underline;">PDF</a>
            </ng-template>
            <ng-template lcTableCell="approve" let-row><lc-button variant="outline" size="sm" [ariaLabel]="table.button + ' ' + row.number">{{ table.button }}</lc-button></ng-template>
          </lc-table>
        }
      </div>`,
  }),
};

/** Since 3.48: an app table with its own sticky head shadow and a sort that asks the server. */
@Component({
  selector: 'lc-table-sortable-head-busy-demo',
  standalone: true,
  imports: [SortableHeadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="max-height: 260px; overflow: auto; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);">
      <table style="width: 100%; border-collapse: separate; border-spacing: 0; background: var(--lc-surface); color: var(--lc-ink); font-family: var(--lc-font-sans);">
        <caption style="text-align: start; padding: 12px 16px; font-weight: 600;">Tickets (Sortierung auf dem Server)</caption>
        <thead style="position: sticky; top: 0; z-index: 1; box-shadow: 0 0 transparent;">
          <tr style="--lc-sortable-head-border-bottom: none; --lc-sortable-head-padding-block: 8px;">
            @for (column of columns; track column.key) {
              <th
                scope="col"
                [lcSortableHead]="column.key"
                [align]="column.align"
                [loading]="pending() === column.key"
                [sortDirection]="sort().column === column.key ? sort().direction : null"
                sortedAscendingLabel="aufsteigend sortiert"
                sortedDescendingLabel="absteigend sortiert"
                (sortChange)="onSort($event)"
              >
                {{ column.label }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.id) {
            <tr>
              <td style="padding: 12px 16px; border-bottom: 1px solid var(--lc-divider); font-size: var(--lc-font-size-sm);">{{ row.titel }}</td>
              <td style="padding: 12px 16px; border-bottom: 1px solid var(--lc-divider); font-size: var(--lc-font-size-sm);">{{ row.status }}</td>
              <td style="padding: 12px 16px; border-bottom: 1px solid var(--lc-divider); font-size: var(--lc-font-size-sm); text-align: end; font-variant-numeric: tabular-nums;">{{ row.alter }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
class TableSortableHeadBusyDemoComponent implements OnDestroy {
  protected readonly columns: { key: string; label: string; align: 'start' | 'end' }[] = [
    { key: 'titel', label: 'Titel', align: 'start' },
    { key: 'status', label: 'Status', align: 'start' },
    { key: 'alter', label: 'Alter (Tage)', align: 'end' },
  ];
  protected readonly rows = [
    { id: 1, titel: 'Drucker im 3. OG', status: 'Offen', alter: 4 },
    { id: 2, titel: 'VPN-Zugang für Lieferanten', status: 'In Arbeit', alter: 12 },
    { id: 3, titel: 'Lizenz verlängern', status: 'Offen', alter: 1 },
    { id: 4, titel: 'Neuer Arbeitsplatz', status: 'Wartet', alter: 7 },
    { id: 5, titel: 'Passwort zurücksetzen', status: 'Erledigt', alter: 0 },
  ];
  protected readonly sort = signal<SortEvent>({ column: 'titel', direction: 'asc' });
  /** The column whose sort the server is answering (the shot: „Status“). */
  protected readonly pending = signal<string | null>('status');
  private timer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  protected onSort(event: SortEvent): void {
    clearTimeout(this.timer);
    this.pending.set(event.column);
    this.timer = setTimeout(() => {
      this.sort.set(event);
      this.pending.set(null);
    }, 1500);
  }
}

export const SortableHeadHooksAndBusy: Story = {
  name: 'Sortable Head Hooks And Busy',
  decorators: [moduleMetadata({ imports: [TableSortableHeadBusyDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: the app draws its head rule as a sticky shadow, so `--lc-sortable-head-border-bottom: none` drops the head\'s own 1 px rule, and `--lc-sortable-head-padding-block: 8px` makes the head lower (the 32 px arrow reserve stays). „Status“ is `[loading]`: the server is answering its sort, so the head is `aria-busy="true"`, shows a quiet 12 px ring in the arrow\'s slot (static under reduced motion) and the progress cursor. A click still emits `sortChange`; here the page answers after 1.5 s.',
      },
    },
  },
  render: () => ({ template: `<lc-table-sortable-head-busy-demo />` }),
};

/** The table, label, frame and cells of the 3.50 reserve story (inline, so the story needs no component). */
const RESERVE_TABLE = 'width: 100%; border-collapse: separate; border-spacing: 0; background: var(--lc-surface); color: var(--lc-ink); font-family: var(--lc-font-sans);';
const RESERVE_FRAME = 'overflow-x: auto; border: 1px solid var(--lc-hairline); border-radius: var(--lc-radius-card);';
const RESERVE_CAPTION = 'text-align: start; padding: 8px 0; font-weight: 600; font-size: var(--lc-font-size-sm);';
const RESERVE_CELL = 'padding: 12px 16px; font-size: var(--lc-font-size-sm);';

/** Since 3.50: the arrow reserve while unsorted, and RTL. */
export const SortableHeadReserveAndRtl: Story = {
  name: 'Sortable Head Reserve And RTL',
  decorators: [moduleMetadata({ imports: [SortableHeadComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.50: a sortable head keeps 32 px at its inline end for the arrow. `--lc-sortable-head-unsorted-reserve` sets that space while the head is neither sorted nor busy: the second table sets `var(--lc-space-4)`, so its unsorted heads are 16 px narrower, while the sorted head („Titel“) and the busy head („Status“) keep 32 px for the arrow and the ring. The first table is the default. Reserve, arrow and busy ring use logical properties, so in the third table (`dir="rtl"`) the ring and the arrow sit over the reserve on the left, 12 px from the inline end; LTR is unchanged. An `align="end"` head keeps its reserve on the start side.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 24px;">
        @for (variant of ['default', 'hook', 'rtl']; track variant) {
          <div [attr.dir]="variant === 'rtl' ? 'rtl' : null">
            <p style="${RESERVE_CAPTION} margin: 0;">{{ variant === 'default' ? 'Standard (32 px)' : variant === 'hook' ? '--lc-sortable-head-unsorted-reserve: var(--lc-space-4)' : 'dir=rtl' }}</p>
            <div style="${RESERVE_FRAME}">
            <table style="${RESERVE_TABLE}">
              <thead>
                <tr [style.--lc-sortable-head-unsorted-reserve]="variant === 'hook' ? 'var(--lc-space-4)' : null">
                  <th scope="col" lcSortableHead="titel" sortDirection="asc">Titel</th>
                  <th scope="col" lcSortableHead="status" [loading]="true">Status</th>
                  <th scope="col" lcSortableHead="team">Team</th>
                  <th scope="col" lcSortableHead="alter" align="end">Alter</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="${RESERVE_CELL}">Drucker im 3. OG</td>
                  <td style="${RESERVE_CELL}">Offen</td>
                  <td style="${RESERVE_CELL}">Support</td>
                  <td style="${RESERVE_CELL} text-align: end; font-variant-numeric: tabular-nums;">4</td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        }
      </div>`,
  }),
};

/** The RTL head story's table (since 3.51), in Arabic. */
const RTL_HEAD_FIXTURE = {
  caption: 'الفواتير المفتوحة',
  columns: [
    { key: 'name', label: 'الاسم', sortable: true },
    { key: 'status', label: 'الحالة' },
    { key: 'amount', label: 'المبلغ', align: 'end', sortable: true },
  ] as TableColumn[],
  data: [
    { id: 1, name: 'صيانة الطابعة', status: 'مفتوح', amount: '1,200.00' },
    { id: 2, name: 'ترخيص البرنامج', status: 'قيد التنفيذ', amount: '480.00' },
    { id: 3, name: 'استشارة', status: 'مغلق', amount: '2,960.00' },
  ],
  actions: [
    { id: 'explain', label: 'شرح', variant: 'ghost' },
    { id: 'withdraw', label: 'سحب', variant: 'ghost' },
  ] as TableAction[],
};

/** Since 3.51: `lc-table` and `th[lcSortableHead]` heads in RTL. */
export const RtlHead: Story = {
  name: 'RTL Head',
  decorators: [moduleMetadata({ imports: [SortableHeadComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.51: under `dir="rtl"` the head cells of `lc-table` and of `th[lcSortableHead]` align to the inline start (right), as the body cells do. A sortable head keeps its 32 px arrow reserve and the arrow at its inline end (left; „الاسم“ in the first table), the sorted end column („المبلغ“, ascending) keeps the arrow before its label, and `actionsAlign="end"` puts the actions head and the buttons on the left. Explicit `align`, `cellClass` and `cellStyle` still win; LTR is unchanged (`left`). The second table is an app table with `th[lcSortableHead]`. At 360 px the table scrolls in its wrapper, starting at the right.',
      },
    },
  },
  render: () => ({
    props: { fixture: RTL_HEAD_FIXTURE },
    template: `
      <div lang="ar" dir="rtl" style="display: flex; flex-direction: column; gap: 24px;">
        <lc-table
          [caption]="fixture.caption"
          [columns]="fixture.columns"
          [data]="fixture.data"
          [actions]="fixture.actions"
          actionsLabel="الإجراءات"
          actionsAlign="end"
          sortedAscendingLabel="مرتب تصاعديا"
          sortedDescendingLabel="مرتب تنازليا"
        ></lc-table>
        <div style="${RESERVE_FRAME}">
          <table style="${RESERVE_TABLE}">
            <thead>
              <tr>
                <th scope="col" lcSortableHead="name" sortDirection="asc">الاسم</th>
                <th scope="col" lcSortableHead="status">الحالة</th>
                <th scope="col" lcSortableHead="amount" align="end">المبلغ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="${RESERVE_CELL}">صيانة الطابعة</td>
                <td style="${RESERVE_CELL}">مفتوح</td>
                <td style="${RESERVE_CELL} text-align: end; font-variant-numeric: tabular-nums;">1,200.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    // the shot: „المبلغ“ sorted ascending
    canvasElement.querySelectorAll<HTMLElement>('lc-table thead th.sortable')[1]?.click();
  },
};

/** Ten columns of a cost-centre report, whole euros. */
const sentenceColumns: TableColumn[] = [
  { key: 'centre', label: 'Kostenstelle', sortable: true },
  { key: 'plan', label: 'Plan in €', sortable: true, align: 'end' },
  { key: 'actual', label: 'Ist in €', sortable: true, align: 'end' },
  { key: 'variance', label: 'Abweichung vom Budget in €', sortable: true, align: 'end' },
  { key: 'forecast', label: 'Prognose Dez. in €', align: 'end' },
  { key: 'lastYear', label: 'Vorjahr in €', align: 'end' },
  { key: 'change', label: 'Veränderung zum Vorjahr in %', align: 'end' },
  { key: 'owner', label: 'Verantwortlich' },
  { key: 'state', label: 'Status' },
  { key: 'booked', label: 'Letzte Buchung' },
];

const sentenceData = [
  { centre: '4711 Gartenpflege', plan: '395.000', actual: '302.500', variance: '−92.500', forecast: '388.200', lastYear: '371.900', change: '+4,4', owner: 'J. Weber', state: 'Offen', booked: '03.12.2026' },
  { centre: '4712 Planung', plan: '1.240.000', actual: '1.237.471', variance: '−2.529', forecast: '1.251.000', lastYear: '1.180.300', change: '+6,0', owner: 'B. Ito', state: 'Geprüft', booked: '04.12.2026' },
  { centre: '4713 Bau', plan: '522.530', actual: '548.100', variance: '+25.570', forecast: '561.000', lastYear: '530.000', change: '+5,8', owner: 'A. Demir', state: 'Offen', booked: '02.12.2026' },
];

/** A long label in the head wraps. */
export const SentenceHeadDe: Story = {
  name: 'Sentence Head (DE)',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A long label in the head wraps to two or three balanced lines („Abweichung vom Budget in €“, the unit stays with its word) instead of widening its column, so ten columns of whole-euro figures fit the card at 1280 px without a horizontal scroll (`size="sm"`). Below the card width the table scrolls.',
      },
    },
  },
  render: () => ({
    props: { columns: sentenceColumns, data: sentenceData },
    template: `
      <div lang="de">
        <lc-card variant="outlined" padding="md" style="display: block; max-width: 1008px;">
          <lc-table [columns]="columns" [data]="data" size="sm" caption="Kostenstellen Dezember 2026" />
        </lc-card>
      </div>`,
  }),
};

/**
 * The page side of a row action's load run: `busy` holds the ids of the rows
 * whose run is going, the action's `loading` reads it, and the page announces
 * the run in its own `role="status"`. „Fokus auf …“ stands in for a dialog that
 * returns the focus to the row's action when it closes.
 */
@Component({
  selector: 'lc-table-row-action-loading-demo',
  standalone: true,
  imports: [TableComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 8px;">
      <lc-table
        #table
        [columns]="columns"
        [data]="data"
        [actions]="actions"
        idKey="id"
        caption="Quellen"
        actionsLabel="Aktionen"
        actionsAlign="end"
        (actionClick)="actionClick.emit($event)"
      ></lc-table>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <lc-button variant="secondary" size="sm" (clicked)="toggle()">{{ planBusy() ? 'Ladelauf beenden' : 'Ladelauf starten' }}</lc-button>
        <lc-button variant="outline" size="sm" (clicked)="table.focusAction('plan', 'upload')">Fokus auf „Hochladen“ (Plan)</lc-button>
      </div>
      <p role="status" style="margin: 0; font-size: var(--lc-font-size-sm); color: var(--lc-ink-2);">{{ status() }}</p>
    </div>
  `,
})
class TableRowActionLoadingDemoComponent {
  /** Emits the table's `actionClick` (the story's action log). */
  readonly actionClick = output<ActionClickEvent>();
  /** Ids of the rows whose load run is going. */
  private readonly busy = signal(new Set(['plan']));
  protected readonly planBusy = computed(() => this.busy().has('plan'));
  protected readonly status = signal('Ladelauf für Plan läuft.');
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Quelle' },
    { key: 'status', label: 'Status' },
  ];
  protected readonly data = [
    { id: 'plan', name: 'Plan', status: 'Läuft' },
    { id: 'ist', name: 'Ist', status: 'Bereit' },
    { id: 'prognose', name: 'Prognose', status: 'Bereit' },
  ];
  protected readonly actions: TableAction[] = [
    {
      id: 'upload',
      label: 'Hochladen',
      icon: 'upload',
      ariaLabel: (row) => `Hochladen: ${row['name']}`,
      loading: (row) => this.busy().has(row['id'] as string),
    },
  ];

  protected toggle(): void {
    const running = !this.planBusy();
    this.busy.set(running ? new Set(['plan']) : new Set());
    this.status.set(running ? 'Ladelauf für Plan läuft.' : 'Ladelauf für Plan beendet.');
  }
}

/** Since 3.58: a row action's busy state. */
export const RowActionLoading: Story = {
  name: 'Row Action Loading',
  decorators: [moduleMetadata({ imports: [TableRowActionLoadingDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.58: `TableAction.loading`, `true` or a function of the row like `disabled`, gives that row\'s action `lc-button`\'s loading state. „Hochladen“ in the row *Plan* shows the kit spinner in place of its icon and label and keeps its width (109 px, like *Ist*), so the column does not jump. It stays in the Tab order with `aria-disabled="true"` and `aria-busy="true"`, keeps the focus while the run starts and ends, and ignores click, Enter and Space: no `actionClick`, no `rowClick`. Its name stays the row\'s `ariaLabel` („Hochladen: Plan“). The table announces nothing: the page announces the run in its own `role="status"`. `focusAction(\'plan\', \'upload\')` moves the focus to that button after the next render, e.g. when the upload dialog closes (WCAG 2.4.3); it needs `idKey` and does nothing for a row that isn\'t rendered.',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: args,
    template: `<lc-table-row-action-loading-demo (actionClick)="actionClick($event)" />`,
  }),
};

/** Since 3.58: a label-only and an icon-only action while loading keep their size. */
export const RowActionLoadingIconOnly: Story = {
  name: 'Row Action Loading Icon Only',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.58: `loading` on a label-only action („Upload“) and an icon-only action („Refresh“, named „Refresh: Plan“) in the row *Plan*. Both keep their size: the label-only button is as wide as the one in *Actuals* (59.8 × 25 px), the icon-only box stays 24 × 24 px with the spinner centred in it (before 3.58, lc-button\'s own spinner was squeezed in beside the icon).',
      },
    },
  },
  args: { actionClick: fn() },
  render: (args) => ({
    props: {
      ...args,
      columns: [
        { key: 'name', label: 'Source' },
        { key: 'status', label: 'Status' },
      ],
      data: [
        { id: 'plan', name: 'Plan', status: 'Running' },
        { id: 'actuals', name: 'Actuals', status: 'Ready' },
        { id: 'forecast', name: 'Forecast', status: 'Ready' },
      ],
      actions: [
        { id: 'upload', label: 'Upload', loading: (row: Record<string, unknown>) => row['id'] === 'plan' },
        {
          id: 'refresh',
          icon: 'arrow-path',
          tooltip: 'Refresh',
          ariaLabel: (row: Record<string, unknown>) => `Refresh: ${row['name']}`,
          loading: (row: Record<string, unknown>) => row['id'] === 'plan',
        },
      ] as TableAction[],
    },
    template: `
      <div lang="en">
        <lc-table
          [columns]="columns"
          [data]="data"
          [actions]="actions"
          idKey="id"
          caption="Sources"
          (actionClick)="actionClick($event)"
        ></lc-table>
      </div>
    `,
  }),
};

const supplierColumns: TableColumn[] = [
  { key: 'name', label: 'Lieferant', sortable: true },
  { key: 'contracts', label: 'Verträge', align: 'end' },
  { key: 'plan', label: 'Plan in €', align: 'end', sortable: true },
  { key: 'actual', label: 'Ist in €', align: 'end', sortable: true },
];
const supplierData = [
  { key: '100610', name: 'Bürobedarf Nord GmbH', contracts: 2, plan: '18.400', actual: '17.950' },
  { key: '100620', name: 'Baumschule Immergrund', contracts: 3, plan: '42.000', actual: '44.310' },
  { key: '100630', name: 'Cloud Hosting Rhein-Main AG', contracts: 1, plan: '36.000', actual: '35.880' },
  { key: '100640', name: 'Druckerei Süd KG', contracts: 4, plan: '9.600', actual: '11.240' },
  { key: '100650', name: 'Reinigungsdienst Sauber & Co.', contracts: 1, plan: '14.400', actual: '14.400' },
];

/**
 * Since 3.61: a jump from „Verträge“ lands on one
 * supplier; `currentRowKey` marks that row. The buttons move the mark like a
 * new jump would.
 */
@Component({
  selector: 'lc-table-current-row-demo',
  standalone: true,
  imports: [TableComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="display: flex; flex-direction: column; gap: 12px;">
      <lc-table
        [columns]="columns"
        [data]="data"
        idKey="key"
        [currentRowKey]="current()"
        variant="striped"
        [hoverable]="true"
        [selectable]="true"
        caption="Ist je Lieferant"
        selectAllAriaLabel="Alle Zeilen auswählen"
        selectRowAriaLabel="Zeile auswählen"
      />
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <lc-button variant="secondary" size="sm" (clicked)="current.set('100620')">Baumschule markieren</lc-button>
        <lc-button variant="secondary" size="sm" (clicked)="current.set('100640')">Druckerei markieren</lc-button>
        <lc-button variant="outline" size="sm" (clicked)="current.set(undefined)">Markierung entfernen</lc-button>
      </div>
    </div>
  `,
})
class TableCurrentRowDemoComponent {
  protected readonly columns = supplierColumns;
  protected readonly data = supplierData;
  protected readonly current = signal<string | undefined>('100620');
}

export const CurrentRowDe: Story = {
  name: 'Current Row DE',
  decorators: [moduleMetadata({ imports: [TableCurrentRowDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.61: a link from „Verträge“ opens „Kosten“ on one supplier. `idKey="key"` and `currentRowKey="100620"` mark that row: `aria-current="true"` on its `<tr>` (a screen reader says „aktuell“) and a 3 px bar at its start edge in `--lc-mark`, at least 3:1 in both themes on every row ground: plain, striped, hover and selected. The bar is an inset shadow on the first cell (here the select cell), so no column moves. It is not selection: select a row and the mark stays. The buttons move it without rebuilding the rows. At 360 px the table scrolls sideways and the bar moves with the first cell.',
      },
    },
  },
  render: () => ({ template: `<lc-table-current-row-demo />` }),
};

export const CurrentRowRtlTree: Story = {
  name: 'Current Row RTL Tree',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.61: in `dir="rtl"` the bar sits on the physical right, at the row\'s start edge; in tree mode the current row is a child row (`role="row"`), with `size="sm"`. In forced colours the bar is a `Highlight` border.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Lieferant' },
        { key: 'actual', label: 'Ist in €', align: 'end' },
      ],
      data: [
        { key: 'pflanzen', parent: '', name: 'Pflanzen', actual: '44.310' },
        { key: '100620', parent: 'pflanzen', name: 'Baumschule Immergrund', actual: '44.310' },
        { key: 'it', parent: '', name: 'IT', actual: '35.880' },
        { key: '100630', parent: 'it', name: 'Cloud Hosting Rhein-Main AG', actual: '35.880' },
      ],
    },
    template: `
      <div dir="rtl" lang="de">
        <lc-table [columns]="columns" [data]="data" idKey="key" parentKey="parent" currentRowKey="100620" size="sm" variant="bordered" caption="Ist je Lieferant" />
      </div>`,
  }),
};

// Since 3.65: the first rows of an exported task list, as an import page shows them.
const importColumns: TableColumn[] = [
  { key: 'line', label: 'Zeile', sticky: 'start', align: 'end' },
  { key: 'title', label: 'Titel', sortable: true },
  { key: 'assignee', label: 'Verantwortlich', sortable: true },
  { key: 'due', label: 'Fällig am' },
  { key: 'project', label: 'Projekt', sortable: true },
  { key: 'customer', label: 'Kunde' },
  { key: 'status', label: 'Status' },
  { key: 'costCentre', label: 'Kostenstelle' },
  { key: 'effort', label: 'Aufwand in Stunden', align: 'end' },
  { key: 'progress', label: 'Fortschritt', align: 'end' },
  { key: 'created', label: 'Angelegt am' },
  { key: 'author', label: 'Angelegt von' },
  { key: 'note', label: 'Bemerkung' },
];

const importTask = (line: number, title: string, assignee: string, due: string, project: string, customer: string, status: string, costCentre: string, effort: string, progress: string, note = '') => ({
  line, title, assignee, due, project, customer, status, costCentre, effort, progress, created: '12.10.2026', author: 'Ben Ito', note,
});

const importRows = [
  importTask(1, 'Pflanzplan abstimmen', 'Aylin Demir', '30.10.2026', 'Dachgarten Morgenbucht', 'Hotel Morgenbucht', 'Erledigt', '4712 Planung', '6,5', '100 %'),
  importTask(2, 'Hochbeete bestellen', 'Ben Ito', '20.11.2026', 'Dachgarten Morgenbucht', 'Hotel Morgenbucht', 'In Arbeit', '4713 Bau', '3,0', '40 %', 'Lieferung in zwei Teilen'),
  importTask(3, 'Beleuchtung auswählen', 'Ben Ito', '27.11.2026', 'Dachgarten Morgenbucht', 'Hotel Morgenbucht', 'Offen', '4712 Planung', '4,0', '0 %'),
  importTask(4, 'Bewässerung planen', 'Emil Sandoval', '24.11.2026', 'Innenhof Ostkai', 'Kontorhaus Ostkai', 'In Prüfung', '4712 Planung', '12,0', '80 %'),
  importTask(5, 'Substrat liefern lassen', 'Jonas Weber', '19.11.2026', 'Gründach Halmgrund', 'Wohnbau Halmgrund', 'In Arbeit', '4713 Bau', '2,5', '50 %', 'Kran für Montag buchen'),
  importTask(6, 'Pflegevertrag anbieten', 'Ravi Menon', '04.12.2026', 'Lesegarten Talbrück', 'Stadtbücherei Talbrück', 'In Arbeit', '4711 Gartenpflege', '1,5', '30 %'),
];

const importActions = [{ key: 'skip', label: 'Überspringen', variant: 'ghost' as const, ariaLabel: (row: Record<string, unknown>) => `Zeile ${row['line']} überspringen` }];

/** Since 3.65: the row number stays while twelve further columns scroll. */
export const StickyFirstColumnDe: Story = {
  name: 'Sticky First Column De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: `sticky: \'start\'` on the first column. A preview of an exported list with 13 columns: scroll it sideways, and „Zeile“ stays at the start edge, head and body, with a 1 px divider in `--lc-hairline`, like the lines between the rows. A cell or button reached by Tab scrolls clear of it. Works with `responsive` (the default) on the first column; keep that column narrow: above 60 % of the visible width it scrolls with the others.',
      },
    },
  },
  render: () => ({
    props: { columns: importColumns, data: importRows },
    template: `<div lang="de"><lc-table [columns]="columns" [data]="data" caption="Vorschau der Aufgabenliste" sortedAscendingLabel="aufsteigend sortiert" sortedDescendingLabel="absteigend sortiert" /></div>`,
  }),
};

/** Since 3.65: the sticky cells follow every row ground. */
export const StickyFirstColumnStates: Story = {
  name: 'Sticky First Column States',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: with `selectable` the selection column sticks at the edge and the first column beside it. Striped, hovered, selected (the second) and current rows (the fourth) and the footer keep their ground in the sticky cells, and nothing shows through. Tab to „Überspringen“ and back: the focused control is never under the sticky columns.',
      },
    },
  },
  render: () => ({
    props: {
      columns: importColumns.map((column) => (column.key === 'line' ? { ...column, sortable: true } : column)),
      data: importRows,
      actions: importActions,
      footer: { line: '6', title: 'Aufgaben', effort: '29,5' },
    },
    template: `
      <div lang="de">
        <lc-table
          [columns]="columns"
          [data]="data"
          [actions]="actions"
          [footerRow]="footer"
          actionsLabel="Aktionen"
          variant="striped"
          [selectable]="true"
          [hoverable]="true"
          idKey="line"
          currentRowKey="4"
          caption="Vorschau der Aufgabenliste"
          selectAllAriaLabel="Alle Zeilen auswählen"
          selectRowAriaLabel="Zeile auswählen"
          sortedAscendingLabel="aufsteigend sortiert"
          sortedDescendingLabel="absteigend sortiert"
        />
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLInputElement>('tbody tr:nth-child(2) .lc-table__checkbox')?.click();
  },
};

/** Since 3.65: the tree column of a treegrid stays. */
export const StickyFirstColumnTree: Story = {
  name: 'Sticky First Column Tree',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: the first column is the tree column, with its chevrons and indents, and it is 200 px wide (`width`) where the window has room, 153 px at 360 px. Above 60 % of the visible width a sticky column would scroll with the others.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Service', sticky: 'start', width: '200px' },
        ...['Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'].map((label, month) => ({
          key: `m${month}`,
          label,
          align: 'end' as const,
          formatter: (_value: unknown, row: Record<string, unknown>) => deEuro.format(Number(row['actual']) / (month + 4)),
        })),
        ...serviceColumns.slice(1).map((column) => ({ ...column, sortable: false })),
      ],
      data: serviceData,
    },
    template: `
      <div lang="de">
        <lc-table [columns]="columns" [data]="data" idKey="id" parentKey="parentId" treeColumn="name" [hoverable]="true" caption="Kosten je Service, 2026" expandRowAriaLabel="Aufklappen:" collapseRowAriaLabel="Einklappen:" />
      </div>`,
  }),
};

/** Since 3.65: the start edge is the right one in RTL. */
export const StickyFirstColumnRtl: Story = {
  name: 'Sticky First Column Rtl',
  parameters: {
    controls: { disable: true },
    docs: {
      description: { story: 'Since 3.65: in `dir="rtl"` the selection column and the first column stay at the right edge, the divider on their left.' },
    },
  },
  render: () => ({
    props: { columns: importColumns, data: importRows.slice(0, 4) },
    template: `<div dir="rtl" lang="de"><lc-table [columns]="columns" [data]="data" [selectable]="true" caption="Vorschau der Aufgabenliste" selectAllAriaLabel="Alle Zeilen auswählen" selectRowAriaLabel="Zeile auswählen" /></div>`,
  }),
};

/** Since 3.65: the other sizes, and a table that does not scroll. */
export const StickyFirstColumnSizes: Story = {
  name: 'Sticky First Column Sizes',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: `size="sm"` and `"lg"` with a sticky first column. The third table has `[responsive]="false"`: it has no scroller of its own, so `sticky` has no effect there.',
      },
    },
  },
  render: () => ({
    props: { columns: importColumns, short: importColumns.slice(0, 2), data: importRows.slice(0, 3) },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px;">
        <lc-table [columns]="columns" [data]="data" size="sm" caption="size sm" />
        <lc-table [columns]="columns" [data]="data" size="lg" caption="size lg" />
        <lc-table [columns]="short" [data]="data" [responsive]="false" caption="responsive=false" />
      </div>`,
  }),
};

// Since 3.65: budget, forecast, variance and contract per cost centre (sample data: Cost centres).
type CostCentre = { id: string; de: string; en: string; budget: number; actual: number; forecast: number; start?: string; end?: string; notice?: string };

const COST_CENTRES: CostCentre[] = [
  { id: '4711', de: 'Gartenpflege', en: 'Garden care', budget: 84000, actual: 71900, forecast: 86400, start: '2025-03-01', end: '2027-02-28', notice: '2026-11-30' },
  { id: '4712', de: 'Planung', en: 'Planning', budget: 62000, actual: 52700, forecast: 62000, start: '2027-01-01', end: '2027-12-31', notice: '2027-09-30' },
  { id: '4713', de: 'Bau', en: 'Construction', budget: 128000, actual: 118300, forecast: 141500, start: '2026-10-15', end: '2027-04-14', notice: '2027-01-14' },
  { id: '4714', de: 'Lager und Fuhrpark', en: 'Yard and vehicles', budget: 46500, actual: 35600, forecast: 41200, start: '2024-07-01', end: '2028-06-30', notice: '2027-12-31' },
  { id: '4715', de: 'Gewächshaus', en: 'Greenhouse', budget: 31200, actual: 25900, forecast: 30450, start: '2020-01-01', notice: '2026-12-31' },
  { id: '4716', de: 'Dachbegrünung', en: 'Green roofs', budget: 72000, actual: 66400, forecast: 80100, start: '2026-04-01', end: '2028-03-31' },
  { id: '4717', de: 'Bewässerungstechnik', en: 'Irrigation', budget: 18900, actual: 15100, forecast: 17300, start: '2025-02-01', end: '2026-08-31' },
  { id: '4718', de: 'Beleuchtung', en: 'Lighting', budget: 24600, actual: 21200, forecast: 25950, start: '2028-05-01', end: '2030-04-30' },
  { id: '4719', de: 'Verwaltung', en: 'Administration', budget: 54000, actual: 37400, forecast: 43800, start: '2023-08-01', end: '2027-07-31', notice: '2027-01-31' },
  { id: '4720', de: 'Ausbildung', en: 'Training', budget: 12000, actual: 9300, forecast: 11100 },
];

/** Whole euros, with a sign for a variance (U+2212, as wide as the plus). */
const wholeEuro = (locale: string, signed = false) => {
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, signDisplay: signed ? 'exceptZero' : 'auto' });
  return (value: unknown) => (typeof value === 'number' ? format.format(value).replace('-', '\u2212') : '');
};

const varianceRows = (lang: 'en' | 'de') =>
  COST_CENTRES.map(({ de, en, ...row }) => ({
    ...row,
    name: lang === 'de' ? de : en,
    variance: row.forecast - row.budget,
    markers: row.notice ? [{ date: row.notice, label: lang === 'de' ? 'Kündigung bis' : 'Notice by' }] : [],
  }));

/** Over budget in `warning`; the sign of the amount says it, too. */
const varianceTone = (_row: Record<string, unknown>, value: number): TableBarTone => (value > 0 ? 'warning' : 'neutral');

const VARIANCE_TEXTS = {
  en: {
    caption: 'Budget and contract by cost centre, 2026',
    heads: ['Cost centre', 'Budget', 'Actual and forecast', 'Variance', 'Term', 'Notice by'],
    sorted: ['sorted ascending', 'sorted descending'],
    bar: { valueLabel: 'Actual', forecastLabel: 'forecast', targetLabel: 'budget' },
    band: {},
  },
  de: {
    caption: 'Budget und Vertrag je Kostenstelle, 2026',
    heads: ['Kostenstelle', 'Budget', 'Ist und Prognose', 'Abweichung', 'Laufzeit', 'Kündigung bis'],
    sorted: ['aufsteigend sortiert', 'absteigend sortiert'],
    bar: { valueLabel: 'Ist', forecastLabel: 'Prognose', targetLabel: 'Budget' },
    band: {
      range: 'Laufzeit {start} bis {end}',
      openEnd: 'Laufzeit seit {start}, unbefristet',
      openStart: 'Laufzeit bis {end}',
      startsBefore: 'beginnt vor dem gezeigten Zeitraum',
      runsOn: 'läuft über den gezeigten Zeitraum hinaus',
      before: 'vor dem gezeigten Zeitraum',
      after: 'nach dem gezeigten Zeitraum',
      today: 'heute {date}, {place}',
      todayBefore: 'vor Beginn der Laufzeit',
      todayWithin: 'innerhalb der Laufzeit',
      todayAfter: 'nach Ende der Laufzeit',
      noTerm: 'Keine Laufzeit',
    },
  },
};

const varianceTable = (lang: 'en' | 'de') => {
  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  const texts = VARIANCE_TEXTS[lang];
  const day = new Intl.DateTimeFormat(locale, lang === 'de' ? { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' } : { dateStyle: 'medium', timeZone: 'UTC' });
  const columns: TableColumn[] = [
    { key: 'name', label: texts.heads[0], sticky: 'start', sortable: true, nowrap: true },
    { key: 'budget', label: texts.heads[1], align: 'end', sortable: true, formatter: wholeEuro(locale) },
    { key: 'actual', label: texts.heads[2], width: '200px' },
    { key: 'variance', label: texts.heads[3], align: 'end', sortable: true, width: '200px', bar: { diverging: true, tone: varianceTone, formatValue: wholeEuro(locale, true) } },
    { key: 'term', label: texts.heads[4], width: '232px' },
    { key: 'notice', label: texts.heads[5], nowrap: true, formatter: (value) => (value ? day.format(new Date(String(value))) : '–') },
  ];
  return {
    props: { columns, data: varianceRows(lang), texts, locale, euro: wholeEuro(locale), scaleStart: '2026-10-01', scaleEnd: '2028-03-31', today: '2026-11-17' },
    template: `
      <div lang="${lang}" data-lc-density="compact" style="--lc-term-band-min-width: 12.5rem;">
        <lc-table [columns]="columns" [data]="data" [caption]="texts.caption"
          [sortedAscendingLabel]="texts.sorted[0]" [sortedDescendingLabel]="texts.sorted[1]">
          <ng-template lcTableCell="actual" let-row>
            <lc-target-bar style="min-inline-size: 8rem;" [value]="row.actual" [forecast]="row.forecast" [target]="row.budget" [max]="150000" size="sm"
              [forecastTone]="row.forecast > row.budget ? 'warning' : undefined" [formatValue]="euro"
              [valueLabel]="texts.bar.valueLabel" [forecastLabel]="texts.bar.forecastLabel" [targetLabel]="texts.bar.targetLabel" />
          </ng-template>
          <ng-template lcTableHead="term">
            <lc-term-scale [scaleStart]="scaleStart" [scaleEnd]="scaleEnd" [today]="today" [locale]="locale" />
          </ng-template>
          <ng-template lcTableCell="term" let-row>
            <lc-term-band [scaleStart]="scaleStart" [scaleEnd]="scaleEnd" [today]="today" [locale]="locale" [labels]="texts.band"
              [start]="row.start" [end]="row.end" [markers]="row.markers" />
          </ng-template>
        </lc-table>
      </div>`,
  };
};

/** Since 3.65: budget, forecast, variance and contract term of ten cost centres, side by side. */
export const VarianceTable: Story = {
  name: 'Variance Table',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: a sticky first column, `lc-target-bar` with one `max` for all rows, a `bar` column with a common zero line and a tone per row, and `lc-term-band` under the time scale of `lcTableHead`. Every drawing has its numbers beside it: the budget, the signed variance and the notice day are text. A row is as high as without the drawings. On a phone `--lc-term-band-min-width` keeps the time scale readable, and the table scrolls under the first column.',
      },
    },
  },
  render: () => varianceTable('en'),
};

/** Since 3.65: *Variance Table* in German. */
export const VarianceTableDe: Story = {
  name: 'Variance Table De',
  parameters: { controls: { disable: true } },
  render: () => varianceTable('de'),
};

/** Since 4.0: `bar.footer` draws the total on the rows' scale; the total of the variance runs past it. */
export const BarFooter: Story = {
  name: 'Bar Footer',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `TableColumnBar.footer` draws the total row\'s bar too, on the same scale and zero line as the rows, so the total reads against the rows. A total beyond the longest row runs to the end of the track and fades there; the rows keep their lengths, and the amount stays readable text.',
      },
    },
  },
  render: () => {
    const rows = varianceRows('en');
    const sum = (key: 'actual' | 'variance') => rows.reduce((total, row) => total + row[key], 0);
    const columns: TableColumn[] = [
      { key: 'name', label: 'Cost centre', sortable: true },
      { key: 'actual', label: 'Actual', align: 'end', sortable: true, width: '200px', bar: { formatValue: wholeEuro('en-GB'), footer: true } },
      { key: 'variance', label: 'Variance', align: 'end', sortable: true, width: '220px', bar: { diverging: true, tone: varianceTone, formatValue: wholeEuro('en-GB', true), footer: true } },
    ];
    return {
      props: {
        columns,
        data: rows,
        total: { name: 'Total', actual: sum('actual'), variance: sum('variance') },
      },
      template: `
        <lc-table caption="Actual and variance by cost centre" idKey="name" [columns]="columns" [data]="data" [footerRow]="total" />`,
    };
  },
};

const barColumns = (extra: Partial<TableColumn> = {}): TableColumn[] => [
  { key: 'name', label: 'Cost centre', sortable: true },
  { key: 'actual', label: 'Actual', align: 'end', sortable: true, bar: { formatValue: wholeEuro('en-GB') }, width: '220px' },
  { key: 'variance', label: 'Variance', align: 'end', sortable: true, bar: { diverging: true, tone: varianceTone, formatValue: wholeEuro('en-GB', true) }, width: '220px', ...extra },
];

/** Since 3.65: bar columns with every row ground and mode of the table. */
export const BarColumnStates: Story = {
  name: 'Bar Column States',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.65: `TableColumn.bar`. All rows of a column share one scale, taken from the filtered rows of every page. With `diverging` negative numbers run to the start side of a common zero line; the amount keeps its sign, so the tone never says it alone. The amount is real text at the end of the cell and is never cut: in the 120 px column at the end the bar gives way, down to 16 px. Empty cells, text and the footer row have no bar. Sorting works on the number, editing replaces the bar with the input.',
      },
    },
  },
  render: () => {
    const rows = varianceRows('en');
    const [first, second, ...rest] = rows;
    return {
      props: {
        columns: barColumns(),
        narrow: barColumns({ width: '120px', sortable: false }).filter((column) => column.key !== 'actual'),
        rows,
        gaps: [first, { ...second, variance: NaN }, { ...rest[0], variance: undefined, actual: undefined }, { ...rest[1], variance: 'not planned yet' }, rest[2]],
        total: { name: 'Total', actual: 453800, variance: 6600 },
      },
      template: `
        <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px;">
          <lc-table [columns]="columns" [data]="rows" variant="striped" [selectable]="true" idKey="id" currentRowKey="4713" [footerRow]="total" caption="Striped, selectable, current row, total" />
          <lc-table [columns]="columns" [data]="rows" [paginate]="true" [pageSize]="5" [editable]="true" caption="Editable, five rows per page, one scale for all pages" />
          <lc-table [columns]="columns" [data]="gaps" caption="NaN, empty cells and text in the variance" />
          <lc-table [columns]="narrow" [data]="rows.slice(0, 5)" caption="A 120 px column" />
        </div>`,
    };
  },
};

/** Since 3.65: in tree mode every row, open or not, counts for the scale. */
export const BarColumnTree: Story = {
  name: 'Bar Column Tree',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 3.65: a tree with a `bar` column. The scale takes all rows, so opening a row never changes the length of a bar. The numbers of the group rows come from the data; the table adds nothing up.' } },
  },
  render: () => {
    const rows = varianceRows('en').map((row) => ({ ...row, parent: ['4711', '4716', '4717', '4718'].includes(row.id) ? 'site' : 'office' }));
    const group = (id: string, name: string) => {
      const items = rows.filter((row) => row.parent === id);
      const sum = (key: 'actual' | 'variance') => items.reduce((total, row) => total + row[key], 0);
      return { id, parent: '', name, actual: sum('actual'), variance: sum('variance') };
    };
    return {
      props: { columns: barColumns(), data: [group('site', 'On site'), group('office', 'Operations'), ...rows] },
      template: `<lc-table [columns]="columns" [data]="data" idKey="id" parentKey="parent" treeColumn="name" caption="Cost centres by area" />`,
    };
  },
};

interface WorklistRow extends Record<string, unknown> {
  number: string;
  subject: string;
  customer: string;
  priority: string;
  priorityTone: StatusDotTone;
  status: string;
  owner: string;
}

const WORKLIST_ROWS: WorklistRow[] = [
  { number: '#2041', subject: 'Bewässerung läuft nachts zweimal', customer: 'Hotel Morgenbucht', priority: 'Hoch', priorityTone: 'high', status: 'In Arbeit', owner: 'Emil Sandoval' },
  { number: '#2042', subject: 'Wegplatte am Eingang locker', customer: 'Stadtbücherei Talbrück', priority: 'Hoch', priorityTone: 'high', status: 'Offen', owner: 'Jonas Weber' },
  { number: '#2045', subject: 'Hochbeet 3 entwässert nicht', customer: 'Stadtbücherei Talbrück', priority: 'Mittel', priorityTone: 'medium', status: 'In Arbeit', owner: 'Clara Bennett' },
  { number: '#2046', subject: 'Außenleuchte flackert', customer: 'Tannlicht Lichtspiele', priority: 'Mittel', priorityTone: 'medium', status: 'Offen', owner: 'Emil Sandoval' },
  { number: '#2047', subject: 'Wie kommen die Gräser durch den Winter?', customer: 'Rösterei Rotkessel', priority: 'Niedrig', priorityTone: 'neutral', status: 'Offen', owner: 'Clara Bennett' },
  { number: '#2048', subject: 'Pflegetermin verschieben', customer: 'Hotel Morgenbucht', priority: 'Niedrig', priorityTone: 'neutral', status: 'Wartet auf Antwort', owner: 'Ravi Menon' },
];

/** The support tickets of the sample company; „Lösen“ takes the selected ones off the list. */
@Component({
  selector: 'lc-table-worklist-demo',
  imports: [TableComponent, TableCellDirective, TableRowLinkDirective, TableSelectionBarDirective, StatusDotComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" [style.max-width]="maxWidth()">
      <lc-button variant="outline" size="sm" style="display: block; margin-block-end: 12px;" (clicked)="select.set(!select())">{{ select() ? 'Auswahl beenden' : 'Auswählen' }}</lc-button>
      <lc-table
        caption="Supportanfragen"
        idKey="number"
       
        [columns]="columns"
        [data]="rows()"
        [framed]="true"
        [selectable]="true"
        [phoneSelect]="select()"
        selectAllAriaLabel="Alle Anfragen auswählen"
        [selectRowAriaLabel]="rowLabel"
        [selectionLabel]="countLabel"
        selectionSkipLabel="Zu den Aktionen"
      >
        <ng-template lcTableCell="subject" let-row>
          <a lcTableRowLink [href]="'#' + row.number">{{ row.subject }}</a>
        </ng-template>
        <ng-template lcTableCell="priority" let-row>
          <span style="display: inline-flex; align-items: center; gap: 8px;"><lc-status-dot [tone]="row.priorityTone" />{{ row.priority }}</span>
        </ng-template>
        <ng-template lcTableSelectionBar let-rows let-clear="clear">
          <lc-button variant="primary" size="sm" (clicked)="solve(rows, clear)">Lösen</lc-button>
          <lc-button variant="ghost" size="sm" (clicked)="clear()">Auswahl aufheben</lc-button>
        </ng-template>
      </lc-table>
    </div>
  `,
})
class TableWorklistDemoComponent {
  /** The width of the container; the table follows it, not the window. */
  readonly maxWidth = input('none');
  protected readonly select = signal(false);
  protected readonly rows = signal<Record<string, unknown>[]>(WORKLIST_ROWS);
  protected readonly columns: TableColumn[] = [
    { key: 'number', label: 'Nummer', width: '96px', phone: 'meta' },
    { key: 'subject', label: 'Anliegen', phone: 'title' },
    { key: 'customer', label: 'Kunde', hideBelow: 'md', phone: 'meta' },
    { key: 'priority', label: 'Priorität', phone: 'detail' },
    { key: 'status', label: 'Status', phone: 'detail' },
    { key: 'owner', label: 'Zuständig', hideBelow: 'lg' },
  ];
  protected readonly rowLabel = (row: Record<string, unknown>): string => `Anfrage ${row['number']} auswählen`;
  protected readonly countLabel = (count: number): string => (count === 1 ? '1 Anfrage ausgewählt' : `${count} Anfragen ausgewählt`);

  protected solve(rows: Record<string, unknown>[], clear: () => void): void {
    this.rows.update((all) => all.filter((row) => !rows.includes(row)));
    clear();
  }
}

/** Since 4.0: a list to work through, from the desktop to the phone. */
export const WorklistDe: Story = {
  name: 'Worklist De',
  decorators: [moduleMetadata({ imports: [TableWorklistDemoComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `framed` draws the table as a card. "Zuständig" leaves below 900 px of the table\'s own width and "Kunde" below 760 px (`hideBelow`). Below 560 px the rows are a list (`phone`): the title, the details, then the small print; the names of the values stay for screen readers. The link in "Anliegen" (`<a lcTableRowLink>`) covers its row, so a click anywhere opens it and the row is one tab stop. With rows selected, the bar at the lower edge (`lcTableSelectionBar`) holds the actions; "Zu den Aktionen" appears beside a focused checkbox and leads there. On the phone "Auswählen" shows the checkboxes (`phoneSelect`).',
      },
    },
  },
  render: () => ({ template: `<lc-table-worklist-demo />` }),
};

/** Since 4.0: the same table in a narrow column of a wide window. */
export const WorklistInAColumnDe: Story = {
  ...WorklistDe,
  name: 'Worklist In A Column De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Since 4.0: `hideBelow` and `phone` follow the width of the table, not of the window: in a 420 px column it is the list, also on a desktop.',
      },
    },
  },
  render: () => ({ template: `<lc-table-worklist-demo maxWidth="420px" />` }),
};

/** The phone list from right to left. */
export const PhoneListRtl: Story = {
  ...WorklistDe,
  name: 'Phone List Rtl',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The rows of the phone list (`phone`) under `dir="rtl"`: the title, the details and the small print start at the right edge, and "Auswählen" puts the checkboxes there as well. This list is the one phone layout of the table. The styles of an older one, for the class `lc-table-wrapper--stack` that no input ever set, are gone since 4.1.',
      },
    },
  },
  render: () => ({ template: `<div dir="rtl"><lc-table-worklist-demo maxWidth="420px" /></div>` }),
};

const INVOICE_ROWS = [
  { number: 'INV-2026-0408', customer: 'Halmgrund Housing', date: '12 Oct', amount: 38400 },
  { number: 'INV-2026-0409', customer: 'Tannlicht Cinema', date: '19 Oct', amount: 1240.5 },
  { number: 'INV-2026-0410', customer: 'Hotel Morgenbucht', date: '2 Nov', amount: 29400 },
  { number: 'INV-2026-0411', customer: 'Rotkessel Coffee Roasters', date: '9 Nov', amount: 890 },
];

const money = (value: unknown) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(Number(value));

const LONG_WORKLIST: WorklistRow[] = Array.from({ length: 128 }, (_, i) => ({ ...WORKLIST_ROWS[i % WORKLIST_ROWS.length], number: `#${2041 + i}` }));

/** Since 4.0: a long list that goes on while the reader scrolls. */
export const LoadOnScrollDe: Story = {
  name: 'Load On Scroll De',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: `loadOnScroll` shows the first `pageSize` rows and adds the next ones when the end of the list comes within 600 px of the visible area. The text below says how many of all rows are there and is announced politely; "Weitere laden" does the same by hand and moves the focus to the first new row. `aria-rowcount` names the full length from the start. Sorting starts over. Bind `[(visibleRows)]` to open the list at the same length after a detail page.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'number', label: 'Nummer', width: '96px', sortable: true, phone: 'meta' },
        { key: 'subject', label: 'Anliegen', sortable: true, phone: 'title' },
        { key: 'customer', label: 'Kunde', hideBelow: 'md', phone: 'meta' },
        { key: 'status', label: 'Status', phone: 'detail' },
      ] satisfies TableColumn[],
      data: LONG_WORKLIST,
      label: (visible: number, total: number) => `${visible} von ${total} Anfragen`,
    },
    template: `<div lang="de"><lc-table caption="Supportanfragen" idKey="number" [columns]="columns" [data]="data" [framed]="true" [loadOnScroll]="true" [pageSize]="25" [visibleRowsLabel]="label" loadMoreLabel="Weitere laden" sortedAscendingLabel="aufsteigend sortiert" sortedDescendingLabel="absteigend sortiert" /></div>`,
  }),
};

/** Since 4.0: no card in a card. The table leaves its frame out and uses the width of the card. */
export const InCard: Story = {
  name: 'In a card',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: in an `lc-card`, `lc-drawer`, `lc-modal` or `lc-popover` the table has no frame of its own. Directly in the body its rows run from edge to edge and the text lines up with the title; the sum row or the pagination ends in the corners of the card. A card without a title is only the table. In an element of your own inside the card the cells keep their padding; `--lc-table-edge-padding` sets it (since 4.1, see *Edge Padding De*). If that element is only there for the distance, set `--lc-card-body-gap` on the card instead (since 4.1).',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'number', label: 'Invoice', sortable: true, phone: 'title' },
        { key: 'customer', label: 'Customer', sortable: true, hideBelow: 'sm', phone: 'meta' },
        { key: 'date', label: 'Date', hideBelow: 'md', phone: 'meta' },
        { key: 'amount', label: 'Amount', align: 'end', sortable: true, formatter: money, phone: 'detail' },
      ],
      invoices: INVOICE_ROWS,
      sum: { number: 'Total', amount: INVOICE_ROWS.reduce((sum, row) => sum + row.amount, 0) },
    },
    template: `
      <div style="display: grid; gap: 14px;">
        <lc-card title="Open invoices" variant="outlined">
          <lc-table idKey="number" [columns]="columns" [data]="invoices" [footerRow]="sum" caption="Open invoices" [showCaption]="false" />
        </lc-card>
        <lc-card variant="outlined">
          <lc-table idKey="number" [columns]="columns" [data]="invoices" [selectable]="true" [paginate]="true" [pageSize]="3" pageSizeLabel="rows" caption="Invoices of 2026" />
        </lc-card>
      </div>
    `,
  }),
};

/** Since 4.0: a row link in a tree. Only the leaves carry the link; a group row has none and still toggles by its chevron and selects by a click. */
export const TreeRowLinks: Story = {
  name: 'Tree row links (some rows)',
  parameters: {
    lang: 'de',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: `<a lcTableRowLink>` in a tree. The leaves link to their item and the group rows have no link: a click on a leaf opens it, a click on a group toggles it (`rowClick` fires for both), and the focus of a group row is its row itself.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'status', label: 'Status' },
        { key: 'value', label: 'Value', align: 'end' },
      ],
      data: [
        { id: 'group-1', parentId: '', kind: 'group', name: 'Farnholm Nord', status: 'Aktiv', value: '—' },
        { id: 'item-1', parentId: 'group-1', kind: 'item', name: 'Lieferschein 2026-11', status: 'Offen', value: '42' },
        { id: 'item-2', parentId: 'group-1', kind: 'item', name: 'Lieferschein 2026-12', status: 'Erledigt', value: '17' },
        { id: 'group-2', parentId: '', kind: 'group', name: 'Farnholm Süd', status: 'Aktiv', value: '—' },
        { id: 'item-3', parentId: 'group-2', kind: 'item', name: 'Angebot Gründach', status: 'Offen', value: '8' },
      ],
    },
    template: `
      <lc-table
        [columns]="columns"
        [data]="data"
        idKey="id"
        parentKey="parentId"
        treeColumn="name"
        variant="bordered"
        [hoverable]="true"
        [clickable]="true"
      >
        <ng-template lcTableCell="name" let-row>
          @if (row.kind === 'item') {
            <a lcTableRowLink [href]="'#' + row.id">{{ row.name }}</a>
          } @else {
            <span>{{ row.name }}</span>
          }
        </ng-template>
      </lc-table>
    `,
  }),
};

/** Since 4.2: every name is a link, 4 px from the button that opens its row. */
export const TreeLinkNamesDe: Story = {
  name: 'Tree Link Names De',
  args: { size: 'md', defaultExpanded: true },
  argTypes: {
    defaultExpanded: { control: 'boolean', description: 'Every group starts open', table: { defaultValue: { summary: 'true' } } },
  },
  parameters: {
    controls: { include: ['size', 'defaultExpanded'] },
    docs: {
      description: {
        story:
          'Since 4.2: names that are links (`lcTableCell`) in the tree column. The content of a row begins 4 px after the button that opens it, so the button (20 px) and the link have the distance that WCAG 2.5.8 asks for between two small targets. Every row has it, also one without a button, so the names of one level stand in line. On touch the button takes 44 px, and the link stays above it.',
      },
    },
  },
  render: (args) => ({
    props: {
      size: args.size,
      defaultExpanded: args.defaultExpanded,
      columns: [
        { key: 'name', label: 'Projekt und Aufgabe' },
        { key: 'status', label: 'Status' },
      ],
      data: [
        { id: 'morgenbucht', parentId: '', name: 'Dachgarten Morgenbucht', status: 'In Umsetzung' },
        { id: 'beete', parentId: 'morgenbucht', name: 'Hochbeete bestellen', status: 'In Arbeit' },
        { id: 'licht', parentId: 'morgenbucht', name: 'Beleuchtung auswählen', status: 'Offen' },
        { id: 'leuchten', parentId: 'licht', name: 'Leuchten vor Ort auswählen', status: 'Offen' },
        { id: 'ostkai', parentId: '', name: 'Innenhof Ostkai', status: 'In Planung' },
        { id: 'wasser', parentId: 'ostkai', name: 'Bewässerung planen', status: 'In Prüfung' },
        { id: 'talbrueck', parentId: '', name: 'Lesegarten Talbrück', status: 'Abgeschlossen' },
      ],
    },
    template: `
      <div lang="de">
        <lc-table
          [columns]="columns"
          [data]="data"
          idKey="id"
          parentKey="parentId"
          treeColumn="name"
          [size]="size"
          [defaultExpanded]="defaultExpanded"
          caption="Projekte und ihre Aufgaben"
          expandRowAriaLabel="Aufklappen:"
          collapseRowAriaLabel="Einklappen:"
        >
          <ng-template lcTableCell="name" let-row>
            <a [href]="'#' + row.id" style="display: inline-flex; align-items: center; min-height: var(--lc-control-height-sm); color: inherit; text-decoration: underline;">{{ row.name }}</a>
          </ng-template>
        </lc-table>
      </div>
    `,
  }),
};

/** Since 4.0: long German values in a 360 px column; the phone list shows the names beside each value. */
export const PhoneDe: Story = {
  name: 'Phone De (long values)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: long German values at 360 px. Below 560 px the rows are a list (`phone`): the title, the details, then the small print; the link covers its row.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { key: 'subject', label: 'Anliegen', phone: 'title' },
        { key: 'owner', label: 'Zuständigkeit', phone: 'detail' },
        { key: 'amount', label: 'Betrag', phone: 'detail', align: 'end' },
        { key: 'note', label: 'Hinweis', phone: 'meta' },
      ],
      data: [
        {
          id: 'r1',
          subject: 'Vermittlungsprämie für die Zusatzversicherung im Bestand der Nordregion',
          owner: 'Abteilung Vertrieb Nord und Kundenbetreuung Gründach',
          amount: '1.240,00 €',
          note: 'Die Prüfung dauert bis zum Ende des Quartals, danach folgt die Auszahlung.',
        },
        {
          id: 'r2',
          subject: 'Kündigungsfrist prüfen',
          owner: 'Verwaltung',
          amount: '—',
          note: 'Keine Änderung nötig.',
        },
      ],
    },
    template: `
      <div lang="de" style="max-width: 360px;">
        <lc-table [columns]="columns" [data]="data" [framed]="true">
          <ng-template lcTableCell="subject" let-row>
            <a lcTableRowLink [href]="'#' + row.id">{{ row.subject }}</a>
          </ng-template>
        </lc-table>
      </div>
    `,
  }),
};

/** The projects of the sample company, for a table at the edge of a card. */
const EDGE_TEXTS = {
  en: {
    dir: 'ltr',
    locale: 'en-GB',
    title: 'Projects 2026',
    count: '5 projects',
    total: 'Total',
    columns: ['Project', 'Lead', 'Budget'],
    names: ['Morgenbucht roof garden', 'Ostkai courtyard', 'Talbrück reading garden', 'Halmgrund green roof', 'Rotkessel terrace'],
    leads: ['Ben Ito', 'Aylin Demir', 'Jonas Weber', 'Jonas Weber', 'Aylin Demir'],
  },
  de: {
    dir: 'ltr',
    locale: 'de-DE',
    title: 'Projekte 2026',
    count: '5 Projekte',
    total: 'Summe',
    columns: ['Projekt', 'Verantwortlich', 'Budget'],
    names: ['Dachgarten Morgenbucht', 'Innenhof Ostkai', 'Lesegarten Talbrück', 'Gründach Halmgrund', 'Terrasse Rotkessel'],
    leads: ['Ben Ito', 'Aylin Demir', 'Jonas Weber', 'Jonas Weber', 'Aylin Demir'],
  },
  ar: {
    dir: 'rtl',
    locale: 'ar-EG-u-nu-latn',
    title: 'مشاريع 2026',
    count: '5 مشاريع',
    total: 'المجموع',
    columns: ['المشروع', 'المسؤول', 'الميزانية'],
    names: ['حديقة السطح', 'الفناء الأخضر', 'حديقة القراءة', 'السطح الأخضر', 'الشرفة'],
    leads: ['بن إيتو', 'أيلين دمير', 'يوناس فيبر', 'يوناس فيبر', 'أيلين دمير'],
  },
};

const EDGE_BUDGETS = [84000, 46500, 31200, 128000, 18900];

const edgeProps = (lang: 'en' | 'de' | 'ar') => {
  const texts = EDGE_TEXTS[lang];
  const amount = new Intl.NumberFormat(texts.locale, { style: 'currency', currency: 'EUR' });
  return {
    texts,
    columns: [
      { key: 'name', label: texts.columns[0], phone: 'title' },
      { key: 'lead', label: texts.columns[1], phone: 'detail' },
      { key: 'budget', label: texts.columns[2], align: 'end', phone: 'detail', formatter: (value) => amount.format(Number(value)) },
    ] satisfies TableColumn[],
    data: texts.names.map((name, i) => ({ id: String(i + 1), name, lead: texts.leads[i], budget: EDGE_BUDGETS[i] })),
    sum: { name: texts.total, budget: EDGE_BUDGETS.reduce((sum, budget) => sum + budget, 0) },
  };
};

/** A card without padding: a head of the app, then the table in an element of its own. */
const edgeCard = (attributes = '') => `
  <lc-card variant="outlined" padding="none" style="--lc-table-edge-padding: var(--lc-card-padding);">
    <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px var(--lc-gap); padding: var(--lc-card-padding);">
      <h3 style="margin: 0; font-size: var(--lc-heading); font-weight: 600; line-height: 1.3;">{{ texts.title }}</h3>
      <span style="font-size: var(--lc-text-sm); color: var(--lc-ink-2);">{{ texts.count }}</span>
    </div>
    <div>
      <lc-table ${attributes} idKey="id" rowHeaderKey="name" [caption]="texts.title" [showCaption]="false" [columns]="columns" [data]="data" [footerRow]="sum" />
    </div>
  </lc-card>`;

/** Since 4.1: the text of the table lines up with the head of the card around it. */
export const EdgePaddingDe: Story = {
  name: 'Edge Padding De',
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: a card with `padding="none"` holds a head of the app and, in an element of its own, the table. `--lc-table-edge-padding: var(--lc-card-padding)` on the card puts the first and the last cell, the head and the sum row on the line of the text above, in both densities and in the phone list. Without it the cells keep `--lc-cell-padding`.',
      },
    },
  },
  render: () => ({ props: edgeProps('de'), template: `<div lang="de">${edgeCard()}</div>` }),
};

/** Since 4.1: the same from right to left. */
export const EdgePaddingRtl: Story = {
  ...EdgePaddingDe,
  name: 'Edge Padding Rtl',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 4.1: `--lc-table-edge-padding` under `dir="rtl"`: the first cell at the right edge, the last one at the left, both on the line of the head of the card.' } },
  },
  render: () => ({ props: edgeProps('ar'), template: `<div lang="ar" dir="rtl">${edgeCard()}</div>` }),
};

/** Since 4.1: a compact table at the edge of a card. */
export const CompactAtTheEdge: Story = {
  ...EdgePaddingDe,
  name: 'Compact At The Edge',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `size="sm"` with `--lc-table-edge-padding: var(--lc-card-padding)`: rows of 34 px (48 px roomy, 44 px to touch), the head as low as the rows and in their size, and the text on the line of the card\'s head. Beside it the same table directly in a card with a `title`: it needs no hook.',
      },
    },
  },
  render: () => ({
    props: edgeProps('en'),
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); align-items: start; gap: var(--lc-gap);">
        ${edgeCard('size="sm"')}
        <div>
          <lc-card variant="outlined" [title]="texts.title">
            <lc-table size="sm" idKey="id" rowHeaderKey="name" [caption]="texts.title" [showCaption]="false" [columns]="columns" [data]="data" [footerRow]="sum" />
          </lc-card>
        </div>
      </div>`,
  }),
};

/** Since 4.2: the sum row follows `size`. */
export const FooterRowSizesDe: Story = {
  name: 'Footer Row Sizes De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: the `footerRow` follows `size`, 4 px higher than a row: 38 px for `sm`, 46 px for `md` and 60 px for `lg` with a mouse; 52, 60 and 74 px roomy; 48, 52 and 66 px to touch. Before, it had 46 px in every size, so it was lower than the rows of `lg`. In the phone list it is as high as its lines, and the sum has the size of the details above it (15 px, also with `size="sm"`).',
      },
    },
  },
  render: () => ({
    props: { ...edgeProps('de'), sizes: ['sm', 'md', 'lg'] },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px;">
        @for (size of sizes; track size) {
          <lc-table [size]="size" idKey="id" rowHeaderKey="name" [caption]="texts.title + ', ' + size" [framed]="true" [columns]="columns" [data]="data" [footerRow]="sum" />
        }
      </div>`,
  }),
};

/** Since 4.2: `TableColumn.nowrap`, for values that are read as one piece. */
export const NowrapColumnsDe: StoryObj<TableComponent & { nowrap: boolean }> = {
  name: 'Nowrap Columns De',
  args: { nowrap: true },
  argTypes: {
    nowrap: {
      control: 'boolean',
      description: '`TableColumn.nowrap` of the columns "Rechnung", "Fällig am" and "Betrag" (since 4.2): their cells stay on one line, the sum included',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  parameters: {
    controls: { include: ['nowrap'] },
    docs: {
      description: {
        story:
          'Since 4.2: `nowrap: true` on a column keeps its cells on one line, and the column is at least as wide as its widest cell. In this narrow table the number, the date and the amount stay whole, and the customer takes a second line instead. Switch `nowrap` off to compare: the number and the date break. On a phone the table is wider than its place and scrolls; in the phone list (`phone`) a value goes on wrapping. A `cellClass` or `cellStyle` with its own `white-space` wins.',
      },
    },
  },
  render: (args) => ({
    props: {
      columns: [
        { key: 'number', label: 'Rechnung', nowrap: args.nowrap },
        { key: 'customer', label: 'Kunde' },
        { key: 'due', label: 'Fällig am', nowrap: args.nowrap },
        { key: 'amount', label: 'Betrag', align: 'end', nowrap: args.nowrap, formatter: (value) => deEuro.format(Number(value)) },
      ] satisfies TableColumn[],
      data: [
        { number: 'RE-2026-0408', customer: 'Wohnbau Halmgrund', due: '11. Nov. 2026', amount: 38400 },
        { number: 'RE-2026-0409', customer: 'Tannlicht Lichtspiele', due: '18. Nov. 2026', amount: 1240.5 },
        { number: 'RE-2026-0410', customer: 'Hotel Morgenbucht', due: '2. Dez. 2026', amount: 29400 },
        { number: 'RE-2026-0411', customer: 'Rösterei Rotkessel', due: '9. Dez. 2026', amount: 890 },
      ],
      sum: { number: 'Summe', amount: 69930.5 },
    },
    template: `
      <div lang="de" style="max-width: 27rem;">
        <lc-table caption="Offene Rechnungen" idKey="number" rowHeaderKey="number" [framed]="true" [columns]="columns" [data]="data" [footerRow]="sum" />
      </div>`,
  }),
};

/** Since 4.1: `focusRow()` on a row that isn't clickable. */
export const FocusAPlainRow: Story = {
  name: 'Focus A Plain Row',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `focusRow(rowId)` in a table whose rows aren\'t clickable, for example to show the task that was just saved. The row takes `tabindex="-1"`: it holds the focus and its ring, also after a click on the button, and it is no tab stop. Tab goes on to the link below, Shift+Tab back to the button.',
      },
    },
  },
  render: () => ({
    props: { columns: taskColumns.map((column) => ({ ...column, sortable: false })), data: taskRows },
    template: `
      <div style="display: grid; gap: var(--lc-gap); max-width: 46rem;">
        <div>
          <lc-button variant="outline" (clicked)="tasks.focusRow('3')">Show the saved task</lc-button>
        </div>
        <lc-table #tasks caption="Tasks" idKey="id" rowHeaderKey="name" [columns]="columns" [data]="data" />
        <a href="#all-tasks" style="justify-self: start; display: inline-flex; align-items: center; min-height: 44px; color: var(--lc-mark); text-decoration: underline;">All tasks of the project</a>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Show the saved task' }));
    const row = canvas.getByRole('rowheader', { name: 'Choose the lighting' }).closest('tr') as HTMLElement;
    await expect(row).toHaveFocus();
    await expect(row.matches(':focus-visible')).toBe(true);
  },
};

const deDay = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const deDate = (value: unknown): string => (value ? deDay.format(new Date(String(value))) : '–');

/** Seven columns of a cost centre, German. */
const centreColumns = (): TableColumn[] => [
  { key: 'name', label: 'Kostenstelle', sticky: 'start' },
  { key: 'budget', label: 'Budget', align: 'end', formatter: wholeEuro('de-DE') },
  { key: 'actual', label: 'Ist', align: 'end', formatter: wholeEuro('de-DE') },
  { key: 'forecast', label: 'Prognose', align: 'end', formatter: wholeEuro('de-DE') },
  { key: 'variance', label: 'Abweichung', align: 'end', formatter: wholeEuro('de-DE', true) },
  { key: 'end', label: 'Vertrag bis', nowrap: true, formatter: deDate },
  { key: 'notice', label: 'Kündigung bis', nowrap: true, formatter: deDate },
];

/** Since 4.1: the cells that name their row. */
export const RowHeaderDe: Story = {
  name: 'Row Header De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `rowHeaderKey="name"` makes the cells of „Kostenstelle“ the row headers (`<th scope="row">`): a screen reader says „Gartenpflege“ with every number of the row. They look like the other cells. First as the second column, then as the sticky first one (scroll it sideways), and last in the phone list, where the table names the role itself (`rowheader`). In a tree the tree column is the usual one.',
      },
    },
  },
  render: () => ({
    props: {
      plain: [
        { key: 'id', label: 'Nr.', width: '80px' },
        ...centreColumns().slice(0, 4).map((column) => ({ ...column, sticky: undefined })),
      ] satisfies TableColumn[],
      wide: centreColumns(),
      phone: [
        { key: 'name', label: 'Kostenstelle', phone: 'title' },
        { key: 'actual', label: 'Ist', align: 'end', phone: 'detail', formatter: wholeEuro('de-DE') },
        { key: 'budget', label: 'Budget', align: 'end', phone: 'meta', formatter: wholeEuro('de-DE') },
      ] satisfies TableColumn[],
      data: varianceRows('de').slice(0, 4),
    },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 32px;">
        <lc-table caption="Kostenstellen 2026" idKey="id" rowHeaderKey="name" [columns]="plain" [data]="data" />
        <div style="max-width: 34rem;">
          <lc-table caption="Budget und Vertrag je Kostenstelle" idKey="id" rowHeaderKey="name" [columns]="wide" [data]="data" />
        </div>
        <div style="max-width: 360px;">
          <lc-table caption="Ausgaben je Kostenstelle" idKey="id" rowHeaderKey="name" [columns]="phone" [data]="data" />
        </div>
      </div>`,
  }),
};

/** Since 4.2: the numbers of a phone list below one another, whatever stands beside them. */
export const PhoneAmountsDe: Story = {
  name: 'Phone Amounts De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: below 560 px a number (`align: \'end\'`) after another `detail` ends on the edge of the row, and the sum of `footerRow` stands right below. Here „Abweichung“ is such a column, with a `bar`: the bars, their zero lines and the amounts stand below one another, whatever the length of „Ist“ before them. A template that renders nothing for the sum row („Kündigung bis“) leaves no gap behind the sum.',
      },
    },
  },
  render: () => {
    const data = varianceRows('de').slice(0, 6);
    const sum = (key: 'budget' | 'actual' | 'variance') => data.reduce((total, row) => total + row[key], 0);
    return {
      props: {
        columns: [
          { key: 'name', label: 'Kostenstelle', phone: 'title' },
          { key: 'actual', label: 'Ist', align: 'end', phone: 'detail' },
          { key: 'variance', label: 'Abweichung', align: 'end', width: '200px', phone: 'detail', bar: { diverging: true, tone: varianceTone, formatValue: wholeEuro('de-DE', true) } },
          { key: 'notice', label: 'Kündigung bis', align: 'end', phone: 'meta' },
        ] satisfies TableColumn[],
        data,
        total: { name: 'Summe', budget: sum('budget'), actual: sum('actual'), variance: sum('variance') },
        euro: wholeEuro('de-DE'),
        day: deDate,
      },
      template: `
        <div lang="de">
          <lc-table caption="Ist und Abweichung je Kostenstelle, 2026" idKey="id" rowHeaderKey="name" [columns]="columns" [data]="data" [footerRow]="total">
            <ng-template lcTableCell="actual" let-row>
              <span style="display: grid;"><span>{{ euro(row.actual) }}</span><span style="font-size: var(--lc-text-sm); font-weight: var(--lc-font-weight-normal); color: var(--lc-ink-2);">von {{ euro(row.budget) }}</span></span>
            </ng-template>
            <ng-template lcTableCell="notice" let-row>
              @if (row.notice) {
                <span>Kündigung bis {{ day(row.notice) }}</span>
              }
            </ng-template>
          </lc-table>
        </div>`,
    };
  },
};

/** Since 4.1: a table that scrolls takes the keys. */
export const ScrollRegionDe: Story = {
  name: 'Scroll Region De',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: where the first table is wider than its place, for example at 360 px, Tab stops at it, a screen reader says the `caption` as its name (or `regionLabel`), and the arrow keys scroll it to the last column. The ring stands around the whole table, above the sticky column. At 1280 px it fits and is no stop. The second table always fits: none either. Both stand in a plain CSS grid (`display: grid`): the wide table doesn\'t stretch it, so the page keeps its width. Since 4.2 the caption of the wide table stays in view while it scrolls, and one longer than the visible part takes a second line.',
      },
    },
  },
  render: () => ({
    props: {
      wide: centreColumns(),
      small: [
        { key: 'id', label: 'Nr.' },
        { key: 'actual', label: 'Ist', align: 'end', formatter: wholeEuro('de-DE') },
      ] satisfies TableColumn[],
      data: varianceRows('de').slice(0, 5),
    },
    template: `
      <div lang="de" style="display: grid; gap: 32px;">
        <lc-table caption="Budget und Vertrag je Kostenstelle, 2026" idKey="id" rowHeaderKey="name" [columns]="wide" [data]="data" />
        <div style="max-width: 24rem;">
          <lc-table caption="Ist je Kostenstelle" idKey="id" rowHeaderKey="id" [columns]="small" [data]="data" />
        </div>
      </div>`,
  }),
};

// A caption that is wider than the columns, in a box as wide as its content.
const captionInABox = `
    <div [attr.lang]="lang" style="display: inline-block; max-inline-size: 100%">
      <lc-table style="min-inline-size: 16rem" [caption]="caption" [columns]="columns" [data]="data" />
    </div>`;

/** A box as wide as its content: the least width on the table keeps the word of the caption whole. */
export const CaptionInANarrowBox: Story = {
  name: 'Caption In A Narrow Box',
  parameters: {
    docs: {
      description: {
        story:
          'The caption never widens the table. In a box that is only as wide as its content (`inline-block`, `width: fit-content`, a column of `auto`) ' +
          'one long word over two short columns would break. `style="min-inline-size: 16rem"` on `lc-table` keeps it on one line.',
      },
    },
  },
  render: () => ({
    props: {
      lang: 'en',
      caption: 'Subcontractors',
      columns: [
        { key: 'bed', label: 'Bed' },
        { key: 'crew', label: 'Crew', align: 'end' },
      ] satisfies TableColumn[],
      data: [
        { id: '1', bed: 'A', crew: 4 },
        { id: '2', bed: 'B', crew: 2 },
        { id: '3', bed: 'C', crew: 3 },
      ],
    },
    template: captionInABox,
  }),
};

/** The same in German. */
export const CaptionInANarrowBoxDe: Story = {
  ...CaptionInANarrowBox,
  name: 'Caption In A Narrow Box De',
  render: () => ({
    props: {
      lang: 'de',
      caption: 'Bewässerungsabschnitte',
      columns: [
        { key: 'bed', label: 'Beet' },
        { key: 'days', label: 'Tage', align: 'end' },
      ] satisfies TableColumn[],
      data: [
        { id: '1', bed: 'A', days: 4 },
        { id: '2', bed: 'B', days: 2 },
        { id: '3', bed: 'C', days: 3 },
      ],
    },
    template: captionInABox,
  }),
};
