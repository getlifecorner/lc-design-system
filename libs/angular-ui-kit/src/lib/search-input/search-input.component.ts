import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  model,
  output,
  computed,
  ElementRef,
  untracked,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_SEARCH, ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { FieldValidatorsDirective, focusLeft } from '@lifecorner/angular-ui-kit/internal/forms';
import { Subject, debounce, distinctUntilChanged, filter, of, timer } from 'rxjs';

export type SearchInputSize = 'sm' | 'md' | 'lg';

/** `role` of the inner `<input>` (since 3.44): `'combobox'` for a command palette or an autocomplete. */
export type SearchInputRole = 'combobox';

/** `aria-autocomplete` of the inner `<input>` (since 3.44). */
export type SearchInputAriaAutocomplete = 'list' | 'inline' | 'both' | 'none';

/** `aria-haspopup` of the inner `<input>` (since 3.44). */
export type SearchInputAriaHasPopup = 'listbox' | 'grid' | 'tree' | 'dialog';

/** A value travelling through the debounce pipe. */
interface SearchEmission {
  readonly value: string;
  /** Bypass the debounce (clear button, external writes). */
  readonly immediate: boolean;
  /** Only update the dedupe baseline, never reach `searchChange` (external writes). */
  readonly silent: boolean;
  /**
   * Since 3.48: emit even when the last emitted value is the same. A clear
   * always reaches `searchChange`: after Enter applied the typed text
   * (`searchSubmit`) inside the debounce, the last emitted value can still be
   * `''`, and the deduped `''` left the search applied.
   */
  readonly force?: boolean;
}

let nextUniqueId = 0;

/**
 * Search input component with integrated search functionality.
 *
 * Use for a search that filters while the reader types (debounce, clear button, Escape); a value that is stored goes in `lc-input`.
 *
 * Features:
 * - Built-in search icon
 * - Clear button for resetting input
 * - RxJS-based configurable debounce
 * - Multiple size variants (sm, md, lg)
 * - Disabled state support
 * - Submit event on Enter key
 * - Two-way bindable `value` so a parent can preset or reset the query; since
 *   4.0 also `[formField]`, `[formControl]` and `[(ngModel)]` (undebounced). The
 *   field shows no error of a form
 * - Since 3.64: below 1024 px the `md` field is 44 px high, and a tap on the
 *   frame (icon, padding) puts the cursor into the field
 *
 * @example
 * ```html
 * <lc-search-input
 *   placeholder="Search..."
 *   [debounceMs]="300"
 *   [(value)]="query"
 *   (searchChange)="onSearch($event)"
 * ></lc-search-input>
 * ```
 */
@Component({
  selector: 'lc-search-input',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_X_MARK, ICON_SEARCH])],
  templateUrl: './search-input.component.html',
  styleUrls: ['./search-input.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  host: {
    // Since 3.64: a tap on the frame (icon, padding) focuses the field.
    '(click)': 'onFrameClick($event)',
  },
})
export class SearchInputComponent implements FormValueControl<string> {
  /**
   * id of the native input (lets a parent `<label for>` point at it).
   * @default generated
   */
  readonly controlId = input<string>(`lc-search-input-${++nextUniqueId}`);

  /**
   * Placeholder text.
   * @default 'Search…'
   */
  placeholder = input<string>('Search…');

  /**
   * Height of the field: `sm` 32, `md` 36 or `lg` 44 px; below 1024 px and on touch each is 44 px (`lg` 48 px).
   * @default 'md'
   */
  size = input<SearchInputSize>('md');

  /**
   * Debounce delay in milliseconds. 0 means no debounce.
   * @default 300
   */
  debounceMs = input<number>(300);

  /**
   * Whether the search input is disabled.
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Accessible name of the input.
   * @default 'Search'
   */
  readonly ariaLabel = input<string>();

  /**
   * id(s) of external element(s) labelling the input (wins over `ariaLabel`).
   * @default undefined
   */
  readonly ariaLabelledBy = input<string>();

  /**
   * Accessible name of the clear button.
   * @default 'Clear search'
   */
  readonly clearAriaLabel = input('Clear search');

  /**
   * `role` of the inner `<input>` (since 3.44). `'combobox'` makes the field the
   * input of a command palette or an autocomplete; pair it with `ariaExpanded`,
   * `ariaControls` and `ariaActiveDescendant`. Not named `role`: a static `role`
   * attribute would also stay on the host. ArrowUp/Down, Enter and Escape on an
   * empty field stay the page's: listen to the host's bubbling `keydown` (Escape
   * with text clears the field, see `clearOnEscape`). `null` renders no
   * attribute.
   * @default null
   */
  readonly inputRole = input<SearchInputRole | null>(null);

  /**
   * `aria-expanded` on the inner `<input>` (combobox popup open). `null`
   * renders no attribute.
   * @default null
   */
  readonly ariaExpanded = input<boolean | null>(null);

