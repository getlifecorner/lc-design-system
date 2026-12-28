import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  afterNextRender,
  computed,
  input,
  linkedSignal,
  model,
  output,
  viewChild,
  viewChildren,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

let nextUniqueId = 0;

/** Space between the boxes: `default` 12 px (8 px below 480 px), `compact` 8 px (4 px below 480 px). */
export type VerificationCodeInputGap = 'default' | 'compact';

/**
 * Verification Code Input Component with one input per digit
 *
 * Features:
 * - Configurable number of digit fields (`length`, default 6)
 * - Automatic focus advancement after entering a digit
 * - Backspace moves to the previous input, arrow keys navigate
 * - Paste / autofill support (splits the code across the inputs); no
 *   `maxlength`, so iOS and Android can put the whole `one-time-code` into box 1
 * - `clear()` empties the boxes after a wrong code and focuses box 1
 * - Phones (below 480 px): 44 × 48 px boxes, 8 px apart (6 boxes = 304 px)
 * - Accessible ARIA attributes (labelled group, linked hint and error)
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 * - `completed` emits exactly once when all digits are entered
 *
 * Usage:
 * ```html
 * <lc-verification-code-input
 *   [formControl]="codeControl"
 *   label="Verification Code"
 *   [length]="6"
 *   (completed)="onCodeComplete($event)"
 * ></lc-verification-code-input>
 * ```
 */
