import { Component, ChangeDetectionStrategy, input, computed } from '@angular/core';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';

export type EmptyStateSize = 'sm' | 'md' | 'lg';

/** Heading level of `lc-empty-state`'s heading (since 3.3). */
export type EmptyStateHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Look of `lc-empty-state`'s icon (since 3.15).
 * - `neutral`: a 24 px icon in `--lc-ink-2` on a 48 px sunken tile
 * - `primary`: the same tile in `--lc-selected`, the icon in `--lc-mark-hover`
 */
export type EmptyStateIconTone = 'neutral' | 'primary';

/**
 * Look of `lc-empty-state`'s icon (since 4.2).
 * - `tile`: the icon on a 48 px tile
 * - `plain`: the glyph alone, 24 px or with `size="sm"` 20 px, 8 px from the text
 */
export type EmptyStateIconVariant = 'tile' | 'plain';

/**
 * Text scale of `lc-empty-state` (since 3.15), beside `size` (the padding).
 * - `sm`: a message in the text size of the page (`--lc-text`: 14 px; since 4.2 15 px below 1024 px,
 *   on touch and in `roomy`)
 * - `md`: the state-page scale — 16/24 px message, 20 px heading, 16 px below
 *   the icon and 24 px before the projected action
 */
export type EmptyStateMessageSize = 'sm' | 'md';

/** Where the parts of `lc-empty-state` stand (since 4.1). */
export type EmptyStateAlign = 'center' | 'start';

/**
 * Empty state component for "no data" placeholder displays.
 *
 * Use for a list, table or area with no data yet; the status of a whole page with its next step is `lc-next-step-card`.
 *
 * Features:
 * - Compact (sm) and page-level (md, lg) size modes
 * - Optional icon from Tabler Icons library
 * - Heading and description text
 * - Action slot for projected CTA buttons
 * - Centred, or at the start edge of a card (`align="start"`, since 4.1)
 * - The icon on a tile, or alone for a narrow card (`iconVariant="plain"`, since 4.2)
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
   * Block padding of the centred state: `sm` 8 px (compact, inside cards), `md`
   * 32 px (default), `lg` 64 px with a larger heading (20 px); with `align="start"`
   * only the title of `lg` differs. The text scale is `messageSize`.
   * @default 'md'
   */
  readonly size = input<EmptyStateSize>('md');

  /**
   * Tabler icon name to display above the heading
   * @default undefined
   */
  readonly icon = input<string>();

  /**
   * Bold heading text
   * @default undefined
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
   * @default undefined
   */
  readonly message = input<string>();

  /**
   * `'neutral'`: a 24 px icon in `--lc-ink-2` on a 48 px sunken tile. `'primary'`:
   * the same tile in `--lc-selected`, the icon in `--lc-mark-hover`. Decorative in both tones.
   * @default 'neutral'
   */
  readonly iconTone = input<EmptyStateIconTone>('neutral');

  /**
   * Look of `icon` (since 4.2): `'tile'` on a 48 px tile; `'plain'` the glyph alone, 24 px
   * or with `size="sm"` 20 px, 8 px from the text, for a narrow card beside a figure. It
   * grows with the text; `iconTone` colours it in both.
   * @default 'tile'
   */
  readonly iconVariant = input<EmptyStateIconVariant>('tile');

  /**
   * `'sm'`: a message in the text size of the page (14 px; 15 px below 1024 px, on touch
   * and in `roomy`). `'md'`, for a state page: 16/24 px message, 20 px
   * heading, 16 px below the icon and 24 px before the projected action.
   * Wrap several actions in one row element.
   * @default 'sm'
   */
  readonly messageSize = input<EmptyStateMessageSize>('sm');

  /**
   * Where the parts stand (since 4.1). `'center'`: the icon above centred text. `'start'`, for a card or a
   * section whose other parts begin at the start edge: icon, title, message and action stand there, and
   * from 480 px (30rem) of the component's own width the icon stands beside the text. With `'start'` there
   * is no block padding and the title is as large as the text; `size="lg"` and `messageSize="md"` keep
   * their 20 px title.
   * @default 'center'
   */
  readonly align = input<EmptyStateAlign>('center');

  protected readonly hostClasses = computed(() => {
    const classes = ['empty-state', `empty-state--${this.size()}`];
    if (this.iconTone() === 'primary') classes.push('empty-state--tone-primary');
    if (this.iconVariant() === 'plain') classes.push('empty-state--icon-plain');
    if (this.messageSize() === 'md') classes.push('empty-state--message-md');
    if (this.align() === 'start') classes.push('empty-state--start');
    return classes.join(' ');
  });
}
