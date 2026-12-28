import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  input,
  linkedSignal,
  model,
  output,
  computed,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_MINUS, ICON_PLUS } from '@lifecorner/angular-ui-kit/icons';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

/** Number of decimals a number is written with (`0.001` → 3, `1e-7` → 7, `5` → 0). */
function decimalsOf(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const [mantissa, exponent] = String(n).split('e');
  const decimals = (mantissa.split('.')[1]?.length ?? 0) - (exponent ? Number(exponent) : 0);
  return Math.max(0, decimals);
}

/**
 * Reduces raw text to digits, one leading minus and one decimal separator.
 * A comma and a point are both taken as the decimal separator, so a German
 * keyboard layout does not silently lose the fraction; the separator is
 * written as `separator` (the locale's, a point by default).
 */
function sanitizeNumericText(raw: string, separator: '.' | ','): string {
  let out = '';
  let seenPoint = false;
  for (const ch of raw) {
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if (ch === '-' && out.length === 0) {
      out += ch;
    } else if ((ch === '.' || ch === ',') && !seenPoint) {
      seenPoint = true;
      out += separator;
    }
  }
  return out;
}

/**
 * Since 3.48: the group separator of `locale` when it is `.` or `,` and the
 * decimal separator is the other one (`de-DE` `.`, `en-US` `,`); `''` otherwise
 * (no locale, `fr-FR`, `de-CH`, an invalid locale).
 */
function groupSeparatorOf(locale: string): '.' | ',' | '' {
  if (!locale) return '';
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    const group = parts.find((p) => p.type === 'group')?.value;
    const decimal = parts.find((p) => p.type === 'decimal')?.value;
    if (group === '.' && decimal === ',') return '.';
    if (group === ',' && decimal === '.') return ',';
    return '';
  } catch {
    return '';
  }
}

/**
 * Since 3.48: keeps digits, one leading minus and every `.` and `,` as typed (a
 * locale with a `.` / `,` group separator reads them as a whole).
 */
function keepNumericText(raw: string): string {
  let out = '';
  for (const ch of raw) {
    if ((ch >= '0' && ch <= '9') || ch === '.' || ch === ',' || (ch === '-' && out.length === 0)) out += ch;
  }
  return out;
}

/**
 * Since 3.48: typed text of a locale whose group separator is `group` as a
 * decimal with `.` and no grouping. Both separators present: the last one is
 * the decimal, the others are dropped („2.960,00“ → `2960.00` in `de-DE`). Only
 * the group character, in whole groups after a first group of 1–3 digits
 * („1.234“, „12.345.678“): grouping, dropped. Otherwise the first separator is
 * the decimal (as before: „7.5“, „1.23“, „0.500“).
 */
function normalizeGroupedText(text: string, group: '.' | ','): string {
  const decimal = group === '.' ? ',' : '.';
  const last = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','));
  if (last < 0) return text;
  if (text.includes(group) && text.includes(decimal)) {
    return `${text.slice(0, last).replace(/[.,]/g, '')}.${text.slice(last + 1).replace(/[.,]/g, '')}`;
  }
  const grouped = group === '.' ? /^-?[1-9]\d{0,2}(\.\d{3})+$/ : /^-?[1-9]\d{0,2}(,\d{3})+$/;
  if (grouped.test(text)) return text.replace(/[.,]/g, '');
  const first = text.search(/[.,]/);
  return `${text.slice(0, first)}.${text.slice(first + 1).replace(/[.,]/g, '')}`;
}

/** The decimal separator of `locale`: `,` or `.`; any other separator, `''` and an invalid locale give `.`. */
function decimalSeparatorOf(locale: string): '.' | ',' {
  if (!locale) return '.';
  try {
    const part = new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value;
    return part === ',' ? ',' : '.';
  } catch {
    return '.';
  }
}

/** Height of `lc-number-input`'s field and steppers: `xs` 24, `sm` 32, `md` 36 (the default), `lg` 44 px with a mouse; on touch at least 44 px. */
export type NumberInputSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * What the model of `lc-number-input` carries (since 3.43): a `number`, or the
 * typed decimal as a `string` (`"1.50"`, a 20-digit id), never through a double.
 */
export type NumberInputValueType = 'number' | 'string';