  /**
   * `aria-controls` on the inner `<input>`: the id of the popup (listbox).
   * Empty renders no attribute.
   * @default ''
   */
  readonly ariaControls = input<string>('');

  /**
   * `aria-activedescendant` on the inner `<input>`: the id of the active
   * option while focus stays in the field. Empty renders no attribute.
   * @default ''
   */
  readonly ariaActiveDescendant = input<string>('');

  /**
   * `aria-autocomplete` on the inner `<input>`. `null` renders no attribute.
   * @default null
   */
  readonly ariaAutocomplete = input<SearchInputAriaAutocomplete | null>(null);

  /**
   * `aria-haspopup` on the inner `<input>` (the combobox role implies
   * `listbox`). `null` renders no attribute.
   * @default null
   */
  readonly ariaHasPopup = input<SearchInputAriaHasPopup | null>(null);

  /**
   * Escape with text in the field clears it (since 3.45): one `''` on
   * `valueChange` and `searchChange`, the focus stays, and the key is consumed
   * (`preventDefault` + `stopPropagation`). On an empty field Escape passes on,
   * so a modal or command palette around it closes. `false`: Escape is left to
   * the browser and the page (as before 3.45).
   * @default true
   */
  readonly clearOnEscape = input<boolean>(true);

  /**
   * What the field searches („Searches names, numbers and cost centres.“).
   * Since 3.45: visually hidden text linked to the input by `aria-describedby`.
   * Empty renders nothing.
   * @default ''
   */
  readonly description = input<string>('');

  /**
   * Current query (two-way bindable). Writing it from outside updates the
   * field without emitting `searchChange`; `valueChange` emits on every
   * keystroke (undebounced) and on clear.
   * @default ''
   */
  readonly value = model<string>('');

  /**
   * Emitted when the search value changes (debounced). Since 3.48: a clear (×
   * or Escape) emits `''` at once, also when `''` was the last emitted value
   * (Enter applied the text through `searchSubmit` inside the debounce), and
   * drops the pending debounced value.
   */
  readonly searchChange = output<string>();

  /**
   * Emitted when the user presses Enter.
   */
  readonly searchSubmit = output<string>();

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  protected readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('searchInputEl');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** id of the hidden `description` text. */
  protected readonly descriptionId = computed(() => `${this.controlId()}-description`);

  protected wrapperClasses = computed(() => {
    return [
      'search-input',
      `search-input--${this.size()}`,
      this.disabled() ? 'search-input--disabled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  private readonly input$ = new Subject<SearchEmission>();
  /** Last value pushed into the pipe (by typing, clear or an external write). */
  private lastPushed = '';

  constructor() {
    this.input$
      .pipe(
        // debounceMs is read per emission, so changing it takes effect immediately.
        // 0 means "no debounce" — emit synchronously rather than on a 0ms timer.
        debounce(({ immediate }) => {
          const ms = this.debounceMs();
          return immediate || ms <= 0 ? of(null) : timer(ms);
        }),
        distinctUntilChanged((a, b) => a.value === b.value && !b.force),
        filter(({ silent }) => !silent),
        takeUntilDestroyed(),
      )
      .subscribe(({ value }) => this.searchChange.emit(value));

    // A value written from outside is already known to the parent: run it through
    // the pipe silently so it becomes the dedupe baseline (and cancels a pending
    // debounce) without echoing a searchChange back.
    effect(() => {
      // A form writes `null` for an empty field.
      const value = this.value() ?? '';
      untracked(() => {
        if (value !== this.lastPushed) {
          this.push(value, { immediate: true, silent: true });
        }
      });
    });
  }

  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.inputRef()?.nativeElement.focus(options);
  }

  /** Marks the control touched once the focus leaves the field (not when it moves to the ×). */
  protected onBlur(event: FocusEvent): void {
    if (focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  protected onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.push(val, { immediate: false, silent: false });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.searchSubmit.emit(this.value() ?? '');
    } else if (event.key === 'Escape' && this.clearOnEscape() && this.value() && !event.isComposing) {
      // Consumed, so the native type="search" clear doesn't run as well and a
      // dialog around the field stays open.
      event.preventDefault();
      event.stopPropagation();
      this.clear();
    }
  }

  /** A click on the frame outside the field and the × puts the cursor into the field. */
  protected onFrameClick(event: MouseEvent): void {
    if (this.disabled()) return;
    const target = event.target as Element | null;
    if (!target || target.closest('input, button')) return;
    this.inputRef()?.nativeElement.focus();
  }

  protected clear(): void {
    this.value.set('');
    // immediate: emits '' synchronously through the pipe, exactly once, and
    // drops a pending debounced value; force (since 3.48): also when '' was the
    // last emitted value
    this.push('', { immediate: true, silent: false, force: true });
    this.inputRef()?.nativeElement.focus();
  }

  private push(value: string, opts: Omit<SearchEmission, 'value'>): void {
    this.lastPushed = value;
    this.input$.next({ value, ...opts });
  }
}
