import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { CheckboxComponent, CheckboxSize } from './checkbox.component';
import { CHECKBOX_GROUP, CheckboxGroupContext } from './checkbox-group.token';

let nextUniqueId = 0;

export type CheckboxGroupOrientation = 'vertical' | 'horizontal';

/**
 * A group of `lc-checkbox`es for a multiple choice: a native `<fieldset>` named
 * by its `<legend>`. It has group help text and one group error, both linked by
 * `aria-describedby`. The group passes its `size`, `disabled` and invalid state
 * to every checkbox inside and holds the `value`s of the checked ones
 * (`[(value)]`, `[formField]`, `[formControl]` or `[(ngModel)]` on the group;
 * since 4.0 as a `FormValueControl`).
 *
 * Always set `legend` (hide it with `legendHidden`): it is the group's name.
 * `required` marks the group, not the checkboxes (a required checkbox must be
 * checked); validate the value (e.g. `Validators.required`) and set `error`.
 *
 * Use when all options fit on screen and should be seen at once. A long list searched in a panel is `lc-select` with `multiple`.
 *
 * @example
 * ```html
 * <lc-checkbox-group legend="Rollen" helperText="Mehrere Rollen sind möglich." [required]="true"
 *                    requiredAriaLabel="required" [error]="rolesError" [(value)]="roles">
 *   <lc-checkbox value="administration" label="Administration" />
 *   <lc-checkbox value="controlling" label="Controlling" />
 *   <lc-checkbox value="cfo" label="CFO" />
 * </lc-checkbox-group>
 * ```
 */
@Component({
  selector: 'lc-checkbox-group',
  templateUrl: './checkbox-group.component.html',
  styleUrl: './checkbox-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  providers: [{ provide: CHECKBOX_GROUP, useExisting: forwardRef(() => CheckboxGroupComponent) }],
})
export class CheckboxGroupComponent implements OnChanges, CheckboxGroupContext, FormValueControl<string[]> {
  /**
   * The group's question, rendered as the `<legend>` (its accessible name).
   * @default ''
   */
  readonly legend = input<string>('');

  /**
   * Hide the legend visually; screen readers still read it.
   * @default false
   */
  readonly legendHidden = input<boolean>(false);

  /**
   * Shows the legend in quiet ink and regular weight (since 4.1), for a group
   * whose question already stands above it. It stays the group's `<legend>`.
   * @default false
   */
  readonly legendMuted = input<boolean>(false);

  /**
   * Help for the whole group, below the legend; describes the group. An error text
   * replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * One error for the whole group, below the checkboxes: shown and announced
   * once, describes the group and marks every checkbox invalid. It replaces the
   * helper text (since 4.0).
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * The group needs an answer: `*` after the legend, and the group's name ends
   * in `requiredAriaLabel`. The checkboxes stay optional (a required checkbox
   * must be checked); validate the value (e.g. `Validators.required`) and set `error`.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show the `*` marker (and its spoken label) after the legend of a required group.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Spoken label of the `*` marker.
   * @default 'required'
   */
  readonly requiredAriaLabel = input<string>('required');

  /**
   * Disables the fieldset and every checkbox in it.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Every checkbox in the group is read-only (see `lc-checkbox` `readonly`);
   * the value can't change.
   * @default false
   */
  readonly readonly = input<boolean>(false);

  /**
   * `vertical` stacks the checkboxes; `horizontal` puts them in a row that wraps.
   * @default 'vertical'
   */
  readonly orientation = input<CheckboxGroupOrientation>('vertical');

  /**
   * Size of every checkbox in the group; a `size` bound on a checkbox wins.
   * `lg` rows are 44 px touch targets.
   * @default 'md'
   */
  readonly size = input<CheckboxSize>('md');

  /**
   * The `value`s of the checked checkboxes, in the order of the checkboxes
   * (two-way bindable, or a form control on the group). Checkboxes without a
   * `value` are not part of it. Emits `valueChange` when the user toggles a checkbox;
   * a value written by the page or a form does not emit (since 4.0).
   * @default []
   */
  readonly value = model<string[]>([]);

  /**
   * The field shows `value` alone (since 4.2): when the page keeps or writes back the
   * old value after `valueChange`, the old choice shows again. Off, the user's choice
   * stays until `value` changes. In a form the field always follows the form.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the checkboxes once the user has been in
   * it. A set `error` wins.
   * @default []
   */
  readonly errors = input<FieldErrors>([]);

  /**
   * Whether the user has been in the field (since 4.0), set by Angular's forms.
   * While it is `false`, errors of the form stay hidden, so a new form does not
   * open in red. Without a form `errors` and `invalid` show at once.
   * @default true
   */
  readonly touched = input<boolean>(true);

  /**
   * Marks the field invalid without a message (since 4.0), as in `lc-input`:
   * error state of every checkbox. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  readonly groupId = `lc-checkbox-group-${nextUniqueId++}`;
  readonly helpId = `${this.groupId}-help`;
  readonly errorId = `${this.groupId}-error`;

  private readonly checkboxes = contentChildren(CheckboxComponent, { descendants: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form, and with `controlled`, a value that is set back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value', this.controlled);

  /** The one message of the group: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** The help text, unless an error text replaces it (since 4.0). */
  protected readonly showsHelper = computed(() => !!this.helperText() && !this.shownError());

  readonly groupSize = computed(() => this.size());
  readonly groupDisabled = computed(() => this.disabled());
  readonly groupInvalid = computed(() => !!this.error() || this.formError().shown);
  readonly groupReadonly = computed(() => this.readonly());
  readonly selectedValues = computed<readonly string[]>(() => this.value() ?? []);

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.showsHelper()) ids.push(this.helpId);
    if (this.shownError()) ids.push(this.errorId);
    return ids.length ? ids.join(' ') : null;
  });

  /**
   * The next value after a checkbox changed: the checked values of the
   * checkboxes in their order, then written values that match no checkbox
   * (kept, never dropped), without duplicates. A checkbox the group can't see
   * as content (inside another component's template) toggles its value at the end.
   */
  toggle(value: string, checked: boolean): void {
    if (this.groupDisabled() || !value) return;
    const current = this.selectedValues();
    const own = this.checkboxes()
      .map((box) => box.value())
      .filter((v) => v !== '');
    const known = new Set(own);
    const isOn = (v: string) => (v === value ? checked : current.includes(v));
    const rest = current.filter((v) => !known.has(v) && v !== value);
    if (checked && !known.has(value)) rest.push(value);
    const next = [...new Set([...own.filter(isOn), ...rest])];
    this.value.set(next);
    this.written.chosen();
  }

  /** Called by a checkbox that loses the focus: the group is left only when the focus goes elsewhere. */
  optionBlurred(event: Event): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus to the first checkbox (to the chosen one, if any; since 4.0):
   * Angular's forms call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    const boxes = this.host.nativeElement.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not(:disabled)');
    (Array.from(boxes).find((box) => box.checked) ?? boxes[0])?.focus(options);
  }
}
