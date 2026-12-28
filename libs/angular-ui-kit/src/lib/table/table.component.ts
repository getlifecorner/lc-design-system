import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  input,
  model,
  output,
  computed,
  signal,
  untracked,
  linkedSignal,
  viewChild,
  viewChildren,
  afterRenderEffect,
  afterNextRender,
  inject,
  Injector,
  type AfterRenderRef,
  ContentChildren,
  contentChild,
  contentChildren,
  QueryList,
} from '@angular/core';
import { NgStyle, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { TableCellDirective } from './table-cell.directive';
import { TableHeadDirective } from './table-head.directive';
import { TableSelectionBarDirective } from './table-selection-bar.directive';
import { ariaSortOf, nextSortDirection } from './sort-state';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';
import { ButtonComponent, type ButtonSize, type ButtonTone, type ButtonVariant } from '@lifecorner/angular-ui-kit/button';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHEVRON_RIGHT } from '@lifecorner/angular-ui-kit/icons';
import { type ChartTone, percentOf } from '@lifecorner/angular-ui-kit/internal/chart';
import { onSurface } from '@lifecorner/angular-ui-kit/internal/surface';

type TableCellClass = string | ((
  value: unknown,
  row: Record<string, unknown>,
  column: TableColumn,
  rowIndex: number
) => string);

type TableCellStyle = Record<string, string> | ((
  value: unknown,
  row: Record<string, unknown>,
  column: TableColumn,
  rowIndex: number
) => Record<string, string>);

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  editable?: boolean;
  width?: string;
  /** Optional CSS class(es) applied to both th and td cells */
  cssClass?: string;
  /**
   * Optional CSS class(es) for td cells only (string or resolver callback).
   * Since 3.19 a class colour or font size wins over the kit's cell defaults;
   * `cellStyle` still wins over the class.
   */
  cellClass?: TableCellClass;
  /** Optional inline styles for td cells only (object or resolver callback) */
  cellStyle?: TableCellStyle;
  /** Optional tooltip shown on hover over the column header */
  tooltip?: string;
  /** Optional formatter for cell output when no custom template is used */
  formatter?: (
    value: unknown,
    row: Record<string, unknown>,
    column: TableColumn,
    rowIndex: number
  ) => unknown;
  /** Input type for inline editing (default: text) */
  editType?: 'text' | 'number' | 'select';
  /** Options for select edit type */
  editOptions?: string[];
  /**
   * Horizontal alignment of the column's header and cells. `end` aligns both at
   * the end edge (right in LTR) and sets `font-variant-numeric: tabular-nums`,
   * for amounts, counts and percentages. A sort arrow then sits before the
   * label, so the label stays flush with the figures. Adds
   * `lc-table__cell--end` to the `th` and every `td`. It wins over a
   * `cellClass` that sets `text-align`; use `cellStyle` to override it. A
   * custom `lcTableCell` template inherits the alignment, but a flex or block
   * child needs its own `justify-content: flex-end`. (since 3.17)
   * @default 'start'
   */
  align?: TableColumnAlign;
  /**
   * Keeps this column at the start edge while the table scrolls sideways
   * (since 3.65). Works on the first column of a table with `responsive`; the
   * selection column stays with it. Keep the column narrow: above 60 % of the
   * table's visible width it scrolls with the others.
   * @default undefined
   */
  sticky?: 'start';
  /**
   * Draws a bar beside the column's number (since 3.65): `true`, or a
   * {@link TableColumnBar} with a tone, a common zero line for negative numbers
   * or its own number format. All rows share one scale, taken from the filtered
   * rows of every page (a tree: all rows), so paging never rescales it. The
   * amount stays real text at the end of the cell and is never cut: the bar
   * gives way, down to 16 px. Give the column a `width` for longer bars.
   * Empty cells, text and the `footerRow` have no bar, sorting works on the
   * number, and an `lcTableCell` template for the column wins.
   * @default undefined
   */
  bar?: boolean | TableColumnBar;
  /**
   * Hides the column while the table itself is narrower than 560 (`sm`), 760
   * (`md`) or 900 px (`lg`) (since 4.0). It is the table's width that counts,
   * not the window's, so an open side panel hides it too.
   *
   * A table with `hideBelow` or `phone` takes its width from its place, not
   * from its content: in a box that shrinks to its content (`fit-content`, a
   * flex item without `flex: 1`, an `auto` track) it is 96 px wide and scrolls,
   * so give that box a width.
   * @default undefined
   */
  hideBelow?: TableColumnHideBelow;
  /**
   * The column's place in the phone list (since 4.0). As soon as one column has
   * a `phone` place, the table turns into a list below 560 px of its own width:
   * no head, and per row the `title` (16 px, up to two lines), a line with the
   * `detail` columns and a small line with the `meta` columns, joined by dots.
   * A number (`align: 'end'`) after another `detail` ends on the edge of the
   * row, above the sum of `footerRow` (since 4.2); of several, the last one.
   * `hidden`, or no place at all, leaves the column out.
   * @default undefined
   */
  phone?: TableColumnPhone;
  /**
   * Hides the label in the head of the column (since 4.1), for a column that
   * holds only a button, a link or an icon. The label stays the name of the
   * column for screen readers, in the head and in the phone list. A `sortable`
   * column shows its arrow, and `↕` while it isn't sorted. Give the column a
   * `width`: the head no longer widens it.
   *
   * With `filterable` on the table the filter field under the head still shows the
   * label in its placeholder („Filter Attachment“): set `filterable: false` on the
   * column. A `th[lcSortableHead]` of your own has no such option: its label is the
   * text you put into it.
   * @default false
   */
  labelHidden?: boolean;
  /**
   * Keeps every cell of the column on one line, the `footerRow` included
   * (since 4.2): the column is at least as wide as its widest cell, for a
   * state, a date or an amount in a narrow table. The columns without it give
   * way, and a table that gets wider than its place scrolls. The label in the
   * head may still wrap. A `cellClass` or `cellStyle` with its own
   * `white-space` wins. In the phone list a value goes on wrapping.
   * @default false
   */
  nowrap?: boolean;
}

/** The table width below which a column is hidden: 560, 760 or 900 px (since 4.0). */
export type TableColumnHideBelow = 'sm' | 'md' | 'lg';

/** A column's place in a row of the phone list (since 4.0). */
export type TableColumnPhone = 'title' | 'detail' | 'meta' | 'hidden';

/**
 * Tone of a table bar: `'neutral'`, `'primary'`, `'success'`,
 * `'warning'`, `'danger'` or `'info'`.
 */
export type TableBarTone = ChartTone;

/** The bar of a number column, see `TableColumn.bar` (since 3.65). */
export interface TableColumnBar {
  /**
   * Tone of the bar, or a function of the row, for example a warning tone above
   * budget. The amount and its sign carry the meaning, never the tone alone.
   * @default 'primary'
   */
  tone?: TableBarTone | ((row: Record<string, unknown>, value: number) => TableBarTone);
  /**
   * Negative numbers run to the start side of a zero line that stands at the
   * same place in every row. Without it they draw no bar, and zero is the start
   * edge.
   * @default false
   */
  diverging?: boolean;
  /**
   * Text of the amount, also in the `footerRow`. Unset: the cell's text (the
   * column's `formatter`, else the number).
   * @default undefined
   */
  formatValue?: (value: number, row: Record<string, unknown>) => string;
  /**
   * Since 4.0: the `footerRow` draws the bar too, on the same scale and zero
   * line as the rows. A total beyond the scale runs to the end of the track
   * with a marked edge; the rows keep their lengths and the amount stays text.
   * @default false
   */
  footer?: boolean;
}

/** Horizontal alignment of a table column (since 3.17). */
export type TableColumnAlign = 'start' | 'end';

/**
 * A row-level action rendered in the table's actions column (e.g. Freigeben, Ablehnen).
 * Action button clicks never trigger the row's `rowClick` output.
 */
export interface TableAction {
  /** Unique identifier emitted with the {@link ActionClickEvent} */
  id: string;
  /** Visible button label (omit for icon-only buttons when an `icon` is set) */
  label?: string;
  /** Optional icon name rendered before the label */
  icon?: string;
  /** Button variant (default: 'ghost') */
  variant?: ButtonVariant;
  /** Tone of the button, `'danger'` for an action that destroys something. */
  tone?: ButtonTone;
  /**
   * Size of the action's `lc-button` (since 3.37): `xs` 24 px, `sm` 32 px, `lg` 44 px high.
   * On a touch device every size is at least 44 px high; the icon stays 20 px.
   *
   * @default 'xs'
   */
  size?: ButtonSize;
  /** Optional tooltip / aria-label, useful for icon-only actions */
  tooltip?: string;
  /**
   * Accessible name of the action's button (since 3.36): a string, or a
   * function of the row, so each row's button names its object (`(row) =>
   * 'Herkunft von ' + row.name` → „Herkunft von Demo Netz“) while the visible
   * label, icon and look stay the same. Wins over `tooltip`, `label` and `key`;
   * an empty result falls back to them. Keep the visible label in it
   * (WCAG 2.5.3).
   */
  ariaLabel?: string | ((row: Record<string, unknown>, rowIndex: number) => string);
  /** Hide this action for specific rows */
  hidden?: (row: Record<string, unknown>, rowIndex: number) => boolean;
  /** Disable this action for specific rows */
  disabled?: (row: Record<string, unknown>, rowIndex: number) => boolean;
  /**
   * Busy state of this action's button (since 3.58): `true`, or a function of
   * the row like `disabled`. The button shows the kit spinner in place of its
   * icon and label and keeps its width; it stays in the Tab order with
   * `aria-disabled="true"` and `aria-busy="true"` (a focused button keeps the
   * focus, also when a dialog returns it) and ignores click, Enter and Space:
   * no `actionClick`, no `rowClick`. Its name stays `ariaLabel`. The table
   * announces nothing; announce the run in your own live region. A function
   * that reads signals updates by itself; set `idKey` so a row keeps its button
   * (and the focus) when `data` gets new objects. `hidden` wins over it; if
   * `disabled` is true too,
   * the native `disabled` wins and the button leaves the Tab order.
   *
   * @default false
   */
  loading?: boolean | ((row: Record<string, unknown>, rowIndex: number) => boolean);
}

