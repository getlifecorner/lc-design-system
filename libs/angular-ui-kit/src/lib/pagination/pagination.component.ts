import {
  Component,
  input,
  output,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { nameWithText } from '@lifecorner/angular-ui-kit/internal/a11y';

export type PaginationSize = 'sm' | 'md' | 'lg';

/**
 * Pagination component for navigating through pages of content.
 *
 * Use for paging with page numbers and a total; a table that loads the next rows
 * on scroll uses `lc-table` with `loadOnScroll`.
 *
 * Features:
 * - Configurable page size
 * - Previous/Next navigation
 * - Direct page number access
 * - Ellipsis for large page ranges
 * - Size variants (sm, md, lg)
 * - Accessible with ARIA attributes
 * - Optional item count display
 * - All UI strings overridable via inputs (i18n)
 *
 * @example
 * ```html
 * <lc-pagination
 *   [currentPage]="currentPage"
 *   [totalItems]="totalItems"
 *   [pageSize]="10"
 *   (pageChange)="onPageChange($event)"
 * ></lc-pagination>
 * ```
 */
@Component({
  selector: 'lc-pagination',
  standalone: true,
  imports: [NgClass],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  /**
   * The current page, from 1.
   * @default 1
   */
  readonly currentPage = input(1);
  /**
   * Total number of items to page through.
   * @default 0
   */
  readonly totalItems = input(0);
  /**
   * Items per page.
   * @default 10
   */
  readonly pageSize = input(10);
  /**
   * Size of the page buttons, as high as a button of that size: `sm` 32 px, `md` 36 px,
   * `lg` 44 px. Below 1024 px and on a touch screen at least 44 px.
   * @default 'md'
   */
  readonly size = input<PaginationSize>('md');
  /**
   * Page buttons shown at most; the rest collapse into an ellipsis.
   * @default 7
   */
  readonly maxVisiblePages = input(7);
  /**
   * Accessible name of the `<nav>` landmark.
   * @default 'Pagination'
   */
  readonly ariaLabel = input('Pagination');
  /**
   * Shows the info line (see `infoLabel`).
   * @default false
   */
  readonly showInfo = input(false);

  // ── UI strings (override for i18n) ──────────────────────────────────────
  /**
   * Visible text of the previous button
   * @default 'Previous'
   */
  readonly previousLabel = input('Previous');
  /**
   * Visible text of the next button
   * @default 'Next'
   */
  readonly nextLabel = input('Next');
  /**
   * Accessible name of the previous button (the visible text is hidden on
   * small screens). `previousLabel` is appended when this doesn't contain it
   * (WCAG 2.5.3 Label in Name), e.g. `Vorherige Seite, Zurück`.
   * @default 'Previous page'
   */
  readonly previousPageAriaLabel = input('Previous page');
  /**
   * Accessible name of the next button. `nextLabel` is appended when this
   * doesn't contain it (WCAG 2.5.3 Label in Name), e.g. `Nächste Seite, Weiter`.
   * @default 'Next page'
   */
  readonly nextPageAriaLabel = input('Next page');
  /**
   * Accessible name of a page button; `{page}` is replaced with the page number
   * @default 'Page {page}'
   */
  readonly pageAriaLabel = input('Page {page}');
  /**
   * Info line shown when `showInfo` is true; `{first}`, `{last}` and `{total}`
   * are replaced with the item range and total.
   *
   * @default 'Showing {first} to {last} of {total} items'
   */
  readonly infoLabel = input('Showing {first} to {last} of {total} items');

  /**
   * Since 4.0: the current page written out where the page numbers do not fit (below
   * 640 px): `{page}` is the current page, `{total}` the number of pages.
   * @default 'Page {page} of {total}'
   */
  readonly pageOfLabel = input('Page {page} of {total}');

  readonly pageChange = output<number>();

  /** Name of the previous button: its label, then the visible text unless contained. */
  protected readonly previousButtonAriaLabel = computed(() =>
    nameWithText(this.previousPageAriaLabel(), this.previousLabel()),
  );

  /** Name of the next button: its label, then the visible text unless contained. */
  protected readonly nextButtonAriaLabel = computed(() => nameWithText(this.nextPageAriaLabel(), this.nextLabel()));

  // Computed properties
  totalPages = computed(() => {
    const total = this.totalItems();
    const size = this.pageSize();
    return total > 0 ? Math.ceil(total / size) : 0;
  });

  firstItemIndex = computed(() => {
    const page = this.currentPage();
    const size = this.pageSize();
    return (page - 1) * size + 1;
  });

  lastItemIndex = computed(() => {
    const page = this.currentPage();
    const size = this.pageSize();
    const total = this.totalItems();
    const lastIndex = page * size;
    return Math.min(lastIndex, total);
  });

  isFirstPage = computed(() => this.currentPage() === 1);

  isLastPage = computed(() => this.currentPage() === this.totalPages());

  paginationClasses = computed(() => {
    const classes = ['lc-pagination'];
    classes.push(`lc-pagination--${this.size()}`);
    return classes.join(' ');
  });

  /**
   * Calculate visible page numbers with ellipsis support
   * Returns an array where -1 represents an ellipsis
   */
  visiblePages = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    const maxVisible = this.maxVisiblePages();

    if (total <= maxVisible) {
      // Show all pages if total is less than max visible
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: number[] = [];
    const sidePages = Math.floor((maxVisible - 3) / 2); // Reserve spots for first, last, and ellipsis

    // Always show first page
    pages.push(1);

    if (current <= sidePages + 2) {
      // Near the start: show 1, 2, 3, 4, 5, ..., last
      for (let i = 2; i <= maxVisible - 2; i++) {
        pages.push(i);
      }
      pages.push(-1); // Ellipsis
      pages.push(total);
    } else if (current >= total - sidePages - 1) {
      // Near the end: show 1, ..., n-4, n-3, n-2, n-1, n
      pages.push(-1); // Ellipsis
      for (let i = total - (maxVisible - 3); i <= total; i++) {
        pages.push(i);
      }
    } else {
      // In the middle: show 1, ..., current-1, current, current+1, ..., last
      pages.push(-1); // Left ellipsis
      for (let i = current - sidePages; i <= current + sidePages; i++) {
        if (i > 1 && i < total) {
          pages.push(i);
        }
      }
      pages.push(-1); // Right ellipsis
      pages.push(total);
    }

    return pages;
  });

  // Navigation methods
  goToPreviousPage(): void {
    if (!this.isFirstPage()) {
      const newPage = this.currentPage() - 1;
      this.pageChange.emit(newPage);
    }
  }

  goToNextPage(): void {
    if (!this.isLastPage()) {
      const newPage = this.currentPage() + 1;
      this.pageChange.emit(newPage);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }

  /** Resolved info line (`infoLabel` with placeholders filled in) */
  readonly pageOfLine = computed(() =>
    this.pageOfLabel()
      .replace('{page}', String(this.currentPage()))
      .replace('{total}', String(this.totalPages())),
  );

  readonly infoLine = computed(() =>
    this.infoLabel()
      .replace('{first}', String(this.firstItemIndex()))
      .replace('{last}', String(this.lastItemIndex()))
      .replace('{total}', String(this.totalItems())),
  );

  /** Accessible name for the button of `page` */
  getPageAriaLabel(page: number): string {
    return this.pageAriaLabel().replace('{page}', String(page));
  }

  // Helper methods
  isCurrentPage(page: number): boolean {
    return page === this.currentPage();
  }

  isEllipsis(page: number): boolean {
    return page === -1;
  }

  shouldRender(): boolean {
    const total = this.totalPages();
    return total > 1;
  }
}
