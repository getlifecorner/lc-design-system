import {
  booleanAttribute,
  Component,
  input,
  output,
  signal,
  computed,
  linkedSignal,
  ChangeDetectionStrategy,
  forwardRef,
  ElementRef,
  viewChild,
  inject,
  DOCUMENT,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { openPanelOnBand } from '@lifecorner/angular-ui-kit/internal/overlay';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
}

export type SelectValue = string | number | string[] | number[] | null;

/** A group of the open panel with the options that match the search (internal). */
interface VisibleSelectGroup {
  /** id of the header (`<listboxId>-group-<index in the unfiltered groups>`). */
  readonly id: string;
  readonly label: string;
  /** Each option with its index in the flat filtered list (`optionId`, highlight). */
  readonly items: readonly { readonly option: SelectOption; readonly index: number }[];
}

/**
 * Select component for dropdown option selection.
 *
 * Features:
 * - Single and multiple selection modes
 * - Searchable/filterable option list
 * - Option groups with headers
 * - Loading state indicator
 * - Variant styles (outline, filled)
 * - Size presets (xs, sm, md, lg)
 * - Keyboard navigation support
 * - CDK overlay positioning
 * - ControlValueAccessor integration for reactive forms
 *
 * The dropdown takes the `lang` of the host's closest `[lang]` (3.31).
 *
 * @example
 * ```html
 * <lc-select [options]="options" placeholder="Choose" [(ngModel)]="selected" />
 * ```
 */
@Component({
  selector: 'lc-select',
  standalone: true,
  imports: [FormsModule, OverlayModule],
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
})
export class SelectComponent implements ControlValueAccessor {
  private static nextId = 0;

  /** Per-instance id base; the listbox and its options derive their ids from it. */
  readonly selectId = `lc-select-${++SelectComponent.nextId}`;
  readonly listboxId = `${this.selectId}-listbox`;

  private readonly selectTrigger = viewChild<ElementRef<HTMLElement>>('selectTrigger');
  private readonly dropdownPanel = viewChild<ElementRef<HTMLElement>>('dropdownPanel');

  /**
   * Visual variant of the select
   */
  readonly variant = input<'outline' | 'filled'>('outline');

  /**
   * Size of the select
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the select is disabled
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether the select is in error state
   */
  readonly error = input<boolean>(false);

  /**
   * Whether the select is required
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the select is in loading state
   */
  readonly loading = input<boolean>(false);

  /**
   * Whether the select allows searching
   */
  readonly searchable = input<boolean>(false);

  /**
   * Whether multiple options can be selected
   */
  readonly multiple = input<boolean>(false);

  /**
   * Placeholder text when no option is selected
   */
  readonly placeholder = input<string>('Select an option');

  /**
   * Helper text displayed below the select
   */
  readonly helperText = input<string>('');

  /**
   * Error message displayed when error is true
   */
  readonly errorMessage = input<string>('');

  /**
   * ARIA label for accessibility. Wins over `label` when both are set.
   * @default undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Visible label above the trigger (3.52), styled like the `lc-combobox`
   * label (14 px, weight 500, 6 px above the field). It names the trigger and
   * the list, and a click on it focuses the trigger (not when disabled). If
   * `ariaLabel` is set too, `ariaLabel` names the trigger; keep it equal to or
   * starting with the label (WCAG 2.5.3).
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * Whether `required` adds a `*` after the `label` (hidden from screen
   * readers; `aria-required` already says it), as in lc-input. No effect
   * without `label`.
   * @default true
   */
  readonly requiredIndicator = input<boolean>(true);

  /**
   * Select options (flat list or groups). Groups render a header each (not
   * selectable, 3.42); with `searchable`, groups without hits are hidden.
   * @default []
   */
  readonly options = input<SelectOption[] | SelectOptionGroup[]>([]);

  /**
   * Whether a selected value shows the clear (×) button (3.39). `false` for
   * selects that always have a value (sort, level, page size): no button is
   * rendered, the value text gets its room and the tab order loses that stop.
   * @default true
   */
  readonly clearable = input(true, { transform: booleanAttribute });

  /** Accessible name of the clear button. */
  readonly clearAriaLabel = input('Clear selection');

  /** Placeholder of the search field (`searchable`). */
  readonly searchPlaceholder = input('Search...');

  /** Accessible name of the search field. Empty: "Search " + `ariaLabel`, or "Search options". */
  readonly searchAriaLabel = input('');

  /** Shown when the search matches no option. */
  readonly noOptionsLabel = input('No options found');

