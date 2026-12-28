import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  computed,
  signal,
  viewChildren,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_STAR, ICON_STAR_SOLID } from '@lifecorner/angular-ui-kit/icons';
import { injectLang, readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { FieldErrorComponent, FieldErrors, FieldHelpComponent, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

export type RatingSize = 'sm' | 'md' | 'lg';

/**
 * Rating component for star-based value selection.
 *
 * Use for a score of stars (a judgement, half steps with `allowHalf`); a quantity is `lc-slider` or `lc-number-input`.
 *
 * Features:
 * - Configurable maximum star count
 * - Half-star rating support (click the left half of a star, or step with the arrow keys)
 * - Multiple size variants (sm, md, lg)
 * - Read-only and disabled states
 * - Hover preview with visual feedback
 * - Keyboard: Arrow keys step the value, Home/End jump to the ends
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-rating [max]="5" [allowHalf]="true" label="Rate this" [(value)]="stars" />
 * ```
 */
@Component({
  selector: 'lc-rating',
  standalone: true,
  imports: [IconComponent, FieldErrorComponent, FieldHelpComponent],
  viewProviders: [ɵprovideKitIcons([ICON_STAR, ICON_STAR_SOLID])],
  templateUrl: './rating.component.html',
  styleUrls: ['./rating.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class RatingComponent implements OnChanges, Omit<FormValueControl<number>, 'max'> {
  private static nextId = 0;

  /**
   * Maximum number of stars. Below 1024 px a star is 44 px wide; more stars than
   * fit at 44 px share the row, at least 24 px each (since 3.64). The stars have a least width
   * (at 200 % text five stars of an input 220 px, ten 240 px, ten read-only ones 256 px), so a row
   * with ten stars beside a text must be allowed to wrap on a page of 320 px.
   * @default 5
   */
  max = input<number, number | undefined>(5, { transform: (value) => value ?? 5 });

  /**
   * Star size: `sm`, `md` or `lg`; `lg` also enlarges the value text.
   * @default 'md'
   */
  size = input<RatingSize>('md');

  /**
   * Whether the rating is read-only
   * @default false
   */
  readonly = input<boolean>(false);

  /**
   * Whether the rating is disabled
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Whether a rating is required (since 4.0): `aria-required` on the group and
   * a `*` after the label. Bind it with `required`, not in a form schema.
   * @default false
   */
  required = input<boolean>(false);

  /**
   * Whether to allow half-star ratings
   * @default false
   */
  allowHalf = input<boolean>(false);

  /**
   * Label text
   * @default undefined
   */
  label = input<string>();

  /**
   * Whether to show the numeric value
   * @default false
   */
  showValue = input<boolean>(false);

  /**
   * Accessible name of the star group when no visible `label` is set.
   * @default 'Rating'
   */
  ariaLabel = input('Rating');

  /**
   * Accessible name of each star; `{value}` and `{max}` are replaced
   * (since 3.64), for example `{value} von {max} Sternen`.
   * @default '{value} of {max} stars'
   */
  starAriaLabel = input('{value} of {max} stars');

  /**
   * The number of ratings behind the average (since 4.0). Shown after the value
   * when set, as `countLabel` says; `undefined` shows no count.
   * @default undefined
   */
  count = input<number>();

  /**
   * How the count reads (since 4.0): `{count}` is replaced by the number.
   * @default '{count} ratings'
   */
  countLabel = input('{count} ratings');

  /**
   * BCP 47 locale of the numbers in `showValue`, `count` and the star names
   * (since 3.64): `4,5/5` in German. Empty: the closest `lang` of the page, else
   * English.
   * @default ''
   */
  locale = input<string>('');

  /**
   * The rating, two-way (since 4.0): `[(value)]="stars"`; `0` = none. Emits
   * `valueChange` when the user picks a star; a value written by the page or a
   * form does not emit.
   * @default 0
   */
  readonly value = model<number>(0);

  /**
   * Helper text below the field (since 4.1); an error replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Error message below the field (since 4.1). It replaces the helper text, marks
   * the field invalid and is tied to it with `aria-describedby`. A set `error`
   * wins over the errors of the form.
   * @default undefined
   */
  readonly error = input<string>();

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
   * `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  private readonly uid = `lc-rating-${++RatingComponent.nextId}`;

  /** Per-instance id naming the radiogroup by the visible label. */
  protected readonly labelId = `${this.uid}-label`;
  protected readonly helperId = `${this.uid}-helper`;
  protected readonly errorId = `${this.uid}-error`;

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** What describes the field: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  /** The value in use; a form writes `null` for an empty field. */
  protected readonly current = computed(() => this.value() ?? 0);
  protected hoveredValue = signal(0);

  /** Whether clicks and keys change the value. Read-only stays focusable, it just does not react. */
  protected readonly interactive = computed(() => !this.readonly() && !this.disabled());

  private readonly lang = injectLang(this.locale);
  private readonly starButtons = viewChildren<ElementRef<HTMLButtonElement>>('starBtn');

  protected stars = computed(() => {
    return Array.from({ length: this.max() }, (_, i) => i + 1);
  });

  /** Smallest change the value can make. */
  private readonly stepSize = computed(() => (this.allowHalf() ? 0.5 : 1));

  /**
   * The star that carries the group's single tab stop (roving tabindex): the
   * one holding the current value, or the first when nothing is selected.
   */
  protected readonly focusableStar = computed(() => Math.max(1, Math.ceil(this.current())));

  protected ratingClasses = computed(() => {
    const classes = ['rating', `rating--${this.size()}`];
    if (this.readonly()) classes.push('rating--readonly');
    if (this.disabled()) classes.push('rating--disabled');
    if (this.formError().shown) classes.push('rating--error');
    // More than five stars share the row where they don't fit at 44 px.
    if (this.max() > 5) classes.push('rating--many');
    // The short line, 178 px: it stays on one line beside other content at every width.
    if (!this.interactive() && this.size() !== 'lg' && this.max() <= 5 && this.count() === undefined) classes.push('rating--short');
    return classes.join(' ');
  });

  protected getStarState(star: number): 'full' | 'half' | 'empty' {
    const active = this.hoveredValue() || this.current();
    if (star <= Math.floor(active)) return 'full';
    if (this.allowHalf() && star - 0.5 <= active) return 'half';
    return 'empty';
  }

  protected isStarFilled(star: number): boolean {
    return this.getStarState(star) === 'full';
  }

  protected isStarHalf(star: number): boolean {
    return this.getStarState(star) === 'half';
  }

  /** `aria-checked` for the radio that represents the current value (2.5 lives on star 3). */
  protected isStarChecked(star: number): boolean {
    const val = this.current();
    return val > 0 && Math.ceil(val) === star;
  }

  /** Radio label — names the half value on the star that holds it. */
  protected starLabel(star: number): string {
    const val = this.current();
    const shown = this.isStarChecked(star) && val !== star ? val : star;
    return this.starAriaLabel().replace('{value}', this.formatNumber(shown)).replace('{max}', this.formatNumber(this.max()));
  }

  /** The count as text (`countLabel` with the number). */
  protected countText(count: number): string {
    return this.countLabel().replace('{count}', this.formatNumber(count));
  }

  /** A number as the language writes it. */
  protected formatNumber(value: number): string {
    return value.toLocaleString(this.lang());
  }

  /**
   * The value a pointer at `clientX` over `star` stands for: the left half of
   * a star (right half in RTL) is the half step when halves are allowed.
   * Keyboard-triggered clicks carry no coordinates and mean the whole star.
   */
  private valueAt(star: number, event: MouseEvent): number {
    if (!this.allowHalf() || event.detail === 0) return star;
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return star;
    const fromStart = event.clientX - rect.left;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const inFirstHalf = rtl ? fromStart > rect.width / 2 : fromStart < rect.width / 2;
    return inFirstHalf ? star - 0.5 : star;
  }

  protected onStarClick(star: number, event: MouseEvent): void {
    if (!this.interactive()) return;
    this.select(this.valueAt(star, event));
    this.touch.emit();
  }

  protected onStarHover(star: number, event: MouseEvent): void {
    if (!this.interactive()) return;
    this.hoveredValue.set(this.valueAt(star, event));
  }

  protected onMouseLeave(): void {
    this.hoveredValue.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.interactive()) return;
    const step = this.stepSize();
    const cur = this.current();
    let next: number;
    switch (readingKey(event)) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = Math.min(this.max(), cur + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = Math.max(step, cur - step);
        break;
      case 'Home':
        next = step;
        break;
      case 'End':
        next = this.max();
        break;
      default:
        return;
    }
    event.preventDefault();
    this.select(next);
    // Roving tabindex: focus follows the checked star.
    this.focus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus to the chosen star, else the first (since 4.0): Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.starButtons()[this.focusableStar() - 1]?.nativeElement.focus(options);
  }

  /** Marks the control touched once focus leaves the group (not when it moves between stars). */
  protected onFocusOut(event: FocusEvent): void {
    if (focusLeft(event, event.currentTarget as HTMLElement)) this.touch.emit();
  }

  private select(val: number): void {
    if (val === this.current()) return;
    this.value.set(val);
    this.written.chosen();
  }
}
