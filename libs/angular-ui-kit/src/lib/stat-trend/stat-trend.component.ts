import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SparklineComponent, SparklineTone } from '@lifecorner/angular-ui-kit/sparkline';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { ChartValueFormatter, fillLabel, formatChartValue, toFinite } from '@lifecorner/angular-ui-kit/internal/chart';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

export type StatTrendDirection = 'up' | 'down' | 'neutral';

/** Whether a change is good (`success`) or bad (`danger`) for the reader, independent of its direction. */
export type StatTrendTone = Extract<Tone, 'success' | 'danger' | 'neutral'>;

/** Where the header `icon` sits (since 3.52): at the end of the header, or right after the label. */
export type StatTrendIconPosition = 'end' | 'after-label';

/** Look of the header `icon` of `lc-stat-trend` (since 4.1). */
export type StatTrendIconVariant = 'tile' | 'plain';

/**
 * Words of the screen-reader text that `lc-stat-trend` adds to the change when
 * `tone` is set (", up, unfavourable"). Override single keys via `labels`.
 */
export interface StatTrendLabels {
  /** Direction up. EN "up", DE "gestiegen". */
  up: string;
  /** Direction down. EN "down", DE "gesunken". */
  down: string;
  /** Direction neutral. EN "unchanged", DE "unverändert". */
  unchanged: string;
  /** Tone success. EN "favourable", DE "günstig". */
  success: string;
  /** Tone danger. EN "unfavourable", DE "ungünstig". */
  danger: string;
  /** Tone neutral. EN "neutral", DE "neutral". */
  neutral: string;
}

const DEFAULT_LABELS: StatTrendLabels = {
  up: 'up',
  down: 'down',
  unchanged: 'unchanged',
  success: 'favourable',
  danger: 'unfavourable',
  neutral: 'neutral',
};

/**
 * Stat trend component for displaying KPI values with change indicators.
 *
 * Use for each figure of a grid with a change, for pages with more than four
 * figures; the one main number of a page is `lc-summary-band`.
 *
 * Features:
 * - Value display with label and optional icon
 * - Change percentage with auto-detected trend direction (up/down/neutral)
 * - Color-coded trend indicator (green for up, red for down), or by `tone`
 *   when a rise is bad (costs) or a fall is good (churn)
 * - Optional embedded sparkline chart
 * - A tone for the sparkline (`sparklineTone`)
 * - `iconVariant="plain"` shows the header icon without its tile, for a row of
 *   figures (since 4.1)
 *
 * With `tone` set, the arrow is hidden from screen readers and a visually
 * hidden text names the direction and what it means ("+3.1 %, up, unfavourable"),
 * so the meaning never rests on colour alone. Translate it with `labels`.
 *
 * Header arrangement (since 3.52): `fullWidth` lets the tile fill its
 * container, `iconPosition="after-label"` puts the icon right after the label,
 * and the `[stat-trend-end]` slot takes one element (a state `lc-badge`) at the
 * end of the header, vertically centred on the label row. The order is always
 * label, icon, slot. When the row is too narrow, the slot moves to a second
 * header row at the start. The slot renders only with a `label` or `icon` (the
 * header needs one). Start the slot's text with a space (`&ngsp;` or the text
 * on its own line), also inside an `lc-badge`, so it stays a separate word next
 * to the label (axe's WCAG 2.5.3 check joins them without one).
 *
 * From 125 % text size the change moves under the value where both don't fit
 * (since 3.60.1).
 *
 * @example
 * ```html
 * <lc-stat-trend label="Revenue" value="$42,350" change="+12.5%" [sparklineData]="data" />
 * <lc-stat-trend label="Costs" value="€48.2m" change="+3.1%" tone="danger" />
 * <lc-stat-trend label="Open measures" value="27" icon="info-circle" iconPosition="after-label" fullWidth>
 * <lc-badge stat-trend-end tone="warning" [rounded]="true">&ngsp;Partly done</lc-badge>
 * </lc-stat-trend>
 * ```
 */
@Component({
  selector: 'lc-stat-trend',
  standalone: true,
  imports: [SparklineComponent, IconComponent, NgTemplateOutlet],
  templateUrl: './stat-trend.component.html',
  styleUrls: ['./stat-trend.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.lc-stat-trend--full-width]': 'fullWidth()',
    '[class.lc-stat-trend--icon-after-label]': "iconPosition() === 'after-label'",
    '[class.lc-stat-trend--icon-plain]': "iconVariant() === 'plain'",
  },
})
export class StatTrendComponent {
  /**
   * Main KPI label.
   * @default ''
   */
  label = input<string>('');

  /** Main KPI value to display. */
  value = input.required<string>();

  /**
   * Change value text, e.g. "+12%" or "-3.5%".
   * @default ''
   */
  change = input<string>('');

  /**
   * Trend direction for color coding. Auto-detected from change if not set.
   * @default undefined
   */
  direction = input<StatTrendDirection | undefined>(undefined);

  /**
   * Whether the change is good or bad, independent of its direction (a rise in
   * costs is bad). Colours the change and the default sparkline; the arrow
   * keeps the direction. Unset: derived from the direction.
   * @default undefined
   */
  tone = input<StatTrendTone | undefined>(undefined);

