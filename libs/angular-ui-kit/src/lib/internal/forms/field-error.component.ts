import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The error below a field: the `error` of the page, else the message of the bound
 * form (since 4.0). Internal: link it from the control with `aria-describedby`.
 */
@Component({
  selector: 'lc-field-error',
  template: '<ng-content />',
  host: { role: 'alert' },
  styles: `
    :host {
      display: block;
      margin-top: var(--lc-space-1);
      color: var(--lc-tone-danger);
      font-size: var(--lc-font-size-xs);
      line-height: var(--lc-line-height-normal);
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldErrorComponent {}
