import {
  Component,
  computed,
  input,
  model,
  output,
  viewChild,
  ElementRef,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { FieldErrors, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

/** Values of `lc-input` `type` (the native `type` attribute). Passwords and numbers have their own components. */
export type InputType = 'text' | 'email' | 'tel' | 'url';

/** Values of the native `autocapitalize` attribute. */
export type InputAutocapitalize = 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

/** Values of the native `enterkeyhint` attribute (label of the on-screen keyboard's Enter key). */
export type InputEnterKeyHint = 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

/** Values of the native `inputmode` attribute (which on-screen keyboard opens). */
export type InputInputMode = 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';

/** Counter for generated ids: they follow creation order, so prerendered HTML is the same in every build. */
let nextUniqueId = 0;

/**
 * Input component for single-line text form data entry.
 *
 * Use for a value stored in a form; a search that filters while typing is `lc-search-input`, a password `lc-password-input`, a number `lc-number-input`.
 *
 * Features:
 * - Type variants (text, email, tel, url); passwords and numbers: `lc-password-input`, `lc-number-input`
 * - Size presets (xs, sm, md, lg)
 * - Leading and trailing icon support
 * - Character count display with maxLength (announced only near the limit)
 * - Validation error message display
 * - Helper text support
 * - Disabled and readonly states (read-only values can wrap: `readonlyWrap`)
 * - Input purpose and keyboard hints: `autocomplete`, `name`, `autocapitalize`,
 *   `spellcheck`, `enterkeyhint`, `inputmode`
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]` (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-input label="Name" autocomplete="name" autocapitalize="words" [spellcheck]="false" [(ngModel)]="name" />
 * ```
 */
@Component({
  selector: 'lc-input',
  imports: [IconComponent],
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  host: {
    // Since 4.0: a tap on the frame, beside the text or on an icon, puts the cursor into the field.
    '(click)': 'onFrameClick($event)',
  },
})
// `name` may be unset here (no attribute); Angular's type wants a string.
export class InputComponent implements OnChanges, Omit<FormValueControl<string>, 'name'> {
  // Input Properties
  /**
   * Input label (displayed above input)
   * @default undefined
   */
  readonly label = input<string>();

  /**
   * Placeholder text
   * @default ''
   */
  readonly placeholder = input<string>('');

  /**
   * Input type (native `type`): `text`, `email`, `tel` or `url`. For a password use
   * `lc-password-input` (strength, requirements, show and hide); for a number use
   * `lc-number-input` (steppers, locale formatting). `lc-email-input` checks the
   * address itself; `type="email"` here is for a form that validates it.
   * @default 'text'
   */
  readonly type = input<InputType>('text');

  /**
   * Height of the field: `xs` 24, `sm` 32, `md` 36 or `lg` 44 px. On a phone or a
   * touch screen every size is at least 44 px high (`lg` 48 px).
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
   * Read-only values wrap onto more lines instead of being clipped (WCAG 1.4.10):
   * the value is shown as text (a read-only textbox named by the label), and a
   * hidden native input keeps the value, `name` and `autocomplete` for forms and
   * password managers. Only applies while `readonly` is set.
   * @default false
   */
  readonly readonlyWrap = input<boolean>(false);

  /**
   * Whether the input is required. With Signal Forms the schema's `required()`
   * sets it. Beside `[formControl]` and `formControlName` it only marks the
   * field: add `Validators.required` to the control.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show the `*` after the label of a `required` field. `false` keeps the
   * required semantics (`required`, `aria-required`) without the asterisk —
   * for forms where every field is required.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Error message to display (if validation fails). While it is set, the field
   * container carries the class `input-invalid` and the message renders as `<p
   * class="input-error">`. Before 3.13 the container also carried
   * `input-error`.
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
   * Icon to display before input text (Tabler icon name)
   * @example 'envelope'
   * @default undefined
   */
  readonly iconStart = input<string>();

  /**
   * Icon to display after input text (Tabler icon name)
   * @example 'eye'
   * @default undefined
   */
  readonly iconEnd = input<string>();

  /**
   * Maximum number of characters
   * @default undefined
   */
  readonly maxLength = input<number>();

  /**
   * Whether to show character count
   * @default false
   */
  readonly showCharacterCount = input<boolean>(false);

  /**
   * Screen-reader announcement of the character count near the limit;
   * `{remaining}` is replaced.
   * @default 'Characters remaining: {remaining}'
   */
  readonly characterCountRemainingLabel = input('Characters remaining: {remaining}');

  /**
   * Remaining characters from which the count is announced (the visible count
   * is always shown). Unset = the last 10 % of `maxLength` (at least 1).
   * @default undefined
   */
  readonly characterCountAnnounceThreshold = input<number>();

  /**
   * ARIA label for accessibility
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Native `autocomplete` — the input purpose (WCAG 1.3.5), so browsers and
   * password managers fill the field: `name`, `email`, `username`,
   * `username webauthn` (offers passkeys in the field), `current-password`,
   * `new-password`, `one-time-code`, `tel`, `off` … Unset = no attribute.
   * @default undefined
   */
  readonly autocomplete = input<string>();

  /**
   * Native `name` of the inner `<input>` (form posts, password managers). Unset = no attribute.
   * @default undefined
   */
  readonly name = input<string>();

  /**
   * Native `autocapitalize` for on-screen keyboards: `off` for addresses,
   * user names and codes, `words` for names. Unset = no attribute.
   * @default undefined
   */
  readonly autocapitalize = input<InputAutocapitalize>();

  /**
   * Native `spellcheck`: `false` for names, addresses and codes. Unset = no attribute.
   * @default undefined
   */
  readonly spellcheck = input<boolean>();

  /**
   * Native `enterkeyhint`: the label of the on-screen keyboard's Enter key. Unset = no attribute.
   * @default undefined
   */
  readonly enterkeyhint = input<InputEnterKeyHint>();

  /**
   * Native `inputmode` (since 4.0): the on-screen keyboard for the value, e.g.
   * `numeric` for a code or a postcode that stays text, `decimal` for an
   * amount. It changes only the keyboard, not what the field accepts. Unset = no
   * attribute, so the keyboard follows `type`.
   * @default undefined
   */
  readonly inputmode = input<InputInputMode>();

  /**
   * Id of the native `<input>`. The label's `for`, the error (`<id>-error`),
   * the helper text (`<id>-helper`), the label id (`<id>-label`) and
   * `aria-describedby` derive from it, so an error summary can link to the
   * field (`<a href="#contact-email">`) and prerendered HTML is the same in
   * every build. Unique in the document, no spaces. Unset (or empty) = a
   * generated `lc-input-<n>`, which follows creation order (on the server it
   * keeps counting across prerendered routes): set it on prerendered pages.
   * @default generated (lc-input-<n>)
   */
  readonly controlId = input<string | undefined>(undefined);

  /**
   * Announce the error message the moment it appears (`role="alert"` on the
   * message). Set `false` when an `lc-alert` error summary above the form
   * already announces the errors (a page re-rendered after a failed submit,
   * e.g. 422), so they aren't read twice. The message stays visible, stays
   * linked through `aria-describedby` (read with the field), and the control
   * keeps `aria-invalid`.
   * @default true
   */
  readonly announceError = input<boolean>(true);

  /**
   * Current value (two-way bindable: `[value]` / `[(value)]`). Emits
   * `valueChange` whenever the user changes it (once per keystroke) and on
   * `clear()`; a value written by a bound form does not emit (since 4.0).
   * @default ''
   */
  readonly value = model<string>('');

  // Output Events
  /**
   * Emitted when input receives focus
   */
  readonly focused = output<void>();

  /**
   * Emitted when Enter key is pressed
   */
  readonly enterPress = output<void>();

  // Internal state
  /** Generated id, taken once per instance (also with `controlId`), so later ids don't shift. */
  private readonly generatedId = `lc-input-${nextUniqueId++}`;

  private readonly resolvedId = computed(() => this.controlId() || this.generatedId);

  /**
   * Resolved id of the native control: `controlId`, or the generated
   * `lc-input-<n>`. Read-only, same meaning as before 3.12.
   */
  get inputId(): string {
    return this.resolvedId();
  }

  // ViewChild reference
  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('inputRef');
  private readonly readonlyValueElement = viewChild<ElementRef<HTMLElement>>('readonlyValueRef');

  /** The value as text: a form may hold `null` until the user types. */
  protected readonly text = computed(() => this.value() ?? '');

  /** The error the bound form reports, once the user has been in the field (since 4.0). */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** The read-only value is shown as wrapping text. */
  protected readonly wrapsReadonlyValue = computed(() => this.readonly() && this.readonlyWrap());

  /** `aria-describedby`: only the texts that are rendered (the error replaces the helper text). */
  protected readonly describedBy = computed(() => {
    if (this.shownError()) return `${this.inputId}-error`;
    if (this.helperText()) return `${this.inputId}-helper`;
    return null;
  });

  /** Screen-reader text of the character count: empty until the limit is near. */
  protected readonly charCountAnnouncement = computed(() => {
    const max = this.maxLength();
    if (!this.showCharacterCount() || !max) return '';
    const remaining = Math.max(0, max - this.charCount);
    const threshold = this.characterCountAnnounceThreshold() ?? Math.max(1, Math.ceil(max * 0.1));
    if (remaining > threshold) return '';
    return this.characterCountRemainingLabel().replace('{remaining}', String(remaining));
  });

  /**
   * Gets current character count
   */
  protected get charCount(): number {
    return this.text().length;
  }

  /**
   * Determines if error state should be shown
   */
  protected get hasError(): boolean {
    return !!this.error() || this.formError().shown;
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /** Takes over what the user entered and reports a change once; the form may answer with another value. */
  private take(value: string): void {
    this.value.set(value);
    this.written.chosen();
  }

  /**
   * Programmatically focus the input (the visible value while `readonlyWrap` applies)
   * @param options Passed to the native `focus()` (since 4.0).
   */
  public focus(options?: FocusOptions): void {
    if (this.wrapsReadonlyValue()) {
      this.readonlyValueElement()?.nativeElement.focus(options);
      return;
    }
    this.inputElement()?.nativeElement.focus(options);
  }

  /** A click on the frame outside the field puts the cursor into it; one on the label does by itself. */
  protected onFrameClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (this.disabled() || !target?.closest('.input-container') || target.closest('.input-field, button, a')) return;
    this.focus();
  }

  /**
   * Programmatically select input text
   */
  public select(): void {
    const shown = this.wrapsReadonlyValue() ? this.readonlyValueElement()?.nativeElement : undefined;
    if (shown) {
      const selection = shown.ownerDocument.getSelection();
      const range = shown.ownerDocument.createRange();
      range.selectNodeContents(shown);
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }
    this.inputElement()?.nativeElement.select();
  }

  /**
   * Clear the input value
   */
  public clear(): void {
    this.take('');
  }

  /**
   * Handles input value changes
   */
  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newValue = target.value;
    // model.set() emits `valueChange` exactly once per actual change
    this.take(newValue);
  }

  /**
   * Handles input focus
   */
  protected onFocus(): void {
    this.focused.emit();
  }

  /**
   * Handles input blur
   */
  protected onBlur(): void {
    this.touch.emit();
  }

  /**
   * Handles keydown events
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.enterPress.emit();
    }
  }
}
