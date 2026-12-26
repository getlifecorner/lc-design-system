import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SelectComponent, SelectOption } from '@lifecorner/angular-ui-kit/select';
import { ToggleGroupComponent } from '@lifecorner/angular-ui-kit/toggle-group';

/**
 * Configuration for a single filter in the FilterBar.
 */
export interface FilterConfig {
  /** Unique key for this filter */
  readonly key: string;
  /** Display label */
  readonly label: string;
  /** Kind of control: `'select'` (a dropdown), `'toggle'` (an `lc-toggle-group`, one choice) or `'search'` (a text field). */
  readonly type: 'select' | 'toggle' | 'search';
  /** Available options for select/toggle types */
  readonly options?: readonly FilterOption[];
  /** Placeholder text (for search type) */
  readonly placeholder?: string;
}

export interface FilterOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface FilterValues {
  [key: string]: string;
}

const NO_OPTIONS: SelectOption[] = [];

/**
 * Filter bar component for composable data filtering.
 *
 * Use for a row of filters above a table, from a list of filter definitions with two-way values; a row of plain controls is `lc-toolbar`.
 *
 * Features:
 * - Select dropdowns, toggle groups (since 4.0 `lc-toggle-group`, one choice with the arrow keys), and search inputs
 * - Declarative filter configuration via FilterConfig array
 * - Two-way filter values binding
 * - Responsive horizontal flex layout
 * - Two heights: `sm` 32 px and `md` 36 px with a mouse
 * - Dark mode support
 *
 * @example
 * ```html
 * <lc-filter-bar
 *   [filters]="filterConfig"
 *   [values]="currentFilters"
 *   (valuesChange)="onFilterChange($event)"
 * />
 * ```
 */
@Component({
  selector: 'lc-filter-bar',
  standalone: true,
  imports: [FormsModule, SelectComponent, SearchInputComponent, ToggleGroupComponent],
  templateUrl: './filter-bar.component.html',
  styleUrl: './filter-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterBarComponent {
  private static nextId = 0;

  /** Per-instance id prefix for label/control linking */
  readonly barId = `lc-filter-bar-${++FilterBarComponent.nextId}`;

  /** Filter configurations */
  filters = input.required<readonly FilterConfig[]>();

  /**
   * Current filter values (two-way bindable).
   * @default {}
   */
  values = input<FilterValues>({});

  /**
   * Height of the controls: `sm` 32 px, `md` 36 px with a mouse; at least 44 px on a phone or a touch device.
   * @default 'md'
   */
  size = input<'sm' | 'md'>('md');

  /**
   * Placeholder of select filters without their own `placeholder`.
   * @default 'Select an option'
   */
  selectPlaceholder = input('Select an option');

  /**
   * Placeholder of search filters without their own `placeholder`.
   * @default 'Search...'
   */
  searchPlaceholder = input('Search...');

  /**
   * Name of the button that empties a select filter (since 4.0).
   * @default 'Clear selection'
   */
  selectClearAriaLabel = input('Clear selection');

  /**
   * Name of the button that empties a search filter (since 4.0).
   * @default 'Clear search'
   */
  searchClearAriaLabel = input('Clear search');

  /** Emitted when any filter value changes */
  valuesChange = output<FilterValues>();

  protected readonly noOptions: readonly FilterOption[] = [];

  /** Computed size class */
  sizeClass = computed(() => `lc-filter-bar--${this.size()}`);

  /**
   * Select options per filter key, built once per `filters` change so the
   * lc-select `options` input keeps a stable reference across change detection.
   */
  private readonly selectOptionsByKey = computed(() => {
    const map = new Map<string, SelectOption[]>();
    for (const filter of this.filters()) {
      if (filter.type === 'select') {
        map.set(filter.key, (filter.options ?? []).map((opt) => ({ ...opt })));
      }
    }
    return map;
  });

  /** Get the current value for a filter key */
  getValue(key: string): string {
    return this.values()[key] ?? '';
  }

  /** Memoised select options for a filter key */
  selectOptions(key: string): SelectOption[] {
    return this.selectOptionsByKey().get(key) ?? NO_OPTIONS;
  }

  /** id of the control rendered for a filter (used by `<label for>`) */
  fieldId(key: string): string {
    return `${this.barId}-${key}`;
  }

  /** id of the label rendered for a filter (used by `aria-labelledby`) */
  labelId(key: string): string {
    return `${this.barId}-${key}-label`;
  }

  /** Handle select / toggle change */
  onFilterChange(key: string, value: string): void {
    const updated = { ...this.values(), [key]: value };
    this.valuesChange.emit(updated);
  }

  /** Handle search input */
  onSearchInput(key: string, value: string): void {
    this.onFilterChange(key, value);
  }

  normalizeSelectValue(value: string | number | null): string {
    return value == null ? '' : String(value);
  }
}
