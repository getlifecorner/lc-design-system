import { computed, Signal } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

/** The errors Angular's forms pass to a control's `errors` input. */
export type FieldErrors = readonly ValidationError.WithOptionalFieldTree[];

/** What a field shows of the state its form passes to it. */
export interface ShownFieldError {
  /** The form reports an error and the user has been in the field. */
  readonly shown: boolean;
  /** The first message among the errors; `''` when none carries one. */
  readonly message: string;
}

/**
 * The error a field shows for the state Angular's forms pass to it (since 4.0).
 *
 * A form reports `invalid` and `errors` from the first render, so a new form
 * would open with every required field in red. The field therefore waits until
 * the form says `touched`. Without a form `touched` stays `true` and the inputs
 * count at once, as they did in 3.x.
 */
export function shownFieldError(
  errors: Signal<FieldErrors>,
  invalid: Signal<boolean>,
  touched: Signal<boolean>,
): Signal<ShownFieldError> {
  return computed(() => {
    const list = errors();
    const shown = touched() && (invalid() || list.length > 0);
    return { shown, message: shown ? (list.find((error) => error.message)?.message ?? '') : '' };
  });
}
