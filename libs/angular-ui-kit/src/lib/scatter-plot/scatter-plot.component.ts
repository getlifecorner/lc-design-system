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
  output,
} from '@angular/core';
import { chartColor } from '@lifecorner/angular-ui-kit/internal/chart';
import {
  CHART_TICK_FONT_PX,
  ChartValueFormatter,
  chartTextScale,
  formatChartValue,
  niceScale,
  observeSvgWidth,
  readSvgTextFontPx,
  tickBandEnd,
  tickBandStart,
  toFinite,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
  size?: number;
}

export interface ScatterSeries {
  label: string;
  data: ScatterPoint[];
  color?: string;
}

/** Approximate glyph width of the 10px tooltip font, used to size its backplate. */
const TOOLTIP_CHAR_W = 6;
const TOOLTIP_PAD_X = 8;
const TOOLTIP_H = 18;

@Component({
  selector: 'lc-scatter-plot',
  standalone: true,
  templateUrl: './scatter-plot.component.html',
  styleUrls: ['./scatter-plot.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/**
 * Scatter plot for visualizing correlations between two variables.
 *
 * Features:
 * - Multiple data series with automatic color assignment
 * - Variable dot sizes for bubble-chart style (`size` on data points)
 * - Configurable axis labels (X / Y) and grid on a nice tick scale
 * - Interactive dots: hover/focus tooltip, click and Enter/Space emit `pointClick`
 * - Optional legend for multi-series data
 *
 * @example
 * ```html
 * <lc-scatter-plot [series]="data" xAxisLabel="Weight" yAxisLabel="Height" (pointClick)="select($event)" />
 * ```
 */
export class ScatterPlotComponent {
  private readonly _el = inject(ElementRef);

  /** The tick label font size in px (since 3.63): read once in the browser, 10 before. */
  private readonly _tickFontPx = signal<number>(CHART_TICK_FONT_PX);

  /** Rendered width of the SVG in px; 0 before it is measured. */
  private readonly _svgWidth = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-scatter-plot__label'));
      destroyRef.onDestroy(observeSvgWidth(this._el.nativeElement, (width) => this._svgWidth.set(width)));
    });
  }

  /**
   * The series to draw; each point has an `x` and a `y` value.
   */
  readonly series = input.required<ScatterSeries[]>();
  /**
   * Chart width in pixels. It never grows past it; in a narrower container the
   * chart shrinks to fit (since 3.65), and its text keeps at least 90 % of its size
   * down to about 56 % of the width. The left band follows
   * the widest formatted y tick (since 3.63): a tick label never leaves the
   * chart box; the plot shrinks instead (the first and last x tick stay inside
   * at both ends).
   * @default 400
   */
  readonly width = input(400);
  /**
   * Chart height in pixels. A chart that shrinks to a narrower container keeps
   * its proportions (since 3.65).
   * @default 300
   */
  readonly height = input(300);
  /**
   * Show the grid lines.
   * @default true
   */
  readonly showGrid = input(true);
  /**
   * Show the X-axis tick labels.
   * @default true
   */
  readonly showXLabels = input(true);
  /**
   * Show the Y-axis tick labels.
   * @default true
   */
  readonly showYLabels = input(true);
  /**
   * Show a legend below the chart.
   * @default false
   */
  readonly showLegend = input(false);
  /**
   * Show the point's values when it is hovered or focused.
   * @default true
   */
  readonly showTooltip = input(true);
  /**
   * Radius of each dot in pixels (4.0: 5, a 10 px point with a surface ring).
   * @default 5
   */
  readonly dotRadius = input(5);
  /**
   * Title of the X axis; empty: no title.
   * @default ''
   */
  readonly xAxisLabel = input('');
  /**
   * Title of the y axis, drawn rotated in a 20 px column at the left edge. The
   * left band follows the widest formatted y tick (since 3.63) and keeps this
   * column clear of it.
   * @default ''
   */
  readonly yAxisLabel = input('');
  /**
   * Whether the dots are interactive: keyboard-focusable buttons that show
   * the tooltip on focus and emit `pointClick` on click / Enter / Space. When
   * false the chart is a static image (`role="img"`).
   * @default true
   */
  readonly interactive = input(true);
  /**
   * Formats axis ticks and the default point label. Defaults to a float-safe
   * `String(value)`. The left band follows the widest formatted tick
   * (since 3.63): a tick label never leaves the chart box; the plot shrinks
   * instead.
   * @default float-safe `String(value)`
   */
  readonly formatValue = input<ChartValueFormatter>(formatChartValue);
  /**
   * Accessible name of the chart. Defaults to a generated summary naming the
   * axes and each series with its point count.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  readonly pointClick = output<{ series: string; point: ScatterPoint }>();

  /** Tooltip: label, backplate centre x / top y and width (SVG units). */
  protected hoveredPoint = signal<{ label: string; sx: number; ty: number; w: number } | null>(null);

  private readonly PL = 48;
  private readonly PR = 16;
  private readonly PT = 16;
  private readonly PB = 36;

  /** The width the plot is drawn in: the measured container (4.0: the chart fills it), else `width`. */
  private readonly effectiveWidth = computed(() => this._svgWidth() || this.width());

  protected readonly viewBox = computed(() => `0 0 ${this.effectiveWidth()} ${this.height()}`);

  /** Once measured the plot is drawn at the container's size, so the text is never scaled (4.0). */
  protected readonly textScale = computed(() => chartTextScale(this.effectiveWidth(), this.effectiveWidth()));

  private readonly cleanSeries = computed(() =>
    (this.series() ?? []).map((ser) => ({
      ...ser,
      data: (ser.data ?? []).map((p) => ({ ...p, x: toFinite(p.x), y: toFinite(p.y) })),
    }))
  );

  private readonly allPoints = computed(() => this.cleanSeries().flatMap(s => s.data));

  /** Nice tick scale over the data extent, padded 5% so edge points don't sit on the axis. */
  private extent(values: number[]) {
    if (!values.length) return niceScale(0, 1, 5);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = (max - min) * 0.05 || 0.5;
    const scale = niceScale(min - pad, max + pad, 5);
    // Without negative data the axis does not start below zero (4.0): no empty negative space.
    return min >= 0 && scale.min < 0 ? niceScale(0, max + pad, 5) : scale;
  }

  private readonly xScale = computed(() => this.extent(this.allPoints().map(p => p.x)));
  private readonly yScale = computed(() => this.extent(this.allPoints().map(p => p.y)));

  /** Width of the rotated y axis title's column at the left edge (since 3.63). */
  private readonly TITLE_COLUMN = 20;

  /** The formatted ticks that are drawn (none with `showGrid` or the axis' labels off). */
  private readonly tickLabels = computed(() => {
    const fmt = this.formatValue();
    const grid = this.showGrid();
    return {
      x: grid && this.showXLabels() ? this.xScale().ticks.map((tick) => fmt(tick)) : [],
      y: grid && this.showYLabels() ? this.yScale().ticks.map((tick) => fmt(tick)) : [],
    };
  });

  /**
   * Plot bands (since 3.63): left, the title column (with a `yAxisLabel`) plus
   * the widest y tick and its 6 px gap, and half the first x tick; right, half
   * the last x tick. 48 / 16 for every tick that fits.
   */
  private readonly bands = computed(() => {
    const { x, y } = this.tickLabels();
    const ts = this.textScale();
    const px = this._tickFontPx() * ts;
    const yBand = tickBandStart(y, 0, px);
    const title = yBand && this.yAxisLabel() ? this.TITLE_COLUMN * ts : 0;
    return {
      left: Math.max(this.PL, title + yBand, tickBandEnd(x[0], this.PL, px)),
      right: tickBandEnd(x[x.length - 1], this.PR, px),
    };
  });

  protected readonly plotArea = computed(() => {
    const { left, right } = this.bands();
    return {
      x: left,
      y: this.PT,
      w: this.width() - left - right,
      h: this.height() - this.PT - this.PB * this.textScale(),
    };
  });

  private toSx(x: number): number {
    const { min, max } = this.xScale();
    const pa = this.plotArea();
    return pa.x + ((x - min) / (max - min || 1)) * pa.w;
  }

  private toSy(y: number): number {
    const { min, max } = this.yScale();
    const pa = this.plotArea();
    return pa.y + pa.h - ((y - min) / (max - min || 1)) * pa.h;
  }

  protected readonly gridLinesX = computed(() => {
    if (!this.showGrid()) return [];
    const fmt = this.formatValue();
    return this.xScale().ticks.map((tick) => ({ x: this.toSx(tick), label: fmt(tick) }));
  });

  protected readonly gridLinesY = computed(() => {
    if (!this.showGrid()) return [];
    const fmt = this.formatValue();
    return this.yScale().ticks.map((tick) => ({ y: this.toSy(tick), label: fmt(tick) }));
  });

  protected readonly renderedSeries = computed(() => {
    const dr = this.dotRadius();
    const fmt = this.formatValue();

    return this.cleanSeries().map((ser, si) => {
      const color = ser.color || chartColor(si);
      const points = ser.data.map(p => {
        const coords = `(${fmt(p.x)}, ${fmt(p.y)})`;
        const label = p.label || coords;
        return {
          cx: this.toSx(p.x),
          cy: this.toSy(p.y),
          r: Math.max(0, toFinite(p.size, dr)),
          label,
          ariaLabel: `${ser.label}: ${p.label ? `${p.label} ${coords}` : coords}`,
          orig: p,
        };
      });
      return { label: ser.label, color, points };
    });
  });

  protected readonly legendItems = computed(() => {
    if (!this.showLegend()) return [];
    return this.renderedSeries().map(s => ({ label: s.label, color: s.color }));
  });

  protected readonly axisLine = computed(() => {
    const pa = this.plotArea();
    return {
      vx1: pa.x, vy1: pa.y, vx2: pa.x, vy2: pa.y + pa.h,
      hx1: pa.x, hy1: pa.y + pa.h, hx2: pa.x + pa.w, hy2: pa.y + pa.h,
    };
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const series = this.cleanSeries();
    const xl = this.xAxisLabel();
    const yl = this.yAxisLabel();
    const axes = xl || yl ? ` (${xl || 'x'} vs ${yl || 'y'})` : '';
    if (!series.length) return `Scatter plot${axes}: no data`;
    const parts = series.map((s, i) => {
      const n = s.data.length;
      return `${s.label || `Series ${i + 1}`} ${n} ${n === 1 ? 'point' : 'points'}`;
    });
    return `Scatter plot${axes}: ${parts.join(', ')}`;
  });

  protected onDotEnter(cx: number, cy: number, label: string): void {
    if (!this.showTooltip()) return;
    // Size the backplate from the label and keep it inside the SVG: clamped
    // horizontally, flipped below the dot when there is no room above it.
    const w = label.length * TOOLTIP_CHAR_W * this.textScale() + TOOLTIP_PAD_X * 2;
    const half = w / 2;
    const sx = Math.min(Math.max(cx, half), this.width() - half);
    const above = cy - 12 - this.tooltipH();
    this.hoveredPoint.set({ label, sx, ty: above < 0 ? cy + 12 : above, w });
  }

  protected onDotLeave(): void {
    this.hoveredPoint.set(null);
  }

  protected onDotClick(seriesLabel: string, point: ScatterPoint): void {
    this.pointClick.emit({ series: seriesLabel, point });
  }

  protected readonly tooltipH = computed(() => TOOLTIP_H * this.textScale());
}
