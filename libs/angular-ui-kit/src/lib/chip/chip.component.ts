import { Component, ChangeDetectionStrategy, booleanAttribute, input, output, computed } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What a chip means: every tone of the kit. */
export type ChipTone = Tone;
/**
 * Form of a chip: `soft` is the tinted ground of its tone, `emphasis` a solid fill
 * with white text, `quiet` a thin border without a ground. The last two have no tone.
 */
export type ChipVariant = 'soft' | 'emphasis' | 'quiet';
export type ChipSize = 'sm' | 'md' | 'lg';

/**
 * Chip component for a value the user can remove, pick or filter by: a filter,
 * a selection or a chosen option.
 *
 * Use for a tag the reader removes, clicks or filters by; a read-only status word is `lc-badge`, a tag typed in a form is `lc-tag-input`.
 *
 * Features:
 * - `tone` says what it means, `variant` is its form (soft, emphasis, quiet)
 * - Multiple size options (sm, md, lg)
 * - Optional leading icon
 * - Removable with a labelled close button and `removed` event
 * - Clickable variant that renders as a button and emits `clicked`;
 *   clickable + removable renders two sibling buttons (activate / remove) so
 *   no interactive control is ever nested in another
 * - Disabled state support
 * - `wrap` (since 3.40): a long label wraps onto centred lines (WCAG 1.4.10).
 *   With enlarged text (from 125 %) a label longer than its place wraps without it too (since 4.2)
 * - In a band (`lc-hero`, `.lc-band`) it takes the band's colours by itself
 * - CSS hooks `--lc-chip-bg`, `--lc-chip-fg`, `--lc-chip-border` and
 *   `--lc-chip-gap`, set on the chip or any ancestor (since 3.40 an ancestor
 * wins over the tone too)
 * - CSS hook `--lc-chip-radius` (`--lc-radius-full`; with `wrap` half the height
 *   of one line): corners of the chip and of its action's focus ring, set on the
 *   chip or any ancestor (since 4.1). `var(--lc-radius-control)` gives it the
 *   corners of the buttons and fields beside it; the chips of `lc-combobox` follow,
 *   and the tags of `lc-tag-input` (since 4.2)
 *
 * @example
 * ```html
 * <lc-chip tone="primary" [removable]="true" (removed)="onRemove()">
 *   Tag Name
 * </lc-chip>
 *
 * <lc-chip [clickable]="true" (clicked)="onNavigate()">
 *   Linked item
 * </lc-chip>
 * ```
 */
@Component({
  selector: 'lc-chip',
  standalone: true,
  imports: [IconComponent, NgTemplateOutlet],
  templateUrl: './chip.component.html',
  styleUrl: './chip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  /**
   * What the chip means. The tone colours the ground, the border and the label of
   * the `soft` form; `emphasis` and `quiet` ignore it.
   * @default 'neutral'
   */
  tone = input<ChipTone>('neutral');

  /**
   * Form of the chip. `soft`: the tinted ground of its tone. `emphasis`: a solid
   * fill with white text (the brand's fill). `quiet`: no ground, a thin border and
   * secondary text.
   * @default 'soft'
   */
  variant = input<ChipVariant>('soft');

  /**
   * Height of the chip: `sm` 28, `md` 32 or `lg` 40 px.
   * @default 'md'
   */
  size = input<ChipSize>('md');

  /**
   * Icon name from Tabler Icons
   * @default undefined
   */
  icon = input<string>();

  /**
   * Whether the chip can be removed. The remove × has a 24 × 24 px hit area
   * (since 3.45, WCAG 2.5.8) without changing the chip's size. Target size:
   * chips stay 28 / 32 / 40 px high (sm / md / lg) and meet WCAG 2.5.8 (24 px);
   * a 44 px area would overlap the next row in a wrapping group. For
   * touch-first rows use `size="lg"` and a row gap of at least 4 px.
   * @default false
   */
  removable = input<boolean>(false);

  /**
   * Accessible name of the remove button (`removable`).
   * @default 'Remove chip'
   */
  removeAriaLabel = input('Remove chip');

  /**
   * Whether the chip acts as a button (e.g. for navigation). Renders the chip
   * as a `<button type="button">` with hover / active / focus-visible states.
   * @default false
   */
  clickable = input<boolean>(false);

  /**
   * Whether the chip is disabled
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Lets a long label wrap onto centred lines instead of overflowing its
   * container (WCAG 1.4.10 at 320 px and 200 % text). A one-line chip keeps
   * its height; the icon and the remove button stay on the first line.
   * @default false
   */
  wrap = input(false, { transform: booleanAttribute });

  /** Emitted when the chip is removed */
  readonly removed = output<void>();

  /** Emitted when a clickable chip is activated (click, Enter or Space). */
  readonly clicked = output<void>();

  /**
   * Computed CSS classes for the chip
   */
  chipClasses = computed(() => {
    const classes = ['lc-chip'];

    classes.push(this.variant() === 'soft' ? `lc-chip--${this.tone()}` : `lc-chip--${this.variant()}`);
    classes.push(`lc-chip--${this.size()}`);

    if (this.removable()) {
      classes.push('lc-chip--removable');
    }

    if (this.clickable()) {
      classes.push('lc-chip--clickable');
    }

    if (this.disabled()) {
      classes.push('lc-chip--disabled');
    }

    if (this.wrap()) {
      classes.push('lc-chip--wrap');
    }

    return classes.join(' ');
  });

  /**
   * Handle activation of a clickable chip
   */
  onChipClick(): void {
    if (!this.disabled()) {
      this.clicked.emit();
    }
  }

  /**
   * Handle remove button click. The remove button is a real, labelled
   * `<button>` (Enter / Space work natively), so no extra key handling here.
   */
  onRemove(event: Event): void {
    event.stopPropagation();

    if (!this.disabled()) {
      this.removed.emit();
    }
  }
}
