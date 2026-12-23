import { Injectable } from '@angular/core';
import type { AbstractControl, ValidationErrors, Validator } from '@angular/forms';

/**
 * Hands the datepicker's own checks to a reactive or `ngModel` control (since
 * 4.0). Internal, and a provider of its own instead of the component: the
 * component asks for its control while it is created, and the control asks for
 * its validators at the same moment.
 */
@Injectable()
export class DatepickerValidator implements Validator {
  /** The errors for a value of the control; set by the datepicker. */
  check: (value: unknown) => ValidationErrors | null = () => null;

  /** Has the control validate again, when the errors change but its value does not. */
  changed: () => void = () => undefined;

  validate(control: AbstractControl): ValidationErrors | null {
    return this.check(control.value);
  }

  registerOnValidatorChange(changed: () => void): void {
    this.changed = changed;
  }
}
