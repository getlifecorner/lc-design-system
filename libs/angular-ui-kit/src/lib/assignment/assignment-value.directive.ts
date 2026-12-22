import { Directive, inject, input, type OnChanges } from '@angular/core';
import { SelectComponent } from '@lifecorner/angular-ui-kit/select';

/**
 * Writes the assigned item into the slot's `lc-select` within the same render
 * (internal): `ngModel` writes later, so prerendered HTML would miss the value.
 */
@Directive({ selector: 'lc-select[lcAssignmentValue]', standalone: true })
export class AssignmentValueDirective implements OnChanges {
  private readonly select = inject(SelectComponent);

  /** The slot's row: a new object after every change, so a value the page takes back is written again. */
  readonly lcAssignmentValue = input.required<{ readonly item: { readonly key: string } | null }>();

  ngOnChanges(): void {
    this.select.writeValue(this.lcAssignmentValue().item?.key ?? null);
  }
}
