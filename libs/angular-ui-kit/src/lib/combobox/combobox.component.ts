import {
  booleanAttribute,
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  computed,
  afterRenderEffect,
  effect,
  ElementRef,
  viewChild,
  HostListener,
  inject,
  isDevMode,
  linkedSignal,
  model,
  untracked,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { FormValueControl } from '@angular/forms/signals';
import { OverlayModule } from '@angular/cdk/overlay';
import { Observable, Subject, catchError, debounce, defer, map, of, switchMap, timer } from 'rxjs';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_PLUS, ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { SpinnerComponent } from '@lifecorner/angular-ui-kit/spinner';
import { ChipComponent } from '@lifecorner/angular-ui-kit/chip';
import { openPanelLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { FIELD_LIST_POSITIONS, fieldListLayer } from '@lifecorner/angular-ui-kit/internal/overlay';
import { FieldErrors, FieldValidatorsDirective, focusLeft, followWritten, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  group?: string;
  disabled?: boolean;
}

/** The `value` of the chosen option: an array with `multiple`, `null` without a choice (since 4.0). */
export type ComboboxValue = string | string[] | null;

export type ComboboxSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Combobox / async autocomplete component.
 *
 * Use when the reader types a value, or when options come from a server (`loadOptions`). A fixed list the reader sees is `lc-select`.
 *
 * Supports free-text input with sync/async option suggestions, single/multiple
 * selection, create new entries, and keyboard navigation. The suggestion list
 * is rendered in a CDK overlay so it is never clipped by `overflow: hidden`
 * ancestors (cards, modals, table cells). The dropdown takes the `lang` of the
 * host's closest `[lang]` (since 3.30.2).
 *
 * The selection is the `value` string of the option (`[(value)]`), an array of
 * them with `multiple`. It works in every Angular form: `[formField]`,
 * `[formControl]`, `[(ngModel)]` (since 4.0 as a `FormValueControl`). The option
 * object of a choice comes with `optionSelect`.
 *
 * `focus()` (since 3.35) moves the focus into the field's `<input>` when a form
 * opens or after a rejected save (WCAG 2.4.3); it opens the list as a user's
 * focus does (`openOnFocus`).
 *
 * @example
 * ```html
 * <lc-combobox
 *   label="Assign to user"
 *   [loadOptions]="searchUsers"
 *   [(value)]="assigneeId"
 *   allowCreate
 * />
 * ```
 */
@Component({
  selector: 'lc-combobox',
  standalone: true,
  imports: [OverlayModule, IconComponent, SpinnerComponent, ChipComponent],
  viewProviders: [ɵprovideKitIcons([ICON_X_MARK, ICON_PLUS])],
  templateUrl: './combobox.component.html',
  styleUrls: ['./combobox.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class ComboboxComponent<T extends string | string[] = string> implements OnChanges, FormValueControl<T | null> {
  private static nextId = 0;

  /** Per-instance ids so label/listbox/options can be linked via ARIA */
  readonly inputId = `lc-combobox-${++ComboboxComponent.nextId}`;
  readonly listboxId = `${this.inputId}-listbox`;
  protected readonly createOptionId = `${this.listboxId}-create`;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly dropdownEl = viewChild<ElementRef<HTMLElement>>('dropdownEl');
  private readonly inputWrapper = viewChild<ElementRef<HTMLElement>>('inputWrapper');

  private readonly elRef = inject(ElementRef);
  private readonly querySubject = new Subject<string>();

  /**
   * The options to choose from. With `loadOptions` they only give the label of a
   * `value` that the page or a form wrote (since 4.0).
   * @default []
   */
  readonly options = input<ComboboxOption[]>([]);

  /**
   * Async option loader
   * @default undefined
   */
  readonly loadOptions = input<((query: string) => Observable<ComboboxOption[]>)>();

  /**
   * Debounce for async queries
   * @default 250
   */
  readonly debounceMs = input<number>(250);

  /**
   * Minimum characters before triggering search
   * @default 1
   */
  readonly minChars = input<number>(1);

  /**
   * Placeholder text
   * @default 'Search…'
   */
  readonly placeholder = input<string>('Search…');

  /**
   * Label above the field; it also names the field and its list.
   * @default undefined
   */
  readonly label = input<string>();

  /**
   * Accessible name of the field when no visible `label` names it (since 4.0);
   * a `label` wins.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Whether a value is required (since 3.53): sets `aria-required="true"` on
   * the input and, with `label` and `showRequiredIndicator`, a `*` after the label.
   * No native `required`, because the field holds the query, not the value.
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether `required` adds a `*` after the `label` (hidden from screen
   * readers; `aria-required` already says it), as in lc-select and lc-input.
   * No effect without `label`.
   * @default true
   */
  readonly showRequiredIndicator = input<boolean>(true);

  /**
   * Helper text
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Error message
   * @default undefined
   */
  readonly error = input<string>();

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
   * Marks the field invalid without a message (since 3.42): error border and
   * `aria-invalid="true"`; `aria-describedby` stays as it is. For a form that
   * lists its errors once (an error summary that names and links the field), so
   * the error is not shown by colour alone. A set `error` implies it; with
   * both, the message shows once. Angular's forms set it (since 4.0).
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /** The error the bound form reports, once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** `error`, `invalid` (since 3.42) or an error of the bound form: the error border and `aria-invalid`. */
  protected readonly isInvalid = computed(() => !!this.error() || this.formError().shown);

  /** The message below the field: the own `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  /**
   * Announce the error message the moment it appears (`role="alert"` on the
   * message), as `lc-textarea`. Set `false` when an `lc-alert` error summary
   * already announces the errors, e.g. a page that moves focus to this field
   * after a failed submit (422): the error is then read once, with the field,
   * not twice (alert and description). The message stays visible, stays linked
   * through `aria-describedby`, and the input keeps `aria-invalid`.
   * @default true
   */
  readonly announceError = input<boolean>(true);

  /**
   * Disabled state
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Allow multiple selections: every choice stands in the field as a chip with a ×.
   * Since 4.1 a long one wraps inside its chip instead of widening the field.
   * @default false
   */
  readonly multiple = input<boolean>(false);

  /**
   * Offers to create an entry from the typed text, unless an option or a chosen
   * entry has that label.
   * @default false
   */
  readonly allowCreate = input<boolean>(false);

  /**
   * Show loading spinner (controlled)
   * @default false
   */
  readonly loading = input<boolean>(false);

  /**
   * Empty state message
   * @default 'No results'
   */
  readonly emptyMessage = input<string>('No results');

  /**
   * Whether a selected single value shows the clear (×) button (since 3.52).
   * `false` for required single choices such as a status: no button is
   * rendered, the input reaches the frame's end padding, and the tab order
   * loses that stop. Typing still filters, choosing another option replaces the
   * value, and `clear()` and `[(value)]` still clear it. No effect with `multiple` (chips keep their ×).
   * @default true
   */
  readonly clearable = input(true, { transform: booleanAttribute });

  /**
   * Accessible name of the clear button.
   * @default 'Clear'
   */
  readonly clearAriaLabel = input('Clear');

  /**
   * Name of the × on a chosen chip (`multiple`, since 4.1). `{label}` is the
   * choice: `Remove {label}`, German „{label} entfernen“.
   * @default 'Remove chip'
   */
  readonly removeAriaLabel = input('Remove chip');

  /**
   * Label before the query in the "create" option (`allowCreate`): `Create "query"`.
   * @default 'Create'
   */
  readonly createOptionLabel = input('Create');

  /**
   * Height of the field: `xs` 24 px, `sm` 32 px, `md` 36 px or `lg` 44 px with a mouse. Below 1024 px and on a touch screen: 44 px for xs, sm and md, 48 px for lg.
   * @default 'md'
   */
  readonly size = input<ComboboxSize>('md');

  /**
   * Whether the list opens when the field gets focus (since 3.32). With
   * `false`, focus alone (`focus()` from the page, Tab) leaves the list closed
   * and `aria-expanded="false"`; a click or tap on the field, typing or an
   * arrow key opens it. Use it in forms that move focus into the field
   * themselves, on open or to the first invalid field after a rejected save.
   * Escape and choosing an option work as before.
   * @default true
   */
  readonly openOnFocus = input<boolean>(true);

  /**
   * Shows the arrow of `lc-select` at the end of the field (since 4.2), for a
   * single choice from a given list that stands beside other selects. The arrow
   * turns while the list is open and closes it; a click on the field opens it,
   * also with `openOnFocus` off or when the field has the focus already. It
   * includes `startAtChoice`: the list opens at the choice, and typing replaces
   * its text. No effect with `multiple`.
   * @default false
   */
  readonly showArrow = input(false, { transform: booleanAttribute });

  /**
   * Opens the list at the choice, as `lc-select` does (since 4.3): the list shows
   * every option until the user types, with the choice marked, the arrow keys start
   * at it, and typing replaces its text instead of adding to it. For a single choice
   * from a given list. When the focus leaves the field, the text of the choice comes back,
   * also in an emptied field, and text without a choice goes; the × is what clears the
   * value. `queryChange` doesn't report that: a page that filters `options` itself passes
   * all of them again on `touch`. With `loadOptions` the list shows results that hold the
   * choice; where there are none, it stays closed until the user types (since 4.3.1).
   * `showArrow` includes it. No effect with `multiple`.
   * @default false
   */
  readonly startAtChoice = input(false, { transform: booleanAttribute });

  /**
   * The `value` of the chosen option, two-way (since 4.0): `[(value)]="month"`,
   * the option's `value` string. With `multiple` an array of them,
   * `null` without a choice. Shows the label from `options`; a value they don't
   * hold yet shows an empty field (no chip) and is filled in when they do.
   * Emits `valueChange` on every choice, removal and clear of the user; a value
   * written by the page or a form does not emit. The option object comes with
   * `optionSelect`.
   * @default null
   */
  readonly value = model<T | null>(null);

  /**
   * The field shows `value` alone (since 4.2): when the page keeps or writes back the
   * old value after `valueChange`, the old choice shows again. Off, the user's choice
   * stays until `value` changes. In a form the field always follows the form.
   * @default false
   */
  readonly controlled = input<boolean>(false);

  /** In a form, and with `controlled`, a value that is set back shows again (since 4.2). */
  private readonly written = followWritten(this.value, 'value', this.controlled);

  /**
   * The text the user types. Not emitted when an option is chosen, the × clears the field
   * or the text of the choice comes back.
   */
  readonly queryChange = output<string>();

  /** The option object the user chose, after `valueChange`. */
  readonly optionSelect = output<ComboboxOption>();

  /**
   * The text of an entry the user created (`allowCreate`), before `valueChange`.
   * The text is the entry's value and its label.
   */
  readonly optionCreate = output<string>();

  /** Internal state */
  protected isOpen = signal(false);
  protected highlightedIndex = signal(-1);
  protected asyncOptions = signal<ComboboxOption[]>([]);
  protected isLoading = signal(false);

  /**
   * `lang` of the open dropdown (since 3.30.2, WCAG 3.1.2): the overlay renders
   * under `<body>`, so it takes the host's closest `[lang]`, else none. Read at
   * every opening and, since 3.33, again when a `lang` changes while the list
   * is open; `null` while closed, so the server never reads the DOM.
   */
  protected readonly panelLang = openPanelLang(this.isOpen);

  /**
   * The field's width in px while the list is open (since 3.33), read at every
   * opening: the list's floor (`min-width`), so it is at least as wide as the
   * field and wider content still grows it. `null` while closed.
   */
  protected readonly fieldWidth = computed(() =>
    this.isOpen() ? (this.inputWrapper()?.nativeElement.getBoundingClientRect().width ?? null) : null,
  );

  /** Below the field, or above it where the window has no room. */
  protected readonly positions = FIELD_LIST_POSITIONS;

  /** `showArrow`, for a single choice only. */
  protected readonly arrow = computed(() => this.showArrow() && !this.multiple());

  /** `startAtChoice`, which `showArrow` includes, for a single choice only. */
  protected readonly startsAtChoice = computed(() => (this.startAtChoice() || this.showArrow()) && !this.multiple());

  /** The chosen values as a list, also those `options` don't hold (yet). */
  private readonly values = computed<readonly string[]>(() => {
    const value: ComboboxValue = this.value();
    if (this.multiple()) return Array.isArray(value) ? value : [];
    return typeof value === 'string' ? [value] : [];
  });

  /**
   * The options of `values`: from `options`, else the one chosen before (a
   * loader's results and a list the page filters no longer hold it).
   */
  private readonly selection = linkedSignal<{ values: readonly string[]; options: ComboboxOption[] }, ComboboxOption[]>({
    source: () => ({ values: this.values(), options: this.options() }),
    computation: ({ values, options }, previous) =>
      values.flatMap((value) => {
        const isIt = (option: ComboboxOption) => option.value === value;
        return options.find(isIt) ?? previous?.value.find(isIt) ?? [];
      }),
  });
  protected readonly selectedMultiple = computed(() => (this.multiple() ? this.selection() : []));
  protected readonly selectedSingle = computed(() => (this.multiple() ? null : (this.selection()[0] ?? null)));

  /** The text in the field: what the user types; the label of the choice whenever that changes. */
  private readonly selectedLabel = computed(() => this.selectedSingle()?.label ?? '');
  protected readonly query = linkedSignal<{ value: string | undefined; label: string }, string>({
    source: () => ({ value: this.multiple() ? undefined : this.values()[0], label: this.selectedLabel() }),
    computation: ({ label }) => label,
  });

  /** With `startAtChoice`: the field shows its choice, so its text is no query. */
  private readonly showsChoice = computed(
    () => this.startsAtChoice() && this.values().length > 0 && this.query() === this.selectedLabel(),
  );

  /** Resolved visible options */
  protected visibleOptions = computed(() => {
    const q = this.query().toLowerCase();
    const loader = this.loadOptions();

    let opts: ComboboxOption[];
    if (loader) {
      opts = this.asyncOptions();
    } else {
      opts = this.options();
      // With `startAtChoice` the label of the choice is no query: it would leave a list of one.
      if (!this.showsChoice() && q.length >= this.minChars()) {
        opts = opts.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            o.value.toLowerCase().includes(q) ||
            (o.description && o.description.toLowerCase().includes(q))
        );
      }
    }

    // Remove already selected in multiple mode
    if (this.multiple()) {
      const selected = new Set(this.values());
      opts = opts.filter((o) => !selected.has(o.value));
    }

    return opts;
  });

  /** Grouped options */
  protected groupedOptions = computed(() => {
    const opts = this.visibleOptions();
    const groups = new Map<string, ComboboxOption[]>();

    for (const opt of opts) {
      const group = opt.group || '';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(opt);
    }

    return Array.from(groups.entries()).map(([label, items]) => ({
      label,
      items,
    }));
  });

  /** Flat list for keyboard nav */
  protected flatOptions = computed(() => {
    return this.groupedOptions().flatMap((g) => g.items);
  });

  /** With `startAtChoice`: the place of the choice in the list, which marks it as lc-select does; else -1. */
  protected readonly chosenIndex = computed(() =>
    this.startsAtChoice() ? this.flatOptions().findIndex((option) => option.value === this.values()[0]) : -1,
  );

  /**
   * With `startAtChoice` and a loader: the field shows its choice, and the results don't hold it. Nothing
   * was loaded for a value that the page wrote, or the results went with the text they answer. Such a
   * list would deny the choice, so it stays closed until the user types.
   */
  private readonly lacksChoice = computed(() => !!this.loadOptions() && this.showsChoice() && this.chosenIndex() < 0);

  /** The text that the loader's results answer. */
  private resultsFor = '';

  /** Whether the choice was picked from the loader's results: they stay with it when other text goes. */
  private resultsChosen = false;

  /**
   * Whether to offer "Create": not for a label that an option has, nor for one
   * chosen already, which the list of a multiple choice no longer shows.
   */
  protected showCreateOption = computed(() => {
    if (!this.allowCreate()) return false;
    const label = this.query().trim().toLowerCase();
    if (!label) return false;
    return ![...this.visibleOptions(), ...this.selection()].some((option) => option.label.toLowerCase() === label);
  });

  /** id of the highlighted option — announced via aria-activedescendant */
  protected readonly activeDescendantId = computed(() => {
    if (!this.isOpen()) return null;
    const i = this.highlightedIndex();
    if (i < 0) return null;
    if (i === this.flatOptions().length) {
      return this.showCreateOption() ? this.createOptionId : null;
    }
    return i < this.flatOptions().length ? this.optionId(i) : null;
  });

  /** ids referenced by aria-describedby (helper / error) */
  protected readonly describedBy = computed(() => {
    if (this.shownError()) return `${this.inputId}-error`;
    if (this.helperText()) return `${this.inputId}-helper`;
    return null;
  });

  /** Container classes */
  protected containerClasses = computed(() => {
    const classes = [`lc-combobox`, `lc-combobox--${this.size()}`];
    if (this.disabled()) classes.push('lc-combobox--disabled');
    if (this.isInvalid()) classes.push('lc-combobox--error');
    if (this.isOpen()) classes.push('lc-combobox--open');
    if (this.arrow()) classes.push('lc-combobox--arrow');
    return classes.join(' ');
  });

  protected optionId(index: number): string {
    return `${this.listboxId}-opt-${index}`;
  }

  constructor() {
    fieldListLayer(this.isOpen);
    // Async loading pipe. `debounce` (not `debounceTime`) reads the signal per
    // emission, so `debounceMs` is honoured after inputs are populated.
    this.querySubject
      .pipe(
        debounce(() => timer(this.debounceMs())),
        switchMap((q) => {
          const loader = this.loadOptions();
          if (!loader || q.length < this.minChars()) {
            return of({ q, results: [] as ComboboxOption[] });
          }
          this.isLoading.set(true);
          // `defer` turns a synchronously throwing loader into an error
          // notification; `catchError` keeps the pipe alive for the next query.
          return defer(() => loader(q)).pipe(
            catchError(() => of([] as ComboboxOption[])),
            map((results) => ({ q, results })),
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe(({ q, results }) => {
        this.isLoading.set(false);
        // With `startAtChoice`: an answer to text that gave way to the choice, or to the empty field, comes too late.
        if (this.startsAtChoice() && this.query() === this.selectedLabel() && q !== this.query()) return;
        this.asyncOptions.set(results);
        this.resultsFor = q;
        this.resultsChosen = false;
      });

    // Keep the highlighted option visible while navigating with the keyboard
    // (after render, so the option element exists in the overlay pane).
    afterRenderEffect(() => {
      const id = this.activeDescendantId();
      if (!id) return;
      untracked(() => {
        // ids are generated from a counter, so no CSS escaping is needed
        this.dropdownEl()
          ?.nativeElement.querySelector<HTMLElement>(`#${id}`)
          ?.scrollIntoView?.({ block: 'nearest' });
      });
    });

    // With `startAtChoice` a list opens at the choice, as in lc-select.
    afterRenderEffect(() => {
      const panel = this.dropdownEl()?.nativeElement;
      if (!panel || !untracked(this.showsChoice)) return;
      panel.querySelector('.lc-combobox__option--selected')?.scrollIntoView?.({ block: 'nearest' });
    });

    // A field that is disabled while its list is open closes it.
    effect(() => {
      if (this.disabled()) untracked(() => this.isOpen.set(false));
    });

    // The one part of the change to 4.0 the compiler can't see: values that come from data.
    if (isDevMode()) {
      effect(() => {
        const value: unknown = this.value();
        if ((Array.isArray(value) ? value : [value]).some((item) => typeof item === 'object' && item !== null)) {
          console.warn('[lc-combobox] `value` holds option objects: since 4.0 it is the `value` string of the option, with `multiple` an array of them.');
        }
      });
    }
  }

  /** Writes the user's choice; the only place that emits `valueChange`. */
  private commit(values: readonly string[]): void {
    this.value.set((this.multiple() ? values : (values[0] ?? null)) as T | null);
    this.written.chosen();
  }

  /**
   * Called by Angular's forms on a reset (since 4.0): typed text that is no choice goes too. With
   * `startAtChoice` the loader's results for that text go with it, and an empty field keeps none.
   */
  reset(): void {
    const dropped = this.query() !== this.selectedLabel() && !this.resultsChosen;
    if (dropped || !this.values().length) this.dropResults();
    this.query.set(this.selectedLabel());
  }

  /** With `startAtChoice`: the loader's results go with the text they answer. */
  private dropResults(): void {
    if (!this.startsAtChoice() || !this.resultsFor) return;
    this.asyncOptions.set([]);
    this.resultsFor = '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.written.noted(changes);
  }

  /**
   * Moves the focus into the field's `<input>` (since 3.35), e.g. when a form
   * opens with this field first, or to the field with the error after a
   * rejected save (422) (WCAG 2.4.3). `options` as for `HTMLElement.focus()`
   * (`{ preventScroll: true }`). Shows the same focus ring as a user's focus.
   * Like a user's focus it opens the list when `openOnFocus` is `true` and
   * there is something to show; with `false` the list stays closed
   * (`aria-expanded="false"`). A disabled field takes no focus (it stays where
   * it is). Call it once the field has rendered, e.g. `afterNextRender(() =>
   * this.month().focus(), { injector })` with `month =
   * viewChild.required(ComboboxComponent)` and the page component's `injector =
   * inject(Injector)`. In an `lc-modal` that opens with the field, that call
   * runs after the dialog moved the focus to its first control. Does nothing
   * before the component has rendered.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    const wasOpen = this.isOpen();
    const hadFocus = this.hasFocus();
    this.inputEl()?.nativeElement.focus(options);
    const staysClosed = this.openOnFocus() && this.lacksChoice() && !hadFocus;
    if (!wasOpen && (this.isOpen() || staysClosed)) this.selectChoiceText();
  }

  /**
   * Clear the current selection and query. Emits `null` (single) or `[]`
   * (multiple) exactly once, like a user-initiated deselect.
   */
  clear(): void {
    this.query.set('');
    this.highlightedIndex.set(-1);
    this.isOpen.set(false);
    this.dropResults();
    this.commit([]);
  }

  protected onClearClick(): void {
    if (this.disabled()) return;
    this.clear();
    this.inputEl()?.nativeElement.focus();
  }

  /** Whether a pointer event on the frame hit the input or a button in it (chip ×, clear). */
  private hitsFrameControl(event: MouseEvent): boolean {
    const target = event.target as Element | null;
    if (!target || target === this.inputEl()?.nativeElement) return true;
    const button = target.closest('button');
    return !!button && (event.currentTarget as Element).contains(button);
  }

  /** Whether the list was closed before a click: the focus opens it on the press, or as the label is clicked. */
  private pressedClosed = false;

  /** Whether the field had the focus before a click. */
  private pressedFocused = false;

  private hasFocus(): boolean {
    const input = this.inputEl()?.nativeElement;
    return !!input && input.ownerDocument.activeElement === input;
  }

  /**
   * Since 3.30: a press on the frame beside the input and its buttons keeps
   * focus where it is (no blur, so the list stays open).
   */
  protected onFrameMousedown(event: MouseEvent): void {
    this.pressedClosed = !this.isOpen();
    this.pressedFocused = this.hasFocus();
    if (!this.hitsFrameControl(event)) event.preventDefault();
  }

  /**
   * A click on the frame beside the input and its buttons focuses the input.
   * With `openOnFocus` off (since 3.32), a click or tap on the input or the
   * frame also opens the list, which focus alone no longer does. With
   * `startAtChoice` every click opens it, also when the field has the focus; the arrow of
   * `showArrow` answers itself.
   */
  protected onFrameClick(event: MouseEvent): void {
    if (this.disabled() || (event.target as Element).closest('.lc-combobox__arrow')) return;
    const onInput = event.target === this.inputEl()?.nativeElement;
    if (!onInput) {
      if (this.hitsFrameControl(event)) return;
      this.inputEl()?.nativeElement.focus();
    }
    // A list that stays closed is no reason to select the text again: the second click sets the caret.
    const opens = (this.pressedClosed || !this.isOpen()) && !(this.pressedFocused && this.lacksChoice());
    this.pressedClosed = false;
    this.pressedFocused = false;
    if (!this.openOnFocus() || this.startsAtChoice()) this.openIfAny();
    if (opens) this.selectChoiceText();
  }

  /**
   * With `startAtChoice`: what the user types next replaces the text of the choice, as long as it
   * stands there unchanged. After the click, because a press on selected text sets the caret then.
   */
  private selectChoiceText(): void {
    setTimeout(() => {
      if (this.showsChoice()) this.inputEl()?.nativeElement.select();
    });
  }

  /** A click on the arrow of `showArrow` opens the list, and closes an open one (since 4.2). */
  protected onArrowClick(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.highlightedIndex.set(-1);
      return;
    }
    this.inputEl()?.nativeElement.focus();
    this.openIfAny();
    this.selectChoiceText();
  }

  protected onInputChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.queryChange.emit(value);
    this.highlightedIndex.set(-1);

    if (this.loadOptions()) {
      this.querySubject.next(value);
    }

    if (value.length >= this.minChars()) {
      this.isOpen.set(true);
    }
  }

  protected onInputFocus(): void {
    if (!this.openOnFocus()) return;
    if (!this.isOpen()) this.pressedClosed = true;
    this.openIfAny();
  }

  /**
   * Opens the list when there is something to show: a long enough query, or options (a loader's
   * come with the query, and not without the choice that the field shows).
   */
  private openIfAny(): void {
    if (this.lacksChoice()) return;
    if (this.query().length >= this.minChars() || (!this.loadOptions() && this.options().length > 0)) {
      this.isOpen.set(true);
    }
  }

  /** Marks the control touched when the focus leaves the field, not when it moves to a chip or the clear button. */
  protected onPartBlur(event: Event): void {
    if (!focusLeft(event, this.inputWrapper()?.nativeElement)) return;
    this.touch.emit();
    if (this.startsAtChoice()) setTimeout(() => this.settleText(), 200);
  }

  /**
   * With `startAtChoice`: the text goes back to the choice once the focus has left, at the moment
   * the list closes. An emptied field gets it back too, because the value is still set and a
   * form would save a choice nobody sees; the × is what clears it. No `queryChange`: as a query
   * the label would leave a page that filters `options` itself with a list of one. When only
   * the window changes, the focus is still here and what the user typed stays.
   */
  private settleText(): void {
    const field = this.inputWrapper()?.nativeElement;
    if (!field?.contains(field.ownerDocument.activeElement)) this.reset();
  }

  protected onInputBlur(event: Event): void {
    this.onPartBlur(event);
    // Delay to allow click on dropdown
    setTimeout(() => this.isOpen.set(false), 200);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const flat = this.flatOptions();
    const total = flat.length + (this.showCreateOption() ? 1 : 0);

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (!this.isOpen()) this.openByArrow(step);
        if (this.isOpen()) this.moveHighlight(step, total);
        break;
      }
      case 'Enter':
        event.preventDefault();
        // What was highlighted in a list that has closed is no choice: nobody sees it.
        if (this.isOpen() && this.highlightedIndex() >= 0) {
          if (this.highlightedIndex() === flat.length && this.showCreateOption()) {
            this.onCreateNew();
          } else {
            const opt = flat[this.highlightedIndex()];
            if (opt && !opt.disabled) {
              this.selectOption(opt);
            }
          }
        } else if (this.showCreateOption()) {
          this.onCreateNew();
        }
        break;
      case 'Escape':
        if (this.isOpen()) {
          this.isOpen.set(false);
          this.highlightedIndex.set(-1);
          // Escape consumed by the list — an enclosing modal must not close too.
          event.stopPropagation();
        }
        break;
      case 'Tab':
        if (this.highlightedIndex() >= 0 && this.isOpen()) {
          const opt = flat[this.highlightedIndex()];
          if (opt && !opt.disabled) {
            this.selectOption(opt);
          }
        }
        this.isOpen.set(false);
        break;
      case 'Backspace':
        if (this.multiple() && !this.query() && this.selectedMultiple().length > 0) {
          this.removeSelected(this.selectedMultiple()[this.selectedMultiple().length - 1]);
        }
        break;
    }
  }

  /**
   * An arrow key on a closed list opens it, as in lc-select. Back, and with `startAtChoice` both
   * ways, it starts anew and not at what was highlighted when the focus left the list.
   */
  private openByArrow(step: 1 | -1): void {
    this.selectChoiceText();
    if (this.lacksChoice()) return;
    if (step < 0 || this.startsAtChoice()) this.highlightedIndex.set(-1);
    this.isOpen.set(true);
  }

  /**
   * One option on, or back. With nothing highlighted, on goes to the first and back to the
   * last. With `startAtChoice` the first press goes to the choice, as in lc-select; once the user
   * has typed, to the first match.
   */
  private moveHighlight(step: 1 | -1, total: number): void {
    if (total === 0) return;
    const chosen = this.query() && !this.showsChoice() ? -1 : this.chosenIndex();
    this.highlightedIndex.update((i) => {
      if (i < 0 && chosen >= 0) return chosen;
      // From before the first row, one on is the first; from behind the last, one back is the last.
      const from = i < 0 && step < 0 ? total : i;
      return (from + step + total) % total;
    });
  }

  protected selectOption(option: ComboboxOption): void {
    if (this.multiple()) {
      this.selection.update((chosen) => [...chosen, option]);
      this.query.set('');
      this.commit([...new Set([...this.values(), option.value])]);
    } else {
      this.selection.set([option]);
      this.resultsChosen = true;
      this.commit([option.value]);
      this.query.set(option.label);
    }
    this.optionSelect.emit(option);
    this.isOpen.set(false);
    this.highlightedIndex.set(-1);
  }

  /** The name of the × on this choice's chip (`removeAriaLabel`). */
  protected removeLabel(option: ComboboxOption): string {
    return this.removeAriaLabel().replace(/\{label\}/g, () => option.label);
  }

  protected removeSelected(option: ComboboxOption): void {
    if (this.disabled()) return;
    this.commit(this.values().filter((value) => value !== option.value));
    this.inputEl()?.nativeElement.focus();
  }

  protected onCreateNew(): void {
    const q = this.query().trim();
    if (!q) return;
    const newOption: ComboboxOption = { value: q, label: q };
    this.optionCreate.emit(q);
    this.selectOption(newOption);
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    // The dropdown lives in the CDK overlay container, outside the host element.
    if (
      !this.elRef.nativeElement.contains(target) &&
      !this.dropdownEl()?.nativeElement.contains(target)
    ) {
      this.isOpen.set(false);
    }
  }
}
