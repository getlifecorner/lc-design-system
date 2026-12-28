import { Directive } from '@angular/core';
import type { AssignmentItem, AssignmentSlot } from './assignment.component';

/** The context of `ng-template[lcAssignmentAction]`: the slot, and as `item` what it holds (since 3.65). */
export interface AssignmentActionContext {
  /** The slot of the row (`let-slot`). */
  $implicit: AssignmentSlot;
  /** The item the slot holds, else `null` (`let-item="item"`). */
  item: AssignmentItem | null;
}

/**
 * A trailing action per slot of `lc-assignment`, for example an options button
 * (since 3.65). The template is rendered at the end of every slot row. All groups keep
 * one column for the action; where the component is narrower than 36rem it stands in the
 * line of the slot's label.
 *
 * @example
 * ```html
 * <lc-assignment [slots]="slots" [items]="items" [(value)]="value">
 *   <ng-template lcAssignmentAction let-slot let-item="item">
 *     <lc-button variant="ghost" hitArea="touch" [ariaLabel]="'Options for ' + slot.label" (clicked)="open(slot)">…</lc-button>
 *   </ng-template>
 * </lc-assignment>
 * ```
 */
@Directive({ selector: 'ng-template[lcAssignmentAction]', standalone: true })
export class AssignmentActionDirective {
  /** Types the template variables. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the type predicate is the guard's whole job
  static ngTemplateContextGuard(_directive: AssignmentActionDirective, context: unknown): context is AssignmentActionContext {
    return true;
  }
}
