import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';

export type EmptyStateSize = 'sm' | 'md' | 'lg';

/** Heading level of `lc-empty-state`'s heading (since 3.3). */
export type EmptyStateHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Look of `lc-empty-state`'s icon (since 3.15).
 * - `neutral`: the bare 40 px icon in `--lc-ink-3`
 * - `primary`: a 24 px icon in `--lc-mark-hover` on a 48 px
 *   `--lc-selected` circle
 */
export type EmptyStateIconTone = 'neutral' | 'primary';

/**
 * Text scale of `lc-empty-state` (since 3.15), beside `size` (the padding).
 * - `sm`: 14 px message
 * - `md`: the state-page scale — 16/24 px message, 20 px heading, 16 px below
 *   the icon and 24 px before the projected action
 */
export type EmptyStateMessageSize = 'sm' | 'md';

/**
 * Empty state component for "no data" placeholder displays.
 *
 * Features:
 * - Compact (sm) and page-level (md, lg) size modes
 * - Optional icon from Tabler Icons library
 * - Heading and description text
 * - Action slot for projected CTA buttons
 * - Centered layout with visual hierarchy
 *
 * A word wider than the component breaks inside it; from 125 % text size a long
 * heading hyphenates in the page's `lang` (since 3.60.1).
 *
 * @example
 * ```html
 * <lc-empty-state
 *   icon="chart-bar"
 *   title="No Data"
 *   message="No items found.">
 *   <lc-button variant="primary">Get Started</lc-button>
 * </lc-empty-state>
 * ```
 */
@Component({
  selector: 'lc-empty-state',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is an input: a static `title="…"` would stay on the host as a
    // browser tooltip.
    '[attr.title]': 'null',
  },
})
export class EmptyStateComponent {
  /**
   * Size variant
   * - `sm`: compact inline (inside cards), no padding
   * - `md`: standard centered block (default)
   * - `lg`: large page-level with extra padding
   * @default 'md'
   */
  readonly size = input<EmptyStateSize>('md');

  /**
    * Tabler icon name to display above the heading
   */
  readonly icon = input<string>();

  /**
   * Bold heading text
   */
  readonly title = input<string>();

  /**
   * Heading level of `title` (`h1`–`h6`), so the empty state fits the
   * page's outline. Semantics only, the look stays the same. `1` (since 4.0) is
   * for a page that is nothing else, such as "Page not found".
   * @default 3
   */
  readonly headingLevel = input<EmptyStateHeadingLevel>(3);

  /**
   * Description text
   */
  readonly message = input<string>();

  /**
   * `'neutral'`: the bare 40 px icon in `--lc-ink-3`. `'primary'`:
   * a 24 px icon in `--lc-mark-hover` on a 48 px `--lc-selected`
   * circle. Decorative in both tones.
   * @default 'neutral'
   */
  readonly iconTone = input<EmptyStateIconTone>('neutral');

  /**
   * `'sm'`: 14 px message. `'md'`, for a state page: 16/24 px message, 20 px
   * heading, 16 px below the icon and 24 px before the projected action.
   * Wrap several actions in one row element.
   * @default 'sm'
   */
  readonly messageSize = input<EmptyStateMessageSize>('sm');

  protected readonly hostClasses = computed(() => {
    const classes = ['empty-state', `empty-state--${this.size()}`];
    if (this.iconTone() === 'primary') classes.push('empty-state--tone-primary');
    if (this.messageSize() === 'md') classes.push('empty-state--message-md');
    return classes.join(' ');
  });
}
