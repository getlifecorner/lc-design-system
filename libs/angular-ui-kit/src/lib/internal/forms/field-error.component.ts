import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The message of a bound form below a field that has no error text of its own
 * (since 4.0). Internal: link it from the control with `aria-describedby`.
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
      line-height: 1.4;
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldErrorComponent {}
