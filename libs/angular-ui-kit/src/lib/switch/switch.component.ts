import {
  Component,
  ChangeDetectionStrategy,
  computed,
  forwardRef,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let nextUniqueId = 0;

/**
 * Switch component for boolean toggle functionality.
 *
 * Features:
 * - Color variants (primary, secondary, success, warning, danger)
 * - Size options (sm, md, lg)
 * - Loading state with spinner
 * - Configurable label positioning (left/right)
 * - Help text below the label, linked by `aria-describedby` (`helpText`, since 3.16)
 * - `describedBy`: ids of a reason outside the switch, after the help text (since 3.61)
 * - Rows with a label or help text are at least 44 px high
 *   (`--lc-switch-min-height`, default `var(--size-min-touch-height)`; `0`
 *   restores the 3.15 rows of 21/24/28 px)
 * - Keyboard toggle support
 * - Disabled and required states
 * - ControlValueAccessor integration for reactive forms
 *
 * @example
 * ```html
 * <lc-switch label="Enable notifications" [(ngModel)]="isEnabled" />
 * ```
 */
@Component({
  selector: 'lc-switch',
  standalone: true,
  imports: [],
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SwitchComponent),
      multi: true,
    },
  ],
})
export class SwitchComponent implements ControlValueAccessor {
  /**
   * Visual variant of the switch
   */
  readonly variant = input<'primary' | 'secondary' | 'success' | 'warning' | 'danger'>('primary');

  /**
   * Size of the switch
   */
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the switch is checked (template-driven usage; forms write via `writeValue`)
   */
  readonly checked = input<boolean>(false);

  /**
   * Whether the switch is disabled
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the switch is required
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the switch is in loading state
   */
  readonly loading = input<boolean>(false);

  /**
   * Label text
   */
  readonly label = input<string>('');

  /**
   * Side of the label: `'right'` after the track (inline end), `'left'` before
   * it (inline start); RTL mirrors. Since 3.60: `'right'` draws the label on
   * the right (3.59 drew it on the left; `'left'` keeps that look).
   * @default 'right'
   */
  readonly labelPosition = input<'left' | 'right'>('right');

  /**
   * ARIA label for accessibility (overrides the visible label as accessible name)
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Description below the label, linked to the switch by `aria-describedby`
   * (read after the name and state). Wraps; 14 px secondary text. A tap on it
   * toggles the switch like the label. Empty renders no element and no
   * `aria-describedby` (since 3.15).
   * @default ''
   */
  readonly helpText = input<string>('');

  /**
   * Ids of elements outside the switch that describe it (space-separated), for
   * a reason that stands elsewhere, e.g. a sentence below a list of switches
   * („Mindestens eine Quelle muss eingeschaltet bleiben.“). The switch's
   * `aria-describedby` lists the `helpText` id first, then these. Empty: no
   * extra ids, `aria-describedby` as before (since 3.61).
   * @default ''
   */
  readonly describedBy = input<string>('');

  /**
   * Emitted when checked state changes
   */
  readonly checkedChange = output<boolean>();

  /** Per-instance id so the visible `<label for>` points at this switch. */
  readonly switchId = `lc-switch-${nextUniqueId++}`;

  /** id of the rendered help text (only while `helpText` is set). */
  readonly helpTextId = computed(() => (this.helpText() ? `${this.switchId}-help` : null));

  /** `aria-describedby` of the switch: the help id, then `describedBy` (null when both are empty). */
  readonly describedByIds = computed(() => [this.helpTextId(), this.describedBy().trim()].filter(Boolean).join(' ') || null);

  /**
   * Effective checked state: follows the `checked` input, overridden by
   * form writes (`writeValue`) and user toggles.
   */
  readonly checkedState = linkedSignal(() => this.checked());

  // Internal disabled state (for ControlValueAccessor)
  private readonly formDisabled = signal<boolean>(false);

  /**
   * Computed disabled state from both input and form control
   */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  /**
   * Computed classes for the switch element
   */
  readonly switchClasses = computed(() => {
    const classes = ['lc-switch', `lc-switch--${this.variant()}`, `lc-switch--${this.size()}`];

    if (this.checkedState()) {
      classes.push('lc-switch--checked');
    }

    if (this.isDisabled()) {
      classes.push('lc-switch--disabled');
    }

    if (this.loading()) {
      classes.push('lc-switch--loading');
    }

    return classes.join(' ');
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: boolean) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Toggle the switch state
   */
  toggle(): void {
    if (this.isDisabled() || this.loading()) {
      return;
    }

    const next = !this.checkedState();
    this.checkedState.set(next);
    this.onChange(next);
    this.onTouched();
    this.checkedChange.emit(next);
  }

  /**
   * Handle click event (the control is a native button, so Space/Enter arrive here too)
   */
  onClick(): void {
    this.toggle();
  }

  // ControlValueAccessor implementation
  writeValue(value: boolean | null | undefined): void {
    this.checkedState.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
