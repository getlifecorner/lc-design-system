import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';
import { FieldErrorComponent, FieldErrors, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

let nextUniqueId = 0;

/** Tone of a switch that is on. */
export type SwitchTone = Exclude<Tone, 'pending'>;

/** Weight of the label of `lc-switch` (since 4.2). */
export type SwitchLabelWeight = 'medium' | 'semibold';

/**
 * Switch component for boolean toggle functionality.
 *
 * Use for a setting that takes effect at once. A choice applied on submit (consent, terms) is `lc-checkbox`.
 *
 * Features:
 * - A tone for the switch that is on (`tone`)
 * - Size options (sm, md, lg)
 * - Loading state with spinner
 * - Configurable label positioning (left/right)
 * - Rows of a settings list: text at the start, switch at the end (`fullWidth`, since 4.0),
 *   their labels as titles with `labelWeight="semibold"` (since 4.2)
 * - Help text below the label, linked by `aria-describedby` (`helperText`, since 3.16)
 * - `describedBy`: ids of a reason outside the switch, after the help text (since 3.61)
 * - Rows with a label or help text are at least 42 px high with a mouse and 44 px on a touch screen
 *   (`--lc-switch-min-height`, default `var(--lc-row-height)`, `var(--lc-touch)` on a touch screen; `0`
 *   restores the 3.15 rows of 21/24/28 px)
 * - Keyboard toggle support
 * - Disabled and required states
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormCheckboxControl`)
 *
 * @example
 * ```html
 * <lc-switch label="Enable notifications" [(ngModel)]="isEnabled" />
 * ```
 */
@Component({
  selector: 'lc-switch',
  standalone: true,
  imports: [FieldErrorComponent],
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  host: {
    '[class.lc-switch--full-width]': 'fullWidth()',
    '[class.lc-switch--label-semibold]': "labelWeight() === 'semibold'",
  },
})
export class SwitchComponent implements OnChanges, FormCheckboxControl {
  /**
   * Tone of the track while the switch is on.
   * @default 'primary'
   */
  readonly tone = input<SwitchTone>('primary');

  /**
   * Size of the track: `sm` 40 × 20 px, `md` 40 × 24 px or `lg` 56 × 28 px (the thumb is 16, 20 or 24 px).
   * @default 'md'
   */
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the switch is on, two-way (since 4.0): `[(checked)]="notify"`. Emits
   * `checkedChange` when the user toggles it; a value written by the page or a
   * form does not emit.
   * @default false
   */
  readonly checked = model<boolean>(false);

  /**
   * The switch shows `checked` alone (since 4.2): when the page keeps or writes back the
   * old value after `checkedChange`, the old state shows again. Off, the user's choice
   * stays until `checked` changes. In a form the switch always follows the form.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /**
   * Error message below the switch (since 4.1). It marks the switch invalid and is
   * tied to it with `aria-describedby`, read after its help text. A set `error`
   * wins over the errors of the form.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the switch once the user has been in it.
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
   * `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * Whether the switch is disabled.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the switch is required.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the switch is in loading state.
   * @default false
   */
  readonly loading = input<boolean>(false);

  /**
   * Label text.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Side of the label: `'end'` after the track (inline end), `'start'` before it
   * (inline start); RTL mirrors both.
   * @default 'end'
   */
  readonly labelPosition = input<'start' | 'end'>('end');

  /**
   * The row takes the width of its box, and the text takes what the switch leaves
   * (since 4.0). With `labelPosition="start"` the switches of a settings list stand
   * below each other at the end of their rows. A tap anywhere on the row toggles.
   * @default false
   */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  /**
   * Weight of the label (since 4.2): `'semibold'` lets the labels of a settings list stand
   * out as the titles of their rows, above their help texts.
   * @default 'medium'
   */
  readonly labelWeight = input<SwitchLabelWeight>('medium');

  /**
   * ARIA label for accessibility (overrides the visible label as accessible name).
   * @default undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Description below the label, linked to the switch by `aria-describedby`
   * (read after the name and state). Wraps; 13 px secondary text (14 px roomy). A tap on it
   * toggles the switch like the label. Empty renders no element and no
   * `aria-describedby` (since 3.15).
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Ids of elements outside the switch that describe it (space-separated), for
   * a reason that stands elsewhere, e.g. a sentence below a list of switches
   * („Mindestens eine Quelle muss eingeschaltet bleiben.“). The switch's
   * `aria-describedby` lists the `helperText` id first, then these. Empty: no
   * extra ids, `aria-describedby` as before (since 3.61).
   * @default ''
   */
  readonly ariaDescribedBy = input<string>('');

  /** Per-instance id so the visible `<label for>` points at this switch. */
  readonly switchId = `lc-switch-${nextUniqueId++}`;

  /** id of the rendered help text (only while `helperText` is set). */
  readonly helpTextId = computed(() => (this.helperText() ? `${this.switchId}-help` : null));

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form, and with `controlled`, a value that is set back shows again (since 4.2). */
  private readonly written = followWritten(this.checked, 'checked', this.controlled);
  protected readonly errorId = `${this.switchId}-error`;

  /** `aria-describedby` of the switch: the help id, then `ariaDescribedBy`, then the error (null when all are empty). */
  readonly describedByIds = computed(
    () =>
      [this.helpTextId(), this.ariaDescribedBy().trim(), this.formError().message ? this.errorId : null]
        .filter(Boolean)
        .join(' ') || null,
  );

  private readonly button = viewChild<ElementRef<HTMLButtonElement>>('button');

  /**
   * Computed classes for the switch element
   */
  readonly switchClasses = computed(() => {
    const classes = ['lc-switch', `lc-switch--${this.tone()}`, `lc-switch--${this.size()}`];

    if (this.checked()) {
      classes.push('lc-switch--checked');
    }

    if (this.disabled()) {
      classes.push('lc-switch--disabled');
    }

    if (this.formError().shown) {
      classes.push('lc-switch--error');
    }

    if (this.loading()) {
      classes.push('lc-switch--loading');
    }

    return classes.join(' ');
  });

  /**
   * Toggle the switch state
   */
  toggle(): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    this.checked.set(!this.checked());
    this.written.chosen();
    this.touch.emit();
  }

  /**
   * Handle click event (the control is a native button, so Space/Enter arrive here too)
   */
  onClick(): void {
    this.toggle();
  }

  onBlur(): void {
    this.touch.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus to the switch (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.button()?.nativeElement.focus(options);
  }
}
