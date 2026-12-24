import { Directive } from '@angular/core';

/**
 * The link of a Table row (since 4.0), inside an `lcTableCell` template: its
 * target covers the whole row, so a click anywhere opens it, a middle click or
 * Ctrl/Cmd click opens a new browser tab, and the row stays one tab stop. The
 * checkbox, buttons and other links of the row keep their own clicks.
 *
 * Tree mode: the link works on any row of a tree. Put it on the rows that open
 * something and leave the others plain (a group row): a row without a link is
 * not a link target, so its click still emits `rowClick` and its chevron still
 * toggles it, and `TableComponent.focusRow` focuses its row. Only the rows with
 * a link show the pointer and get the hover of a link row. A link in a row that
 * is not clickable (`rowClickable` refuses it) still opens its own target.
 *
 * @example
 * ```html
 * <ng-template lcTableCell="subject" let-row>
 *   <a lcTableRowLink [routerLink]="['/projects', row.id]">{{ row.subject }}</a>
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'a[lcTableRowLink]',
  standalone: true,
  host: { class: 'lc-table__row-link' },
})
export class TableRowLinkDirective {}
