import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import type { SectionSpacing } from '@lifecorner/angular-ui-kit/section';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'full';
/** Vertical padding of `lc-container`: the scale of `lc-section`'s `spacing`. */
export type ContainerSpacing = SectionSpacing;

/**
 * Container component for responsive max-width content layout.
 *
 * Use for a max-width wrapper of content; the main column of an app page inside lc-app-shell is lc-app-page.
 *
 * Features:
 * - Max-width presets (sm, md, lg, xl, xxl, full)
 * - Optional horizontal padding removal
 * - Vertical padding in the scale of `lc-section` (`spacing`)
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
 * The same edge carries `lc-header`, `lc-footer` and `lc-page-header` (since 4.1), so the
 * logo, the text and the footer's first link share a line. The CSS hook
 * `--lc-content-padding-inline` on `:root` or any ancestor moves them all (default: the
 * steps, 17 px, 24 px from 640 px and 32 px from 1024 px; roomy 30 px from 768 px and
 * 40 px from 1024 px).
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
   * Removes the horizontal padding, so the content reaches the edges. The
   * vertical spacing stays.
   * @default false
   */
  readonly noPaddingX = input<boolean>(false);
  /**
   * Vertical padding, in the scale of `lc-section`: `none`, `sm`, `md`
   * (`--lc-card-padding-lg`), `lg` or `xl` (since 4.0). Independent of `noPaddingX`.
   * @default 'none'
   */
  readonly spacing = input<ContainerSpacing>('none');

  readonly classes = computed(() => {
    // Semantic size class — max-width, centring and padding are all resolved
    // by the matching `:host(.container-*)` rules in container.component.scss.
    const classes: string[] = [`container-${this.size()}`];

    if (this.noPaddingX()) classes.push('container--no-padding');
    if (this.spacing() !== 'none') classes.push(`container-spacing-${this.spacing()}`);

    return classes.join(' ');
  });
}
