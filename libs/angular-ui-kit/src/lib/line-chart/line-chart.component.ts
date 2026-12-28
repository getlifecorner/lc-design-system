import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  computed,
  signal,
} from '@angular/core';
import { chartColor } from '@lifecorner/angular-ui-kit/internal/chart';
import {
  chartDashArray,
  chartDotArray,
  linearPath,
  smoothPath,
  type ChartPoint,
} from '@lifecorner/angular-ui-kit/internal/chart';
import {
  axisName,
  CHART_NAME_DROP,
  CHART_TICK_FONT_PX,
  chartNameStart,
  ChartValueFormatter,
  fillLabel,
  formatChartValue,
  layoutPoints,
  niceScale,
  observeTextSize,
  pointsText,
  readSvgTextFontPx,
  tickBandStart,
  toFinite,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface LineChartSeries {
  label: string;
  /**
   * One value per label. `null` means no value (since 3.43): no point, and the
   * line breaks there. A lone value between two gaps is drawn as a dot, also
   * with `showDots` false. `NaN` and `undefined` are drawn as 0, as before.
   */
  data: (number | null)[];
  color?: string;
  /**
   * Draws the series dashed, in its colour (since 3.43): dashes 3 × and gaps 2
   * × `strokeWidth` (6/4 px at the default 2), in the plot and in the legend
   * swatch. To join a forecast to the actuals, repeat the last actual value at
   * the forecast's first index.
   * @default false
   */
  dashed?: boolean;
  /**
   * Draws the series as round dots, in its colour (since 3.45): each dot
   * `strokeWidth` wide, one every 2 × `strokeWidth`, in the plot and in the
   * legend swatch. A non-colour cue next to solid and `dashed` series (a plan
   * beside actuals and a forecast). Wins over `dashed`.
   * @default false
   */
  dotted?: boolean;
}

/** Where the legend sits (since 3.53): `center` (default) or `start`. */
export type LineChartLegendAlign = 'center' | 'start';

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 400;

let nextClipId = 0;

/**
 * Line chart component for visualizing data trends.
 *
 * Use for a trend the reader reads from axes; a trend without axes is `lc-sparkline`, how an amount changes over time is `lc-area-chart`.
 *
 * With enlarged text (WCAG 1.4.4) a label of the x-axis may be left out where it would touch the next one, and the
 * accessible name gives only the number of points and the range of each series, at every text size: show the data in a table
 * beside the chart as well.
 *
 * Features:
 * - Multiple data series support
 * - Smooth or linear curve interpolation
 * - Optional area fill below lines
 * - Configurable grid on a nice tick scale, axis labels, dots, and legend
 * - Responsive SVG rendering with configurable dimensions
 *
 * @example
 * ```html
 * <lc-line-chart [series]="data" [labels]="months" [smooth]="true" />
 * ```
 */
@Component({
  selector: 'lc-line-chart',
  standalone: true,
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class LineChartComponent {
  private readonly _el = inject(ElementRef);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _containerWidth = signal<number>(0);

  /** The tick label font size in px (since 3.63): read in the browser, again when the text size changes (since 4.1); 10 before. */
  private readonly _tickFontPx = signal<number>(CHART_TICK_FONT_PX);

  constructor() {
    afterNextRender(() => {
      const obs = new ResizeObserver(([entry]) => {
        this._containerWidth.set(entry.contentRect.width);
      });
      obs.observe(this._el.nativeElement);
      this._destroyRef.onDestroy(() => obs.disconnect());
      const readTextSize = () => this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-line-chart__y-label'));
      readTextSize();
      this._destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
    });
  }

  /** One or more data series. */
  series = input.required<LineChartSeries[]>();

  /**
   * X-axis labels. With enlarged text only every second, third, … label is drawn where they
   * would touch (since 4.1); the accessible name doesn't give them, so show the data in a table
   * beside the chart as well.
   * @default []
   */
  labels = input<string[]>([]);

  /**
   * Intrinsic chart width in pixels. The chart fills its container (the SVG is
   * `width="100%"` and its viewBox follows the measured container width);
   * `width` is the viewBox width until the container has been measured and,
   * when set, the host's `max-width`, so the chart never grows past it. Leave
   * unset for a fully fluid chart. The left band follows the widest formatted
   * tick (since 3.63): a tick label never leaves the chart box; the plot
   * shrinks instead.
   * @default undefined
   */
  width = input<number | undefined>(undefined);

  /**
   * Chart height in pixels.
   * @default 200
   */
  height = input<number>(200);

  /**
   * Stroke width for lines.
   * @default 2
   */
  strokeWidth = input<number>(2);

  /**
   * Show a dot at every data point. Without it each series still marks its last
   * point, with a ring (4.0).
   * @default false
   */
  showDots = input<boolean>(false);

  /**
   * Show grid lines.
   * @default true
   */
  showGrid = input<boolean>(true);

  /**
   * Show X-axis labels.
   * @default true
   */
  showXLabels = input<boolean>(true);

  /**
   * Show Y-axis labels.
   * @default true
   */
  showYLabels = input<boolean>(true);

  /**
   * Show area fill under lines: a light wash, which several series share.
   * @default false
   */
  filled = input<boolean>(false);

  /**
   * Shows a legend below the chart, for a chart with several series.
   * @default false
   */
  showLegend = input<boolean>(false);

  /**
   * Where the legend sits (since 3.53): `center` (as before) or `start`, at the
   * chart's start edge (the left, the right in RTL), wrapping from there.
   * Order, colours and markers stay.
   * @default 'center'
   */
  readonly legendAlign = input<LineChartLegendAlign>('center');

  /**
   * Use smooth curves.
   * @default true
   */
  smooth = input<boolean>(true);

  /**
   * Force a minimum Y value (e.g. 0 for cost charts to avoid negative baseline).
   * @default null
   */
  yMin = input<number | null>(null);

  /**
   * Formats Y-axis tick labels. Defaults to a float-safe `String(value)`. The
   * left band follows the widest formatted tick (since 3.63): a tick label
   * never leaves the chart box; the plot shrinks instead.
   * @default float-safe `String(value)`
   */
  formatValue = input<ChartValueFormatter>(formatChartValue);

  /**
   * Accessible name of the chart. Defaults to a generated summary naming each
   * series with its point count and value range, not the single points.
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Liniendiagramm“. An empty
   * string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Line chart'
   */
  readonly chartLabel = input('Line chart');

  /**
   * Words for a chart, or a series, without data in the generated name (since 4.1); German
   * „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');

  /**
   * Name of a series without `label` in the generated name (since 4.1); `{n}` is its position
   * from 1. German „Reihe {n}“.
   * @default 'Series {n}'
   */
  readonly unnamedSeriesLabel = input('Series {n}');

  /**
   * Number of points in the generated name (since 4.1). A function, because the word changes
   * with the number; German „1 Punkt“, „12 Punkte“.
   * @default (count) => count === 1 ? '1 point' : `${count} points`
   */
  readonly pointsLabel = input<(count: number) => string>(pointsText);

  /**
   * Lowest and highest value in the generated name (since 4.1); German „{min} bis {max}“.
   * @default '{min} to {max}'
   */
  readonly rangeLabel = input('{min} to {max}');

  /**
   * Words after the number of points without a value in the generated name ("3 points, 2 with
   * no value"), since 4.1; German „ohne Wert“.
   * @default 'with no value'
   */
  readonly noValueLabel = input('with no value');

  private readonly PL = 40;
  private readonly PR = 10;
  private readonly PT = 10;
  private readonly PB = 30;

  protected readonly effectiveWidth = computed(
    () => this._containerWidth() || this.width() || DEFAULT_WIDTH
  );

  protected readonly viewBox = computed(
    () => `0 0 ${this.effectiveWidth()} ${this.height()}`
  );

  /** `null` stays a gap (since 3.43); every other value is coerced as before. */
  private readonly cleanSeries = computed(() =>
    (this.series() ?? []).map((ser) => ({
      ...ser,
      data: (ser.data ?? []).map((v) => (v === null ? null : toFinite(v))),
    }))
  );

  /** The values the scale and the summary read: gaps left out. */
  protected readonly allValues = computed(() =>
    this.cleanSeries().flatMap((ser) => ser.data.filter((v): v is number => v !== null))
  );

  protected readonly minValue = computed(() => {
    const dataMin = this.allValues().length ? Math.min(...this.allValues()) : 0;
    const forced = this.yMin();
    return forced !== null ? Math.min(forced, dataMin) : dataMin;
  });

  protected readonly maxValue = computed(() =>
    this.allValues().length ? Math.max(...this.allValues()) : 0
  );

  /** Y scale with nice tick bounds; the plot edges sit on the outermost ticks. */
  protected readonly scale = computed(() => niceScale(this.minValue(), this.maxValue(), 4));

  protected readonly maxDataLength = computed(() =>
    Math.max(...this.cleanSeries().map((s) => s.data.length), 0)
  );

  /** The formatted y ticks drawn left of the plot (none with `showGrid` or `showYLabels` off). */
  private readonly tickLabels = computed(() => {
    if (!this.showGrid() || !this.showYLabels()) return [];
    const fmt = this.formatValue();
    return this.scale().ticks.map((tick) => fmt(tick));
  });

  /** How much larger than 10 px the tick labels are drawn, in px (since 4.1): 0 at 100 % text. */
  private readonly textGrowth = computed(() => Math.max(0, this._tickFontPx() - CHART_TICK_FONT_PX));

  /**
   * The side bands and the X-axis labels: the left band holds the widest y tick plus its 6 px
   * gap, at least 40 (since 3.63). With enlarged text (since 4.1) both bands also hold the half
   * of their label, and labels that would touch are drawn in steps.
   */
  private readonly axisNames = computed(() => {
    const names = this.showXLabels() ? this.labels() : [];
    const px = this._tickFontPx();
    const bands = { left: tickBandStart(this.tickLabels(), this.PL, px), right: this.PR };
    if (!this.textGrowth()) return { ...bands, names, nameStep: 1 };
    return layoutPoints({ width: this.effectiveWidth(), names, namePx: px, ...bands });
  });

  protected readonly plotArea = computed(() => {
    const { left, right } = this.axisNames();
    return {
      x: left,
      y: this.PT,
      w: this.effectiveWidth() - left - right,
      h: this.height() - this.PT - this.PB,
    };
  });

  private valueToY(value: number): number {
    const { min, max } = this.scale();
    const pa = this.plotArea();
    return pa.y + pa.h - ((value - min) / (max - min || 1)) * pa.h;
  }

  protected readonly gridLines = computed(() => {
    if (!this.showGrid()) return [];
    const fmt = this.formatValue();
    return this.scale().ticks.map((tick) => ({ y: this.valueToY(tick), label: fmt(tick) }));
  });

  protected readonly xLabels = computed(() => {
    const { names, nameStep } = this.axisNames();
    const pa = this.plotArea();
    const y = this.height() - this.PB + 16 + CHART_NAME_DROP * this.textGrowth();
    const labels = this.labels();
    return names.flatMap((drawn, i) => {
      const name = i % nameStep ? null : axisName(drawn, labels[i]);
      return name ? [{ x: pa.x + (names.length > 1 ? (i / (names.length - 1)) * pa.w : pa.w / 2), y, ...name }] : [];
    });
  });

  /** Opacity of the areas under the lines; shared, so several over each other don't mix to grey. */
  protected readonly areaOpacity = computed(() => 0.14 / Math.max(1, this.cleanSeries().length));

  protected readonly renderedSeries = computed(() => {
    const pa = this.plotArea();

    const build = this.smooth() ? smoothPath : linearPath;
    const bottomY = pa.y + pa.h;

    return this.cleanSeries().map((ser, si) => {
      const color = ser.color || chartColor(si);
      const n = ser.data.length;
      // A `null` ends a segment (since 3.43); without one the series is one segment.
      const segments: ChartPoint[][] = [];
      let current: ChartPoint[] = [];
      ser.data.forEach((v, i) => {
        if (v === null) {
          if (current.length) segments.push(current);
          current = [];
          return;
        }
        current.push({
          x: pa.x + (n > 1 ? (i / (n - 1)) * pa.w : pa.w / 2),
          y: this.valueToY(v),
        });
      });
      if (current.length) segments.push(current);

      const paths = segments.map((points) => ({ points, d: build(points) }));
      const pathD = paths.map((p) => p.d).filter(Boolean).join(' ');

      let areaD = '';
      if (this.filled() && pathD) {
        areaD = paths
          .filter((p) => p.d)
          .map(({ points, d }) => {
            const lastX = points[points.length - 1].x;
            const firstX = points[0].x;
            return `${d} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
          })
          .join(' ');
      }

      // A lone value next to a gap has no segment to draw, so it is a dot.
      const hasGap = ser.data.includes(null);
      // Without `showDots` the series marks its last point, and a lone value next to a gap.
      const lone = hasGap ? segments.filter((s) => s.length === 1).flat() : [];
      const lastSegment = segments[segments.length - 1] ?? [];
      const end = lastSegment[lastSegment.length - 1];
      const points = this.showDots()
        ? segments.flat()
        : [...lone, ...(end && !lone.includes(end) ? [end] : [])];

      return {
        label: ser.label,
        color,
        pathD,
        areaD,
        points,
        dashed: !ser.dotted && !!ser.dashed,
        dotted: !!ser.dotted,
        dashArray: ser.dotted
          ? chartDotArray(this.strokeWidth())
          : ser.dashed
            ? chartDashArray(this.strokeWidth())
            : null,
      };
    });
  });

  protected readonly axisLine = computed(() => {
    const pa = this.plotArea();
    return {
      vx1: pa.x, vy1: pa.y,
      vx2: pa.x, vy2: pa.y + pa.h,
      hx1: pa.x, hy1: pa.y + pa.h,
      hx2: pa.x + pa.w, hy2: pa.y + pa.h,
    };
  });

  protected readonly legendItems = computed(() => {
    if (!this.showLegend()) return [];
    return this.renderedSeries().map((s) => ({
      label: s.label,
      color: s.color,
      dashed: s.dashed,
      dotted: s.dotted,
      // Since 3.45: a patterned swatch takes its colour as `color` (the pattern's
      // currentColor).
      patterned: s.dashed || s.dotted,
    }));
  });

  private readonly _clipId = `lc-chart-clip-${++nextClipId}`;
  protected readonly clipId = () => this._clipId;

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const series = this.cleanSeries();
    const start = chartNameStart(this.chartLabel());
    if (!series.length) return `${start}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const points = this.pointsLabel();
    const parts = series.map((s, i) => {
      const name = s.label || fillLabel(this.unnamedSeriesLabel(), { n: i + 1 });
      if (!s.data.length) return `${name} (${this.emptyMessage()})`;
      const values = s.data.filter((v): v is number => v !== null);
      const total = s.data.length;
      const n = values.length;
      const k = total - n;
      // Since 3.43: gaps are named and left out of the range.
      if (!n) return `${name} (${points(total)} ${this.noValueLabel()})`;
      const gaps = k ? `, ${k} ${this.noValueLabel()}` : '';
      const range = fillLabel(this.rangeLabel(), { min: fmt(Math.min(...values)), max: fmt(Math.max(...values)) });
      return `${name} (${points(n)}${gaps}, ${range})`;
    });
    return `${start}${parts.join(', ')}`;
  });
}
