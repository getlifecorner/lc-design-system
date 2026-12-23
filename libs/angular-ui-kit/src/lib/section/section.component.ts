import { Component, input, computed, HostBinding, ChangeDetectionStrategy } from '@angular/core';

export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg' | 'xl';
/** Background preset: none, the sunken page tone, or the selected tint (4.0 roles). */
export type SectionBackground = 'none' | 'sunken' | 'selected';

@Component({
  selector: 'lc-section',
  standalone: true,
  imports: [],
  templateUrl: './section.component.html',
  styleUrls: ['./section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/**
 * Section component for page content grouping with spacing and background.
 *
 * Features:
 * - Configurable vertical spacing (none, sm, md, lg, xl)
 * - Background presets (none, sunken, selected): roles, so both themes follow
 * - Independent horizontal and vertical padding control
 * - Density-aware: paddings come from `--lc-card-padding-*`, so a single
 *   `data-lc-density` on an ancestor rescales every section on the page.
 * - No Tailwind dependency — styling lives in the component's own SCSS.
 *
 * @example
 * ```html
 * <lc-section spacing="lg" background="sunken">Content</lc-section>
 * ```
 */
export class SectionComponent {
  /**
   * Vertical padding: `none`, `sm`, `md`, `lg`, `xl` (`--lc-card-padding-*`).
   * @default 'md'
   */
  spacing = input<SectionSpacing>('md');
  /**
   * Background: `none` (transparent), `sunken` (`--lc-sunken`) or `selected`
   * (the selected tint, `--lc-selected`).
   * @default 'none'
   */
  background = input<SectionBackground>('none');
  /**
   * Removes the horizontal padding.
   * @default false
   */
  noPaddingX = input<boolean>(false);
  /**
   * Removes the vertical padding.
   * @default false
   */
  noPaddingY = input<boolean>(false);

  @HostBinding('class')
  get hostClasses(): string {
    return this.classes();
  }

  classes = computed(() => {
    const classes: string[] = ['lc-section'];

    classes.push(`section-spacing-${this.spacing()}`);
    classes.push(`section-bg-${this.background()}`);

    if (this.noPaddingX()) classes.push('section-no-padding-x');
    if (this.noPaddingY()) classes.push('section-no-padding-y');

    return classes.join(' ');
  });
}
