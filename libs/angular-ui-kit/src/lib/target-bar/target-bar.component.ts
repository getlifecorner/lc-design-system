import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type ChartTone, formatChartValue, joinParts, percentOf } from '@lifecorner/angular-ui-kit/internal/chart';

/**
 * Tone of a part of `lc-target-bar`: `'neutral'`, `'primary'`, `'success'`,
 * `'warning'`, `'danger'` or `'info'`.
 */
export type TargetBarTone = ChartTone;

/** Height of the track: 6, 8 or 12 px (the box: 12, 14 or 20 px). */
export type TargetBarSize = 'sm' | 'md' | 'lg';

/** The number, or `undefined` for a missing one, `NaN` and `Infinity`. */
const given = (value: number | null | undefined): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;

/**
 * Target bar (bullet chart): a value, a forecast and a target on one scale,
 * for example budget, actuals and forecast of a cost centre. Since 3.65.
 *
 * Use for a value, a forecast and a target on one scale; completion from zero to 100 percent is `lc-progress-bar`.
 *
 * Features:
 * - A solid part up to `value` and a lighter, striped part up to `forecast`
 * - A tick at `target`; past it a line under the track, so "over target" is
 *   never told by the tone alone
 * - Numbers beyond `max` end in a chevron, a target beyond it in a triangle
 * - Three sizes, a tone per part, and `inline` in a line of text
 * - Pure SVG with percentages: final in prerendered HTML, no measuring, no motion
 * - Grows from the right in RTL, system colours under `forced-colors: active`
 *
 * It is one image (`role="img"`) whose name lists every number: „Actual 60,
 * Forecast 104, Target 100“. It is not a progress bar: a forecast above its
 * target is no progress. It must never be the only carrier of a number that
 * matters: put that number as text beside it. Bars that are compared, for
 * example in a table column, need the same `max`.
 *
 * @example
 * ```html
 * <lc-target-bar [value]="60" [forecast]="104" [target]="100" />
 * <lc-target-bar [value]="60" [forecast]="104" [target]="100" forecastTone="warning" size="sm" [max]="150" />
 * ```
 */
@Component({
  selector: 'lc-target-bar',
  standalone: true,
  templateUrl: './target-bar.component.html',
  styleUrl: './target-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-target-bar--inline]': 'inline()' },
})
export class TargetBarComponent {
  /**
   * The solid part, for example actuals to date. A negative number draws
   * nothing and stays in the name; `NaN` and `Infinity` count as missing.
   * @default undefined
   */
  value = input<number | undefined>(undefined);

  /**
   * Where the lighter part ends: the expected total, not an addition to
   * `value`. Not above `value`: no lighter part, the name still has both.
   * @default undefined
   */
  forecast = input<number | undefined>(undefined);

  /**
   * The target: the value of the tick on the scale, for example the budget. No tick without it.
   * @default undefined
   */
  target = input<number | undefined>(undefined);

  /**
   * End of the scale, which starts at 0. Unset: the largest number × 1.05. Give
   * bars that are compared the same `max`.
   * @default undefined
   */
  max = input<number | undefined>(undefined);

  /**
   * Tone of the solid part.
   * @default 'primary'
   */
  tone = input<TargetBarTone>('primary');

  /**
   * Tone of the lighter part, for example `'warning'` above target. Unset: `tone`.
   * @default undefined
   */
  forecastTone = input<TargetBarTone | undefined>(undefined);

  /**
   * Height: track 6, 8 or 12 px, box 12, 14 or 20 px.
   * @default 'md'
   */
  size = input<TargetBarSize>('md');

  /**
   * Flows in a line of text, `--lc-target-bar-inline-width` wide (default 5rem),
   * instead of filling its container.
   * @default false
   */
  inline = input<boolean>(false);

  /**
   * Formats the numbers in the accessible name.
   * @default float-safe `String(value)`
   */
  formatValue = input<(value: number) => string>(formatChartValue);

  /**
   * Name of `value` in the text alternative; German „Ist“.
   * @default 'Actual'
   */
  valueLabel = input<string>('Actual');

  /**
   * Name of `forecast` in the text alternative; German „Prognose“.
   * @default 'Forecast'
   */
  forecastLabel = input<string>('Forecast');

  /**
   * Name of `target` in the text alternative; German „Ziel“ or „Budget“.
   * @default 'Target'
   */
  targetLabel = input<string>('Target');

  /**
   * Text alternative without any number; German „Keine Daten“.
   * @default 'No data'
   */
  emptyMessage = input<string>('No data');

  /**
   * Replaces the generated name.
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * Writes the target above its mark: its name (`targetLabel`) and its value, centred
   * on the mark and turned to the inner side at both ends, so it is never cut (4.0).
   * The accessible name already says it, so the text is hidden from assistive
   * technology.
   * @default false
   */
  showTargetLabel = input(false);

  protected readonly name = computed(() => {
    if (this.ariaLabel()) return this.ariaLabel();
    const part = (label: string, value: number | undefined) =>
      given(value) === undefined ? '' : `${label} ${this.formatValue()(value as number)}`.trim();
    const parts = [part(this.valueLabel(), this.value()), part(this.forecastLabel(), this.forecast()), part(this.targetLabel(), this.target())];
    return joinParts(parts) || this.emptyMessage();
  });

  /** The text of the target: its value, formatted; empty without a target. */
  protected readonly targetText = computed(() => {
    const target = given(this.target());
    return target === undefined ? '' : this.formatValue()(target);
  });

  /** Every position of the drawing, in percent of the scale. */
  protected readonly drawing = computed(() => {
    const drawn = (value: number | undefined) => Math.max(0, given(value) ?? 0);
    const value = drawn(this.value());
    const forecast = drawn(this.forecast());
    const target = given(this.target()) === undefined ? null : drawn(this.target());
    const furthest = Math.max(value, forecast);
    const ownMax = given(this.max());
    // All 0: any scale will do, 0 is at its start.
    const max = ownMax !== undefined && ownMax > 0 ? ownMax : Math.max(furthest, target ?? 0) * 1.05 || 1;
    const at = (position: number) => percentOf(position, 0, max);
    const span = (from: number, to: number) => ({ x: at(from), width: percentOf(Math.min(to, max) - from, 0, max) });
    return {
      value: at(value),
      forecast: forecast > value ? { ...span(value, forecast), end: at(forecast) } : null,
      /** The part that leaves the scale gets the chevron. */
      beyond: furthest > max,
      beyondTone: forecast > value ? (this.forecastTone() ?? this.tone()) : this.tone(),
      target: target === null || target > max ? null : { x: at(target), edge: target === 0 ? 'start' : target === max ? 'end' : '', anchor: target <= max * 0.12 ? 'start' : target >= max * 0.88 ? 'end' : 'middle' },
      targetBeyond: target !== null && target > max,
      over: target !== null && furthest > target && target < max ? span(target, furthest) : null,
    };
  });
}
