import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import {
  chartNameStart,
  ChartValueFormatter,
  formatChartValue,
  toFinite,
} from '@lifecorner/angular-ui-kit/internal/chart';

/** A step of `lc-funnel-chart`: a name and the number of things that reached it. */
export interface FunnelStep {
  /** The name of the step, shown above its bar. */
  label: string;
  /** The number of things at this step. Negative and missing values count as 0. */
  value: number;
  /** CSS colour of this step's bar. Default: the area colour 1 of the kit. */
  color?: string;
}

/** One rendered row of the funnel. */
interface FunnelRow {
  readonly label: string;
  readonly valueText: string;
  readonly shareText: string;
  /** Width of the bar, as a CSS length, relative to the largest step. */
  readonly width: string | null;
  readonly color: string;
  /** The conversion to the next step, as text; null for the last step or no base. */
  readonly rateText: string | null;
}

/**
 * Funnel chart (4.0): how many things reach each step of a process, one row per
 * step. The name sits above a thick bar on a track, with the number and the share
 * of the first step at the end. Between two rows the rate to the next step is
 * written in small type.
 *
 * Use for steps of one process where each is part of the step before and the rate between steps matters; unrelated names are `lc-bar-list`.
 *
 * - The bars share one scale, from 0 to the largest step.
 * - On phones the name and the figures sit above the bar, so nothing is cut.
 * - The steps form a list; `ariaLabel` replaces the generated summary.
 *
 * @example
 * ```html
 * <lc-funnel-chart [steps]="steps" rateLabel="{rate}% continue" />
 * ```
 */
@Component({
  selector: 'lc-funnel-chart',
  standalone: true,
  templateUrl: './funnel-chart.component.html',
  styleUrl: './funnel-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lc-funnel-chart' },
})
export class FunnelChartComponent {
  /**
   * The steps, from the first (widest) to the last.
   */
  readonly steps = input.required<FunnelStep[]>();

  /**
   * Show the number of each step.
   * @default true
   */
  readonly showValues = input(true);

  /**
   * Show each step's share of the first step, in percent.
   * @default true
   */
  readonly showPercentage = input(true);

  /**
   * Show the rate from one step to the next between two rows.
   * @default true
   */
  readonly showRates = input(true);

  /**
   * The text of a rate. `{rate}` is replaced by the rounded percentage. Set it in
   * the language of the page.
   * @default '{rate}% continue'
   */
  readonly rateLabel = input('{rate}% continue');

  /**
   * Formats the numbers. Defaults to a float-safe `String(value)`.
   * @default formatChartValue
   */
  readonly formatValue = input<ChartValueFormatter>(formatChartValue);

  /**
   * Accessible name of the list of steps. Defaults to a generated summary of every
   * step's name, number and share.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Trichterdiagramm“. An empty
   * string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Funnel chart'
   */
  readonly chartLabel = input('Funnel chart');

  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');

  private readonly lang = injectLang();

  protected readonly rows = computed<readonly FunnelRow[]>(() => {
    const steps = this.steps() ?? [];
    const values = steps.map((step) => Math.max(0, toFinite(step.value)));
    const max = Math.max(0, ...values);
    const first = values[0] ?? 0;
    const format = this.formatValue();
    const rate = this.rateLabel();

    return steps.map((step, i) => {
      const value = values[i];
      const next = values[i + 1];
      const share = first > 0 ? Math.round((value / first) * 100) : 0;
      const ratio = next !== undefined && value > 0 ? Math.round((next / value) * 100) : null;
      return {
        label: step.label,
        valueText: format(value),
        shareText: percentText(share, this.lang()),
        width: max > 0 && value > 0 ? `max(2px, ${((value / max) * 100).toFixed(2)}%)` : null,
        color: step.color || 'var(--lc-area-1)',
        rateText: this.showRates() && ratio !== null ? rate.replace('{rate}', String(ratio)) : null,
      };
    });
  });

  protected readonly summary = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const rows = this.rows();
    const start = chartNameStart(this.chartLabel());
    if (!rows.length) return `${start}${this.emptyMessage()}`;
    return `${start}${rows.map((row) => `${row.label} ${row.valueText} (${row.shareText})`).join(', ')}`;
  });
}