  /**
   * Text of a `multiple` trigger with 2 or more values, with `{n}` replaced by
   * their number (3.53, 073-F1). German: „{n} ausgewählt“. One value shows its
   * label and none the placeholder, as before.
   * @default '{n} selected'
   */
  readonly selectedCountLabel = input('{n} selected');

  /**
   * Emitted when selection changes
   */
  readonly selectionChange = output<SelectValue>();

  /**
   * Emitted when dropdown opens
   */
  readonly opened = output<void>();

  /**
   * Emitted when dropdown closes
   */
  readonly closed = output<void>();

  // Internal state
  readonly value = signal<SelectValue>(null);
  readonly isOpen = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

  /** Disabled state pushed in by the forms API (setDisabledState). */
  private readonly formDisabled = signal<boolean>(false);

  /** Effective disabled state: the `disabled` input OR the form control's disabled state. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * `lang` of the open dropdown (3.31, request 050, WCAG 3.1.2): the overlay
   * renders under `<body>`, so it takes the host's closest `[lang]`, else none.
   * Read at every opening; `null` while closed, so the server never reads the DOM.
   */
  protected readonly panelLang = computed(() => (this.isOpen() ? closestLang(this.host.nativeElement) : null));

  /**
   * 3.60 (request 083, 082-n1, D-1): the open panel takes the light palette
   * (`lc-panel-on-band`) while the host sits on an `lc-hero` band, as the
   * field does; the overlay renders outside the hero. `false` while closed.
   */
  protected readonly panelOnBand = openPanelOnBand(this.isOpen);

  /**
   * The trigger's width in px while the dropdown is open (3.33, request 052,
   * 050-n4), read at every opening: the panel's floor next to its 200 px
   * (`min-width`), so it is at least as wide as the field and wider content
   * still grows it. `null` while closed.
   */
  protected readonly fieldWidth = computed(() =>
    this.isOpen() ? (this.selectTrigger()?.nativeElement.getBoundingClientRect().width ?? null) : null,
  );

  // Computed values
  readonly filteredOptions = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const opts = this.options();

    if (!query || !this.searchable()) {
      return this.flattenOptions(opts);
    }

