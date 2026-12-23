import { InjectionToken, Signal } from '@angular/core';
import type { CheckboxSize } from './checkbox.component';

/**
 * What an `lc-checkbox` inside an `lc-checkbox-group` reads from its group:
 * the size, the group's states and the checked values. Provided by
 * `CheckboxGroupComponent`; a checkbox without a group works on its own as before.
 */
export interface CheckboxGroupContext {
  /** Size of every checkbox that has no `size` bound itself. */
  readonly groupSize: Signal<CheckboxSize>;
  readonly groupDisabled: Signal<boolean>;
  readonly groupInvalid: Signal<boolean>;
  /**
   * Every checkbox in the group is read-only (since 3.42). Optional, so an
   * outside implementation of this interface still compiles.
   */
  readonly groupReadonly?: Signal<boolean>;
  /** The `value`s of the checked checkboxes. */
  readonly selectedValues: Signal<readonly string[]>;
  /** Called by a checkbox with a `value` that the person checks or unchecks. */
  toggle(value: string, checked: boolean): void;
  /**
   * Called when a checkbox loses the focus (since 4.0, before `touch()`): the
   * group marks its form control as touched once the focus leaves the group.
   */
  optionBlurred(event: Event): void;
}

export const CHECKBOX_GROUP = new InjectionToken<CheckboxGroupContext>('CHECKBOX_GROUP');
