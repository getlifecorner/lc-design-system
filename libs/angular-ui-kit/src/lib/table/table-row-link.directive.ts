import { Directive } from '@angular/core';

/**
 * The link of a Table row (since 4.0), inside an `lcTableCell` template: its
 * target covers the whole row, so a click anywhere opens it, a middle click or
 * Ctrl/Cmd click opens a new browser tab, and the row stays one tab stop. The
 * checkbox, buttons and other links of the row keep their own clicks.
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