export type TableActionsAlign = 'start' | 'center' | 'end';

export interface ActionClickEvent {
  action: string;
  row: Record<string, unknown>;
  rowIndex: number;
}

export interface SortEvent {
  column: string;
  direction: 'asc' | 'desc';
}

/** Direction of a sorted column (since 3.45; `th[lcSortableHead]`'s `sortDirection`). */
export type TableSortDirection = 'asc' | 'desc';

export interface CellEditEvent {
  row: Record<string, unknown>;
  column: string;
  oldValue: unknown;
  newValue: unknown;
  /** Index of `row` in the `data` input (not its position on screen). */
  rowIndex: number;
}

export interface SelectionChangeEvent {
  selected: Record<string, unknown>[];
  allSelected: boolean;
}

/** Emitted when a parent (group) row is expanded or collapsed in tree mode. */
export interface RowToggleEvent {
  id: string;
  expanded: boolean;
  row: Record<string, unknown>;
}

/**
 * Configuration that enables hierarchical (tree / grouped) rows. Mirrors the
 * discrete `idKey` / `parentKey` / `treeColumn` inputs and is exported for
 * consumers that prefer to pass a single config object around.
 */
export interface TableTreeConfig {
  idKey: string;
  parentKey: string;
  treeColumn?: string;
}

export type TableVariant = 'default' | 'striped' | 'bordered';
export type TableSize = 'sm' | 'md' | 'lg';

/**
 * Internal, render-ready view-model for a single visible table row. In flat
 * mode every row is depth 0 with no tree adornments; in tree mode it carries
 * the disclosure / indentation / aria metadata for the row.
 */
interface DisplayRow {
  /** The underlying data object. */
  row: Record<string, unknown>;
  /**
   * The row's index into `data()` — in both modes. It is what action, class,
   * style and formatter callbacks receive as `rowIndex`, and what identifies
   * the row in `CellEditEvent`. (It used to be the *positional* index in flat
   * mode — page offset plus row position — which, once a sort or filter was
   * active, pointed at a different row of `data()` than the one on screen.)
   */
  absIndex: number;
  /**
   * What selection and inline editing are keyed by: the row's `idKey` value
   * when the table has one, otherwise the row object itself. Either survives a
   * re-sort, a filter and a page change; an id also survives the parent
   * replacing its data array with fresh objects.
   */
  key: unknown;
  /** Row id (tree mode only; `null` in flat mode). */
  id: string | null;
  /** Tree depth — 0 for roots and for every row in flat mode. */
  depth: number;
  /** 1-based depth, surfaced as `aria-level` in tree mode. */
  level: number;
  /** Whether this row has visible children (renders a chevron). */
  hasChildren: boolean;
  /** Whether this parent row is currently expanded. */
  expanded: boolean;
  /** 1-based position within its sibling group (`aria-posinset`). */
  posInSet: number;
  /** Size of its sibling group (`aria-setsize`). */
  setSize: number;
}

/** A number a table bar can draw. */
function isBarNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * The width of an amount in digits (`ch`, tabular figures): separators and
 * spaces are about half as wide as a digit. A little too narrow is no harm,
 * the amount is never narrower than its text.
 */
function textUnits(text: string): number {
  return [...text].reduce((sum, char) => sum + (/[\s.,:'’]/.test(char) ? 0.5 : 1), 0);
}

/**
 * What the amount of a footer bar takes of that width (since 4.1): it is
 * semibold, and its digits are up to 1.07 times as wide as those of the rows.
 */
const TOTAL_WIDTH = 1.08;

/**
 * Controls inside a clickable row whose clicks are their own (since 3.16). The
 * role values are unquoted identifiers, so the kit's icon-name scan
 * (`kit-icons.spec.ts`) does not read `link` as a glyph.
 */
const NESTED_CONTROL =
  'a[href], button, input, select, textarea, summary, label, [contenteditable], ' +
  '[tabindex]:not([tabindex="-1"]), [role=button], [role=link], [role=switch], ' +
  '[role=checkbox], [role=menuitem], [role=tab], [role=option]';

/** Whether a row event started on a control inside the row (not on the row itself). */
function isFromNestedControl(event: Event): boolean {
  const row = event.currentTarget as Element | null;
  const target = event.target as Element | null;
  if (!row || !target || typeof target.closest !== 'function') return false;
  const hit = target.closest(NESTED_CONTROL);
  return !!hit && hit !== row && row.contains(hit);
}

/**
 * Table component for displaying structured data in rows and columns.
 *
 * Use for rows with columns to compare, sort, filter or select; one name per item is `lc-list`, a few names with one number each `lc-bar-list`.
 *
 * Features:
 * - Column-based sorting with sort direction indicators
 * - Variant styles (default, striped, bordered)
 * - Size presets (sm, md, lg)
 * - Hoverable row highlighting
 * - Per-column formatter callbacks for display values
 * - Per-cell class/style callbacks for conditional styling
 * - Custom cell templates via content projection
 * - Composed cells (e.g. avatar + badge + actions)
 * - Hierarchical "tree" rows (grouped / expandable) via `idKey` + `parentKey`
 * - Responsive horizontal scrolling
 * - `clickable` rows: tab stops, Enter/Space emit `rowClick` (since 3.16)
 * - `caption` as the table's `<caption>`, visible or for screen readers only
 *   (`showCaption`, since 3.16)
 * - Empty state text for no data
 * - `footerRow` (since 3.36): a sum row in `<tfoot>`, outside sorting,
 *   filtering, paging and the tree; `TableAction.ariaLabel` names each row's
 *   action
 * - Since 3.58: `TableAction.loading` (spinner, keeps width and focus, no
 *   events) and `focusAction(rowId, actionKey)`
 * - Since 3.65: `TableColumn.sticky` keeps the first column while the table
 *   scrolls, `TableColumn.bar` draws a bar beside a number, and an
 *   `lcTableHead` template puts content under a column's label
 * - Since 4.1: `rowHeaderKey` names the column whose cells are the row headers,
 *   and a table that is wider than its place can be scrolled with the keys
 *   (`regionLabel`)
 * - Since 4.1: the CSS hook `--lc-table-edge-padding` is the distance of the first
 *   and last cell, the caption and the pagination from the table's edge. Unset it
 *   is `--lc-card-padding` where the table is a card (`framed`) or stands directly
 *   in one, and `--lc-cell-padding` in an element of its own there. Set it on the
 *   table or around it, for example to `var(--lc-card-padding)` in a card with
 *   `padding="none"`; write `0px`, not `0`
 * - Since 4.1: `TableColumn.labelHidden` hides the label of a column that holds
 *   only a button, a link or an icon; screen readers still read it
 * - Since 4.2: the caption of a table that scrolls sideways stays in view
 * - Since 4.2: the `footerRow` follows `size`, 4 px higher than a row
 * - Since 4.2: `TableColumn.nowrap` keeps the cells of a column on one line
 * - Accessible with proper table semantics
 *
 * @example
 * ```html
 * <lc-table [columns]="columns" [data]="data" variant="striped" [hoverable]="true"
 *   (sortChange)="onSort($event)" (rowClick)="onRowClick($event)" />
 * ```
 *
 * @example
 * ```ts
 * columns: TableColumn[] = [
 *   {
 *     key: 'amount',
 *     label: 'Amount',
 *     formatter: (value) => new Intl.NumberFormat('de-DE', {
 *       style: 'currency',
 *       currency: 'EUR',
 *     }).format(Number(value ?? 0)),
 *   },
 * ];
 * ```
 */
@Component({
  selector: 'lc-table',
  standalone: true,
  imports: [NgTemplateOutlet, NgStyle, FormsModule, SelectComponent, InputComponent, ButtonComponent, IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CHEVRON_RIGHT])],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-table-host--framed]': 'hasFrame()', '[class.lc-table-host--bare]': 'inSurface && !hasFrame()' },
})
export class TableComponent {
  /** Custom cell templates */
  @ContentChildren(TableCellDirective) cellTemplates!: QueryList<TableCellDirective>;

  /** Content under the column labels (since 3.65) */
  private readonly headTemplates = contentChildren(TableHeadDirective);

  /** Since 4.0: the actions of the selection bar. */
  protected readonly selectionBar = contentChild(TableSelectionBarDirective);

  /**
   * Array of column definitions
   * @default []
   */
  columns = input<TableColumn[]>([]);

  /**
   * Array of data objects to display
   * @default []
   */
  data = input<Record<string, unknown>[]>([]);

  /**
   * Visual variant: `default`, `striped` (every second row on the field ground)
   * or `bordered` (a frame and a rule between the cells)
   * @default 'default'
   */
  variant = input<TableVariant>('default');

  /**
   * Row height and padding: `sm` 34 px, `md` 42 px and `lg` 56 px with a mouse
   * (a touch device makes every row taller). A row with two-line cells grows.
   * The `footerRow` is 4 px higher than a row (in every size since 4.2).
   * @default 'md'
   */
  size = input<TableSize>('md');

  /**
   * The table as a card (since 4.0): hairline, card corners and the card's
   * surface; caption, selection bar and pagination are inside. Not set, a table on
   * the page has the frame, and one in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover` doesn't, because it is on a card already. Directly in a card, a
   * drawer or a dialog its rows then run from edge to edge, and the text lines up
   * with the heading.
   * @default true on the page, false in a card, a drawer, a dialog or a popover
   */
  readonly framed = input<boolean | undefined>(undefined);

  /** Whether a card, a drawer, a dialog or a popover is around the table. */
  protected readonly inSurface = onSurface();

  protected readonly hasFrame = computed(() => this.framed() ?? !this.inSurface);

  /**
   * Phone list (since 4.0, see `TableColumn.phone`): shows the row checkboxes of
   * a `selectable` table. Off, they are hidden there, so a tap opens the row;
   * switch it on from a "Select" action.
   * @default false
   */
  readonly phoneSelect = input<boolean>(false);

  /**
   * Text of the selection bar (since 4.0, see `lcTableSelectionBar`), also
   * announced when the number changes.
   * @default (count) => `${count} selected`
   */
  readonly selectionLabel = input<(count: number) => string>((count) => `${count} selected`);

  /**
   * Text of the shortcut to the selection bar (since 4.0, see
   * `lcTableSelectionBar`). It follows the checkbox of every selected row, is
   * shown while it has the focus and saves the way through all other rows.
   * @default 'Go to the actions'
   */
  readonly selectionSkipLabel = input<string>('Go to the actions');

