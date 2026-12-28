import {
  Component,
  input,
  linkedSignal,
  model,
  output,
  computed,
  ChangeDetectionStrategy,
  effect,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import type { FormValueControl } from '@angular/forms/signals';
import { InputAutocapitalize, InputComponent, InputEnterKeyHint } from '@lifecorner/angular-ui-kit/input';
import { FieldErrors, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_MAIL } from '@lifecorner/angular-ui-kit/icons';

/**
 * An address field that checks itself and brings its messages. Use `lc-input
 * type="email"` when your form validates.
 *
 * Features:
 * - Address check with the rules of Angular's `Validators.email` (since 4.0: the
 *   length limits and the dot rules, so `a..b@example.com` is refused)
 * - Validation on blur, or as the user types with `validateOnInput`
 * - Valid/invalid visual indicators
 * - Size presets (xs, sm, md, lg)
 * - Helper text and error message display
 * - Disabled and readonly states (read-only addresses can wrap: `readonlyWrap`)
 * - Optional leading mail icon (`showIcon`)
 * - Autofill and keyboard hints: `autocomplete`, `name`, `autocapitalize`, `spellcheck`, `enterkeyhint`
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-email-input label="Email" placeholder="you@example.com" [(ngModel)]="email" />
 * ```
 */
@Component({
  selector: 'lc-email-input',
  imports: [CommonModule, InputComponent],
  // The `envelope` icon it hands to lc-input (an alias of the Tabler `mail`).
  viewProviders: [ɵprovideKitIcons([ICON_MAIL])],
  templateUrl: './email-input.component.html',
  styleUrl: './email-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
// `name` may be unset here (no attribute); Angular's type wants a string.
export class EmailInputComponent implements OnChanges, Omit<FormValueControl<string>, 'name'> {
  /**
   * The address, two-way bindable since 4.0 (`[(value)]`). Emits `valueChange`
   * for every change the user makes; a value written by a bound form does not
   * emit.
   * @default ''
   */
  readonly value = model<string>('');

  // Input Properties
  /**
   * Input label (displayed above input)
   * @default 'Email'
   */
  readonly label = input<string>('Email');

  /**
   * Placeholder text
   * @default 'you@example.com'
   */
  readonly placeholder = input<string>('you@example.com');

  /**
   * Size of the input
   * @default 'md'
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the input is disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the input is read-only
   * @default false
   */
  readonly readonly = input<boolean>(false);

  /**
   * Whether the input is required
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Custom error message (overrides validation error)
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Marks the field invalid without a message (since 3.42): error border and
   * `aria-invalid="true"`; `aria-describedby` stays as it is. For a form that
   * lists its errors once (an error summary that names and links the field), so
   * the error is not shown by colour alone. A set `error` (or a validation
   * message) implies it; with both, the message shows once.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it. A
   * set `error` wins; without a message in the error the field's own message
   * (`requiredMessage`, `invalidMessage`) shows.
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
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * Helper text to display below input
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Whether to show validation feedback immediately
   * @default false (validates on blur)
   */
  readonly validateOnInput = input<boolean>(false);

  /**
   * ARIA label for accessibility
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Native `autocomplete` (input purpose, WCAG 1.3.5): `email` (registration),
   * `username` (the address as the sign-in name), `username webauthn` (sign-in:
   * the browser offers passkeys in this field). Unset = no attribute.
   * @default undefined
   */
  readonly autocomplete = input<string>();

  /**
   * Native `name` of the inner input. Unset = no attribute.
   * @default undefined
   */
  readonly name = input<string>();

  /**
   * Native `autocapitalize` (`off` keeps keyboards from capitalising the address). Unset = no attribute.
   * @default undefined
   */
  readonly autocapitalize = input<InputAutocapitalize>();

  /**
   * Native `spellcheck`. Unset = no attribute.
   * @default undefined
   */
  readonly spellcheck = input<boolean>();

  /**
   * Native `enterkeyhint`: the label of the on-screen keyboard's Enter key. Unset = no attribute.
   * @default undefined
   */
  readonly enterkeyhint = input<InputEnterKeyHint>();

  /**
   * Show the leading mail icon. `false` gives the address the icon's width
   * (about 40 px) — long addresses fit on a phone.
   * @default true
   */
  readonly showIcon = input<boolean>(true);

  /**
   * While `readonly`: the address wraps onto more lines instead of being
   * clipped. A hidden native input keeps value, `name` and `autocomplete`
   * (e.g. `username` for password managers on a password page).
   * @default false
   */
  readonly readonlyWrap = input<boolean>(false);

  /**
   * Show the `*` of a `required` field; `false` keeps the required semantics without it.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Error shown for an empty `required` field.
   * @default 'Email address is required'
   */
  readonly requiredMessage = input('Email address is required');

  /**
   * Error shown for a malformed address.
   * @default 'Please enter a valid email address'
   */
  readonly invalidMessage = input('Please enter a valid email address');

  // Output Events
  /**
   * Emitted when validation state changes
   */
  readonly validationChange = output<{ valid: boolean; error?: string }>();

  /**
   * Emitted when input receives focus
   */
  readonly focused = output<void>();

  /**
   * Emitted when Enter key is pressed
   */
  readonly enterPress = output<void>();

  // Internal state
  private readonly inputField = viewChild(InputComponent);

  /** The address as text: a form may hold `null` until the user types. */
  protected readonly address = computed(() => this.value() ?? '');

  /**
   * Whether the own validation may show: after the first visit, or as soon as a
   * bound form marks the field as touched (a submit does). A form that resets the
   * field hides it again.
   */
  private readonly visited = linkedSignal<boolean, boolean>({
    source: this.touched,
    computation: (touched, previous) => !!previous && touched,
  });

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /**
   * The rules of Angular's `Validators.email` (since 4.0, the same expression):
   * local part up to 64 characters, whole address up to 254, no leading, trailing
   * or doubled dot in the local part, a domain of labels of up to 63 characters.
   */
  private readonly EMAIL_REGEX =
    /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  /**
   * Computed validation state
   */
  protected readonly isValid = computed(() => {
    const val = this.address();
    if (!val) return this.required() ? false : true;
    return this.EMAIL_REGEX.test(val);
  });

  /**
   * Computed error message
   */
  protected readonly validationError = computed(() => {
    // The own `error` wins, then the message of a bound form
    const given = this.error() || this.formError().message;
    if (given) return given;

    // Show validation errors only after a visit, or with validateOnInput
    if (!this.visited() && !this.validateOnInput()) return undefined;

    const val = this.address();
    if (this.required() && !val) {
      return this.requiredMessage();
    }
    if (val && !this.isValid()) {
      return this.invalidMessage();
    }
    return undefined;
  });

  constructor() {
    // Emit validation state changes
    effect(() => {
      const valid = this.isValid();
      const error = this.validationError();
      this.validationChange.emit({ valid, error });
    });
  }

  // ===== Public API methods =====

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  public focus(options?: FocusOptions): void {
    this.inputField()?.focus(options);
  }

  /**
   * Public method to trigger validation
   */
  public validate(): boolean {
    this.visited.set(true);
    return this.isValid();
  }

  /**
   * Public method to reset validation state
   */
  public resetValidation(): void {
    this.visited.set(false);
  }

  // ===== Event handlers (protected) =====

  /**
   * Handles value changes from base input
   */
  protected onValueChange(newValue: string): void {
    this.value.set(newValue);
    this.written.chosen();
  }

  /**
   * Handles focus events
   */
  protected onFocus(): void {
    this.focused.emit();
  }

  /**
   * Handles blur events
   */
  protected onBlur(): void {
    this.visited.set(true);
    this.touch.emit();
  }

  /**
   * Handles Enter key press
   */
  protected onEnterPressed(): void {
    this.enterPress.emit();
  }
}
