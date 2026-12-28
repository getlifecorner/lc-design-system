import {
  Component,
  input,
  model,
  output,
  ElementRef,
  viewChild,
  signal,
  computed,
  effect,
  inject,
  untracked,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FieldErrors, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { CHECKBOX_GROUP } from './checkbox-group.token';

export type CheckboxSize = 'xs' | 'sm' | 'md' | 'lg';

let nextUniqueId = 0;

/**
 * Checkbox component for boolean or indeterminate selections.
 *
 * Use for a choice in a form that is applied on submit (consent, terms). A setting that takes effect at once is `lc-switch`.
 *
 * Features:
 * - Checked, unchecked, and indeterminate states
 * - Four sizes (xs, sm, md, lg)
 * - Validation error display with error message
 * - Help text support
 * - Full accessibility with ARIA attributes
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]` (since 4.0 through its `checked` model)
 * - Inside an `lc-checkbox-group` (since 3.41): size, disabled and the invalid
 *   state come from the group, and `value` makes the checkbox part of the group's
 *   value
 * - Read-only (since 3.42): the value at full contrast, focusable, not changeable
 *
 * @example
 * ```html
 * <lc-checkbox label="Accept terms" />
 * <lc-checkbox label="Select all" [(checked)]="allSelected" [indeterminate]="someSelected" />
 * ```
 */
@Component({
  selector: 'lc-checkbox',
  standalone: true,
  imports: [],
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class CheckboxComponent implements OnChanges {
  // Inputs
  /**
   * id of the native input (and prefix of the help and error ids).
   * @default generated (lc-checkbox-<n>)
   */
  readonly controlId = input<string>(`lc-checkbox-${nextUniqueId++}`);

  /**
   * Visible label text.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Error text below the checkbox, in place of the helper text (since 4.0). It marks
   * the box invalid (error border, `aria-invalid="true"`). For the state without a
   * text use `invalid`. Inside an `lc-checkbox-group` the group's error or `invalid`
   * marks it as well (without a message per checkbox). A set `error` wins over the
   * message of a bound form.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Help text below the checkbox; an error text replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Size of the box and label: `xs` 16 px, `sm` 18 px, `md` 20 px or `lg` 24 px. `lg` rows are 44 px high. Inside an `lc-checkbox-group` the group's `size`
   * applies unless this input is bound; a bound `size` wins.
   * @default 'md'
   */
  readonly size = input<CheckboxSize>('md');

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it.
   * A set `error` wins.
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
   * error border and `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * The checkbox must be checked: native `required`, `aria-required` and `*`
   * after the label. A required `lc-checkbox-group` does not set it. Beside
   * `[formControl]` and `formControlName` it only marks the box: add
   * `Validators.requiredTrue` to the control.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Disables the checkbox. Inside an `lc-checkbox-group` the group's
   * `disabled` disables it as well.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Shows the value at full contrast but it can't be changed: click and Space
   * do nothing (no `checkedChange`, no form write), the checkbox stays in the
   * tab order and gets `aria-readonly="true"`. Inside an `lc-checkbox-group`
   * the group's `readonly` sets it as well. `disabled` wins.
   * @default false
   */
  readonly readonly = input<boolean>(false);

  /**
   * Accessible name when there is no visible label.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * id(s) of the element(s) that name the checkbox.
   * @default ''
   */
  readonly ariaLabelledBy = input<string>('');

  /**
   * Extra id(s) for `aria-describedby`, before the help and error text.
   * @default ''
   */
  readonly ariaDescribedBy = input<string>('');

  /**
   * The value this checkbox adds to its `lc-checkbox-group`'s `value` while
   * checked. Without a group it has no effect.
   * @default ''
   */
  readonly value = input<string>('');

  /**
   * Checked state (two-way bindable). Emits `checkedChange` when the user
   * toggles it; a value written by a bound form does not emit (since 4.0). Inside an
   * `lc-checkbox-group` with a `value`, the group's value sets it.
   * @default false
   */
  readonly checked = model<boolean>(false);

  /**
   * Indeterminate ("partially checked") state (two-way bindable). Cleared
   * automatically on the next user interaction; emits `indeterminateChange`.
   * @default false
   */
  readonly indeterminate = model<boolean>(false);

  /**
   * The checkbox shows `checked` and `indeterminate` alone (since 4.2): when the page keeps
   * or writes back the old value after `checkedChange`, the old state shows again. Off, the
   * user's choice stays until `checked` changes. In a form the checkbox always follows the
   * form. It has no effect inside an `lc-checkbox-group`, where the group decides.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /** The `lc-checkbox-group` around this checkbox, if any. */
  private readonly group = inject(CHECKBOX_GROUP, { optional: true });

  /** Whether the checkbox shows what the page holds; inside a group the group decides. */
  private readonly followsPage = computed(() => this.controlled() && !this.group);

  /** In a form, and with `controlled`, a value that is set back shows again (since 4.2). */
  private readonly written = followWritten(this.checked, 'checked', this.followsPage);

  /** `indeterminate` is no value of a form: it follows the page alone. */
  private readonly writtenPartly = followWritten(this.indeterminate, 'indeterminate', this.followsPage);

  /** Whether `size` was ever bound (then it wins over the group's size). */
  private readonly sizeBound = signal(false);

  /** Effective disabled state: `disabled` input OR group disabled. */
  readonly isDisabled = computed(() => this.disabled() || !!this.group?.groupDisabled());

  /** Effective read-only state: `readonly` here or on the group, unless disabled. */
  readonly isReadonly = computed(
    () => !this.isDisabled() && (this.readonly() || !!this.group?.groupReadonly?.()),
  );

  /** The error the bound form reports, once the user has been in the field (since 4.0). */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** Error state of this checkbox: the own `error` or `invalid`, or an error of the bound form. */
  protected readonly hasError = computed(() => !!this.error() || this.formError().shown);

  /** The message below the checkbox: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** Error state here or on the group. */
  readonly isInvalid = computed(() => this.hasError() || !!this.group?.groupInvalid());

  /** The rendered size: a bound `size`, else the group's, else `size`. */
  readonly effectiveSize = computed(() =>
    this.group && !this.sizeBound() ? this.group.groupSize() : this.size(),
  );

  readonly labelClasses = computed(() => {
    const classes = ['checkbox-label', `checkbox-${this.effectiveSize()}`];

    if (this.checked()) {
      classes.push('checkbox-checked');
    }

    if (this.isDisabled()) {
      classes.push('checkbox-disabled');
    }

    if (this.indeterminate()) {
      classes.push('checkbox-indeterminate');
    }

    if (this.isInvalid()) {
      classes.push('checkbox-error');
    }

    if (this.isReadonly()) {
      classes.push('checkbox-readonly');
    }

    if (this.required()) {
      classes.push('checkbox-required');
    }

    if (this.group) {
      classes.push('checkbox-in-group');
    }

    return classes.join(' ');
  });

  /** id of the rendered help text (only while it is shown: an error text replaces it). */
  readonly helpTextId = computed(() =>
    this.helperText() && !this.shownError() ? `${this.controlId()}-help` : null,
  );

  /** id of the rendered error message (only while it is shown). */
  readonly errorMessageId = computed(() =>
    this.shownError() ? `${this.controlId()}-error` : null,
  );

  /** aria-describedby: consumer-supplied ids plus the rendered help/error text. */
  readonly describedBy = computed(() => {
    const ids = [this.ariaDescribedBy(), this.helpTextId(), this.errorMessageId()].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });

  private readonly nativeInput = viewChild<ElementRef<HTMLInputElement>>('native');

  constructor() {
    // Inside a group: a checkbox with a value is checked exactly when the group's value holds it.
    // Reading `checked` too makes the group win over a `[checked]` binding on the checkbox.
    const group = this.group;
    if (group) {
      effect(() => {
        const v = this.value();
        if (!v) return;
        const on = group.selectedValues().includes(v);
        this.checked();
        untracked(() => this.checked.set(on));
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
    this.writtenPartly.noted({ indeterminate: changes['indeterminate'] });
    // Signal inputs trigger ngOnChanges too: a bound `size` wins over the group's.
    if (changes['size']) {
      this.sizeBound.set(true);
    }
  }

  /**
   * Moves the focus to the checkbox (since 4.0), as in `lc-input`: Angular's
   * forms call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.nativeInput()?.nativeElement.focus(options);
  }

  // Event handlers
  /**
   * Read-only: cancel the toggle. Space and label clicks fire `click` too; a
   * cancelled click restores the native state and fires no `change`.
   */
  handleClick(event: Event): void {
    if (this.isReadonly()) {
      event.preventDefault();
    }
  }

  handleChange(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    const target = event.target as HTMLInputElement;
    const newValue = target.checked;

    // Clear indeterminate state when user interacts
    this.indeterminate.set(false);
    this.writtenPartly.chosen();

    // model.set() emits `checkedChange` exactly once per actual change
    this.checked.set(newValue);
    this.written.chosen();
    this.group?.toggle(this.value(), newValue);
  }

  handleBlur(event: Event): void {
    this.touch.emit();
    this.group?.optionBlurred(event);
  }
}
