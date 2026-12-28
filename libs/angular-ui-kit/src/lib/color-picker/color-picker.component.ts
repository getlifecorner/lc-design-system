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
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import type { FormValueControl } from '@angular/forms/signals';
import { FieldErrorComponent, FieldErrors, FieldHelpComponent, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHECK } from '@lifecorner/angular-ui-kit/icons';
import { readableInk } from '@lifecorner/angular-ui-kit/internal/chart';

/** The default brand colour of the kit. */
const DEFAULT_COLOR = '#1a6a79';

/** The default palette (4.0): twelve colours in the strength of the area colours, each at least 3:1 on white. */
const DEFAULT_SWATCHES: readonly string[] = [
  '#c93a3a', '#dd551b', '#b07700', '#7a8a1c', '#2f8f5b', '#0a8a9f',
  '#1a6a79', '#3a97cc', '#2a72d8', '#6a4fd0', '#d94f8a', '#77848b',
];

/** English names of the default swatches, in the same order (4.0): the accessible names and tooltips. */
const DEFAULT_SWATCH_NAMES: readonly string[] = [
  'Red', 'Orange', 'Amber', 'Olive', 'Green', 'Teal',
  'Petrol', 'Sky', 'Blue', 'Purple', 'Pink', 'Grey',
];

/**
 * Color picker component for selecting colors from swatches or custom input.
 *
 * Use it for a colour value with swatches and a hex input. Files from the disk
 * are `lc-file-upload`.
 *
 * Features:
 * - A palette of round swatches (a radiogroup: arrow keys move between swatches)
 * - Any other colour through the colour dialog of the browser
 * - Hex color text input with validation; without it (`showInput`) the picker is
 *   the palette alone, and its last dot, a colour wheel, opens the dialog
 * - Disabled state support
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-color-picker label="Brand Color" [showInput]="true" [(value)]="color" />
 * ```
 */
@Component({
  selector: 'lc-color-picker',
  standalone: true,
  imports: [FieldErrorComponent, FieldHelpComponent, IconComponent, NgTemplateOutlet],
  viewProviders: [ɵprovideKitIcons([ICON_CHECK])],
  templateUrl: './color-picker.component.html',
  styleUrls: ['./color-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class ColorPickerComponent implements OnChanges, FormValueControl<string> {
  private static nextId = 0;

  /**
   * The visible label. It names the colour field, the hex field and the palette.
   * @default undefined
   */
  label = input<string>();

  /**
   * The colours of the palette as `#rrggbb`; `[]` shows none.
   * @default twelve colours in the strength of the area colours (since 4.0)
   */
  swatches = input<readonly string[]>(DEFAULT_SWATCHES);
  /**
   * The names of the swatches, in the same order (since 4.0): the accessible name
   * and the tooltip of each one. The default palette has English names; any other
   * swatch without a name is named by its `#rrggbb` value.
   * @default 'Red', 'Orange', … 'Grey' for the default palette
   */
  swatchNames = input<readonly string[]>();

  /**
   * Shows the field with the hex value above the palette. `false` shows the
   * palette alone; its last dot, a colour wheel, opens the colour dialog of the
   * browser and shows a colour that isn't in the palette (since 4.0).
   * @default true
   */
  showInput = input<boolean>(true);

  /**
   * Whether the picker is disabled.
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Accessible name of the picker when no visible `label` is set.
   * @default 'Color picker'
   */
  ariaLabel = input('Color picker');

  /**
   * Accessible name of the hex field (after `label` and a dash when set).
   * @default 'Hex color value'
   */
  hexAriaLabel = input('Hex color value');

  /**
   * Accessible name of the swatch group (after `label` and a dash when set).
   * @default 'Color swatches'
   */
  swatchesAriaLabel = input('Color swatches');

  /**
   * The colour as `#rrggbb`, two-way (since 4.0): `[(value)]="color"`. Emits
   * `valueChange` when the user picks or types a colour; a value written by the
   * page or a form does not emit.
   * @default '#1a6a79', the default brand colour (since 4.0)
   */
  readonly value = model<string>(DEFAULT_COLOR);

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

  /** Per-instance id wiring the label to the native colour input. */
  readonly inputId = `lc-color-picker-${++ColorPickerComponent.nextId}`;

  protected readonly helperId = `${this.inputId}-helper`;
  protected readonly errorId = `${this.inputId}-error`;

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** In a form the field shows the value of the form: a value it sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value');

  /** What describes the field: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  /** The colour in use; empty while a form holds `null` or `''`. */
  protected readonly current = computed(() => this.value() ?? '');

  /** The colour in use isn't one of the palette: the last dot shows it. */
  protected readonly ownColour = computed(
    () => !!this.current() && !this.swatches().some((swatch) => this.isCurrent(swatch)),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly nativeInput = viewChild<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly swatchButtons = viewChildren<ElementRef<HTMLButtonElement>>('swatchBtn');

  /**
   * The swatch carrying the group's single tab stop (roving tabindex): the
   * selected one, or the first when the current colour is not in the palette.
   */
  protected readonly focusableSwatchIndex = computed(() => {
    const index = this.swatches().findIndex((swatch) => this.isCurrent(swatch));
    return index >= 0 ? index : 0;
  });

  protected pickerClasses = computed(() => {
    const classes = ['color-picker'];
    if (this.disabled()) classes.push('color-picker--disabled');
    if (this.formError().shown) classes.push('color-picker--error');
    return classes.join(' ');
  });

  /** `#1A6A79` and `#1a6a79` are the same colour. */
  protected isCurrent(swatch: string): boolean {
    return swatch.toLowerCase() === this.current().toLowerCase();
  }

  /** Ink of the check: light where it reaches 3:1 on the colour, otherwise dark. */
  protected checkInk(swatch: string): string | null {
    return readableInk(swatch, 3);
  }

  /** The name of a swatch: its entry in `swatchNames`, or its value. */
  protected swatchName(index: number): string {
    const names = this.swatchNames() ?? (this.swatches() === DEFAULT_SWATCHES ? DEFAULT_SWATCH_NAMES : undefined);
    return names?.[index] || this.swatches()[index];
  }

  protected selectSwatch(color: string): void {
    if (this.disabled()) return;
    this.take(color);
  }

  /** Arrow keys / Home / End move selection (and focus) through the palette like a radiogroup. */
  protected onSwatchKeydown(event: KeyboardEvent, index: number): void {
    if (this.disabled()) return;
    const count = this.swatches().length;
    let next: number;
    switch (readingKey(event)) {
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
    this.take(target.value);
  }

  protected onHexInput(event: Event): void {
    const hex = (event.target as HTMLInputElement).value.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(hex)) this.take(`#${hex}`);
  }

  /** Leaving the field: `#abc` is `#aabbcc`, and an unfinished value goes back to the colour in use. */
  protected onHexBlur(event: FocusEvent): void {
    const target = event.target as HTMLInputElement;
    const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(target.value.trim());
    if (short) this.take(`#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`);
    target.value = this.current();
    this.onBlur(event);
  }

  /** Marks the control touched once the focus leaves the picker (not when it moves between its parts). */
  protected onBlur(event: FocusEvent): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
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
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.nativeInput()?.nativeElement.focus(options);
  }
}