  /**
   * Whether rows should highlight on hover
   * @default false
   */
  hoverable = input<boolean>(false);

  /**
   * Rows are interactive (since 3.16): each data row is a tab stop, Enter and
   * Space emit `rowClick` (Space does not scroll the page), pointer and hover
   * as `hoverable`. Clicks and keys on controls inside a row (buttons, links,
   * inputs, switches) stay theirs and emit no `rowClick`. Set it whenever you
   * handle `rowClick`. Tree mode keeps its roving tab stop. A focused row is
   * read by its cells, not as "clickable": let the row open something that
   * announces itself (a dialog, a page).
   * @default false
   */
  clickable = input<boolean>(false);

  /**
   * Which rows are clickable (since 4.0), with `clickable` on: a row for which
   * this returns `false` has no pointer, no hover, no tab stop and emits no
   * `rowClick`. Its neighbours stay clickable by mouse and keyboard, also in
   * tree mode, where the roving tab stop moves to a clickable row. Unset: every
   * row is clickable.
   * @default undefined
   */
  readonly rowClickable = input<((row: Record<string, unknown>) => boolean) | undefined>(undefined);

  /**
   * Title of the table, rendered as its `<caption>` (since 3.16), so it also
   * names the table for screen readers. Empty renders no caption. While the
   * table scrolls sideways, the caption stays in view (since 4.2).
   *
   * The caption never widens the table. In a box that is only as wide as its content
   * (`inline-block`, `width: fit-content`, a column of `auto`) a long word over a few
   * short columns therefore breaks. Give the table a least width there:
   * `<lc-table style="min-inline-size: 16rem">`.
   * @default ''
   */
  caption = input<string>('');

  /**
   * Show the caption above the table (16 px semibold, 12 px above the table);
   * `false` keeps it for screen readers only.
   * @default true
   */
  showCaption = input<boolean>(true);

  /**
   * Name of the scroll area (since 4.1). Where the table is wider than its place,
   * the area is a tab stop and the arrow keys scroll it. Unset, `caption` names it,
   * else "Table".
   * @default undefined
   */
  readonly regionLabel = input<string | undefined>(undefined);

  /**
   * The column whose cells name their row (since 4.1), such as the name of a
   * project: its cells become `<th scope="row">`, so a screen reader reads them with
   * the other cells of the row. They look like the other cells.
   * @default undefined
   */
  readonly rowHeaderKey = input<string | undefined>(undefined);

  /**
   * Whether table should be responsive (horizontal scroll on mobile).
   * A table wider than its place scrolls in its own area and never widens the
   * page, since 4.1 also in a CSS grid, a flex row or a box that shrinks to its
   * content. Beside a text without a width it gives way, down to 6rem: give that
   * text `flex: 1` or a `1fr` column, and the table keeps its own width.
   * @default true
   */
  responsive = input<boolean>(true);

  /**
   * Text shown when data is empty
   * @default 'No data available'
   */
  emptyMessage = input<string>('No data available');

  /**
   * Placeholder prefix of the column filters, followed by the column label (`filterable`).
   * @default 'Filter'
   */
  filterPlaceholderLabel = input('Filter');

  /**
   * Accessible name of the select-all checkbox (`selectable`).
   * @default 'Select all rows'
   */
  selectAllAriaLabel = input('Select all rows');

  /**
   * Accessible name of a row checkbox: a text, followed by the row number, or
   * (since 4.0) a function that names the row by its content, for example
   * `(row) => `Select ${row.number}``.
   * @default 'Select row'
   */
  readonly selectRowAriaLabel = input<string | ((row: Record<string, unknown>, index: number) => string)>('Select row');

  /**
   * Screen-reader state of a column sorted ascending.
   * @default 'sorted ascending'
   */
  sortedAscendingLabel = input('sorted ascending');

  /**
   * Screen-reader state of a column sorted descending.
   * @default 'sorted descending'
   */
  sortedDescendingLabel = input('sorted descending');

  /**
   * Tree mode: accessible name prefix of the expand toggle, followed by the row label.
   * @default 'Expand:'
   */
  expandRowAriaLabel = input('Expand:');

  /**
   * Tree mode: accessible name prefix of the collapse toggle, followed by the row label.
   * @default 'Collapse:'
   */
  collapseRowAriaLabel = input('Collapse:');

  /**
   * Pagination: word between the shown range and the total (`1–10 of 42`).
   * @default 'of'
   */
  rangeOfLabel = input('of');

  /**
   * Accessible name of the page-size select.
   * @default 'Rows per page'
   */
  rowsPerPageAriaLabel = input('Rows per page');

  /**
   * Accessible name of the previous-page button.
   * @default 'Previous page'
   */
  previousPageAriaLabel = input('Previous page');

  /**
   * Accessible name of the next-page button.
   * @default 'Next page'
   */
  nextPageAriaLabel = input('Next page');

  // -- Pagination --
  /**
   * Enable pagination
   * @default false
   */
  paginate = input<boolean>(false);

  /**
   * Rows per page
   * @default 10
   */
  pageSize = input<number>(10);

  /**
   * Available page size options
   * @default [5, 10, 25, 50]
   */
  pageSizeOptions = input<number[]>([5, 10, 25, 50]);

  /**
   * Pagination: the text after the number in each page-size option (`10 /
   * page`). German: `'/ Seite'`. (since 3.19)
   * @default '/ page'
   */
  pageSizeLabel = input('/ page');

  // -- Load on scroll --
  /**
   * One list instead of pages (since 4.0): the table starts with `pageSize`
   * rows and adds as many again whenever its end comes near the visible area.
   * Below it stand how many rows are shown (`visibleRowsLabel`, announced
   * politely) and a button for the next ones (`loadMoreLabel`), which moves the
   * focus to the first new row. Wins over `paginate`. In tree mode it counts the
   * root rows. The rows come from `data`; the table loads nothing from a server.
   * @default false
   */
  readonly loadOnScroll = input<boolean>(false);

  /**
   * With `loadOnScroll` (since 4.0): how many rows are shown. Two-way: keep the
   * number to bring a reader back to the same place after a detail page. Unset
   * or below `pageSize`, the table shows `pageSize` rows. The table's own
   * sorting and column filters start over; when the page sorts or filters
   * `data` itself, it sets the number back.
   * @default undefined
   */
  readonly visibleRows = model<number | undefined>(undefined);

  /**
   * With `loadOnScroll` (since 4.0): the text below the table, for example
   * German ``(visible, total) => `${visible} von ${total} Tickets` ``.
   * @default (visible, total) => `${visible} of ${total} rows`
   */
  readonly visibleRowsLabel = input<(visible: number, total: number) => string>((visible, total) => `${visible} of ${total} rows`);

  /**
   * With `loadOnScroll` (since 4.0): the button for the next rows.
   * @default 'Load more'
   */
  readonly loadMoreLabel = input<string>('Load more');

  // -- Selection --
  /**
   * Enable row selection checkboxes
   * @default false
   */
  selectable = input<boolean>(false);

  // -- Column Filters --
  /**
   * Enable per-column text filters
   * @default false
   */
  filterable = input<boolean>(false);

  // -- Inline Editing --
  /**
   * Enable inline cell editing on double-click
   * @default false
   */
  editable = input<boolean>(false);

  // -- Row Actions --
  /**
   * Row-level actions rendered in a trailing actions column (e.g. Freigeben / Ablehnen).
   * Clicking an action button does NOT trigger the row's `rowClick` output.
   * @default []
   */
  actions = input<TableAction[]>([]);

  /**
   * Header label for the actions column
   * @default ''
   */
  actionsLabel = input<string>('');

  /**
   * Since 3.48: `false` keeps `actionsLabel` as the actions head's name in
   * visually hidden text and shows none, like `showCaption`; the column keeps
   * `actionsWidth`. For rows whose buttons say what they do („Erklären“,
   * „Zurückziehen“). For a column of your own: `labelHidden` on the column.
   * @default true
   */
  showActionsLabel = input<boolean>(true);

  /**
   * Width of the actions column (e.g. '120px')
   * @default undefined
   */
  actionsWidth = input<string | undefined>(undefined);

  /**
   * Horizontal alignment of the action buttons (and header label) within the cell
   * @default 'start'
   */
  actionsAlign = input<TableActionsAlign>('start');

  /**
   * One footer row below all data rows (since 3.36), e.g. a sum: a record of
   * the data's shape, rendered as a `<tfoot>` row with the table's columns,
   * `lcTableCell` templates (their context has `footer: true`), `cellClass`,
   * `cellStyle` and `formatter` (`rowIndex` −1). It is never sorted, filtered,
   * searched, paged, selected or counted, stays last in every tree state, and
   * its first cell is the row header (`<th scope="row">`). A 2 px rule above in
   * the mark colour and the selected ground set it apart (since 4.0); its cells
   * line up with the columns, semibold with tabular figures. The table scrolls
   * on small screens, and the footer with it.
   * @default undefined
   */
  footerRow = input<Record<string, unknown> | undefined>(undefined);

  // -- Tree / grouped rows --
  /**
   * Row field holding the unique id. Required (together with {@link parentKey})
   * to enable hierarchical "tree mode". Absent ⇒ today's flat table.
   * @default undefined
   */
  idKey = input<string | undefined>(undefined);

  /**
   * Row field referencing the parent row's id. Presence of both `idKey` and
   * `parentKey` enables tree mode. Rows with an absent/empty or unknown parent
   * id are treated as roots.
   * @default undefined
   */
  parentKey = input<string | undefined>(undefined);

  /**
   * The current row (since 3.61): the row whose `idKey` value equals it
   * (compared as text, like selection) gets `aria-current="true"` and a 3 px
   * bar at its inline-start edge (`--lc-mark`; the right edge in
   * RTL), e.g. the supplier a link from another page jumped to. Not selection:
   * it never selects, pages, filters or scrolls. Needs `idKey`; `undefined`,
   * `null`, `''` or an unknown key marks nothing. Moving it keeps rows, focus
   * and selection; the mark follows its row through sort, filter and paging.
   * @default undefined
   */
  currentRowKey = input<string | number | null | undefined>(undefined);

