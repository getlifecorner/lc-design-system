import {
  afterNextRender,
  Injector,
  model,
  booleanAttribute,
  Component,
  input,
  output,
  signal,
  computed,
  linkedSignal,
  ChangeDetectionStrategy,
  ElementRef,
  viewChild,
  inject,
  DOCUMENT,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { OverlayModule } from '@angular/cdk/overlay';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { FIELD_LIST_POSITIONS, fieldListLayer } from '@lifecorner/angular-ui-kit/internal/overlay';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

export interface SelectOption {
  value: string | number;
  label: string;
  /** A second line in the list, as in `lc-combobox`; the search finds it too (since 4.0). */
  description?: string;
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
 * Use for one or several values from a list the reader sees. A value the reader types, or options from a server, goes in `lc-combobox`.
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
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]` (since 4.0 as a `FormValueControl`)
 *
 * The dropdown takes the `lang` of the host's closest `[lang]` (since 3.31).
 *
 * A choice longer than its place ends in an ellipsis and doesn't widen the column (since 4.1). Beside a text without
 * a width the field keeps the first 3.5rem of it in sight; with `flex: 1` or a `1fr` column for that text, all of it.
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
  hostDirectives: [FieldValidatorsDirective],
})
export class SelectComponent implements OnChanges, FormValueControl<SelectValue> {
  private static nextId = 0;

  /** Per-instance id base; the listbox and its options derive their ids from it. */
  readonly selectId = `lc-select-${++SelectComponent.nextId}`;
  readonly listboxId = `${this.selectId}-listbox`;

  private readonly selectTrigger = viewChild<ElementRef<HTMLElement>>('selectTrigger');
  private readonly dropdownPanel = viewChild<ElementRef<HTMLElement>>('dropdownPanel');

  /**
   * Look of the trigger: `outline` (a bordered field) or `filled` (a sunken fill with the same border)
   * @default 'outline'
   */
  readonly variant = input<'outline' | 'filled'>('outline');

  /**
   * Height of the trigger: `xs` 24 px, `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse. Below 1024 px and on a touch screen: 44 px for xs, sm and md, 48 px for lg.
   * @default 'md'
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the select is disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Error text below the field, in place of the helper text (since 4.0). It marks the
   * field invalid (error border, `aria-invalid="true"`). For the state without a text
   * use `invalid`. A set `error` wins over the message of a bound form.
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
   * error border and `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * Whether the select is required
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the select is in loading state
   * @default false
   */
  readonly loading = input<boolean>(false);

  /**
   * Whether the select allows searching: a search field stands above the
   * options. While the list is open, Tab or a character typed on the field moves
   * into it (since 3.65).
   * @default false
   */
  readonly searchable = input<boolean>(false);

  /**
   * Whether multiple options can be selected
   * @default false
   */
  readonly multiple = input<boolean>(false);

  /**
   * Placeholder text when no option is selected
   * @default 'Select an option'
   */
  readonly placeholder = input<string>('Select an option');

  /**
   * Helper text displayed below the select; an error text replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * ARIA label for accessibility. Wins over `label` when both are set.
   * @default undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Visible label above the trigger (since 3.52), styled like the `lc-combobox`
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
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * IDs of elements that describe the field, in addition to its helper and
   * error text (since 3.65). Several IDs are separated by a space; they are
   * read before the field's own text.
   * @default undefined
   */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * Select options (flat list or groups). Groups render a header each (not
   * selectable, since 3.42); with `searchable`, groups without hits are hidden.
   * @default []
   */
  readonly options = input<SelectOption[] | SelectOptionGroup[]>([]);

  /**
   * Whether a selected value shows the clear (×) button (since 3.39). `false`
   * for selects that always have a value (sort, level, page size): no button is
   * rendered, the value text gets its room and the tab order loses that stop.
   * @default true
   */
  readonly clearable = input(true, { transform: booleanAttribute });

  /**
   * Accessible name of the clear button.
   * @default 'Clear selection'
   */
  readonly clearAriaLabel = input('Clear selection');

  /**
   * Placeholder of the search field (`searchable`).
   * @default 'Search...'
   */
  readonly searchPlaceholder = input('Search...');

  /**
   * Accessible name of the search field. Empty: "Search " + the list's name (`ariaLabel`, else `label`), or "Search options".
   * @default ''
   */
  readonly searchAriaLabel = input('');

  /**
   * Shown when the search matches no option.
   * @default 'No options found'
   */
  readonly emptyMessage = input('No options found');

  /**
   * Text of a `multiple` trigger with 2 or more values, with `{n}` replaced by
   * their number (since 3.53). German: „{n} ausgewählt“. One value
   * shows its label and none the placeholder, as before.
   * @default '{n} selected'
   */
  readonly selectedCountLabel = input('{n} selected');

  /**
   * Emitted when dropdown opens
   */
  readonly opened = output<void>();

  /**
   * Emitted when dropdown closes
   */
  readonly closed = output<void>();

  // Internal state
  /**
   * The chosen value, two-way bindable since 4.0 (`[(value)]`): the option's
   * `value`, an array with `multiple`, `null` without a choice. A bound form
   * control sets it; don't bind both. `valueChange` is the event for a change of
   * the choice (since 4.0), also for a clear; picking the chosen single option
   * again emits nothing.
   * @default null
   */
  readonly value = model<SelectValue>(null);

  /**
   * The field shows `value` alone (since 4.2): when the page keeps or writes back the
   * old value after `valueChange`, the old choice shows again. Off, the user's choice
   * stays until `value` changes. In a form the field always follows the form.
   * @default false
   */
  readonly controlled = input<boolean>(false);
  readonly isOpen = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * `lang` of the open dropdown (since 3.31, WCAG 3.1.2): the overlay renders
   * under `<body>`, so it takes the host's closest `[lang]`, else none. Read at
   * every opening; `null` while closed, so the server never reads the DOM.
   */
  protected readonly panelLang = computed(() => (this.isOpen() ? closestLang(this.host.nativeElement) : null));

  /** Below the field, or above it where the window has no room (since 4.0). */
  protected readonly positions = FIELD_LIST_POSITIONS;

  /**
   * The trigger's width in px while the dropdown is open (since 3.33), read at
   * every opening: the panel's floor next to its 200 px (`min-width`), so it is
   * at least as wide as the field and wider content still grows it. `null`
   * while closed.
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

    return this.flattenOptions(opts).filter(
      (opt) => opt.label.toLowerCase().includes(query) || !!opt.description?.toLowerCase().includes(query),
    );
  });

  /**
   * The groups to render (since 3.42): each group with at least one option in
   * `filteredOptions`, with the flat index of each option, so ids, highlight
   * and keyboard work on the flat list as before. `null` for flat options and
   * when nothing matches (the flat template branch renders).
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

  /** id of the visible `label` (since 3.52). */
  readonly labelId = `${this.selectId}-label`;

  /**
   * Since 3.52: the trigger is named by the visible `label` (`aria-labelledby`)
   * unless `ariaLabel` is set, which wins (`aria-label` as before).
   */
  protected readonly triggerLabelledBy = computed(() => (this.label() && !this.ariaLabel() ? this.labelId : null));

  /** Since 3.52: the text that names the list and the search fallback: `ariaLabel`, else `label`. */
  protected readonly nameText = computed(() => this.ariaLabel() || this.label());

  /** The error the bound form reports, once the user has been in the field (since 4.0). */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** In a form, and with `controlled`, a value that is set back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value', this.controlled);

  /** Error state: the own `error` or `invalid`, or an error of the bound form. */
  protected readonly hasError = computed(() => !!this.error() || this.formError().shown);

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /** ids the trigger is described by (aria-describedby): `ariaDescribedBy` (since 3.65), then the helper or error text */
  readonly describedBy = computed(() => {
    const own = this.shownError() ? `${this.selectId}-error` : this.helperText() ? `${this.selectId}-helper` : '';
    return [this.ariaDescribedBy()?.trim(), own].filter(Boolean).join(' ') || null;
  });

  /**
   * Computed classes for the select trigger element
   */
  readonly selectClasses = computed(() => {
    const classes = ['lc-select', `lc-select--${this.variant()}`, `lc-select--${this.size()}`];

    if (this.disabled()) {
      classes.push('lc-select--disabled');
    }

    if (this.hasError()) {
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
  private readonly injector = inject(Injector);

  constructor() {
    fieldListLayer(this.isOpen);
  }

  /** The focus went to `<body>` while the list was open: `close()` decides whether the visit ended. */
  private leftWhileOpen = false;

  // Public methods
  /**
   * Id of the option at `index` in the filtered list (used for aria-activedescendant)
   */
  optionId(index: number): string {
    return `${this.selectId}-option-${index}`;
  }

  /**
   * Since 3.52: a click on the visible `label` focuses the trigger (a `div`
   * with `role="combobox"` is not labelable, so the label has no `for`).
   * Nothing when disabled.
   */
  protected onLabelClick(): void {
    if (this.disabled()) return;
    this.selectTrigger()?.nativeElement.focus();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /** Takes over what the user entered and reports a change once; the form may answer with another value. */
  private take(value: SelectValue): void {
    this.value.set(value);
    this.written.chosen();
  }

  /**
   * Moves the focus to the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.selectTrigger()?.nativeElement.focus(options);
  }

  /**
   * Toggle dropdown open/closed
   */
  toggle(): void {
    if (this.disabled() || this.loading()) {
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
    if (this.disabled() || this.loading() || this.isOpen()) {
      return;
    }
    this.isOpen.set(true);
    this.leftWhileOpen = false;
    // Since 4.0 the arrow keys start at the chosen option (APG combobox), not above the first one.
    const chosen = this.multiple() ? -1 : this.filteredOptions().findIndex((option) => !option.disabled && this.isSelected(option));
    if (chosen >= 0) {
      this.highlightedIndex.set(chosen);
      afterNextRender(() => this.revealHighlighted(), { injector: this.injector });
    }
    this.opened.emit();
  }

  /**
   * Close dropdown. Idempotent: the overlay's `detach` re-enters here after
   * `isOpen` flips, and that second call must not emit `closed` again.
   *
   * `returnFocus` (since 3.37): a single-select choice and `Escape` also hand
   * the focus back to the trigger when it is on `<body>` (a tap on an option,
   * which has no `tabindex`, moves it there). Without it (backdrop click,
   * detach) only focus inside the panel returns, as before.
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
    if (this.leftWhileOpen && !this.selectTrigger()?.nativeElement.contains(this.document.activeElement)) {
      this.touch.emit();
    }
    this.leftWhileOpen = false;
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
      this.take(newValue);
    } else {
      this.take(option.value);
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
   * The clear button: clears, closes an open list and moves the focus to the
   * select, since the button leaves the DOM (since 3.65; it dropped to `<body>`).
   */
  protected onClearClick(event: Event): void {
    event.stopPropagation();
    const button = event.currentTarget;
    this.clear();
    this.close();
    // Never take the focus from an element a `valueChange` handler focused.
    const active = this.document.activeElement;
    if (active === button || !active || active === this.document.body) {
      this.selectTrigger()?.nativeElement.focus();
    }
  }

  /**
   * Clear selection
   */
  clear(): void {
    if (this.multiple()) {
      this.take([]);
    } else {
      this.take(null);
    }
  }

  /**
   * Handle keyboard navigation (trigger and search input share this handler)
   */
  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    // Keys on the clear button are its own (Enter and Space click it); only Escape still closes an open list.
    if (event.key !== 'Escape' && this.isInClearButton(event.target)) {
      return;
    }

    if (this.moveToSearch(event)) {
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
   * The focus left the trigger, the clear button or the open list. The visit
   * ends (`touch`) when it leaves all of them: moving into the list's search
   * field does not, and a tap on an option, which drops the focus to `<body>`,
   * counts only if it is not back on the trigger when the list closes.
   */
  onBlur(event?: FocusEvent): void {
    if (!focusLeft(event, this.selectTrigger()?.nativeElement, this.dropdownPanel()?.nativeElement)) {
      return;
    }
    if (this.isOpen() && !event?.relatedTarget) {
      this.leftWhileOpen = true;
      return;
    }
    this.touch.emit();
  }

  /**
   * Handle click outside
   */
  onClickOutside(): void {
    this.close();
  }

  /**
   * Keys that reach the open overlay while the focus is outside the field and
   * the panel, e.g. on `<body>` after a tap (since 3.37): `Escape` closes and
   * returns the focus. It runs before the overlay's own `Escape` detach, which
   * then finds the select closed.
   */
  onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      this.close(true);
    }
  }

  // Private helper methods
  /**
   * Scrolls the panel by the least amount that shows the highlighted option
   * inside its padding box (since 3.42, WCAG 2.4.11); for the first option of a
   * group its header is shown too, if both fit. Instant, the panel only (never
   * the page), and only for keyboard moves, never on hover.
   */
  private revealHighlighted(): void {
    const panel = this.dropdownPanel()?.nativeElement;
    const index = this.highlightedIndex();
    const option = index >= 0 ? panel?.querySelector<HTMLElement>(`[id="${this.optionId(index)}"]`) : null;
    if (!panel || !option) {
      return;
    }
    const before = option.previousElementSibling;
    const header = before?.classList.contains('lc-select__group-label') ? before : null;
    const origin = panel.getBoundingClientRect().top + panel.clientTop - panel.scrollTop;
    const bottom = option.getBoundingClientRect().bottom - origin;
    let top = option.getBoundingClientRect().top - origin;
    const headerTop = header ? header.getBoundingClientRect().top - origin : top;
    if (bottom - headerTop <= panel.clientHeight) {
      top = headerTop;
    }
    if (top < panel.scrollTop) {
      panel.scrollTop = top;
    } else if (bottom > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = bottom - panel.clientHeight;
    }
  }

  private isSearchInput(target: EventTarget | null): boolean {
    return target instanceof HTMLInputElement;
  }

  private isInClearButton(target: EventTarget | null): boolean {
    return target instanceof Element && !!target.closest('.lc-select__clear');
  }

  /**
   * Tab or a character on the trigger of an open searchable list moves the focus
   * into its search field (since 3.65): the panel stands at the end of the
   * document, so Tab alone reached it after everything else on the page. The
   * character is typed there by the browser.
   */
  private moveToSearch(event: KeyboardEvent): boolean {
    if (!this.isOpen() || !this.searchable() || this.isSearchInput(event.target)) {
      return false;
    }
    const tab = event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey;
    // AltGr counts as Ctrl + Alt on Windows, and Option types characters on a Mac. Space keeps choosing the option.
    const shortcut = event.metaKey || (event.ctrlKey && !event.altKey);
    const character = event.key.length === 1 && event.key !== ' ' && !shortcut;
    const search = tab || character ? this.dropdownPanel()?.nativeElement.querySelector<HTMLInputElement>('.lc-select__search-input') : null;
    if (!search) {
      return false;
    }
    search.focus();
    if (tab) {
      event.preventDefault();
    }
    return true;
  }

  private restoreFocusFromPanel(fromBody = false): void {
    const panel = this.dropdownPanel()?.nativeElement;
    const active = this.document.activeElement;
    const inPanel = !!panel && !!active && panel.contains(active);
    // Never take the focus from an element a `valueChange` handler focused.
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
