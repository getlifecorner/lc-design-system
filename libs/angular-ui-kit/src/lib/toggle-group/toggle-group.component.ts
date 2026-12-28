import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  input,
  computed,
  model,
  booleanAttribute,
  viewChildren,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { followWritten } from '@lifecorner/angular-ui-kit/internal/forms';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** Tone of an option's dot. */
export type ToggleOptionDot = Extract<Tone, 'warning' | 'danger' | 'success'>;

export interface ToggleOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
  /**
   * Small status dot rendered to the right of the label (e.g. an unread
   * indicator). `true` uses the default tone (`warning`); pass a tone name
   * to pick a semantic color. Does not change the option's height.
   */
  readonly dot?: boolean | ToggleOptionDot;
}

/**
 * Toggle group component for single-option selection from a set.
 *
 * Use for a row of segments that switches a view without a form. Options with a panel each are `lc-tabs`; a form question is `lc-radio-group`.
 *
 * Features:
 * - Multiple segmented toggle buttons
 * - Active state highlighting
 * - Size variants (sm, md, lg), or as wide as its box (`fullWidth`)
 * - Two-way selected value binding
 * - Per-option disabled state
 * - Exposed as a radiogroup: Arrow/Home/End keys move the selection
 * - Dark mode support via CSS custom properties
 *
 * @example
 * ```html
 * <lc-toggle-group
 *   [options]="[{value:'1D',label:'1D'},{value:'1W',label:'1W'}]"
 *   [(value)]="interval"
 * />
 * ```
 */
@Component({
  selector: 'lc-toggle-group',
  standalone: true,
  imports: [NgClass],
  templateUrl: './toggle-group.component.html',
  styleUrl: './toggle-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-toggle-group--full-width]': 'fullWidth()' },
})
export class ToggleGroupComponent implements OnChanges {
  /** Available toggle options */
  options = input.required<readonly ToggleOption[]>();

  /**
   * Value of the selected option (two-way bindable; `[(value)]`). Empty selects
   * nothing. `valueChange` is the only event for the selection (since 4.0): it
   * fires when the selection changes, not on a click on the active option.
   * @default ''
   */
  value = model<string>('');

  /**
   * The group shows `value` alone (since 4.2): when the page keeps or writes back the old
   * value after `valueChange`, the old option shows again. Off, the user's choice stays
   * until `value` changes. Set it in a form too.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /**
   * Height of the group: `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse (compact density). The text grows with it: 13, 14 and 16 px.
   * @default 'md'
   */
  size = input<'sm' | 'md' | 'lg'>('md');

  /**
   * The group fills its box and its options share the width, for example a switch
   * above a list on a phone. Options whose labels don't fit side by side take rows, and
   * a label wider than a row wraps (since 4.1).
   * @default false
   */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  /**
   * Accessible name of the radiogroup.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Id(s) of external element(s) that label the group (wins over `ariaLabel`).
   * @default undefined
   */
  readonly ariaLabelledBy = input<string>();

  /** Computed size class */
  sizeClass = computed(() => `lc-toggle-group--${this.size()}`);

  /**
   * Roving tabindex: the selected option is the group's single tab stop; when
   * nothing (or a disabled option) is selected, the first enabled option is.
   */
  readonly focusableValue = computed(() => {
    const options = this.options();
    const selected = options.find((o) => o.value === this.value() && !o.disabled);
    return (selected ?? options.find((o) => !o.disabled))?.value ?? null;
  });

  /** With `controlled` a value that the page sets back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value', this.controlled);

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('toggleBtn');

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /** Select an option */
  select(option: ToggleOption): void {
    if (option.disabled) return;
    this.value.set(option.value);
    this.written.chosen();
  }

  /** Check if an option is active */
  isActive(option: ToggleOption): boolean {
    return this.value() === option.value;
  }

  /** tabindex for an option button (roving tabindex) */
  tabIndexFor(option: ToggleOption): number {
    return option.value === this.focusableValue() ? 0 : -1;
  }

  /** Arrow/Home/End keys move focus and selection like a native radio group */
  onKeydown(event: KeyboardEvent, index: number): void {
    const options = this.options();
    let target: number | undefined;

    switch (readingKey(event)) {
      case 'ArrowRight':
      case 'ArrowDown':
        target = this.nextEnabled(index, 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        target = this.nextEnabled(index, -1);
        break;
      case 'Home':
        target = this.nextEnabled(-1, 1);
        break;
      case 'End':
        target = this.nextEnabled(options.length, -1);
        break;
      default:
        return;
    }

    event.preventDefault();
    if (target === undefined || target === index) return;

    this.select(options[target]);
    this.buttons()[target]?.nativeElement.focus();
  }

  /** Get button classes */
  getButtonClasses(option: ToggleOption): string {
    const classes = ['lc-toggle-group__btn'];

    if (this.isActive(option)) {
      classes.push('lc-toggle-group__btn--active');
    }
    if (option.disabled) {
      classes.push('lc-toggle-group__btn--disabled');
    }

    return classes.join(' ');
  }

  /** Resolve the dot tone for an option (null when no dot is shown) */
  dotTone(option: ToggleOption): ToggleOptionDot | null {
    if (!option.dot) return null;
    return option.dot === true ? 'warning' : option.dot;
  }

  /** Index of the next enabled option in `direction`, wrapping around */
  private nextEnabled(from: number, direction: 1 | -1): number | undefined {
    const options = this.options();
    for (let step = 1; step <= options.length; step++) {
      const i = (from + direction * step + options.length) % options.length;
      if (!options[i].disabled) return i;
    }
    return undefined;
  }
}
