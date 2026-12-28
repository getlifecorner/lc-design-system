import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { RouterLink, type Params } from '@angular/router';
import { formatChartValue } from '@lifecorner/angular-ui-kit/internal/chart';

/** Area colour of a bar in `lc-bar-list`: 1 to 6 as on navigation items, tabs and icon tiles, 0 is neutral. */
export type BarListAccent = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** How the rows are laid out: name, bar and number in one line, or the bar under the name (`stacked`). */
export type BarListLayout = 'rows' | 'stacked';

/** A row of `lc-bar-list`: a name, a number and where it leads. */
export interface BarListItem {
  /** Key of the row in `selected`. Default: `label`, so labels have to differ. */
  id?: string;
  /** What is counted. */
  label: string;
  /** A short line under the name, such as a hint or a stage's rule. Optional. */
  description?: string;
  /** The number the bar's length shows. A negative number counts as 0. */
  value: number;
  /** The number as it is shown, in place of `formatValue`. */
  valueText?: string;
  /** Area colour of this bar. Default: the list's `accent`. */
  accent?: BarListAccent;
  /**
   * CSS colour of this bar, for a meaning the area colours don't have, such as
   * `var(--lc-signal-danger)`. Wins over `accent`. Needs 3:1 on the ground.
   */
  color?: string;
  /** URL the row links to. Ignored with `selectable`. */
  href?: string;
  /** In-app route the row links to (`RouterLink` commands); `href` wins. Ignored with `selectable`. */
  route?: string | readonly unknown[] | null;
  /** Query parameters of `route`. */
  queryParams?: Params | null;
}

/** Signature of `lc-bar-list`'s `formatValue` and `valueAriaLabel`. */
export type BarListValueFormatter = (value: number, item: BarListItem) => string;

/** Payload of `linkClick`: the row and the browser's click event. */
export interface BarListLinkClickEvent {
  item: BarListItem;
  event: MouseEvent;
}

interface BarListRow {
  readonly id: string;
  readonly item: BarListItem;
  readonly link: 'href' | 'route' | null;
  /** Length of the bar in percent; 0 draws none. */
  readonly share: number;
  readonly color: string;
  readonly text: string;
  readonly spoken: string | null;
}

/**
 * Bar list (since 4.0): how a total spreads over a few names, one row each with
 * the name, a bar and the number. For a small card beside or above a list, or,
 * with `layout="stacked"`, a narrow one. Rows can carry a `description` line.
 *
 * Use for a few names with one number each, optionally as filters; rows that carry further columns are a table with a bar column (`lc-table`).
 *
 * - Plain rows show the numbers. With `href` or `route` a row is a link to what
 *   it counts.
 * - `selectable` makes every row a toggle button, so the card is the filter of the
 *   list below it: bind `selected`.
 * - The bars share one scale, from 0 to the largest value or to `max`. The number
 *   is always written beside the bar, so the bar itself is hidden from assistive
 *   technology.
 * - A row is 24 px high beside a mouse and 44 px on touch devices and below
 *   1024 px.
 *
 * Up to about eight rows. For axes, negative values or a target use
 * `lc-bar-chart`, for parts of a whole in one bar `lc-stacked-bar-chart`.
 *
 * CSS hooks:
 * - `--lc-bar-list-label-width` — width of the names' column, for lists that
 *   stand side by side. Default: as wide as the longest name, up to 40 %.
 * - `--lc-bar-list-row-height` — least height of a row beside a mouse (default
 *   `24px`); on touch devices and below 1024 px a row has 44 px or more.
 *
 * @example
 * ```html
 * <h2 id="by-status">Status</h2>
 * <lc-bar-list ariaLabelledBy="by-status" [items]="counts()" [selectable]="true" [(selected)]="status" />
 * ```
 */
@Component({
  selector: 'lc-bar-list',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './bar-list.component.html',
  styleUrl: './bar-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lc-bar-list' },
})
export class BarListComponent {
  /** The rows, in the order they are shown. */
  readonly items = input.required<readonly BarListItem[]>();

  /**
   * Makes every row a toggle button (`aria-pressed`) that adds itself to
   * `selected` or takes itself out. Links are ignored then.
   * @default false
   */
  readonly selectable = input(false);

  /**
   * The ids of the pressed rows (`item.id`, else `item.label`), with
   * `selectable`. Two-way.
   * @default []
   */
  readonly selected = model<readonly string[]>([]);

  /**
   * `rows`: name, bar and number on one line, a grid shared by all rows. `stacked`:
   * the name and the number on one line, the bar over the full width below. Use
   * `stacked` for narrow cards and long names. The number never wraps, so with enlarged
   * text a fixed `--lc-bar-list-label-width` can leave no room for the bar in `rows`: use
   * `stacked` in a narrow list, or give that width in %.
   * @default 'rows'
   */
  readonly layout = input<BarListLayout>('rows');

  /**
   * Draws the bar of each row. Without bars a row is name and number, which is
   * what a plain list of stages needs.
   * @default true
   */
  readonly showBars = input(true);

  /**
   * Area colour of all bars without a colour of their own.
   * @default 1
   */
  readonly accent = input<BarListAccent>(1);

  /**
   * The value of a full bar, for lists that share a scale.
   * @default the largest value
   */
  readonly max = input<number>();

  /**
   * Formats the number of a row, for the language or a unit. A row's `valueText`
   * wins.
   * @default float-safe `String(value)`
   */
  readonly formatValue = input<BarListValueFormatter>(formatChartValue);

  /**
   * What assistive technology hears instead of the shown number, for example
   * "4 tasks" and "1 task". Keep the shown number in it.
   * @default undefined
   */
  readonly valueAriaLabel = input<BarListValueFormatter>();

  /**
   * Accessible name of the list. Give it this or `ariaLabelledBy`.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Id of the element that names the list, usually the card's title. Wins over
   * `ariaLabel`.
   * @default undefined
   */
  readonly ariaLabelledBy = input<string>();

  /**
   * A plain click on a row with `href`. Call `event.preventDefault()` and use your
   * router to stay in the app; modifier and middle clicks are never emitted, so
   * "open in new tab" keeps working. Rows with `route` need no handler.
   */
  readonly linkClick = output<BarListLinkClickEvent>();

  protected readonly rows = computed<readonly BarListRow[]>(() => {
    const items = this.items();
    const values = items.map(({ value }) => (Number.isFinite(value) ? Math.max(0, value) : 0));
    const max = this.max() ?? Math.max(0, ...values);
    const format = this.formatValue();
    const speak = this.valueAriaLabel();
    return items.map((item, i) => ({
      id: item.id ?? item.label,
      item,
      link: item.href ? 'href' : item.route?.length ? 'route' : null,
      share: max > 0 ? Math.min(100, (values[i] / max) * 100) : 0,
      color: item.color ?? `var(--lc-area-${item.accent ?? this.accent()})`,
      text: item.valueText ?? format(item.value, item),
      spoken: speak ? speak(item.value, item) : null,
    }));
  });

  protected toggle(id: string): void {
    this.selected.update((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  }

  protected onLinkClick(event: MouseEvent, item: BarListItem): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    this.linkClick.emit({ item, event });
  }
}
