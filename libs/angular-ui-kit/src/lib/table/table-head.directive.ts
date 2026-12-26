import { Directive, input, TemplateRef, inject } from '@angular/core';
import type { TableColumn } from './table.component';

/**
 * Content under a column's label in the head of the Table component (since 3.65),
 * for example the time scale of an `lc-term-band` column or a legend.
 *
 * The label stays the name of the column, and sorting and the sticky head work
 * as before: hide a drawing from assistive technology (`lc-term-scale` does it
 * itself) and add no control. As soon as one column has such content, every
 * head cell aligns to the top.
 *
 * @example
 * ```html
 * <lc-table [columns]="columns" [data]="data">
 *   <ng-template lcTableHead="term">
 *     <lc-term-scale scaleStart="2026-10-01" scaleEnd="2028-03-31" />
 *   </ng-template>
 *   <ng-template lcTableCell="term" let-row>
 *     <lc-term-band scaleStart="2026-10-01" scaleEnd="2028-03-31" [start]="row.start" [end]="row.end" />
 *   </ng-template>
 * </lc-table>
 * ```
 */
@Directive({
  selector: '[lcTableHead]',
  standalone: true,
})
export class TableHeadDirective {
  /**
   * The column key this template applies to; the template gets the column as `$implicit`
   * @default ''
   */
  readonly columnKey = input('', { alias: 'lcTableHead' });

  public template = inject(TemplateRef<{ $implicit: TableColumn }>);
}