    return this.flattenOptions(opts).filter((opt) => opt.label.toLowerCase().includes(query));
  });

  /**
   * The groups to render (3.42, services-prove row 1): each group with at
   * least one option in `filteredOptions`, with the flat index of each option,
   * so ids, highlight and keyboard work on the flat list as before. `null` for
   * flat options and when nothing matches (the flat template branch renders).
   */
  readonly visibleGroups = computed<readonly VisibleSelectGroup[] | null>(() => {
    const opts = this.options();
    if (!opts?.length || !('options' in opts[0])) {
      return null;
    }
    const visible = new Set(this.filteredOptions());
    let index = 0;
    const groups = (opts as SelectOptionGroup[])
      .map((group, g) => ({
        id: `${this.listboxId}-group-${g}`,
        label: group.label,
        items: group.options.filter((option) => visible.has(option)).map((option) => ({ option, index: index++ })),
      }))
      .filter((group) => group.items.length > 0);
    return groups.length ? groups : null;
  });

  /** Keyboard highlight; resets whenever the visible option list changes so it never points at a stale row. */
  readonly highlightedIndex = linkedSignal<SelectOption[], number>({
    source: this.filteredOptions,
    computation: () => -1,
  });

  readonly activeDescendantId = computed(() => {
    const index = this.highlightedIndex();
    return this.isOpen() && index >= 0 ? this.optionId(index) : null;
  });

  readonly selectedLabel = computed(() => {
    const currentValue = this.value();
    const opts = this.options();

    if (currentValue === null) {
      return '';
    }

    if (this.multiple()) {
      const values = Array.isArray(currentValue) ? currentValue : [currentValue];
      return values
        .map((val) => this.findOptionByValue(val, opts)?.label)
        .filter(Boolean)
        .join(', ');
    }

    const val = Array.isArray(currentValue) ? currentValue[0] : currentValue;
    return this.findOptionByValue(val ?? '', opts)?.label || '';
  });

  readonly displayValue = computed(() => {
    const label = this.selectedLabel();
    if (label) {
      const currentValue = this.value();
      if (this.multiple() && Array.isArray(currentValue)) {
        const count = currentValue.length;
        return count > 1 ? this.selectedCountLabel().replace(/\{n\}/g, String(count)) : label;
      }
      return label;
    }
    return this.placeholder();
  });

  /** id of the visible `label` (3.52). */
  readonly labelId = `${this.selectId}-label`;

  /**
   * 3.52: the trigger is named by the visible `label` (`aria-labelledby`)
   * unless `ariaLabel` is set, which wins (`aria-label` as before).
   */
  protected readonly triggerLabelledBy = computed(() => (this.label() && !this.ariaLabel() ? this.labelId : null));

  /** 3.52: the text that names the list and the search fallback: `ariaLabel`, else `label`. */
  protected readonly nameText = computed(() => this.ariaLabel() || this.label());

  /** id of the helper/error text the trigger is described by (aria-describedby) */
  readonly describedBy = computed(() => {
    if (this.error() && this.errorMessage()) {
      return `${this.selectId}-error`;
    }
    return this.helperText() ? `${this.selectId}-helper` : null;
  });

  /**
   * Computed classes for the select trigger element
   */
  readonly selectClasses = computed(() => {
    const classes = ['lc-select', `lc-select--${this.variant()}`, `lc-select--${this.size()}`];

    if (this.isDisabled()) {
      classes.push('lc-select--disabled');
    }

    if (this.error()) {
      classes.push('lc-select--error');
    }

    if (this.loading()) {
      classes.push('lc-select--loading');
    }

    if (this.isOpen()) {
      classes.push('lc-select--open');
    }

    return classes.join(' ');
  });

  // Private properties
  private readonly document = inject(DOCUMENT);
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: SelectValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  // Public methods
  /**
   * Id of the option at `index` in the filtered list (used for aria-activedescendant)
   */
  optionId(index: number): string {
    return `${this.selectId}-option-${index}`;
  }

  /**
   * 3.52: a click on the visible `label` focuses the trigger (a `div` with
   * `role="combobox"` is not labelable, so the label has no `for`). Nothing
   * when disabled.
   */
  protected onLabelClick(): void {
    if (this.isDisabled()) return;
    this.selectTrigger()?.nativeElement.focus();
  }

  /**
   * Toggle dropdown open/closed
   */
  toggle(): void {
    if (this.isDisabled() || this.loading()) {
      return;
    }
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open dropdown
   */
  open(): void {
    if (this.isDisabled() || this.loading() || this.isOpen()) {
      return;
    }
    this.isOpen.set(true);
    this.opened.emit();
  }

  /**
   * Close dropdown. Idempotent: the overlay's `detach` re-enters here after
   * `isOpen` flips, and that second call must not emit `closed` again.
   *
   * `returnFocus` (3.37, request 057, services row 2): a single-select choice
   * and `Escape` also hand the focus back to the trigger when it is on `<body>`
   * (a tap on an option, which has no `tabindex`, moves it there). Without it
   * (backdrop click, detach) only focus inside the panel returns, as before.
   */
  close(returnFocus = false): void {
    if (!this.isOpen()) {
      return;
    }
    // If focus is inside the panel (search input) it would fall to <body> when the
    // overlay is torn down; hand it back to the trigger first.
    this.restoreFocusFromPanel(returnFocus);
    this.isOpen.set(false);
    this.searchQuery.set('');
    this.highlightedIndex.set(-1);
    this.closed.emit();
  }

  /**
   * Select an option
   */
  selectOption(option: SelectOption): void {
    if (option.disabled) {
      return;
    }

    if (this.multiple()) {
      const currentValue = this.value() || [];
      const currentArray = (Array.isArray(currentValue) ? currentValue : []) as (string | number)[];
      const index = currentArray.indexOf(option.value);

      const newValue = (
        index > -1
          ? currentArray.filter((v) => v !== option.value) // Deselect
          : [...currentArray, option.value] // Select
      ) as SelectValue;
      this.value.set(newValue);
      this.onChange(newValue);
      this.selectionChange.emit(newValue);
    } else {
      this.value.set(option.value);
      this.onChange(option.value);
      this.selectionChange.emit(option.value);
      this.close(true);
    }
  }

  /**
   * Check if an option is selected
   */
  isSelected(option: SelectOption): boolean {
    const currentValue = this.value();
    if (this.multiple()) {
      const values = Array.isArray(currentValue) ? currentValue : [];
      return values.some((v) => v === option.value);
    }
    return currentValue === option.value;
  }

  /**
   * Clear selection
   */
  clear(): void {
    if (this.multiple()) {
      this.value.set([]);
      this.onChange([]);
    } else {
      this.value.set(null);
      this.onChange(null);
    }
    this.selectionChange.emit(this.value());
  }

  /**
   * Handle keyboard navigation (trigger and search input share this handler)
   */
  onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled() || this.loading()) {
      return;
    }

    switch (event.key) {
      case ' ':
      case 'Enter':
        // Space must keep typing into the search box.
        if (event.key === ' ' && this.isSearchInput(event.target)) {
          return;
        }
        if (!this.isOpen()) {
          this.open();
        } else {
          const option = this.filteredOptions()[this.highlightedIndex()];
          if (option) {
            this.selectOption(option);
          }
        }
        event.preventDefault();
        break;

      case 'Escape':
        if (this.isOpen()) {
          this.close(true);
          event.preventDefault();
          // Only this select should react; keep the key from reaching enclosing overlays.
          event.stopPropagation();
        }
        break;

      case 'ArrowDown':
        if (!this.isOpen()) {
          this.open();
        } else {
          const count = this.filteredOptions().length;
          if (count > 0) {
            this.highlightedIndex.set((this.highlightedIndex() + 1) % count);
            this.revealHighlighted();
          }
        }
        event.preventDefault();
        break;

      case 'ArrowUp':
        if (!this.isOpen()) {
          this.open();
        } else {
          const count = this.filteredOptions().length;
          if (count > 0) {
            const current = this.highlightedIndex();
            this.highlightedIndex.set(current <= 0 ? count - 1 : current - 1);
            this.revealHighlighted();
          }
        }
        event.preventDefault();
        break;

      case 'Home':
        if (this.isOpen() && this.filteredOptions().length > 0) {
          this.highlightedIndex.set(0);
          this.revealHighlighted();
          event.preventDefault();
        }
        break;

      case 'End':
        if (this.isOpen() && this.filteredOptions().length > 0) {
          this.highlightedIndex.set(this.filteredOptions().length - 1);
          this.revealHighlighted();
          event.preventDefault();
        }
        break;
    }
  }

  /**
   * Handle blur event
   */
  onBlur(): void {
    this.onTouched();
  }

  /**
   * Handle click outside
   */
  onClickOutside(): void {
    this.close();
  }

  /**
   * Keys that reach the open overlay while the focus is outside the field and
   * the panel, e.g. on `<body>` after a tap (3.37, request 057): `Escape`
   * closes and returns the focus. It runs before the overlay's own `Escape`
   * detach, which then finds the select closed.
   */
  onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      this.close(true);
    }
  }

  // ControlValueAccessor implementation
  writeValue(value: SelectValue): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: SelectValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  // Private helper methods
  /**
   * Scrolls the panel by the least amount that shows the highlighted option
   * inside its padding box (3.42, WCAG 2.4.11); for the first option of a group
   * its header is shown too. Instant, the panel only (never the page), and
   * only for keyboard moves, never on hover.
   */
  private revealHighlighted(): void {
    const panel = this.dropdownPanel()?.nativeElement;
    const index = this.highlightedIndex();
    const option = index >= 0 ? panel?.querySelector<HTMLElement>(`[id="${this.optionId(index)}"]`) : null;
    if (!panel || !option) {
      return;
    }
    const header = option.previousElementSibling;
    const topEl = header?.classList.contains('lc-select__group-label') ? header : option;
    const origin = panel.getBoundingClientRect().top + panel.clientTop - panel.scrollTop;
    const top = topEl.getBoundingClientRect().top - origin;
    const bottom = option.getBoundingClientRect().bottom - origin;
    if (top < panel.scrollTop) {
      panel.scrollTop = top;
    } else if (bottom > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = bottom - panel.clientHeight;
    }
  }

  private isSearchInput(target: EventTarget | null): boolean {
    return target instanceof HTMLInputElement;
  }

  private restoreFocusFromPanel(fromBody = false): void {
    const panel = this.dropdownPanel()?.nativeElement;
    const active = this.document.activeElement;
    const inPanel = !!panel && !!active && panel.contains(active);
    // Never take the focus from an element a `selectionChange` handler focused.
    const lost = !active || active === this.document.body || active === this.document.documentElement;
    if (inPanel || (fromBody && lost)) {
      this.selectTrigger()?.nativeElement.focus();
    }
  }

  private findOptionByValue(
    value: string | number,
    options: SelectOption[] | SelectOptionGroup[],
  ): SelectOption | undefined {
    const flatOptions = this.flattenOptions(options);
    return flatOptions.find((opt) => opt.value === value);
  }

  private flattenOptions(options: SelectOption[] | SelectOptionGroup[]): SelectOption[] {
    if (!options || options.length === 0) {
      return [];
    }

    // Check if first item is a group
    const firstItem = options[0];
    if (firstItem && 'options' in firstItem) {
      return (options as SelectOptionGroup[]).flatMap((group) => group.options);
    }

    return options as SelectOption[];
  }
}