/**
 * The type of `value` for a `valueType` (since 4.0): `string` with
 * `valueType="string"`, else `number`, also in a template without `valueType`
 * (where the type is not narrowed to one mode).
 */
export type NumberInputValue<M extends NumberInputValueType> = [NumberInputValueType] extends [M]
  ? number
  : M extends 'string'
    ? string
    : number;

/** A decimal as an integer and a scale: `"1.50"` is `{ int: 150, scale: 2 }`. */
interface Decimal {
  int: bigint;
  scale: number;
}

const TEN = BigInt(10);

/** `"-12.50"`, `".5"`, `"007"` → a {@link Decimal}; `null` for text without a digit. */
function parseDecimal(text: string): Decimal | null {
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match || !/\d/.test(match[2] + (match[3] ?? ''))) return null;
  const fraction = match[3] ?? '';
  const int = BigInt(`${match[2] || '0'}${fraction}`);
  return { int: match[1] ? -int : int, scale: fraction.length };
}

/** The decimal's integer at a scale at least its own. */
function atScale(d: Decimal, scale: number): bigint {
  return d.int * TEN ** BigInt(scale - d.scale);
}

/** An integer at `scale` as decimal text with a point: `(150, 2)` → `"1.50"`. */
function formatDecimal(int: bigint, scale: number): string {
  const negative = int < BigInt(0);
  const digits = (negative ? -int : int).toString().padStart(scale + 1, '0');
  const text = scale ? `${digits.slice(0, -scale)}.${digits.slice(-scale)}` : digits;
  return negative ? `-${text}` : text;
}

