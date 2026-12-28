import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  computed,
  effect,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHECK, ICON_EYE, ICON_EYE_SLASH } from '@lifecorner/angular-ui-kit/icons';
import type { InputAutocapitalize, InputEnterKeyHint } from '@lifecorner/angular-ui-kit/input';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

let nextUniqueId = 0;

/**
 * Password strength information
 */
export interface PasswordStrength {
  score: number; // 0-5 (number of requirements met)
  level: 'Weak' | 'Fair' | 'Good' | 'Strong';
  percentage: number; // 0-100
}

/**
 * Individual password requirement
 */
export interface PasswordRequirement {
  label: string;
  met: boolean;
  icon: string;
}

const SYMBOL_PATTERN = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/;

/** The length rule when no `minLength` is set (the 3.2 rule). */
const DEFAULT_MIN_LENGTH = 8;

/**
 * How the strength meter scores a password:
 * - `composition` (default, since 3.2): share of five rules met — length and four
 *   character classes.
 * - `length`: the length only, as NIST SP 800-63B asks (no composition rules):
 *   below `minLength` Weak, from it Fair, from 1.5 × Good, from 2 × Strong.
 */
export type PasswordStrengthMode = 'composition' | 'length';

/**
 * Password Input Component with Show/Hide Toggle and Strength Meter
 *
 * Use for every password field (show and hide, strength meter); `lc-input` has no password type.
 *
 * Features:
 * - Show/Hide password toggle (eye icon)
 * - Real-time password strength indicator (Weak/Fair/Good/Strong)
 * - Visual strength meter bar with color coding
 * - Validation feedback (length, uppercase, lowercase, digit, symbol)
 * - Accessible ARIA attributes
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * Strength levels in `composition` mode (share of the 5 requirements met):
 * - Weak: < 40%
 * - Fair: 40–59%
 * - Good: 60–79%
 * - Strong: >= 80%
 *
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter (A-Z)
 * - At least one lowercase letter (a-z)
 * - At least one digit (0-9)
 * - At least one symbol (!@#$%^&*()_+-=[]{}|;:,.<>?)
 *
 * NIST-style use (since 3.3): `strengthMode="length"`, `minLength`,
 * `helperText` for the rule, or no meter and no checklist at all.
 *
 * Usage:
 * ```html
 * <lc-password-input
 *   [formControl]="passwordControl"
 *   label="Password"
 *   placeholder="Enter your password"
 *   [showStrengthMeter]="true"
 * ></lc-password-input>
 * ```
 */