  /** `currentRowKey` as text, or null when nothing is current (no `idKey`, unset or empty). */
  protected readonly currentKeyText = computed(() => {
    const key = this.currentRowKey();
    return this.idKey() && key != null && key !== '' ? String(key) : null;
  });

  /**
   * Column key the chevron + indentation attach to. Default: first column.
   * @default undefined
   */
  treeColumn = input<string | undefined>(undefined);

  /**
   * Initial expand state for all parent rows when uncontrolled. Default: true.
   * @default true
   */
  defaultExpanded = input<boolean>(true);

  /**
   * Controlled set of expanded parent ids. When provided, the table renders
   * exactly these as expanded; combine with {@link expandedIdsChange} for
   * `[(expandedIds)]`. When omitted, expansion is uncontrolled and seeded by
   * {@link defaultExpanded}.
   * @default undefined
   */
  expandedIds = input<string[] | undefined>(undefined);

  /**
   * Indentation per depth level, in px. Default: 20.
   * @default 20
   */
  indentSize = input<number>(20);

  /**
   * Row field that marks a tree row as expandable before its children are
   * loaded (since 3.43). When the field is truthy, the row shows the chevron
   * with `aria-expanded="false"` and opens without children. The first open
   * emits {@link rowToggle}, and the page then adds the children to `data`. The
   * row starts collapsed whatever {@link defaultExpanded} says. A row whose
   * loaded children are removed returns to this state. Announce the loading in
   * the page (`role="status"`); the table shows no loading state.
   * @default undefined
   */
  hasChildrenKey = input<string | undefined>(undefined);

  /**
   * Accessible name prefix of a column filter, followed by the column label.
   * @default 'Filter by'
   */
  filterAriaLabel = input('Filter by');

  /** Emitted when a sortable column header is clicked */
  readonly sortChange = output<SortEvent>();

  /** Emitted when a row is clicked */
  readonly rowClick = output<Record<string, unknown>>();

  /** Emitted when a cell is edited */
  readonly cellEdit = output<CellEditEvent>();

  /** Emitted when row selection changes */
  readonly selectionChange = output<SelectionChangeEvent>();

  /** Emitted when a row action button is clicked */
  readonly actionClick = output<ActionClickEvent>();

  /** Emitted when a parent row is expanded/collapsed (tree mode). */
  readonly rowToggle = output<RowToggleEvent>();

  /** Emitted with the full list of expanded parent ids; enables `[(expandedIds)]`. */
  readonly expandedIdsChange = output<string[]>();

  // -- Internal state --
  protected currentSort = signal<{ column: string; direction: 'asc' | 'desc' } | null>(null);
  /**
   * Effective page size. Seeded from the `pageSize` input (resetting if it
   * changes) and overridable by the user via the page-size dropdown.
   */
  protected internalPageSize = linkedSignal(() => this.pageSize());
  /**
   * Current page, kept within range: when the data shrinks or the page size
   * grows so that the page no longer exists, it moves back to the last one
   * (rather than showing an empty page captioned "31–30 of 30").
   */
  protected currentPage = linkedSignal<number, number>({
    source: () => this.totalPages(),
    computation: (total, previous) => Math.min(previous?.value ?? 0, total - 1),
  });
  /**
   * Selected row keys (see `DisplayRow.key`). Pruned when `data` changes, so
   * a key whose row is gone doesn't linger and count towards "all selected".
   */
  protected selectedRows = linkedSignal<Set<unknown>, Set<unknown>>({
    source: () => this.rowKeys(),
    computation: (keys, previous) => {
      if (!previous) return new Set<unknown>();
      const kept = new Set([...previous.value].filter((k) => keys.has(k)));
      return kept.size === previous.value.size ? previous.value : kept;
    },
  });
  protected columnFilters = signal<Record<string, string>>({});
  protected editingCell = signal<{ key: unknown; column: string } | null>(null);
  protected editValue = signal<string>('');

  /** The inline-edit input while a cell is being edited. */
  private readonly editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');
  private focusedEditInput: HTMLInputElement | null = null;

  /** The scrolling wrapper (since 3.65: measured for a sticky first column). */
  private readonly wrapperEl = viewChild<ElementRef<HTMLElement>>('wrapper');

  /**
   * Since 3.65: the first column asks to stay (`TableColumn.sticky`), the table
   * scrolls (`responsive`) and has rows.
   */
  private readonly stickyWanted = computed(
    () => this.responsive() && this.columns()[0]?.sticky === 'start' && this.displayRows().length > 0
  );

  /**
   * Since 3.65: the sticky columns' width in px and whether it is above 60 % of
   * the visible width; `null` before JavaScript and without a sticky column.
   */
  private readonly stickyBox = signal<{ width: number; tooWide: boolean } | null>(null);

  /** Since 3.65: the first column (and the selection column) stay at the start edge. */
  protected readonly stickyOn = computed(() => this.stickyWanted() && !this.stickyBox()?.tooWide);

  /** Since 3.65: the wrapper's scroll padding, so a focused cell scrolls clear of the sticky columns. */
  protected readonly stickyScrollPadding = computed(() => (this.stickyOn() ? (this.stickyBox()?.width ?? null) : null));

  /** Since 4.1: the table is wider than its place. Then the wrapper is a tab stop with a name. */
  protected readonly scrolls = signal(false);

  /** Since 4.2: the visible width in px of a table that scrolls; its caption is as wide and stays in view. */
  protected readonly viewWidth = signal<number | null>(null);

  /** Since 4.0: the end of the shown rows, while there are more (`loadOnScroll`). */
  private readonly moreEnd = viewChild<ElementRef<HTMLElement>>('moreEnd');

  /** Since 4.0: the selection bar, and whether the focus was in it last. */
  private readonly selectionBarEl = viewChild<ElementRef<HTMLElement>>('selectionBarEl');
  private focusWasInBar = false;

  constructor() {
    // Since 4.0: the selection bar goes away with the last selected row, and the
    // focus with it (WCAG 2.4.3): it goes on at the select-all checkbox. Later
    // than this render, because a menu opened from the bar gives the focus back
    // to its button after it. A focus that is somewhere else stays there.
    afterRenderEffect(() => {
      const open = this.selectedData().length > 0;
      const wrapper = this.wrapperEl()?.nativeElement;
      if (open || !this.focusWasInBar || !wrapper) return;
      this.focusWasInBar = false;
      setTimeout(() => {
        const doc = wrapper.ownerDocument;
        if (doc.activeElement && doc.activeElement !== doc.body) return;
        // On the phone the head is hidden: its checkbox takes no focus, the first row's control does.
        for (const el of wrapper.querySelectorAll<HTMLElement>('.lc-table__checkbox, tbody a[href], tbody button')) {
          el.focus({ preventScroll: true });
          if (doc.activeElement !== el) continue;
          // Nothing moves under a pointer; for the keyboard the focus has to be seen.
          if (el.matches(':focus-visible')) el.scrollIntoView({ block: 'nearest' });
          return;
        }
      });
    });

    // Since 4.1: whether the wrapper scrolls (WCAG 2.1.1: then it has to take the keys).
    // The table is observed too: it grows with its rows while the wrapper keeps its size.
    // Browser only; without ResizeObserver the wrapper is no stop, as up to 4.0.
    afterRenderEffect((onCleanup) => {
      const wrapper = this.wrapperEl()?.nativeElement;
      const table = wrapper?.querySelector('table');
      if (!wrapper || !table || !this.responsive() || typeof ResizeObserver === 'undefined') {
        this.scrolls.set(false);
        this.viewWidth.set(null);
        return;
      }
      const observer = new ResizeObserver(() => {
        const wide = wrapper.scrollWidth > wrapper.clientWidth + 1;
        this.scrolls.set(wide);
        this.viewWidth.set(wide ? wrapper.clientWidth : null);
      });
      observer.observe(wrapper);
      observer.observe(table);
      onCleanup(() => observer.disconnect());
    });

    // Since 3.65: measures the sticky columns (their width does not depend on
    // whether they stick). Browser only; without ResizeObserver nothing changes.
    afterRenderEffect((onCleanup) => {
      const wrapper = this.wrapperEl()?.nativeElement;
      const count = this.selectable() ? 2 : 1;
      this.columns();
      if (!wrapper || !this.stickyWanted() || typeof ResizeObserver === 'undefined') {
        this.stickyBox.set(null);
        return;
      }
      const cells = Array.from(wrapper.querySelectorAll<HTMLElement>('thead tr:last-child > th')).slice(0, count);
      const observer = new ResizeObserver(() => {
        const width = cells.reduce((sum, cell) => sum + cell.offsetWidth, 0);
        const tooWide = width > wrapper.clientWidth * 0.6;
        const last = untracked(this.stickyBox);
        if (last?.width !== width || last.tooWide !== tooWide) this.stickyBox.set({ width, tooWide });
      });
      [wrapper, ...cells].forEach((el) => observer.observe(el));
      const reveal = (event: FocusEvent) => this.revealBesideSticky(wrapper, event.target as HTMLElement);
      wrapper.addEventListener('focusin', reveal);
      onCleanup(() => {
        observer.disconnect();
        wrapper.removeEventListener('focusin', reveal);
      });
    });

    // Since 4.0: `loadOnScroll`. A new observer after each step reports again when
    // the end is still near, so a tall window fills up.
    afterRenderEffect((onCleanup) => {
      const end = this.moreEnd()?.nativeElement;
      this.shownCount();
      if (!end || typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.showMore();
        },
        { rootMargin: '0px 0px 600px 0px' }
      );
      observer.observe(end);
      onCleanup(() => observer.disconnect());
    });