/** A bound given as a number or as decimal text; empty or unreadable text sets no bound. */
function bound(value: number | string | undefined): number | undefined {
  if (typeof value !== 'string') return value;
  const n = value.trim() === '' ? NaN : Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** A number (a bound, a step) as decimal text without an exponent. */
function numberToDecimal(n: number): Decimal | null {
  return Number.isFinite(n) ? parseDecimal(n.toFixed(Math.min(100, decimalsOf(n)))) : null;
}

/** Sign of `a - b`. */
function compareDecimal(a: Decimal, b: Decimal): number {
  const scale = Math.max(a.scale, b.scale);
  const diff = atScale(a, scale) - atScale(b, scale);
  return diff > BigInt(0) ? 1 : diff < BigInt(0) ? -1 : 0;
}

/**
 * Number input component with increment/decrement controls.
 *
 * Use for an exact number the reader types, with steppers and locale; an approximate value inside a range is `lc-slider`.
 *
 * Features:
 * - Increment and decrement buttons (also ArrowUp / ArrowDown)
 * - Configurable min, max, and step values
 * - Value clamping within bounds; stepping is rounded to the step's precision
 * - Non-numeric characters are rejected as they are typed; a comma and a
 *   point are both accepted as the decimal separator, in every locale
 * - The value is shown in `locale` („7,5“ in `de-DE`), with an optional unit
 *   after it (`suffix`, „7,5 %“), read once (`suffixAriaLabel`)
 * - Sizes `xs`, `sm`, `md` (default), `lg` (44 px touch targets)
 * - Since 3.47: `[showSteppers]="false"` hides the − and + buttons (a typed amount)
 * - Since 4.2: `fullWidth` makes it as wide as its column, as `lc-input` in a form
 * - Disabled state support
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`); the value is a `number`, clamped to
 *   `min`/`max` on blur
 * - Since 4.0: a fractional `step` fixes the decimals the field shows at rest
 *   (`[step]="0.01"`: „24,50“ for 24.5)
 * - Since 3.43: `valueType="string"` keeps the typed decimal as text (`"1.50"`,
 *   a 20-digit id) and steps in decimal
 * - Since 3.43: CSS hook `--lc-number-input-value-width` (on the element or any
 *   ancestor) sets the width of the value box between the steppers. Default: the
 *   size's width (xs 3rem, sm 3.5rem, md 4rem, lg 4.5rem). Size it for the
 *   longest value: `calc(7ch + 0.5rem)` for „1250,00“, `calc(20ch + 0.5rem)` for
 *   a 20-digit id (the digits are tabular, so 1ch is one digit).
 *
 * @example
 * ```html
 * <lc-number-input label="Quantity" [min]="0" [max]="100" [step]="1" />
 * <lc-number-input label="Anteil" locale="de-DE" suffix="%" suffixAriaLabel="Prozent"
 *                  size="lg" [step]="0.5" [(ngModel)]="share" />
 * ```
 */
@Component({
  selector: 'lc-number-input',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_PLUS, ICON_MINUS])],
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  host: { '[class.lc-number-input--full-width]': 'fullWidth()' },
})
// `min` and `max` also take text; Angular's type wants plain number inputs.
export class NumberInputComponent<M extends NumberInputValueType = 'number'>
  implements OnChanges, Omit<FormValueControl<NumberInputValue<M> | null>, 'min' | 'max'>
{
  private static nextId = 0;

  /**
   * The value, two-way bindable since 4.0 (`[(value)]`): a `number`, a `string`
   * with `valueType="string"`, `null` while the field is empty or holds no
   * number yet (`-`). Emits `valueChange` for every change the user makes, also
   * `null` when the field is emptied; a value written by a bound form does not
   * emit.
   * @default null
   */
  readonly value = model<NumberInputValue<M> | null>(null);

  /**
   * Minimum value, as a number or (since 4.0) as decimal text: a signal form
   * passes the bound of a text field as text, see `valueType="string"`.
   * @default undefined
   */
  min = input<number | undefined, number | string | undefined>(undefined, { transform: bound });

  /**
   * Maximum value, as a number or (since 4.0) as decimal text, like `min`.
   * @default undefined
   */
  max = input<number | undefined, number | string | undefined>(undefined, { transform: bound });

  /**
   * Step of the buttons and the arrow keys. Its decimals are the least the field
   * shows at rest (since 4.0), so amounts line up: `0.01` shows 24.5 as „24,50“,
   * `1` as „24,5“. While typing the text stays as typed; `valueType="string"`
   * never adds a digit.
   * @default 1
   */
  step = input<number>(1);

  /**
   * Label text
   * @default undefined
   */
  label = input<string>();

  /**
   * Accessible name for the field when no visible `label` is rendered.
   * @default undefined
   */
  ariaLabel = input<string>();

  /**
   * Placeholder
   * @default '0'
   */
  placeholder = input<string>('0');

  /**
   * Helper text shown below the control (linked via `aria-describedby`).
   * @default undefined
   */
  helperText = input<string>();

  /**
   * Error message shown below the control; marks the field `aria-invalid`.
   * @default undefined
   */
  error = input<string>();

  /**
   * Marks the field invalid without a message (since 3.42): error border and
   * `aria-invalid="true"`; `aria-describedby` stays as it is. For a form that
   * lists its errors once (an error summary that names and links the field), so
   * the error is not shown by colour alone. A set `error` implies it; with
   * both, the message shows once.
   * @default false
   */
  invalid = input<boolean>(false);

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

  /**
   * A value is needed (since 4.0): `aria-required` and a `*` after the label.
   * @default false
   */
  required = input<boolean>(false);

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** An own `error`, or an error of the form: the error border and `aria-invalid`. */
  protected isInvalid = computed(() => !!this.error() || this.formError().shown);

  /**
   * Disabled state
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Accessible name of the minus button.
   * @default 'Decrease value'
   */
  decrementAriaLabel = input('Decrease value');

  /**
   * Accessible name of the plus button.
   * @default 'Increase value'
   */
  incrementAriaLabel = input('Increase value');

  /**
   * BCP 47 locale of the shown number (since 3.29). Only the decimal separator
   * follows it: `de-DE` shows „7,5“, `en-US` "7.5"; a locale whose separator is
   * neither `,` nor `.` shows a point. No grouping. `''`: a point, as before.
   * Typing accepts `,` and `.` in every locale and shows the locale's
   * separator; the model stays a `number`; blur clamps to `min`/`max`.
   * Since 3.48: in a locale whose group separator is `.` or `,` (`de-DE`,
   * `en-US`) the typed separators show as typed until blur and are read as a
   * whole: both present, the last is the decimal („2.960,00“ → 2960); only the
   * group character in whole groups is grouping („1.234“ → 1234 in `de-DE`,
   * „1,234“ in `en-US`); otherwise the first is the decimal („7.5“, „0.500“).
   * Blur shows the canonical text (the locale's decimal, no grouping). Pasted
   * text is read the same way. Empty: a point, whatever the language of the page is,
   * because the locale also decides how typed text is read.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Unit shown after the value inside the field („7,5 %“, since 3.29). Not
   * typed and not part of the model; with a suffix the value aligns to the end.
   * Screen readers read `suffixAriaLabel` (or the suffix) once after the value.
   * @default ''
   */
  suffix = input<string>('');

  /**
   * Spoken unit („Prozent“), read once after the value as the field's
   * description (before the helper or error text). `''`: the `suffix`.
   * @default ''
   */
  suffixAriaLabel = input<string>('');

  /**
   * Height of the field and the steppers (since 3.29): `xs` 24, `sm` 32, `md`
   * 36, `lg` 44 px (touch: field and both steppers at least 44 × 44
   * px). The value box is xs 3, sm 3.5, md 4 and lg 4.5 rem wide; a longer
   * value needs the CSS hook `--lc-number-input-value-width` (since 3.43), e.g.
   * `calc(20ch + 0.5rem)`.
   * @default 'md'
   */
  size = input<NumberInputSize>('md');

  /**
   * `'string'` keeps the typed decimal as text (since 3.43). The value is a
   * string with `.` as the separator (`"1.50"`, a 20-digit id), and `null` when
   * the field has no digit.
   * Set it as an attribute, so templates type `value` as `string`. No value passes
   * through a double. The steppers add `step` in decimal and keep the larger
   * scale (`"1.50"` + 0.5 → `"2.00"`). Blur clamps an out-of-range value to
   * `min`/`max` at the value's scale and never rewrites a value in range.
   * `locale` only changes the shown separator („1,50“).
   * @default 'number'
   */
  valueType = input<M>('number' as M);

  /**
   * Draws the − and + buttons (since 3.47). `false`: only the value box (and
   * the `suffix`) in the field, as high as with steppers (xs 24, sm 32, md 36,
   * lg 44 px, the border included), for a typed amount where a step of 1 means
   * nothing. ArrowUp/ArrowDown still step by `step`. Size the box for the
   * longest value with `--lc-number-input-value-width`.
   * @default true
   */
  showSteppers = input<boolean>(true);

  /**
   * The field takes the width of its column (since 4.2), so in a form it stands as wide as
   * an `lc-input` above it: the value takes what the two steppers leave, whatever
   * `--lc-number-input-value-width` says. With `[showSteppers]="false"` and no unit the
   * value starts where the text of an `lc-input` does. Without it the field is as wide as
   * its value box, with the value in the middle.
   * @default false
   */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  /** Per-instance id wiring the label, hint and error to the field. */
  readonly inputId = `lc-number-input-${++NumberInputComponent.nextId}`;

  /** Whether the value is a string (since 3.43). */
  private readonly isStringMode = computed(() => this.valueType() === 'string');

  /** `value` in number mode: `null` for everything that is no number. */
  private readonly numberValue = computed(() => bound(this.value() ?? undefined) ?? null);

  /**
   * `value` in `valueType="string"` mode (since 3.43): the decimal text, `.` as
   * separator. A number is taken at its own decimals, without an exponent.
   */
  private readonly stringValue = computed<string | null>(() => {
    const value: number | string | null = this.value();
    if (typeof value !== 'number') return value || null;
    const decimal = numberToDecimal(value);
    return decimal ? formatDecimal(decimal.int, decimal.scale) : null;
  });

  /**
   * Text shown in the field. It follows the value, but text that already reads
   * as the value stays, so an in-progress entry such as "1." or "-" is not
   * snapped back to "1" under the user's cursor; stepping and blur write the
   * canonical text.
   */
  protected readonly text = linkedSignal<{ value: number | string | null; resting: string }, string>({
    source: () => ({ value: this.current(), resting: this.format() }),
    computation: ({ value, resting }, previous) =>
      previous && previous.source.value !== value && this.read(previous.value) === value ? previous.value : resting,
  });

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly control = viewChild<ElementRef<HTMLElement>>('control');

  /** Decimals implied by `step` — stepped results are rounded to it so 0.1 + 0.2 does not drift. */
  private readonly stepPrecision = computed(() => decimalsOf(this.step()));

  /** Fractions need a decimal key on touch keyboards; integers do not. */
  protected readonly inputMode = computed(() => (this.stepPrecision() > 0 ? 'decimal' : 'numeric'));

  /** The decimal separator shown in the field: the `locale`'s `,` or `.`. */
  private readonly separator = computed(() => decimalSeparatorOf(this.locale()));

  /** Since 3.48: the locale's group separator when it is `.` or `,`; else `''`. */
  private readonly groupSeparator = computed(() => groupSeparatorOf(this.locale()));

  /** The spoken unit: `suffixAriaLabel`, else the `suffix`; `''` = none. */
  protected readonly spokenSuffix = computed(() => this.suffixAriaLabel() || this.suffix());

  /** Icon size of the steppers: `xs` (16 px) for the `xs`/`sm` fields, `sm` (20 px) as before. */
  protected readonly iconSize = computed(() => (this.size() === 'xs' || this.size() === 'sm' ? 'xs' : 'sm'));

  protected readonly describedBy = computed(() => {
    const ids: string[] = [];
    if (this.spokenSuffix()) ids.push(`${this.inputId}-suffix`);
    if (this.shownError()) ids.push(`${this.inputId}-error`);
    else if (this.helperText()) ids.push(`${this.inputId}-helper`);
    return ids.length ? ids.join(' ') : null;
  });

  protected containerClasses = computed(() => {
    const classes = ['number-input'];
    // `md` (the default) keeps the base rules: no class.
    const size = this.size();
    if (size === 'xs' || size === 'sm' || size === 'lg') classes.push(`number-input--${size}`);
    if (this.disabled()) classes.push('number-input--disabled');
    if (this.isInvalid()) classes.push('number-input--error');
    // Since 3.47: a class only without steppers, so the default keeps its classes.
    if (!this.showSteppers()) classes.push('number-input--no-steppers');
    return classes.join(' ');
  });

  protected canDecrement = computed(() => {
    if (this.isStringMode()) return this.stringBeyond(this.min(), 1);
    const val = this.numberValue();
    const minV = this.min();
    if (val === null || minV === undefined) return true;
    return val > minV;
  });

  protected canIncrement = computed(() => {
    if (this.isStringMode()) return this.stringBeyond(this.max(), -1);
    const val = this.numberValue();
    const maxV = this.max();
    if (val === null || maxV === undefined) return true;
    return val < maxV;
  });

  /** String mode: whether the value is on the `sign` side of `bound` (true without a value or bound). */
  private stringBeyond(bound: number | undefined, sign: 1 | -1): boolean {
    const val = parseDecimal(this.stringValue() ?? '');
    const b = bound === undefined ? null : numberToDecimal(bound);
    if (!val || !b) return true;
    return compareDecimal(val, b) === sign;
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
    this.inputEl()?.nativeElement.focus(options);
  }

  /** Called by a signal form's `reset()` (since 4.0): drops text that is no number yet. */
  reset(): void {
    this.showValue();
  }

  decrement(): void {
    this.stepBy(-1);
  }

  increment(): void {
    this.stepBy(1);
  }

  private stepBy(direction: 1 | -1): void {
    if (this.isStringMode()) {
      this.stepString(direction);
      return;
    }
    const cur = this.numberValue() ?? 0;
    // Keep whatever precision the user typed (1.25 + 0.1 → 1.35), but never
    // less than the step's own — that is what removes the binary drift.
    const precision = Math.max(this.stepPrecision(), decimalsOf(cur));
    const next = this.clamp(Number((cur + direction * this.step()).toFixed(precision)));
    this.setValue(next);
    this.showValue();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (this.canIncrement()) this.increment();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (this.canDecrement()) this.decrement();
    }
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const raw = target.value;
    // Since 3.48: a locale with a `.` / `,` group separator keeps the typed
    // separators until blur and reads them as a whole („2.960,00“ → 2960);
    // rewriting them live is what turned „2.960“ into 2,96.
    const group = this.groupSeparator();
    const text = group ? keepNumericText(raw) : sanitizeNumericText(raw, this.separator());
    // Property binding alone would not repaint the field when the model does
    // not change (typing "a" after "12" leaves 12 as-is), so the stripped
    // text is written straight back to the element.
    if (text !== raw) {
      const caret = Math.max(0, (target.selectionStart ?? text.length) - (raw.length - text.length));
      target.value = text;
      target.setSelectionRange(caret, caret);
    }
    this.text.set(text);
    // Without a digit ("", "-", ",") there is no value yet.
    this.setValue(this.read(text));
  }

  /** The value `text` stands for: the decimal text or the number; `null` without a digit. */
  private read(text: string): number | string | null {
    if (!/\d/.test(text)) return null;
    const group = this.groupSeparator();
    const decimalText = group ? normalizeGroupedText(text, group) : text.replace(',', '.');
    return this.isStringMode() ? decimalText : Number(decimalText);
  }

  /** The focus left the field itself: the value is held to `min`/`max` and shown in its canonical form. */
  onBlur(event?: FocusEvent): void {
    this.commit();
    this.onPartBlur(event);
  }

  /** The visit ends when the focus leaves the field and its steppers. */
  protected onPartBlur(event?: FocusEvent): void {
    if (focusLeft(event, this.control()?.nativeElement)) this.touch.emit();
  }

  private commit(): void {
    if (this.isStringMode()) {
      // Since 3.43: only a value out of range is rewritten (to the bound, at
      // its scale); the text of a value in range stays as typed.
      const val = this.stringValue();
      if (val === null) return;
      const clamped = this.clampString(val);
      this.setValue(clamped);
      // Since 3.48: the typed separators give way to the canonical text (the
      // locale's decimal, no grouping): „2.960,00“ → „2960,00“.
      if (clamped !== val || this.groupSeparator()) this.showValue();
      return;
    }
    const val = this.numberValue();
    if (val !== null) this.setValue(this.clamp(val));
    // Whatever half-typed text is left ("1.", "-", "007") is replaced by the
    // canonical form.
    this.showValue();
  }

  /** The value of the current mode, without the forms' other empty values. */
  private current(): number | string | null {
    return this.isStringMode() ? this.stringValue() : this.numberValue();
  }

  /**
   * The value as canonical text: the locale's decimal separator, no grouping; a
   * number with at least the decimals of `step` (since 4.0).
   */
  private format(): string {
    const val = this.current();
    if (val === null) return '';
    const decimals = Math.min(this.stepPrecision(), 100);
    const text = typeof val === 'number' && decimalsOf(val) < decimals ? val.toFixed(decimals) : String(val);
    return this.separator() === ',' ? text.replace('.', ',') : text;
  }

  /**
   * Shows the canonical text. The element is written directly as well, in case
   * the DOM drifted from the bound text without an input event.
   */
  private showValue(): void {
    const text = this.format();
    this.text.set(text);
    const el = this.inputEl()?.nativeElement;
    if (el) el.value = text;
  }

  /** A press on the visible unit puts the caret in the field, as a click on the field would. */
  protected focusField(event: MouseEvent): void {
    event.preventDefault();
    if (!this.disabled()) this.inputEl()?.nativeElement.focus();
  }

  private clamp(val: number): number {
    const minV = this.min();
    const maxV = this.max();
    if (minV !== undefined) val = Math.max(minV, val);
    if (maxV !== undefined) val = Math.min(maxV, val);
    return val;
  }

  /** Writes the value of the current mode and reports a change once. */
  private setValue(val: number | string | null): void {
    if (val === this.current()) return;
    // The mode decides the type: `current()` and `read()` return a number or a string by `valueType`.
    this.value.set(val as NumberInputValue<M> | null);
    this.written.chosen();
  }

  // -- String mode (since 3.43) -----------------------------------------------------

  /** Adds `direction` × `step` in decimal, at the larger of the two scales, then clamps. */
  private stepString(direction: 1 | -1): void {
    const cur = parseDecimal(this.stringValue() ?? '') ?? { int: BigInt(0), scale: 0 };
    const step = numberToDecimal(this.step()) ?? { int: BigInt(1), scale: 0 };
    const scale = Math.max(cur.scale, step.scale);
    const sum = atScale(cur, scale) + BigInt(direction) * atScale(step, scale);
    this.setValue(this.clampString(formatDecimal(sum, scale)));
    this.showValue();
  }

  /** `val` held to `min`/`max` by decimal comparison; a bound is written at the larger scale. */
  private clampString(val: string): string {
    const d = parseDecimal(val);
    if (!d) return val;
    for (const [bound, sign] of [
      [this.min(), -1],
      [this.max(), 1],
    ] as const) {
      const b = bound === undefined ? null : numberToDecimal(bound);
      if (b && compareDecimal(d, b) === sign) {
        const scale = Math.max(d.scale, b.scale);
        return formatDecimal(atScale(b, scale), scale);
      }
    }
    return val;
  }
}
