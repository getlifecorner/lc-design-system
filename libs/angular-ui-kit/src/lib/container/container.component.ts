import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'full';

/**
 * Container component for responsive max-width content layout.
 *
 * Features:
 * - Max-width presets (sm, md, lg, xl, xxl, full)
 * - Optional horizontal padding removal
 * - Optional vertical padding
 * - Centered content alignment
 *
 * All layout comes from the component's own stylesheet (no Tailwind utilities):
 * `sm…xl` map onto the 640/768/1024/1280px screen scale, `xxl` caps at the
 * `--lc-content-max-width` token (1536px) — the widest step before `full`, for
 * data-dense pages that `xl` squeezes but `full` stretches across ultrawide
 * displays. Padding follows the `--lc-card-padding-*` tokens and steps up at
 * 640px / 1024px; below 481 px the gutter doesn't grow with the text size
 * (since 3.60.1).
 *
 * @example
 * ```html
 * <lc-container size="lg">Content here</lc-container>
 * ```
 */
@Component({
  selector: 'lc-container',
  standalone: true,
  imports: [],
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
  },
})
export class ContainerComponent {
  /**
   * Maximum width of the content column: `sm`, `md`, `lg`, `xl`, `xxl` (the
   * `--lc-content-max-width` token) or `full` (no cap).
   * @default 'lg'
   */
  readonly size = input<ContainerSize>('lg');
  /**
   * Removes the horizontal padding, so the content reaches the edges.
   * @default false
   */
  readonly noPaddingX = input<boolean>(false);
  /**
   * Vertical padding only (no horizontal one changes); ignored with `noPaddingX`.
   * @default false
   */
  readonly paddingY = input<boolean>(false);

  readonly classes = computed(() => {
    // Semantic size class — max-width, centring and padding are all resolved
    // by the matching `:host(.container-*)` rules in container.component.scss.
    const classes: string[] = [`container-${this.size()}`];

    if (this.noPaddingX()) {
      classes.push('container--no-padding');
    } else if (this.paddingY()) {
      classes.push('container--padding-y');
    }

    return classes.join(' ');
  });
}
