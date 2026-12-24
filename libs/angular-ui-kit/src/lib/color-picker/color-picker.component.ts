import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  computed,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrorComponent, FieldErrors, FieldValidatorsDirective, focusLeft, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHECK } from '@lifecorner/angular-ui-kit/icons';

const DEFAULT_COLOR = '#3b82f6';

const DEFAULT_SWATCHES = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#0ea5e9', '#10b981', '#a855f7', '#64748b', '#000000',
  '#ffffff',
];

/** English names of the default swatches, in the same order (4.0): the accessible names and tooltips. */
const DEFAULT_SWATCH_NAMES = [
  'Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Indigo', 'Violet',
  'Pink', 'Rose', 'Sky', 'Emerald', 'Purple', 'Slate', 'Black', 'White',
];

@Component({
  selector: 'lc-color-picker',
  standalone: true,
  imports: [FieldErrorComponent, IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CHECK])],
  templateUrl: './color-picker.component.html',
  styleUrls: ['./color-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
/**
 * Color picker component for selecting colors from swatches or custom input.
 *
 * Features:
 * - Predefined color swatch palette (a radiogroup: arrow keys move between swatches)
 * - Native browser color picker integration
 * - Hex color text input with validation
 * - Disabled state support
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-color-picker label="Brand Color" [showInput]="true" [(value)]="color" />
 * ```
 */
export class ColorPickerComponent implements FormValueControl<string> {
  private static nextId = 0;

  /** Label text */
  label = input<string>();

  /** Predefined color swatches */
  swatches = input<string[]>(DEFAULT_SWATCHES);
  /**
   * The names of the swatches, in the same order (since 4.0): the accessible name
   * and the tooltip of each one. The default palette has English names; any other
   * swatch without a name is named by its `#rrggbb` value.
   * @default 'Red', 'Orange', … 'White' for the default palette
   */
  swatchNames = input<string[]>();

  /** Whether to show the hex input field */
  showInput = input<boolean>(true);

  /** Whether the picker is disabled */
  disabled = input<boolean>(false);

  /** Accessible name of the picker when no visible `label` is set. */
  ariaLabel = input('Color picker');

  /** Accessible name of the hex field (after `label` and a dash when set). */
  hexAriaLabel = input('Hex color value');

  /** Accessible name of the swatch group (after `label` and a dash when set). */
  swatchesAriaLabel = input('Color swatches');

  /**
   * The colour as `#rrggbb`, two-way (since 4.0): `[(value)]="color"`. Emits
   * `valueChange` when the user picks or types a colour; a value written by the
   * page or a form does not emit.
   * @default '#3b82f6'
   */
  readonly value = model<string>(DEFAULT_COLOR);

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it.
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

  /** Per-instance id wiring the label to the native colour input. */
  readonly inputId = `lc-color-picker-${++ColorPickerComponent.nextId}`;

  protected readonly errorId = `${this.inputId}-error`;

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** The colour in use; a form writes `null` for an empty field. */
  protected readonly current = computed(() => this.value() ?? DEFAULT_COLOR);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly nativeInput = viewChild<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly swatchButtons = viewChildren<ElementRef<HTMLButtonElement>>('swatchBtn');

  /**
   * The swatch carrying the group's single tab stop (roving tabindex): the
   * selected one, or the first when the current colour is not in the palette.
   */
  protected readonly focusableSwatchIndex = computed(() => {
    const index = this.swatches().indexOf(this.current());
    return index >= 0 ? index : 0;
  });

  protected pickerClasses = computed(() => {
    const classes = ['color-picker'];
    if (this.disabled()) classes.push('color-picker--disabled');
    if (this.formError().shown) classes.push('color-picker--error');
    return classes.join(' ');
  });

  /** The name of a swatch: its entry in `swatchNames`, or its value. */
  protected swatchName(index: number): string {
    const names = this.swatchNames() ?? (this.swatches() === DEFAULT_SWATCHES ? DEFAULT_SWATCH_NAMES : undefined);
    return names?.[index] || this.swatches()[index];
  }

  protected selectSwatch(color: string): void {
    if (this.disabled()) return;
    this.value.set(color);
  }

  /** Arrow keys / Home / End move selection (and focus) through the palette like a radiogroup. */
  protected onSwatchKeydown(event: KeyboardEvent, index: number): void {
    if (this.disabled()) return;
    const count = this.swatches().length;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % count;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.selectSwatch(this.swatches()[next]);
    this.swatchButtons()[next]?.nativeElement.focus();
  }

  protected onNativeInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(target.value);
  }

  protected onHexInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    let val = target.value.trim();
    if (!val.startsWith('#')) val = '#' + val;
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      this.value.set(val);
    }
  }

  /** Marks the control touched once the focus leaves the picker (not when it moves between its parts). */
  protected onBlur(event: FocusEvent): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.nativeInput()?.nativeElement.focus(options);
  }
}
