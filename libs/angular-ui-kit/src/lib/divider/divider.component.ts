import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerVariant = 'solid' | 'dashed' | 'dotted';
export type DividerSpacing = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Divider component for visual separation of content.
 *
 * Features:
 * - Horizontal and vertical orientations
 * - Line style variants (solid, dashed, dotted)
 * - Configurable spacing (none, xs, sm, md, lg, xl)
 * - Optional text label in the line (horizontal only)
 * - Dark mode support
 *
 * @example
 * ```html
 * <lc-divider></lc-divider>
 * <lc-divider orientation="vertical" variant="dashed"></lc-divider>
 * <lc-divider label="OR" spacing="lg"></lc-divider>
 * ```
 */
@Component({
  selector: 'lc-divider',
  standalone: true,
  templateUrl: './divider.component.html',
  styleUrls: ['./divider.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerComponent {
  /**
   * Orientation of the divider line.
   * @default 'horizontal'
   */
  orientation = input<DividerOrientation>('horizontal');

  /**
   * Line style.
   * @default 'solid'
   */
  variant = input<DividerVariant>('solid');

  /**
   * Space above and below a horizontal line (left and right of a vertical one):
   * `none`, `xs` 4 px, `sm` 8 px, `md` 16 px, `lg` 24 px or `xl` 32 px.
   * @default 'md'
   */
  spacing = input<DividerSpacing>('md');

  /**
   * Optional text label (e.g. "OR", "Section") in the middle of a horizontal line,
   * with the line on both sides. Not drawn on a vertical divider.
   * @default undefined
   */
  label = input<string | undefined>(undefined);

  protected dividerClasses = computed(() => {
    return [
      'divider',
      `divider--${this.orientation()}`,
      `divider--${this.variant()}`,
      `divider--spacing-${this.spacing()}`,
      this.label() ? 'divider--with-label' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
