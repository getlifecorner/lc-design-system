import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** Tone of a dot. `high` and `medium` are the two steps of a priority between `danger` and `neutral`. */
export type StatusDotTone = Tone | 'high' | 'medium';
export type StatusDotSize = 'sm' | 'md';

/**
 * Status dot — the small traffic-light atom used in list rows, rails and
 * boards to signal an item's state at a glance.
 *
 * Use for a state with no words, where the row name carries the meaning; a state with a word is lc-badge with dot.
 *
 * Features:
 * - The seven tones of the kit (`tone`)
 * - A priority in four steps: danger, high, medium, neutral
 * - Optional pulse animation for "in progress" states (static under
 *   prefers-reduced-motion)
 * - Decorative by default (aria-hidden); pass `label` to expose the state
 *   to assistive technology
 *
 * @example
 * ```html
 * <lc-status-dot tone="primary" [pulse]="true" label="In progress" />
 * <lc-status-dot tone="danger" />
 * ```
 */
@Component({
  selector: 'lc-status-dot',
  standalone: true,
  imports: [],
  templateUrl: './status-dot.component.html',
  styleUrl: './status-dot.component.scss',
  encapsulation: ViewEncapsulation.None, // Required for dynamic tone class styling
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusDotComponent {
  /**
   * Tone of the dot: `neutral` (default), `primary`, `success`, `warning`, `danger`,
   * `info` or `pending`, or a priority step `high` or `medium` (between `danger`
   * and `neutral`).
   * @default 'neutral'
   */
  readonly tone = input<StatusDotTone>('neutral');

  /**
   * Size of the dot: `sm` 6 px for dense list rows, `md` 8 px.
   * @default 'md'
   */
  readonly size = input<StatusDotSize>('md');

  /**
   * Pulse animation for "in progress" states. Renders static under
   * prefers-reduced-motion.
   * @default false
   */
  readonly pulse = input(false);

  /**
   * Accessible label for the state (e.g. "In progress"). Without it the dot is
   * treated as decorative and hidden from assistive technology.
   * @default ''
   */
  readonly label = input('');

  readonly dotClasses = computed(() => {
    const classes = ['lc-status-dot', `lc-status-dot--${this.tone()}`, `lc-status-dot--${this.size()}`];
    if (this.pulse()) {
      classes.push('lc-status-dot--pulse');
    }
    return classes.join(' ');
  });
}
