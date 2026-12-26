import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What the progress means: every tone of the kit but `pending`. */
export type ProgressBarTone = Exclude<Tone, 'pending'>;
/** Area colour of a bar: 1 to 6 as on navigation items and tabs, 0 is neutral. */
export type ProgressBarAccent = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type ProgressBarSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * A line that shows progress from 0 to 100 %. `lc-progress-ring` shows the same as a
 * ring.
 *
 * Use for completion from zero to 100 percent in a row or card footer; a percentage in a square cell is `lc-progress-ring`, a value against a target `lc-target-bar`.
 *
 * Features:
 * - `tone` says what the value means, `accent` gives it the colour of an area
 * - Four heights (2, 4, 8 and 12 px), or `--lc-progress-bar-height`
 * - An optional percentage at the end (`showValue`)
 * - `inline` for a bar of a fixed width in a list row
 * - `indeterminate` for progress of unknown length
 * - `role="progressbar"` with `aria-valuenow` and a name of its own
 *
 * The bar is a visual aid; the text next to it carries the meaning. Write the
 * status as text ('Projekt wird geladen …') and announce changes from a live region
 * (`role="status"`). Screen readers don't announce a progress bar's changes by
 * themselves. Give `ariaLabel` the same words as the status.
 *
 * @example
 * ```html
 * <lc-progress-bar [value]="75" tone="success" ariaLabel="Vollständigkeit"></lc-progress-bar>
 *
 * <!-- thin bar inside a list row: fixed width, flows with the line -->
 * <lc-progress-bar [value]="60" size="sm" [inline]="true"
 *                  style="--lc-progress-bar-height: 6px"></lc-progress-bar>
 * ```
 */
@Component({
  selector: 'lc-progress-bar',
  standalone: true,
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lc-progress-bar--inline]': 'inline()',
  },
})
export class ProgressBarComponent {
  /**
   * Progress value between 0 and 100.
   * @default 0
   */
  readonly value = input<number>(0);

  /**
   * What the value means. `neutral` is a share that is neither good nor bad.
   * @default 'primary'
   */
  readonly tone = input<ProgressBarTone>('primary');

  /**
   * Area colour instead of `tone`: 1 to 6 as on navigation items and tabs, 0 is
   * neutral. The track is a tint of the same colour. For the share of a category
   * that has this colour elsewhere on the page.
   * @default undefined
   */
  readonly accent = input<ProgressBarAccent | undefined>(undefined);

  /**
   * Height of the bar: 2, 4, 8 or 12 px.
   * @default 'md'
   */
  readonly size = input<ProgressBarSize>('md');

  /**
   * Shows the percentage at the end of the bar.
   * @default false
   */
  readonly showValue = input<boolean>(false);

  /**
   * Inline mode for list rows: the bar flows with the surrounding line at a
   * fixed width instead of filling its container. The width is settable via
   * `--lc-progress-bar-inline-width` (default 5rem), the height via
   * `--lc-progress-bar-height` (e.g. 6px), which also works in block mode.
   * @default false
   */
  readonly inline = input<boolean>(false);

  /**
   * Progress of unknown length: no value (`aria-valuenow` is absent) and no
   * label; a 40 % segment moves across the track. With reduced motion nothing
   * moves: the 40 % segment stands still in the middle of the track, softened, so
   * it reads as busy and not as a value.
   * @default false
   */
  readonly indeterminate = input<boolean>(false);

  /**
   * Accessible name of the bar.
   * @default 'Progress'
   */
  readonly ariaLabel = input<string>('Progress');

  protected readonly clampedValue = computed(() => Math.max(0, Math.min(100, this.value())));
  private readonly lang = injectLang();
  protected readonly percentLabel = computed(() => percentText(this.clampedValue(), this.lang()));

  protected readonly barClasses = computed(() => {
    const accent = this.accent();
    return [
      'progress-bar',
      accent === undefined ? `progress-bar--${this.tone()}` : `progress-bar--accent-${accent}`,
      `progress-bar--${this.size()}`,
      ...(this.indeterminate() ? ['progress-bar--indeterminate'] : []),
    ].join(' ');
  });
}