  /**
   * Words of the screen-reader text added to the change when `tone` is set.
   * Missing keys fall back to the English defaults (up, down, unchanged,
   * favourable, unfavourable, neutral).
   * @default {}
   */
  labels = input<Partial<StatTrendLabels>>({});

  /**
   * Sparkline data points. If empty, no sparkline is shown.
   * @default []
   */
  sparklineData = input<number[]>([]);

  /**
   * Tone of the sparkline. Unset: it follows `tone`, else the direction.
   * @default undefined
   */
  sparklineTone = input<SparklineTone | undefined>(undefined);

  /**
   * Accessible name and tooltip of the sparkline (since 3.64), for example
   * `Last 6 months: min 2, max 4, last 4`. Empty: the generated summary, see
   * `sparklineSummaryLabel`.
   * @default ''
   */
  sparklineAriaLabel = input<string>('');

  /**
   * Generated name and tooltip of the sparkline (since 4.2). `{n}` is the number
   * of points, `{min}`, `{max}` and `{last}` are values in the form of
   * `sparklineFormatValue`. German „Verlauf: {n} Punkte, min. {min}, max. {max},
   * zuletzt {last}“. Not used with `sparklineAriaLabel`.
   * @default 'Sparkline: {n} points, min {min}, max {max}, last {last}'
   */
  sparklineSummaryLabel = input<string>('Sparkline: {n} points, min {min}, max {max}, last {last}');

  /**
   * Formats the values in the generated name of the sparkline (since 4.2), for
   * example with a decimal comma. Default: float-safe `String(value)`.
   * @default formatChartValue
   */
  sparklineFormatValue = input<ChartValueFormatter>(formatChartValue);

  /**
   * Optional icon name (Tabler icon).
   * @default ''
   */
  icon = input<string>('');

  /**
   * Where the header `icon` sits (since 3.52): `'end'` at the end of the
   * header, before a `[stat-trend-end]` element (as before); `'after-label'` 8
   * px after the label, also in a wide (`fullWidth`) header.
   * @default 'end'
   */
  iconPosition = input<StatTrendIconPosition>('end');

  /**
   * Look of the header `icon` (since 4.1): `'tile'` on a tinted 26 px tile; `'plain'` the glyph alone,
   * as large as the label's text and in its colour, for a row of figures whose values should lead.
   * @default 'tile'
   */
  iconVariant = input<StatTrendIconVariant>('tile');

  /**
   * Whether the tile takes the full width of its container (since 3.52): the
   * host becomes `display: block; inline-size: 100%`, so the header reaches the
   * container's end edge. The value and the change keep their size and start
   * position; the change wraps under the value when both don't fit on one row
   * (since 3.64). The sparkline is as wide as the tile (since 4.0).
   * @default false
   */
  fullWidth = input(false, { transform: booleanAttribute });

  protected readonly resolvedDirection = computed<StatTrendDirection>(() => {
    const dir = this.direction();
    if (dir) return dir;
    const c = this.change();
    if (c.startsWith('+') || c.startsWith('↑')) return 'up';
    if (c.startsWith('-') || c.startsWith('↓')) return 'down';
    return 'neutral';
  });

  protected readonly trendColorClass = computed(() => {
    const tone = this.tone();
    if (tone) return `lc-stat-trend__change--${tone}`;
    const map: Record<StatTrendDirection, string> = {
      up: 'lc-stat-trend__change--up',
      down: 'lc-stat-trend__change--down',
      neutral: 'lc-stat-trend__change--neutral',
    };
    return map[this.resolvedDirection()];
  });

  protected readonly resolvedSparklineTone = computed<SparklineTone>(() => {
    const tone = this.tone() ?? ({ up: 'success', down: 'danger', neutral: 'neutral' } as const)[this.resolvedDirection()];
    return this.sparklineTone() ?? (tone === 'neutral' ? 'info' : tone);
  });

  protected readonly trendIcon = computed(() => {
    const map: Record<StatTrendDirection, string> = {
      up: '↑',
      down: '↓',
      neutral: '→',
    };
    return map[this.resolvedDirection()];
  });

  /** ", up, unfavourable": rendered only when `tone` is set. */
  protected readonly srText = computed(() => {
    const tone = this.tone();
    if (!tone) return '';
    const text: StatTrendLabels = { ...DEFAULT_LABELS, ...this.labels() };
    const dir = this.resolvedDirection();
    const direction = dir === 'neutral' ? text.unchanged : text[dir];
    return `, ${direction}, ${text[tone]}`;
  });

  protected readonly hasSparkline = computed(() => this.sparklineData().length >= 2);

  /** Name and tooltip of the sparkline: the words are filled here, because the sparkline's own have English defaults. */
  protected readonly sparklineName = computed(() => {
    const explicit = this.sparklineAriaLabel();
    if (explicit) return explicit;
    const values = this.sparklineData().map((value) => toFinite(value));
    const format = this.sparklineFormatValue();
    return fillLabel(this.sparklineSummaryLabel(), {
      n: values.length,
      min: format(Math.min(...values)),
      max: format(Math.max(...values)),
      last: format(values[values.length - 1]),
    });
  });
}
