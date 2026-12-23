import { Directive, inject, TemplateRef } from '@angular/core';

/** What an `lcTableSelectionBar` template gets (since 4.0). */
export interface TableSelectionBarContext {
  /** The selected rows, in data order. */
  $implicit: Record<string, unknown>[];
  /** Clears the selection. */
  clear: () => void;
}

/**
 * The actions for the selected rows of a `selectable` Table (since 4.0). While
 * rows are selected, a bar with their number (`selectionLabel`) and this
 * content stays at the lower edge of the table.
 *
 * @example
 * ```html
 * <lc-table [columns]="columns" [data]="data" idKey="id" [selectable]="true">
 *   <ng-template lcTableSelectionBar let-rows let-clear="clear">
 *     <lc-button variant="outline" size="sm" (clicked)="assign(rows)">Assign</lc-button>
 *     <lc-button variant="ghost" size="sm" (clicked)="clear()">Clear</lc-button>
 *   </ng-template>
 * </lc-table>
 * ```
 */
@Directive({
  selector: '[lcTableSelectionBar]',
  standalone: true,
})
export class TableSelectionBarDirective {
  readonly template = inject<TemplateRef<TableSelectionBarContext>>(TemplateRef);

  static ngTemplateContextGuard(_: TableSelectionBarDirective, context: unknown): context is TableSelectionBarContext {
    return true;
  }
}
