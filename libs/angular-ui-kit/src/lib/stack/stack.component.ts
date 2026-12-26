import { Component, input, computed, HostBinding, ChangeDetectionStrategy } from '@angular/core';

export type StackOrientation = 'vertical' | 'horizontal';
export type StackGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

/**
 * Stack component for flexbox-based layout composition.
 *
 * Use for a row or column of items without toolbar keys. A row of controls above content with toolbar keys is `lc-toolbar`.
 *
 * Features:
 * - Vertical and horizontal direction
 * - Configurable gap spacing (none, xs, sm, md, lg, xl) — defaults to `md`
 * - Density-aware: the gap is a `--lc-gap-*` token, so `data-lc-density` on the page
 *   root (or on any element around it) sets the rhythm of every stack inside.
 * - Alignment and justification options
 * - Optional wrapping and full-width modes
 * - Content projection via ng-content
 *
 * @example
 * ```html
 * <!-- Single setting on the page root rescales all stacks below -->
 * <main data-lc-density="compact">
 *   <lc-stack gap="md">…</lc-stack>
 * </main>
 * ```
 */
@Component({
  selector: 'lc-stack',
  standalone: true,
  imports: [],
  templateUrl: './stack.component.html',
  styleUrls: ['./stack.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StackComponent {
  /**
   * Main axis: `vertical` stacks the children in a column, `horizontal` in a row.
   * @default 'vertical'
   */
  orientation = input<StackOrientation>('vertical');
  /**
   * Spacing between children: the `--lc-gap-*` scale (`none`, `xs` … `xl`; `md` is `--lc-gap`). Compact density: 0, 4, 7, 14, 24 and 32 px.
   * @default 'md'
   */
  gap = input<StackGap>('md');
  /**
   * Cross-axis alignment of the children (`align-items`).
   * @default 'stretch'
   */
  align = input<StackAlign>('stretch');
  /**
   * Main-axis distribution of the children (`justify-content`).
   * @default 'start'
   */
  justify = input<StackJustify>('start');
  /**
   * Lets a row wrap onto further lines.
   * @default false
   */
  wrap = input<boolean>(false);
  /**
   * The stack takes the full width of its container.
   * @default false
   */
  fullWidth = input<boolean>(false);

  @HostBinding('class')
  get hostClasses(): string {
    return this.classes();
  }

  classes = computed(() => {
    const classes: string[] = ['lc-stack'];

    // Semantic direction class
    classes.push(`stack-${this.orientation()}`);
    classes.push(`stack-direction-${this.orientation()}`);

    // The gap's class: a token of the density around it
    classes.push(`stack-gap-${this.gap()}`);

    // Alignment
    classes.push(`stack-align-${this.align()}`);

    // Justification
    classes.push(`stack-justify-${this.justify()}`);

    if (this.wrap()) {
      classes.push('stack-wrap');
    }

    if (this.fullWidth()) {
      classes.push('stack-full-width');
    }

    return classes.join(' ');
  });
}