@Component({
  selector: 'lc-password-input',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CHECK, ICON_EYE, ICON_EYE_SLASH])],
  templateUrl: './password-input.component.html',
  styleUrls: ['./password-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
// `name` may be unset here (no attribute); Angular's type wants a string.
export class PasswordInputComponent implements OnChanges, Omit<FormValueControl<string>, 'name'> {
  /**
   * The password, two-way bindable since 4.0 (`[(value)]`). Emits `valueChange`
   * for every change the user makes; a value written by a bound form does not
   * emit.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * Label above the field; it also names the field. `''` shows none (since 4.0):
   * name the field with `ariaLabel` then.
   * @default 'Password'
   */
  readonly label = input<string>('Password');

  /**
   * Accessible name of the field when no visible `label` names it (since 4.0);
   * a `label` wins.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Placeholder text
   * @default 'Enter password'
   */
  readonly placeholder = input<string>('Enter password');

  /**
   * Whether to show the strength meter bar + level text
   * @default false
   */
  readonly showStrengthMeter = input<boolean>(false);

  /**
   * Whether to show the requirements checklist
   * @default false
   */
  readonly showRequirements = input<boolean>(false);

  /**
   * Whether the input is disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the input is required
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show the `*` of a `required` field; `false` keeps `required` and
   * `aria-required` without the asterisk.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Error message to display (also sets aria-invalid)
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Marks the field invalid without a message (since 3.42): error border and
   * `aria-invalid="true"`; `aria-describedby` stays as it is. For a form that
   * lists its errors once (an error summary that names and links the field), so
   * the error is not shown by colour alone. A set `error` implies it; with
   * both, the message shows once.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it. A
   * set `error` wins.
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

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** An own `error`, or an error of the form: the error border and `aria-invalid`. */
  protected readonly isInvalid = computed(() => !!this.error() || this.formError().shown);

  /**
   * Help below the field, e.g. the password rule; linked by `aria-describedby`. The error replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Minimum length: the native `minlength` and the length rule of the
   * requirement list and the meter. Unset = no attribute, rule of 8
   * (since 3.2).
   * @default undefined
   */
  readonly minLength = input<number>();

  /**
   * How the strength meter scores: `composition` (since 3.2) or `length` (NIST, no character-class rules).
   * @default 'composition'
   */
  readonly strengthMode = input<PasswordStrengthMode>('composition');

  /**
   * Native `autocomplete`: `current-password` (sign-in), `new-password`
   * (registration, change), so password managers fill and save the right
   * password. Unset = no attribute.
   * @default undefined
   */
  readonly autocomplete = input<string>();

  /**
   * Native `name` of the inner input. Unset = no attribute.
   * @default undefined
   */
  readonly name = input<string>();

  /**
   * Native `autocapitalize`. Default `off`: a shown password must not be
   * capitalised by the on-screen keyboard.
   * @default 'off'
   */
  readonly autocapitalize = input<InputAutocapitalize>('off');

  /**
   * Native `spellcheck`. Default `false`: a shown password must never go to a
   * spell checker (some send text to a server).
   * @default false
   */
  readonly spellcheck = input<boolean>(false);

  /**
   * Native `enterkeyhint`: the label of the on-screen keyboard's Enter key. Unset = no attribute.
   * @default undefined
   */
  readonly enterkeyhint = input<InputEnterKeyHint>();

  /**
   * Accessible name of the visibility toggle while the password is hidden.
   * @default 'Show password'
   */
  readonly showPasswordAriaLabel = input('Show password');

  /**
   * Accessible name of the visibility toggle while the password is shown.
   * @default 'Hide password'
   */
  readonly hidePasswordAriaLabel = input('Hide password');

  /**
   * Screen-reader prefix of the strength level (`showStrengthMeter`).
   * @default 'Password strength:'
   */
  readonly strengthLabel = input('Password strength:');

  /**
   * Shown for strength level `Weak`.
   * @default 'Weak'
   */
  readonly weakLabel = input('Weak');

  /**
   * Shown for strength level `Fair`.
   * @default 'Fair'
   */
  readonly fairLabel = input('Fair');

  /**
   * Shown for strength level `Good`.
   * @default 'Good'
   */
  readonly goodLabel = input('Good');

  /**
   * Shown for strength level `Strong`.
   * @default 'Strong'
   */
  readonly strongLabel = input('Strong');

  /**
   * Accessible name of the requirement list (`showRequirements`).
   * @default 'Password requirements'
   */
  readonly requirementsAriaLabel = input('Password requirements');

  /**
   * Requirement: at least 8 characters.
   * @default 'At least 8 characters'
   */
  readonly minLengthRequirementLabel = input('At least 8 characters');

  /**
   * Requirement: one uppercase letter.
   * @default 'One uppercase letter (A-Z)'
   */
  readonly uppercaseRequirementLabel = input('One uppercase letter (A-Z)');

  /**
   * Requirement: one lowercase letter.
   * @default 'One lowercase letter (a-z)'
   */
  readonly lowercaseRequirementLabel = input('One lowercase letter (a-z)');

  /**
   * Requirement: one digit.
   * @default 'One digit (0-9)'
   */
  readonly digitRequirementLabel = input('One digit (0-9)');

  /**
   * Requirement: one symbol.
   * @default 'One symbol (!@#$%^&*)'
   */
  readonly symbolRequirementLabel = input('One symbol (!@#$%^&*)');

  /**
   * Screen-reader suffix of a met requirement.
   * @default '(met)'
   */
  readonly requirementMetLabel = input('(met)');

  /**
   * Screen-reader suffix of an unmet requirement.
   * @default '(not met)'
   */
  readonly requirementNotMetLabel = input('(not met)');

  /** Emitted whenever the value (and thus the strength) is recalculated */
  readonly strengthChange = output<PasswordStrength>();

  /** Per-instance ids so label/error linkage survives several inputs on one page */
  readonly inputId = `lc-password-input-${nextUniqueId++}`;
  readonly errorId = `${this.inputId}-error`;
  readonly helperId = `${this.inputId}-helper`;
  readonly strengthId = `${this.inputId}-strength`;

  private readonly field = viewChild<ElementRef<HTMLElement>>('field');
  private readonly passwordInput = viewChild<ElementRef<HTMLInputElement>>('passwordInput');

  // Internal state
  readonly isPasswordVisible = signal<boolean>(false);

  /** The password as text: a form may hold `null` until the user types. */
  protected readonly password = computed(() => this.value() ?? '');

  /** The password whose strength was reported last. */
  private reported = '';

  /** The length rule: `minLength`, else 8. */
  readonly requiredLength = computed(() => this.minLength() ?? DEFAULT_MIN_LENGTH);

  readonly requirements = computed<PasswordRequirement[]>(() => {
    const password = this.password();
    const checks: Array<[string, boolean]> = [[this.minLengthRequirementLabel(), password.length >= this.requiredLength()]];
    if (this.strengthMode() === 'composition') {
      checks.push(
        [this.uppercaseRequirementLabel(), /[A-Z]/.test(password)],
        [this.lowercaseRequirementLabel(), /[a-z]/.test(password)],
        [this.digitRequirementLabel(), /[0-9]/.test(password)],
        [this.symbolRequirementLabel(), SYMBOL_PATTERN.test(password)],
      );
    }
    return checks.map(([label, met]) => ({ label, met, icon: met ? '✓' : '✗' }));
  });

  readonly strength = computed<PasswordStrength>(() =>
    this.strengthMode() === 'length' ? this.lengthStrength() : this.compositionStrength(),
  );

  /**
   * The lit segments of the four-segment meter (since 4.0): one per quarter of the
   * strength, none while the field is empty.
   */
  readonly filledSegments = computed(() => {
    if (!this.password()) return 0;
    return Math.min(4, Math.max(1, Math.ceil(this.strength().percentage / 25)));
  });

  /** The strength level as shown to the user (the level itself stays English: it is API and class name). */
  readonly strengthText = computed(() => {
    switch (this.strength().level) {
      case 'Strong':
        return this.strongLabel();
      case 'Good':
        return this.goodLabel();
      case 'Fair':
        return this.fairLabel();
      default:
        return this.weakLabel();
    }
  });

  /** Lower-cased level for the modifier classes (lc-strength-weak …) */
  readonly strengthLevelClass = computed(() => `lc-strength-${this.strength().level.toLowerCase()}`);

  readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.shownError()) ids.push(this.errorId);
    else if (this.helperText()) ids.push(this.helperId);
    if (this.showStrengthMeter()) ids.push(this.strengthId);
    return ids.length ? ids.join(' ') : null;
  });

  constructor() {
    // A password written from outside (a form, `[value]`) reports its strength too.
    effect(() => {
      const password = this.password();
      if (password !== this.reported) untracked(() => this.reportStrength(password));
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.passwordInput()?.nativeElement.focus(options);
  }

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility(): void {
    this.isPasswordVisible.update((visible) => !visible);
  }

  /**
   * Handle input changes
   */
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.value.set(input.value);
    this.written.chosen();
    this.reportStrength(input.value);
  }

  /**
   * The focus left the input or the eye button: the visit ends when it leaves both.
   */
  onBlur(event?: FocusEvent): void {
    if (focusLeft(event, this.field()?.nativeElement)) this.touch.emit();
  }

  private reportStrength(password: string): void {
    this.reported = password;
    this.strengthChange.emit(this.strength());
  }

  /** 3.2 scoring: the share of the five rules met. */
  private compositionStrength(): PasswordStrength {
    const requirements = this.requirements();
    const score = requirements.filter((r) => r.met).length;
    const percentage = (score / requirements.length) * 100;

    let level: PasswordStrength['level'] = 'Weak';
    if (percentage >= 80) {
      level = 'Strong';
    } else if (percentage >= 60) {
      level = 'Good';
    } else if (percentage >= 40) {
      level = 'Fair';
    }

    return { score, level, percentage };
  }

  /** NIST scoring: the length against `minLength` (score 0–4 like the four levels). */
  private lengthStrength(): PasswordStrength {
    const length = this.password().length;
    const min = this.requiredLength();
    const percentage = Math.min(100, Math.round((length / (2 * min)) * 100));

    let level: PasswordStrength['level'] = 'Weak';
    let score = length > 0 ? 1 : 0;
    if (length >= 2 * min) {
      level = 'Strong';
      score = 4;
    } else if (length >= 1.5 * min) {
      level = 'Good';
      score = 3;
    } else if (length >= min) {
      level = 'Fair';
      score = 2;
    }

    return { score, level, percentage };
  }
}
