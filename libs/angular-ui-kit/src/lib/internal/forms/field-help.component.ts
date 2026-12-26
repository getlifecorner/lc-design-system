import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The helper text below a field (since 4.1), where `lc-field-error` stands when there
 * is an error. Internal: link it from the control with `aria-describedby`.
 */
@Component({
  selector: 'lc-field-help',
  template: '<ng-content />',
  styles: `
    :host {
      display: block;
      margin-top: var(--lc-space-1);
      color: var(--lc-ink-2);
      font-size: var(--lc-font-size-xs);
      line-height: var(--lc-line-height-normal);
      overflow-wrap: anywhere;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldHelpComponent {}
