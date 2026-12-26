import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What the progress means: every tone of the kit but `pending`. */
export type ProgressRingTone = Exclude<Tone, 'pending'>;
/** Area colour of a ring: 1 to 6 as on navigation items and tabs, 0 is neutral. */
export type ProgressRingAccent = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type ProgressRingSize = 'xs' | 'sm' | 'md' | 'lg';

/** Edge length and stroke of a size, in px. */
const SIZES: Record<ProgressRingSize, { edge: number; stroke: number }> = {
  xs: { edge: 32, stroke: 3 },
  sm: { edge: 48, stroke: 4 },
  md: { edge: 64, stroke: 5 },
  lg: { edge: 96, stroke: 7 },
};

/**
 * A ring that shows progress from 0 to 100 %. `lc-progress-bar` shows the same as a
 * line.
 *
 * Use for a percentage in a square cell; a reading on a scale with its ends shown is `lc-gauge`, a line in a row is `lc-progress-bar`.
 *
 * Features:
 * - `tone` says what the value means, `accent` gives it the colour of an area
 * - Four sizes (32, 48, 64 and 96 px)
 * - The percentage in the middle, or none (`showValue`)
 * - `indeterminate` for progress of unknown length
 * - `role="progressbar"` with `aria-valuenow` and a name of its own
 *
 * The ring is a visual aid; the text next to it carries the meaning. Screen readers
 * don't announce its changes by themselves, so announce them from a live region
 * (`role="status"`) with the same words as `ariaLabel`.
 *
 * @example
 * ```html
 * <lc-progress-ring [value]="65" tone="success" ariaLabel="Vollständigkeit" />
 * <lc-progress-ring size="sm" [indeterminate]="true" ariaLabel="Liste wird geladen" />
 * ```
 */
@Component({
  selector: 'lc-progress-ring',
  standalone: true,
  templateUrl: './progress-ring.component.html',
  styleUrls: ['./progress-ring.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressRingComponent {
  /**
   * Value between 0 and 100.
   * @default 0
   */
  readonly value = input<number>(0);

  /**
   * What the value means. `neutral` is a share that is neither good nor bad.
   * @default 'primary'
   */
  readonly tone = input<ProgressRingTone>('primary');

  /**
   * Area colour instead of `tone`: 1 to 6 as on navigation items and tabs, 0 is
   * neutral. The track is a tint of the same colour.
   * @default undefined
   */
  readonly accent = input<ProgressRingAccent | undefined>(undefined);

  /**
   * Size of the ring: xs 32, sm 48, md 64 or lg 96 px.
   * @default 'md'
   */
  readonly size = input<ProgressRingSize>('md');

  /**
   * Shows the percentage in the middle.
   * @default true
   */
  readonly showValue = input<boolean>(true);

  /**
   * Progress of unknown length: a quarter of the ring turns, without a value
   * (`aria-valuenow` is absent) and without a percentage. With reduced motion it is a
   * dashed ring that stands still, so it reads as busy and not as a value.
   * @default false
   */
  readonly indeterminate = input<boolean>(false);

  /**
   * Accessible name of the ring.
   * @default 'Progress'
   */
  readonly ariaLabel = input<string>('Progress');

  protected readonly edge = computed(() => SIZES[this.size()].edge);
  protected readonly stroke = computed(() => SIZES[this.size()].stroke);
  protected readonly center = computed(() => this.edge() / 2);
  protected readonly radius = computed(() => this.center() - this.stroke());
  /** The 1 px line on the outer edge of the track. */
  protected readonly edgeRadius = computed(() => this.radius() + this.stroke() / 2 - 0.5);
  protected readonly circumference = computed(() => 2 * Math.PI * this.radius());

  /** `value` clamped to the 0–100 range (drives arc, text and ARIA). */
  protected readonly clampedValue = computed(() => Math.min(Math.max(this.value(), 0), 100));

  protected readonly dashOffset = computed(() => {
    const share = this.indeterminate() ? 0.25 : this.clampedValue() / 100;
    return this.circumference() * (1 - share);
  });

  /** A dash of the still ring with reduced motion: 12 dashes and 12 gaps. */
  protected readonly dash = computed(() => `${this.circumference() / 24}px`);

  protected readonly classes = computed(() => {
    const accent = this.accent();
    return [
      'lc-progress-ring',
      `lc-progress-ring--${this.size()}`,
      accent === undefined ? `lc-progress-ring--${this.tone()}` : `lc-progress-ring--accent-${accent}`,
      ...(this.indeterminate() ? ['lc-progress-ring--indeterminate'] : []),
    ].join(' ');
  });

  private readonly lang = injectLang();
  protected readonly displayValue = computed(() => percentText(this.clampedValue(), this.lang()));
}
