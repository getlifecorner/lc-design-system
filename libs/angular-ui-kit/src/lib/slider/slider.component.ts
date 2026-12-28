import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  computed,
  viewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrorComponent, FieldErrors, FieldHelpComponent, FieldValidatorsDirective, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

/**
 * Slider component for selecting a numeric value within a range.
 *
 * Use for an approximate value in a bounded range where the position matters; an exact number the reader types is `lc-number-input`.
 *
 * Features:
 * - Configurable min, max, and step values
 * - Visual fill track indicating current position
 * - Optional value label display
 * - Disabled state support
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-slider label="Volume" [min]="0" [max]="100" [showValue]="true" [(value)]="volume" />
 * ```
 */
@Component({
  selector: 'lc-slider',
  standalone: true,
  imports: [FieldErrorComponent, FieldHelpComponent],
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class SliderComponent implements OnChanges, Omit<FormValueControl<number>, 'min' | 'max'> {
  private static nextId = 0;

  /**
   * Minimum value
   * @default 0
   */
  min = input<number, number | undefined>(0, { transform: (value) => value ?? 0 });

  /**
   * Maximum value
   * @default 100
   */
  max = input<number, number | undefined>(100, { transform: (value) => value ?? 100 });

  /**
   * Step increment
   * @default 1
   */
  step = input<number>(1);

  /**
   * Label above the track, with the value at its end; it also names the slider.
   * @default undefined
   */
  label = input<string>();

  /**
   * Accessible name of the slider when no visible `label` names it (since 4.0);
   * a `label` wins.
   * @default undefined
   */
  ariaLabel = input<string>();

  /**
   * Whether to show the current value
   * @default true
   */
  showValue = input<boolean>(true);

  /**
   * Shows a small dot per step on the track when there are at most 10 steps (since 4.0);
   * the dots up to the value are filled.
   * @default false
   */
  showTicks = input<boolean>(false);

  /**
   * Shows the two ends of the range under the track, in the secondary ink (since 4.0).
   * @default false
   */
  showRange = input<boolean>(false);

  /**
   * Disabled state
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * The value, two-way (since 4.0): `[(value)]="volume"`. Emits `valueChange`
   * while the user moves the thumb; a value written by the page or a form does
   * not emit. Outside `[min, max]` the slider shows the nearest end.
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

  /** Per-instance id wiring the label to the range input. */
  readonly inputId = `lc-slider-${++SliderComponent.nextId}`;
  protected readonly helperId = `${this.inputId}-helper`;
  protected readonly errorId = `${this.inputId}-error`;

  private readonly rangeInput = viewChild<ElementRef<HTMLInputElement>>('rangeInput');

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** What describes the field: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  /**
   * The value the template and fill track show — always inside `[min, max]`,
   * mirroring what the native range input clamps to. Without this, `min="10"`
   * would show a "0" label over a track filled to −10%. A form writes `null` for an
   * empty field: the slider then stands at `min`.
   */
  protected readonly shownValue = computed(() => {
    const minV = this.min();
    const maxV = this.max();
    return Math.min(maxV, Math.max(minV, this.value() ?? minV));
  });

  /** Percentage for fill track */
  /** The values of the ticks: one per step, or none when there are more than 10 steps. */
  protected readonly tickValues = computed<number[]>(() => {
    if (!this.showTicks()) return [];
    const step = this.step() > 0 ? this.step() : 1;
    const count = Math.round((this.max() - this.min()) / step);
    if (count < 1 || count > 10) return [];
    return Array.from({ length: count + 1 }, (_, i) => this.min() + i * step);
  });

  protected fillPercentage = computed(() => {
    const minV = this.min();
    const maxV = this.max();
    if (maxV === minV) return 0;
    return ((this.shownValue() - minV) / (maxV - minV)) * 100;
  });

  protected sliderClasses = computed(() => {
    const classes = ['slider'];
    if (this.disabled()) classes.push('slider--disabled');
    if (this.formError().shown) classes.push('slider--error');
    return classes.join(' ');
  });

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(Number(target.value));
    this.written.chosen();
  }

  onBlur(): void {
    this.touch.emit();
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
    this.rangeInput()?.nativeElement.focus(options);
  }
}