    // The edit input is inserted on double-click. `autofocus` is only honoured
    // for elements present when the page loads, so the input never received
    // focus (and Enter/Escape/blur never reached it); focus it once it renders.
    afterRenderEffect(() => {
      const el = this.editInput()?.nativeElement ?? null;
      if (el && el !== this.focusedEditInput) {
        el.focus();
      }
      this.focusedEditInput = el;
    });
  }

  /**
   * Since 3.65: `scroll-padding` brings a control back from beneath the sticky
   * columns only when it was fully out of sight; one that is partly covered
   * stays where it is. This scrolls the rest. Keyboard focus only, so that
   * nothing moves under a pointer that is just pressing; a row is wider than
   * the view and stays as it is.
   */
  private revealBesideSticky(wrapper: HTMLElement, target: HTMLElement): void {
    const cell = target.closest('td, th');
    if (!this.stickyOn() || !cell || cell.classList.contains('lc-table__cell--sticky')) return;
    if (!target.matches(':focus-visible')) return;
    const view = wrapper.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const sticky = this.stickyBox()?.width ?? 0;
    const rtl = getComputedStyle(wrapper).direction === 'rtl';
    // Distances from the start and the end edge of the free part of the view.
    const start = (rtl ? view.right - box.right : box.left - view.left) - sticky;
    const end = rtl ? box.left - view.left : view.right - box.right;
    const by = start < 0 ? start : end < 0 ? Math.min(-end, start) : 0;
    if (by) wrapper.scrollLeft += rtl ? -by : by;
  }

  /** The key of every row currently in `data()`. */
  private readonly rowKeys = computed(() => new Set(this.data().map((row) => this.rowKey(row))));

  /** See `DisplayRow.key`. */
  private rowKey(row: Record<string, unknown>): unknown {
    const idKey = this.idKey();
    return idKey ? String(row[idKey] ?? '') : row;
  }
  /** User expand/collapse overrides keyed by row id (uncontrolled mode). */
  private readonly expandOverrides = signal<Map<string, boolean>>(new Map());

  /**
   * Filtered data (applies column filters)
   */
  protected readonly filteredData = computed(() => {
    let items = this.data();
    const filters = this.columnFilters();

    if (this.filterable()) {
      for (const [key, value] of Object.entries(filters)) {
        if (value.trim()) {
          items = items.filter(row =>
            String(row[key] ?? '').toLowerCase().includes(value.toLowerCase())
          );
        }
      }
    }

    return items;
  });

  /** Comparator for the active sort, shared by flat sorting and tree sibling sorting. */
  private rowComparator(sortState: { column: string; direction: 'asc' | 'desc' }) {
    return (a: Record<string, unknown>, b: Record<string, unknown>): number => {
      const aVal = a[sortState.column];
      const bVal = b[sortState.column];
      let cmp = 0;
      if (aVal == null && bVal == null) cmp = 0;
      else if (aVal == null) cmp = -1;
      else if (bVal == null) cmp = 1;
      else if (typeof aVal === 'number' && typeof bVal === 'number') cmp = aVal - bVal;
      else cmp = String(aVal).localeCompare(String(bVal));
      return sortState.direction === 'asc' ? cmp : -cmp;
    };
  }

  /**
   * Sorted data
   */
  protected readonly sortedData = computed(() => {
    const items = [...this.filteredData()];
    const sortState = this.currentSort();
    if (!sortState) return items;
    return items.sort(this.rowComparator(sortState));
  });

  /**
   * Paginated data (or all if pagination disabled). Flat mode only.
   */
  protected readonly displayData = computed(() => {
    const items = this.sortedData();
    if (this.loadOnScroll()) return items.slice(0, this.shownCount());
    if (!this.paginate()) return items;
    const ps = this.internalPageSize();
    const start = this.currentPage() * ps;
    return items.slice(start, start + ps);
  });

  // -- Tree / grouped rows -----------------------------------------------------

  /** Whether hierarchical tree mode is active. */
  protected readonly treeMode = computed(() => !!this.idKey() && !!this.parentKey());

  /** Column the chevron + indentation attach to (defaults to the first column). */
  protected readonly effectiveTreeColumn = computed(
    () => this.treeColumn() || this.columns()[0]?.key
  );

  /** Stable map of row object → its index in `data()` (row identity for tree mode). */
  private readonly dataIndexMap = computed(() => {
    const map = new Map<Record<string, unknown>, number>();
    this.data().forEach((row, i) => map.set(row, i));
    return map;
  });

  /** Parent → ordered children index built from `idKey`/`parentKey`. */
  private readonly treeBuild = computed(() => {
    const idKey = this.idKey();
    const parentKey = this.parentKey();
    const byId = new Map<string, Record<string, unknown>>();
    const childrenOf = new Map<string, Record<string, unknown>[]>();
    const roots: Record<string, unknown>[] = [];
    if (!idKey || !parentKey) return { byId, childrenOf, roots };

    const rows = this.data();
    for (const row of rows) {
      const id = String(row[idKey] ?? '');
      if (id) byId.set(id, row);
    }
    for (const row of rows) {
      const parentRaw = row[parentKey];
      const parentId = parentRaw == null ? '' : String(parentRaw);
      if (parentId && byId.has(parentId)) {
        const siblings = childrenOf.get(parentId) ?? [];
        siblings.push(row);
        childrenOf.set(parentId, siblings);
      } else {
        // No parent, empty parent, or orphaned (unknown parent) ⇒ root.
        roots.push(row);
      }
    }
    return { byId, childrenOf, roots };
  });

  /**
   * Tree restricted to rows that match the active filters together with their
   * ancestor chain (so the path to a match stays visible).
   */
  private readonly treeFiltered = computed(() => {
    const { byId, childrenOf, roots } = this.treeBuild();
    const parentKey = this.parentKey();
    const filters = this.columnFilters();
    const active =
      this.filterable() && parentKey && Object.values(filters).some((v) => v.trim());
    if (!active) return { childrenOf, roots };

    const matches = (row: Record<string, unknown>): boolean =>
      Object.entries(filters).every(
        ([key, value]) =>
          !value.trim() ||
          String(row[key] ?? '').toLowerCase().includes(value.toLowerCase())
      );

    // Visible = every matching row plus all of its ancestors.
    const visible = new Set<Record<string, unknown>>();
    for (const row of this.data()) {
      if (!matches(row)) continue;
      let current: Record<string, unknown> | undefined = row;
      while (current && !visible.has(current)) {
        visible.add(current);
        const parentRaw: unknown = current[parentKey];
        const parentId = parentRaw == null ? '' : String(parentRaw);
        current = parentId ? byId.get(parentId) : undefined;
      }
    }

    const visibleChildrenOf = new Map<string, Record<string, unknown>[]>();
    const visibleRoots: Record<string, unknown>[] = [];
    for (const row of this.data()) {
      if (!visible.has(row)) continue;
      const parentRaw = row[parentKey];
      const parentId = parentRaw == null ? '' : String(parentRaw);
      const parent = parentId ? byId.get(parentId) : undefined;
      if (parent && visible.has(parent)) {
        const siblings = visibleChildrenOf.get(parentId) ?? [];
        siblings.push(row);
        visibleChildrenOf.set(parentId, siblings);
      } else {
        visibleRoots.push(row);
      }
    }
    return { childrenOf: visibleChildrenOf, roots: visibleRoots };
  });

  /** Tree with each sibling group sorted by the active sort (structure kept intact). */
  private readonly treeSorted = computed(() => {
    const { childrenOf, roots } = this.treeFiltered();
    const sortState = this.currentSort();
    if (!sortState) return { childrenOf, roots };
    const cmp = this.rowComparator(sortState);
    const sortedChildrenOf = new Map<string, Record<string, unknown>[]>();
    for (const [parentId, siblings] of childrenOf) {
      sortedChildrenOf.set(parentId, [...siblings].sort(cmp));
    }
    return { childrenOf: sortedChildrenOf, roots: [...roots].sort(cmp) };
  });

  /** Root rows after filter/sort — the unit of pagination in tree mode. */
  private readonly treeRoots = computed(() => this.treeSorted().roots);

  /**
   * Render-ready rows. In flat mode this wraps the existing paginated data; in
   * tree mode it paginates roots and flattens each visible (expanded) subtree.
   */
  protected readonly displayRows = computed<DisplayRow[]>(() => {
    const dataIndex = this.dataIndexMap();
    if (!this.treeMode()) {
      return this.displayData().map((row) => ({
        row,
        absIndex: dataIndex.get(row) ?? -1,
        key: this.rowKey(row),
        id: null,
        depth: 0,
        level: 0,
        hasChildren: false,
        expanded: false,
        posInSet: 0,
        setSize: 0,
      }));
    }

    const idKey = this.idKey() as string;
    const { childrenOf } = this.treeSorted();
    let roots = this.treeRoots();
    if (this.loadOnScroll()) {
      roots = roots.slice(0, this.shownCount());
    } else if (this.paginate()) {
      const ps = this.internalPageSize();
      const start = this.currentPage() * ps;
      roots = roots.slice(start, start + ps);
    }

    const out: DisplayRow[] = [];
    const walk = (group: Record<string, unknown>[], depth: number): void => {
      group.forEach((row, idx) => {
        const id = String(row[idKey] ?? '');
        const children = childrenOf.get(id) ?? [];
        const loaded = children.length > 0;
        const hasChildren = loaded || this.isLazyParent(row);
        const expanded = hasChildren && this.isExpanded(id, loaded);
        out.push({
          row,
          absIndex: dataIndex.get(row) ?? -1,
          key: this.rowKey(row),
          id,
          depth,
          level: depth + 1,
          hasChildren,
          expanded,
          posInSet: idx + 1,
          setSize: group.length,
        });
        if (expanded) walk(children, depth + 1);
      });
    };
    walk(roots, 0);
    return out;
  });

  /** Total pages */
  protected readonly totalPages = computed(() => {
    if (!this.paginate()) return 1;
    const total = this.treeMode() ? this.treeRoots().length : this.filteredData().length;
    return Math.max(1, Math.ceil(total / this.internalPageSize()));
  });

  /**
   * Pagination row count. Tree mode counts root rows (the paginated unit); flat
   * mode counts filtered rows.
   */
  protected readonly totalRows = computed(() =>
    this.treeMode() ? this.treeRoots().length : this.filteredData().length
  );

  /** Since 4.0: the rows shown with `loadOnScroll`. */
  protected readonly shownCount = computed(() =>
    Math.min(this.totalRows(), Math.max(this.pageSize(), this.visibleRows() ?? 0))
  );

  /** Since 4.0: `loadOnScroll` has rows that are not shown yet. */
  protected readonly hasMore = computed(() => this.loadOnScroll() && this.shownCount() < this.totalRows());

  /**
   * Since 4.0: with `loadOnScroll` a flat table names its full length
   * (`aria-rowcount`) and the place of each row, heads and footer included.
   */
  protected readonly headRows = computed(() => (this.filterable() ? 2 : 1));
  protected readonly ariaRowCount = computed(() =>
    this.loadOnScroll() && !this.treeMode() ? this.headRows() + this.totalRows() + (this.footerRow() ? 1 : 0) : null
  );

  /** Whether all visible rows are selected */
  protected readonly allSelected = computed(() => {
    const rows = this.displayRows();
    if (rows.length === 0) return false;
    const selected = this.selectedRows();
    return rows.every((r) => selected.has(r.key));
  });

  /** Whether some, but not all, visible rows are selected — the header box's mixed state. */
  protected readonly someSelected = computed(() => {
    const selected = this.selectedRows();
    return !this.allSelected() && this.displayRows().some((r) => selected.has(r.key));
  });

  protected readonly pageSizeSelectOptions = computed(() => {
    const label = this.pageSizeLabel();
    // Since 4.0: a page size that isn't among the options is one of them, so the field shows it.
    const sizes = this.pageSizeOptions();
    const own = this.pageSize();
    return (sizes.includes(own) ? sizes : [...sizes, own].sort((a, b) => a - b)).map((opt) => ({
      value: opt,
      label: `${opt} ${label}`.trim(),
    }));
  });

  /**
   * Size of the pagination controls: the page-size select's `size` and the
   * `lc-table-pagination--<size>` class that sizes prev/next to match it.
   */
  protected readonly paginationSize = computed<TableSize>(() => {
    const size = this.size();
    return size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md';
  });

  /**
   * Computed CSS classes for the table element
   */
  tableClasses = computed(() => {
    const classes = ['lc-table'];
    classes.push(`lc-table--${this.variant()}`);
    classes.push(`lc-table--${this.size()}`);
    if (this.hoverable()) classes.push('lc-table--hoverable');
    if (this.clickable()) classes.push('lc-table--clickable');
    if (this.headExtra()) classes.push('lc-table--head-extra');
    if (this.phoneList()) classes.push('lc-table--phone-list');
    if (this.phoneSelect()) classes.push('lc-table--phone-select');
    return classes.join(' ');
  });

  /**
   * Computed CSS classes for the wrapper element
   */
  wrapperClasses = computed(() => {
    const classes = ['lc-table-wrapper'];
    if (this.responsive()) classes.push('lc-table-wrapper--responsive');
    if (this.stickyOn()) classes.push('lc-table-wrapper--sticky');
    if (this.adaptive()) classes.push('lc-table-wrapper--adaptive');
    return classes.join(' ');
  });

  /** Since 4.0: a column has a place in the phone list. */
  protected readonly phoneList = computed(() => !this.treeMode() && this.columns().some((column) => !!column.phone));

  /** Since 4.0: the wrapper is a size container only for tables that need it. */
  private readonly adaptive = computed(() => this.phoneList() || this.columns().some((column) => !!column.hideBelow));

  /** Since 4.0: the classes of `hideBelow` and `phone`, for the head and the cells. */
  private adaptiveClasses(column: TableColumn): string[] {
    const classes: string[] = [];
    if (column.hideBelow) classes.push(`lc-table__cell--hide-${column.hideBelow}`);
    if (this.phoneList()) classes.push(`lc-table__cell--phone-${column.phone ?? 'hidden'}`);
    return classes;
  }

  // -- Sort --
  handleSort(columnKey: string): void {
    const column = this.columns().find((col) => col.key === columnKey);
    if (!column || !column.sortable) return;

    // Since 3.45: the rule is shared with `th[lcSortableHead]`.
    const direction = nextSortDirection(this.getSortState(columnKey));

    this.currentSort.set({ column: columnKey, direction });
    if (this.loadOnScroll()) this.visibleRows.set(undefined);
    this.sortChange.emit({ column: columnKey, direction });
  }

  getSortState(columnKey: string): 'asc' | 'desc' | null {
    const current = this.currentSort();
    if (current && current.column === columnKey) return current.direction;
    return null;
  }

  getAriaSort(columnKey: string): string | null {
    return ariaSortOf(this.getSortState(columnKey));
  }

  getHeaderClasses(column: TableColumn): string {
    const classes: string[] = [];
    if (column.sortable) classes.push('sortable');
    const sortState = this.getSortState(column.key);
    if (sortState) classes.push(`sorted-${sortState}`);
    if (column.align === 'end') classes.push('lc-table__cell--end');
    if (this.isStickyColumn(column)) classes.push('lc-table__cell--sticky');
    if (column.labelHidden) classes.push('lc-table__cell--label-hidden');
    classes.push(...this.adaptiveClasses(column));
    return classes.join(' ');
  }

  /** Since 3.65: the first column while it stays at the start edge (`TableColumn.sticky`). */
  protected isStickyColumn(column: TableColumn): boolean {
    return this.stickyOn() && column === this.columns()[0];
  }

  getCellValue(row: Record<string, unknown>, columnKey: string): unknown {
    return row[columnKey];
  }

  getFormattedCellValue(
    row: Record<string, unknown>,
    column: TableColumn,
    rowIndex: number
  ): unknown {
    const value = this.getCellValue(row, column.key);
    if (!column.formatter) return value;

    return column.formatter(value, row, column, rowIndex);
  }

  getCellClasses(
    row: Record<string, unknown>,
    column: TableColumn,
    rowIndex: number
  ): string {
    const classes: string[] = [];
    if (column.cssClass) classes.push(column.cssClass);
    if (column.align === 'end') classes.push('lc-table__cell--end');
    if (this.isStickyColumn(column)) classes.push('lc-table__cell--sticky');
    if (column.nowrap) classes.push('lc-table__cell--nowrap');
    classes.push(...this.adaptiveClasses(column));

    if (typeof column.cellClass === 'string') {
      classes.push(column.cellClass);
    } else if (typeof column.cellClass === 'function') {
      const resolved = column.cellClass(
        this.getCellValue(row, column.key),
        row,
        column,
        rowIndex
      );
      if (resolved) classes.push(resolved);
    }

    return classes.join(' ').trim();
  }

  getCellStyles(
    row: Record<string, unknown>,
    column: TableColumn,
    rowIndex: number
  ): Record<string, string> | null {
    if (!column.cellStyle) return null;

    if (typeof column.cellStyle === 'function') {
      return column.cellStyle(
        this.getCellValue(row, column.key),
        row,
        column,
        rowIndex
      );
    }

    return column.cellStyle;
  }

  /** Whether the given column is the disclosure/indent column in tree mode. */
  protected isTreeColumn(columnKey: string): boolean {
    return this.treeMode() && columnKey === this.effectiveTreeColumn();
  }

  /** Indent levels to render before a row's chevron (one guide per ancestor depth). */
  protected indentLevels(depth: number): number[] {
    return Array.from({ length: depth }, (_, i) => i);
  }

  /** Accessible name for a row's disclosure button (the tree column's value). */
  protected treeCellLabel(row: Record<string, unknown>): string {
    const col = this.effectiveTreeColumn();
    return col ? String(row[col] ?? '') : '';
  }

  getCellTemplate(columnKey: string): TableCellDirective | undefined {
    return this.cellTemplates?.find((template) => template.columnKey() === columnKey);
  }

  hasCustomTemplate(columnKey: string): boolean {
    return !!this.getCellTemplate(columnKey);
  }

  /** Since 3.65: the `lcTableHead` template of a column. */
  protected getHeadTemplate(columnKey: string): TableHeadDirective | undefined {
    return this.headTemplates().find((template) => template.columnKey() === columnKey);
  }

  /** Since 3.65: any column has content under its label. */
  protected readonly headExtra = computed(() => this.columns().some((column) => this.getHeadTemplate(column.key)));

  // -- Bar columns (since 3.65) --

  /**
   * One scale per bar column, by key: from the filtered rows of every page, in
   * tree mode from all rows. `units` is the width of the longest amount in
   * digits, so the drawing is equally wide in every row, and with `bar.footer`
   * in the footer (since 4.1).
   */
  private readonly barScales = computed(() => {
    const scales = new Map<string, { min: number; max: number; units: number }>();
    const indexes = this.dataIndexMap();
    for (const column of this.columns()) {
      if (!column.bar) continue;
      const diverging = column.bar !== true && !!column.bar.diverging;
      const scale = { min: 0, max: 0, units: 0 };
      for (const row of this.treeMode() ? this.data() : this.filteredData()) {
        const value = this.getCellValue(row, column.key);
        if (!isBarNumber(value)) continue;
        if (diverging) scale.min = Math.min(scale.min, value);
        scale.max = Math.max(scale.max, value);
        scale.units = Math.max(scale.units, textUnits(this.barText(row, column, value, indexes.get(row) ?? -1)));
      }
      const footer = column.bar !== true && column.bar.footer ? this.footerRow() : undefined;
      const total = footer && this.getCellValue(footer, column.key);
      if (footer && isBarNumber(total)) {
        const units = textUnits(this.barText(footer, column, total, -1)) * TOTAL_WIDTH;
        scale.units = Math.max(scale.units, Math.round(units * 100) / 100);
      }
      scales.set(column.key, scale);
    }
    return scales;
  });

  /** The amount of a bar cell: `bar.formatValue`, else the cell's text. */
  private barText(row: Record<string, unknown>, column: TableColumn, value: number, rowIndex: number): string {
    const format = column.bar && column.bar !== true ? column.bar.formatValue : undefined;
    return format ? format(value, row) : String(this.getFormattedCellValue(row, column, rowIndex) ?? '');
  }

  /** Bar, zero line and amount of a cell; `null` renders the cell as text. */
  protected cellBar(row: Record<string, unknown>, column: TableColumn, rowIndex: number) {
    if (!column.bar) return null;
    const value = this.getCellValue(row, column.key);
    const scale = this.barScales().get(column.key);
    if (!scale || !isBarNumber(value)) return null;
    const { tone, diverging } = column.bar === true ? ({} as TableColumnBar) : column.bar;
    const { min, max, units } = scale;
    const low = Math.min(value, 0);
    return {
      tone: (typeof tone === 'function' ? tone(row, value) : tone) ?? 'primary',
      x: percentOf(low, min, max),
      // The length of the bar on the scale; a negative number without `diverging` has none.
      width: percentOf(Math.max(value, 0) - Math.max(low, min), 0, max - min),
      zero: diverging ? percentOf(0, min, max) : null,
      units,
      text: this.barText(row, column, value, rowIndex),
    };
  }

  /** A footer cell's text: as the column's cells write it, without a bar unless `bar.footer` (since 4.0). */
  protected getFooterText(row: Record<string, unknown>, column: TableColumn): unknown {
    const value = this.getCellValue(row, column.key);
    return column.bar && isBarNumber(value) ? this.barText(row, column, value, -1) : this.getFormattedCellValue(row, column, -1);
  }

  /** Since 4.0: a footer cell without a value; the phone list leaves it out. */
  protected isBlankFooter(row: Record<string, unknown>, column: TableColumn): boolean {
    if (this.hasCustomTemplate(column.key)) return false;
    const text = this.getFooterText(row, column);
    return text === null || text === undefined || text === '';
  }

  /**
   * Since 4.0: a footer's bar (`TableColumnBar.footer`) on the rows' scale and
   * zero line. A total beyond the scale runs to the track's end (`over`), the
   * rows keep their lengths. `null` without the flag: the footer is text.
   */
  protected footerBar(row: Record<string, unknown>, column: TableColumn) {
    if (!column.bar || column.bar === true || !column.bar.footer) return null;
    const value = this.getCellValue(row, column.key);
    const scale = this.barScales().get(column.key);
    if (!scale || !isBarNumber(value)) return null;
    const { tone, diverging } = column.bar;
    const { min, max, units } = scale;
    const low = Math.min(value, 0);
    return {
      tone: (typeof tone === 'function' ? tone(row, value) : tone) ?? 'primary',
      x: percentOf(low, min, max),
      width: percentOf(Math.max(value, 0) - Math.max(low, min), 0, max - min),
      zero: diverging ? percentOf(0, min, max) : null,
      units,
      text: this.barText(row, column, value, -1),
      over: value > max || (!!diverging && value < min),
    };
  }

  onRowClick(row: Record<string, unknown>, event?: Event): void {
    // Since 4.0: a row that `rowClickable` refuses emits nothing.
    if (!this.rowAccepts(row)) return;
    // Clickable rows (since 3.16): a click on a control inside the row is the
    // control's own. Without `clickable` every click reaches `rowClick`
    // (since 3.15).
    if (this.clickable() && event && isFromNestedControl(event)) return;
    this.rowClick.emit(row);
  }

  // -- Row Actions --
  /** Whether the trailing actions column should be rendered */
  protected readonly hasActions = computed(() => this.actions().length > 0);

  protected isActionHidden(
    action: TableAction,
    row: Record<string, unknown>,
    rowIndex: number
  ): boolean {
    return action.hidden ? action.hidden(row, rowIndex) : false;
  }

  protected isActionDisabled(
    action: TableAction,
    row: Record<string, unknown>,
    rowIndex: number
  ): boolean {
    return action.disabled ? action.disabled(row, rowIndex) : false;
  }

  /** Whether the action's button is busy (since 3.58): `loading` or its result for the row. */
  protected isActionLoading(
    action: TableAction,
    row: Record<string, unknown>,
    rowIndex: number
  ): boolean {
    return typeof action.loading === 'function' ? !!action.loading(row, rowIndex) : !!action.loading;
  }

  private readonly injector = inject(Injector);

  /** The `focusAction()` hook waiting for the next render. */
  private pendingActionFocus?: AfterRenderRef;

  /**
   * Moves the focus to the button of the action `actionKey` in the row whose
   * `idKey` value is `rowId` (compared as text, like selection), after the next
   * render (since 3.58), e.g. when the dialog that action opened closes
   * (WCAG 2.4.3). Flat and tree mode, for a row that is rendered now (current
   * page, passes the filters, not inside a collapsed group); it never changes
   * the page, a filter or an expanded state. A loading action is focused. Does
   * nothing, and doesn't throw, without `idKey`, for an empty or unknown
   * `rowId`, a row that isn't rendered, an unknown action key, an action hidden
   * in that row or natively disabled, or when the table is destroyed first. A
   * second call before that render replaces the first.
   * @param rowId The row's `idKey` value.
   * @param actionKey The `TableAction.key`.
   */
  focusAction(rowId: string, actionKey: string): void {
    this.pendingActionFocus?.destroy();
    this.pendingActionFocus = afterNextRender(
      () => {
        this.pendingActionFocus = undefined;
        if (!this.idKey() || !rowId) return;
        const rows = this.displayRows();
        const index = rows.findIndex((r) => r.key === String(rowId));
        if (index < 0) return;
        const { row, absIndex } = rows[index];
        // The n-th rendered action of the row: the ones not hidden for it, in `actions()` order.
        const visible = this.actions().filter((a) => !this.isActionHidden(a, row, absIndex));
        const at = visible.findIndex((a) => a.id === actionKey);
        if (at < 0) return;
        const button = this.rowEls()[index]?.nativeElement
          .querySelectorAll('.lc-table__actions > lc-button')
          .item(at)
          ?.querySelector('button');
        if (!button || button.disabled) return;
        button.focus();
      },
      { injector: this.injector },
    );
  }

  /**
   * Accessible name of an action button (since 3.36): `ariaLabel` (a string or
   * the row's result) over `tooltip`, `label` and `key`; without it, as before.
   */
  protected actionAriaLabel(
    action: TableAction,
    row: Record<string, unknown>,
    rowIndex: number
  ): string {
    const own = typeof action.ariaLabel === 'function' ? action.ariaLabel(row, rowIndex) : action.ariaLabel;
    if (own && own.trim()) return own;
    return action.tooltip ?? action.label ?? action.id;
  }

  /**
   * Handles an action button click. The DOM click is stopped from propagating
   * (see template `$event.stopPropagation()`), so the row's `rowClick` never fires.
   */
  protected onActionClick(
    action: TableAction,
    row: Record<string, unknown>,
    rowIndex: number
  ): void {
    this.actionClick.emit({
      action: action.id,
      row,
      rowIndex,
    });
  }

  // -- Tree keyboard model -----------------------------------------------------
  // `role="treegrid"` promises a composite widget: one tab stop, arrows to move
  // between rows, Right/Left to open/close a group or step into/out of it. The
  // rows carry a roving tabindex; the focused row is remembered by key so it
  // survives re-renders, and falls back to the first row when it is gone.

  private readonly rowEls = viewChildren<ElementRef<HTMLTableRowElement>>('dataRow');
  private readonly focusedRowKey = signal<unknown>(null);

  /** Key of the row that holds the tab stop. */
  private readonly effectiveFocusedKey = computed(() => {
    const rows = this.displayRows();
    const key = this.focusedRowKey();
    // Since 4.0: the roving stop rests on a row that accepts it (`rowClickable`).
    const accepts = (r: DisplayRow) => this.rowAccepts(r.row);
    if (rows.some((r) => r.key === key && accepts(r))) return key;
    return (rows.find(accepts) ?? rows[0])?.key;
  });

  /** Since 4.0: `rowClickable` lets this row emit `rowClick` (unset: every row). */
  protected rowAccepts(row: Record<string, unknown>): boolean {
    return this.rowClickable()?.(row) ?? true;
  }

  /** Since 4.0: a clickable row: `clickable` and `rowClickable` agree. Its pointer, hover and tab stop. */
  protected isRowClickable(row: Record<string, unknown>): boolean {
    return this.clickable() && this.rowAccepts(row);
  }

  protected rowTabindex(dr: DisplayRow): number | null {
    // Flat mode: a tab stop per data row only with `clickable` (since 3.16).
    if (!this.treeMode()) return this.isRowClickable(dr.row) ? 0 : null;
    if (!this.rowAccepts(dr.row)) return -1;
    return dr.key === this.effectiveFocusedKey() ? 0 : -1;
  }

  protected onRowFocus(dr: DisplayRow): void {
    if (this.treeMode()) this.focusedRowKey.set(dr.key);
  }

  protected onRowKeydown(event: KeyboardEvent, dr: DisplayRow): void {
    if (!this.treeMode()) {
      // Clickable flat rows (since 3.16): Enter and Space on the row itself.
      // Keys of a nested control (a button, a link, a switch) stay the
      // control's.
      if (!this.isRowClickable(dr.row) || event.target !== event.currentTarget) return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault(); // Space would scroll the page
      this.rowClick.emit(dr.row);
      return;
    }
    // Keys typed into an inline editor or the row's own controls are theirs.
    if ((event.target as HTMLElement).tagName === 'INPUT') return;
    // Since 3.58: Enter and Space on a nested control (a row action, the
    // chevron) are that control's: no `rowClick`, no selection toggle, and no
    // `preventDefault()` that would cancel its click. Arrows still move rows.
    const rowEl = event.currentTarget as Element | null;
    if ((event.key === 'Enter' || event.key === ' ') && rowEl && event.target !== rowEl) return;
    const rows = this.displayRows();
    const index = rows.findIndex((r) => r.key === dr.key);
    if (index < 0) return;

    switch (readingKey(event)) {
      case 'ArrowDown':
        this.moveRowFocus(index + 1);
        break;
      case 'ArrowUp':
        this.moveRowFocus(index - 1);
        break;
      case 'Home':
        this.moveRowFocus(0);
        break;
      case 'End':
        this.moveRowFocus(rows.length - 1);
        break;
      case 'ArrowRight':
        if (!dr.hasChildren) return;
        if (dr.expanded) {
          // First child; an open lazy row without children has none (since 3.43).
          if (!(rows[index + 1]?.depth > dr.depth)) return;
          this.moveRowFocus(index + 1);
        } else if (dr.id) this.toggleRow(dr);
        break;
      case 'ArrowLeft':
        if (dr.hasChildren && dr.expanded && dr.id) {
          this.toggleRow(dr);
        } else if (dr.depth > 0) {
          // Step out to the parent: the nearest row above with a smaller depth.
          for (let i = index - 1; i >= 0; i--) {
            if (rows[i].depth < dr.depth) {
              this.moveRowFocus(i);
              break;
            }
          }
        } else {
          return;
        }
        break;
      case 'Enter':
        if (this.rowAccepts(dr.row)) this.rowClick.emit(dr.row);
        break;
      case ' ':
        if (!this.selectable()) return;
        this.toggleRowSelect(dr.row);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private moveRowFocus(index: number): void {
    const rows = this.displayRows();
    if (index < 0 || index >= rows.length) return;
    this.focusedRowKey.set(rows[index].key);
    this.rowEls()[index]?.nativeElement.focus();
  }

  /**
   * Moves the focus to the row whose `idKey` value is `rowId` (since 4.0): onto
   * its link where it has one (`lcTableRowLink`), else onto the row itself, and
   * in tree mode the roving tab stop moves there too. Since 4.1 a row that isn't
   * clickable takes `tabindex="-1"`: it holds the focus without being a tab stop,
   * and Tab goes on to the next control. The focus ring always shows, also after a
   * click. A row that is not rendered now (another page, a filter, a collapsed
   * group) is left alone, and so is an unknown or empty `rowId`; nothing is
   * thrown. Synchronous: call it after the render that shows the row, e.g. from
   * `afterNextRender`.
   * @param rowId The row's `idKey` value, compared as text.
   */
  focusRow(rowId: string): void {
    if (!this.idKey() || !rowId) return;
    const rows = this.displayRows();
    const index = rows.findIndex((r) => r.key === String(rowId));
    if (index < 0) return;
    const element = this.rowEls()[index]?.nativeElement;
    if (!element) return;
    const link = element.querySelector<HTMLElement>('.lc-table__row-link');
    if (this.treeMode()) this.focusedRowKey.set(rows[index].key);
    if (!link && !element.hasAttribute('tabindex')) element.tabIndex = -1;
    (link ?? element).focus({ focusVisible: true });
  }

  // -- Tree expand / collapse --------------------------------------------------

  /**
   * Whether the parent row with the given id is currently expanded. A row
   * without loaded children (a lazy row, since 3.43) is not seeded by
   * `defaultExpanded`: it starts collapsed.
   */
  protected isExpanded(id: string, loaded = true): boolean {
    const controlled = this.expandedIds();
    if (controlled !== undefined) return controlled.includes(id);
    const override = this.expandOverrides().get(id);
    if (override !== undefined) return override;
    return loaded && this.defaultExpanded();
  }

  /** Whether `hasChildrenKey` marks the row as expandable (since 3.43). */
  private isLazyParent(row: Record<string, unknown>): boolean {
    const key = this.hasChildrenKey();
    return !!key && !!row[key];
  }

  /** Chevron click: toggle expand state without triggering the row click. */
  protected onChevronClick(displayRow: DisplayRow, event: Event): void {
    event.stopPropagation();
    if (displayRow.id) this.toggleRow(displayRow);
  }

  private toggleRow(dr: DisplayRow): void {
    const id = dr.id as string;
    const row = dr.row;
    // Read the signals, not `dr.expanded`, so two toggles before a render
    // still flip twice. `loaded` matches the walk in `displayRows`.
    const loaded = (this.treeSorted().childrenOf.get(id)?.length ?? 0) > 0;
    const expanded = !this.isExpanded(id, loaded);
    this.expandOverrides.update((map) => {
      const next = new Map(map);
      next.set(id, expanded);
      return next;
    });
    this.rowToggle.emit({ id, expanded, row });
    this.expandedIdsChange.emit(this.nextExpandedIds(id, expanded));
  }

  /** The full list of expanded parent ids after applying a single toggle. */
  private nextExpandedIds(changedId: string, changedExpanded: boolean): string[] {
    const controlled = this.expandedIds();
    const overrides = this.expandOverrides();
    const { childrenOf } = this.treeBuild();
    const parentIds = Array.from(childrenOf.keys());
    // Lazy rows (since 3.43) join the list after the rows with loaded children.
    const idKey = this.idKey();
    if (this.hasChildrenKey() && idKey) {
      for (const row of this.data()) {
        const id = String(row[idKey] ?? '');
        if (id && this.isLazyParent(row) && !childrenOf.has(id) && !parentIds.includes(id)) {
          parentIds.push(id);
        }
      }
    }
    return parentIds.filter((pid) => {
      if (pid === changedId) return changedExpanded;
      if (controlled !== undefined) return controlled.includes(pid);
      const override = overrides.get(pid);
      return override !== undefined ? override : childrenOf.has(pid) && this.defaultExpanded();
    });
  }

  // -- Pagination --
  protected goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  protected onPageSizeChange(event: Event): void {
    const newSize = Number((event.target as HTMLSelectElement).value);
    this.internalPageSize.set(newSize);
    this.currentPage.set(0);
  }

  protected onPageSizeModelChange(value: string | number | null): void {
    if (value == null) {
      return;
    }
    const parsed = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(parsed)) {
      return;
    }
    this.internalPageSize.set(parsed);
    this.currentPage.set(0);
  }

  // -- Load on scroll --
  /** Since 4.0: the next `pageSize` rows. */
  private showMore(): void {
    if (this.hasMore()) this.visibleRows.set(this.shownCount() + this.pageSize());
  }

  /**
   * Since 4.0: the button. The new rows push it away (and the last step removes
   * it), so the focus goes on at the first of them.
   */
  protected showMoreByButton(): void {
    const first = this.displayRows().length;
    this.showMore();
    afterNextRender(
      () => {
        const row = this.wrapperEl()?.nativeElement.querySelectorAll<HTMLElement>('tbody > tr')[first];
        if (!row) return;
        const target = row.querySelector<HTMLElement>('.lc-table__row-link') ?? row;
        if (target === row && !row.hasAttribute('tabindex')) row.tabIndex = -1;
        target.focus();
      },
      { injector: this.injector }
    );
  }

  protected get paginationStart(): number {
    if (this.totalRows() === 0) return 0;
    return this.currentPage() * this.internalPageSize() + 1;
  }

  protected get paginationEnd(): number {
    return Math.min((this.currentPage() + 1) * this.internalPageSize(), this.totalRows());
  }

  // -- Selection --
  // Keyed by row identity (see `DisplayRow.key`), never by position: a sort or
  // filter changes where a row is shown, not which row it is.
  protected toggleSelectAll(): void {
    const selected = new Set(this.selectedRows());
    const rows = this.displayRows();
    const allSelected = this.allSelected();

    rows.forEach((r) => {
      if (allSelected) selected.delete(r.key);
      else selected.add(r.key);
    });

    this.selectedRows.set(selected);
    this.emitSelectionChange();
  }

  /** Clears the selection (since 4.0), for example after a bulk action. */
  clearSelection(): void {
    if (this.selectedRows().size === 0) return;
    this.selectedRows.set(new Set());
    this.emitSelectionChange();
  }

  /** Since 4.0: the rows of the selection bar, in data order. */
  protected readonly selectedData = computed(() => {
    const keys = this.selectedRows();
    return keys.size === 0 ? [] : this.data().filter((row) => keys.has(this.rowKey(row)));
  });

  /** Since 4.0: the focus came into the selection bar. */
  protected onSelectionBarFocus(): void {
    this.focusWasInBar = true;
  }

  /** Since 4.0: from a selected row to the first action of the selection bar. */
  protected focusSelectionBar(event: Event): void {
    event.stopPropagation();
    this.selectionBarEl()
      ?.nativeElement.querySelector<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled)')
      ?.focus();
  }

  /** Since 4.0: for the selection bar's template. */
  protected readonly clearSelected = (): void => this.clearSelection();

  protected toggleRowSelect(row: Record<string, unknown>): void {
    const key = this.rowKey(row);
    const selected = new Set(this.selectedRows());
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    this.selectedRows.set(selected);
    this.emitSelectionChange();
  }

  /** Since 4.0: the accessible name of a row checkbox. */
  protected rowSelectName(row: Record<string, unknown>, index: number): string {
    const label = this.selectRowAriaLabel();
    return typeof label === 'function' ? label(row, index) : `${label} ${index + 1}`;
  }

  protected isRowSelected(row: Record<string, unknown>): boolean {
    return this.selectedRows().has(this.rowKey(row));
  }

  private emitSelectionChange(): void {
    const keys = this.selectedRows();
    // In data order, so the consumer gets a stable list whatever the sort.
    const selected = this.data().filter((row) => keys.has(this.rowKey(row)));
    this.selectionChange.emit({ selected, allSelected: this.allSelected() });
  }

  // -- Column Filters --
  protected onFilterChange(columnKey: string, value: string): void {
    const filters = { ...this.columnFilters(), [columnKey]: value };
    this.columnFilters.set(filters);
    this.currentPage.set(0);
    if (this.loadOnScroll()) this.visibleRows.set(undefined);
  }

  protected getFilterValue(columnKey: string): string {
    return this.columnFilters()[columnKey] || '';
  }

  // -- Inline Editing --
  // Keyed by row identity too — the edited cell is the one the user clicked,
  // whichever position sorting put it in.
  protected startEdit(row: Record<string, unknown>, column: string, currentValue: unknown): void {
    if (!this.editable()) return;
    const col = this.columns().find(c => c.key === column);
    if (col && col.editable === false) return;
    this.editingCell.set({ key: this.rowKey(row), column });
    this.editValue.set(String(currentValue ?? ''));
  }

  protected isEditing(row: Record<string, unknown>, column: string): boolean {
    const cell = this.editingCell();
    return cell !== null && cell.key === this.rowKey(row) && cell.column === column;
  }

  protected commitEdit(row: Record<string, unknown>, column: string): void {
    // Only the cell being edited commits: the input's blur arrives after Enter
    // or Escape already ended the edit, and must not commit (or re-commit).
    if (!this.isEditing(row, column)) return;
    const oldValue = row[column];
    const newValue = this.editValue();
    this.editingCell.set(null);
    this.editValue.set('');
    if (String(oldValue ?? '') !== newValue) {
      const rowIndex = this.dataIndexMap().get(row) ?? -1;
      this.cellEdit.emit({ row, column, oldValue, newValue, rowIndex });
    }
  }

  protected cancelEdit(): void {
    this.editingCell.set(null);
    this.editValue.set('');
  }

  protected onEditKeydown(event: KeyboardEvent, row: Record<string, unknown>, column: string): void {
    if (event.key === 'Enter') {
      this.commitEdit(row, column);
    } else if (event.key === 'Escape') {
      this.cancelEdit();
    }
  }

  /** Enter/Space on a focused sortable header sorts, like a click does. */
  protected onHeaderKeydown(event: KeyboardEvent, columnKey: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.handleSort(columnKey);
    }
  }

  protected getInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