@Component({
  selector: 'lc-verification-code-input',
  standalone: true,
  imports: [],
  templateUrl: './verification-code-input.component.html',
  styleUrls: ['./verification-code-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class VerificationCodeInputComponent implements OnChanges, FormValueControl<string> {
  /**
   * The entered digits, two-way bindable since 4.0 (`[(value)]`): `''` until
   * the first digit, shorter than `length` until the last. Emits `valueChange`
   * for every digit the user enters or deletes; a value written by a bound form
   * does not emit. Everything except digits is ignored when it is written.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * Label above the boxes; it names the group. `''` shows none: name the group
   * with `ariaLabel` then.
   * @default 'Verification Code'
   */
  readonly label = input<string>('Verification Code');

  /**
   * Accessible name of the group when no visible `label` names it (since 4.0);
   * a `label` wins.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Number of digits
   * @default 6
   */
  readonly length = input<number>(6);

  /**
   * Whether the inputs are disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the code is required
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Show the `*` of a `required` code; `false` keeps `required` and
   * `aria-required` without the asterisk.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Space between the boxes: `default` (12 px, 8 px below 480 px) or `compact` (8 px, 4 px below 480 px).
   * @default 'default'
   */
  readonly gap = input<VerificationCodeInputGap>('default');

  /**
   * Error message displayed below the inputs (also sets aria-invalid)
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * Marks the code invalid without a message (since 3.42): error borders and
   * `aria-invalid="true"` on every digit; `aria-describedby` stays as it is.
   * For a form that lists its errors once (an error summary that names and
   * links the field), so the error is not shown by colour alone. A set `error`
   * implies it; with both, the message shows once.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the boxes once the user has been in it. A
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

  /** An own `error`, or an error of the form: the error borders and `aria-invalid`. */
  protected readonly isInvalid = computed(() => !!this.error() || this.formError().shown);

  /**
   * Hint text below the inputs. Defaults to "Enter the N-digit code";
   * pass an empty string to hide the hint.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Focus the first digit input once rendered (opt-in)
   * @default false
   */
  readonly autofocus = input<boolean>(false);

  /**
   * Accessible name of each box; `{n}` and `{total}` are replaced.
   * @default 'Digit {n} of {total}'
   */
  readonly digitAriaLabel = input('Digit {n} of {total}');

  /** Accessible name of box `index` (zero-based). */
  protected digitLabel(index: number): string {
    return this.digitAriaLabel().replace('{n}', String(index + 1)).replace('{total}', String(this.length()));
  }

  /** Emitted once with the full code when all digits are entered */
  readonly completed = output<string>();

  /** Per-instance ids for the group label, hint and error linkage */
  readonly groupId = `lc-verification-code-${nextUniqueId++}`;
  readonly labelId = `${this.groupId}-label`;
  readonly hintId = `${this.groupId}-hint`;
  readonly errorId = `${this.groupId}-error`;

  private readonly digitInputs = viewChildren<ElementRef<HTMLInputElement>>('digitInput');

  private readonly digitGroup = viewChild<ElementRef<HTMLElement>>('digitGroup');

  /**
   * One entry per box. It follows `value`, but keeps the gaps the user left
   * (`['1', '', '3']` for `'13'`), and empties when `length` changes.
   */
  readonly digits = linkedSignal<{ value: string; length: number }, string[]>({
    source: () => ({ value: this.value() ?? '', length: this.length() }),
    computation: ({ value, length }, previous) => {
      const resized = !!previous && previous.source.length !== length;
      if (previous && !resized && previous.value.join('') === value) return previous.value;
      const stale = resized && previous.source.value === value;
      const chars = stale ? '' : value.replace(/\D/g, '');
      return Array.from({ length }, (_, i) => chars[i] ?? '');
    },
  });

  readonly code = computed(() => this.digits().join(''));

  readonly isComplete = computed(() => this.digits().every((digit) => digit !== ''));

  readonly hintText = computed(() => {
    const hint = this.helperText();
    return hint === undefined ? `Enter the ${this.length()}-digit code` : hint;
  });

  /** The hint, unless an error text replaces it (since 4.0). */
  readonly showsHint = computed(() => !!this.hintText() && !this.shownError());

  readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.shownError()) ids.push(this.errorId);
    if (this.showsHint()) ids.push(this.hintId);
    return ids.length ? ids.join(' ') : null;
  });

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) {
        this.focusInput(0);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus to the first empty box, or to the first one of a complete
   * code (since 4.0): Angular's forms call it to lead to the first field with an
   * error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    const empty = this.digits().indexOf('');
    this.digitInputs()[Math.max(empty, 0)]?.nativeElement.focus(options);
  }

  /**
   * Empty every box (e.g. after a wrong code), report `''` to the form and
   * focus box 1. Writing `''` through the form control empties the boxes too,
   * without moving the focus.
   */
  clear(): void {
    this.setDigits(Array<string>(this.length()).fill(''));
    for (const box of this.digitInputs()) {
      box.nativeElement.value = '';
    }
    this.focusInput(0);
  }

  /**
   * Handle digit input
   */
  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const previous = this.digits()[index];

    if (input.value === '') {
      // Emptied without a Backspace keydown (some Android keyboards send none)
      if (previous) this.setDigit(index, '');
      return;
    }

    let typed = input.value.replace(/\D/g, '');
    // The boxes have no maxlength (it would cut an autofilled code to one
    // digit), so typing into a filled box briefly holds two characters: keep
    // the new digit.
    if (previous && typed.length === 2 && typed.includes(previous)) {
      typed = typed.replace(previous, '');
    } else if (typed === previous) {
      typed = '';
    }

    if (!typed) {
      // Only non-digits were added: the signal is unchanged, so restore the DOM here
      input.value = previous;
      return;
    }

    // One digit, or several at once (autofill / IME): distribute from this position
    this.applyDigits(typed.split(''), index);
    // Keep this box at one digit even when the signal did not change
    input.value = this.digits()[index];
  }

  /**
   * Handle keydown events (backspace, arrow keys)
   */
  onKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;

    if (event.key === 'Backspace') {
      if (input.value) {
        this.setDigit(index, '');
      } else if (index > 0) {
        // Move to previous input and clear it
        this.setDigit(index - 1, '');
        this.focusInput(index - 1);
      }
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      this.focusInput(index - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight' && index < this.length() - 1) {
      this.focusInput(index + 1);
      event.preventDefault();
    }
  }

  /** The focus moved out of a box: the visit ends when it leaves the whole group. */
  protected onFocusOut(event: FocusEvent): void {
    if (focusLeft(event, this.digitGroup()?.nativeElement)) this.touch.emit();
  }

  /**
   * Handle paste event (split the pasted code across the inputs)
   */
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    if (this.disabled()) {
      return;
    }
    const pasted = (event.clipboardData?.getData('text') || '').replace(/\D/g, '');
    if (pasted) {
      this.applyDigits(pasted.split(''), 0);
    }
  }

  /** Writes `chars` into consecutive slots from `start`, then advances focus and reports completion. */
  private applyDigits(chars: string[], start: number): void {
    const len = this.length();
    const next = [...this.digits()];
    const count = Math.min(chars.length, len - start);
    for (let i = 0; i < count; i++) {
      next[start + i] = chars[i];
    }
    this.setDigits(next);

    // Focus the slot after the last written digit (or stay on the last one)
    this.focusInput(Math.min(start + count, len - 1));

    if (this.isComplete()) {
      this.touch.emit();
      this.completed.emit(this.code());
    }
  }

  private setDigit(index: number, digit: string): void {
    this.setDigits(this.digits().map((d, i) => (i === index ? digit : d)));
  }

  /** Shows `digits` and reports the code to the form and to `valueChange`. */
  private setDigits(digits: string[]): void {
    this.digits.set(digits);
    this.value.set(digits.join(''));
    this.written.chosen();
  }

  /**
   * Focus specific input by index
   */
  private focusInput(index: number): void {
    const input = this.digitInputs()[index]?.nativeElement;
    if (input) {
      input.focus();
      input.select();
    }
  }
}
