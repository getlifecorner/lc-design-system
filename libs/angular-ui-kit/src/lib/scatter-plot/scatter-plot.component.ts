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
  chartNameStart,
  ChartValueFormatter,
  estimateTextWidth,
  fillLabel,
  formatChartValue,
  niceScale,
  observeSvgWidth,
  observeTextSize,
  pointsText,
  readSvgTextFontPx,
  shortenToWidth,
  thinTickLabels,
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

/** Where the legend stands: in the middle, or at the edge where the text of a card starts. */
export type ScatterPlotLegendAlign = 'center' | 'start';

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 400;

/** The tooltip's inline padding and its height at 10 px text. */
const TOOLTIP_PAD_X = 8;
const TOOLTIP_H = 18;

/** A name beside its dot (11 px) against the tick labels (10 px), and its distance to the dot. */
const NAME_SCALE = 1.1;
const NAME_GAP = 4;

/** The least radius of the area that takes the pointer: 24 px across. */
const HIT_RADIUS = 12;

/** A rectangle in the drawing. */
interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const overlap = (a: Box, b: Box) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
const within = (a: Box, b: Box) => a.x1 >= b.x1 && a.x2 <= b.x2 && a.y1 >= b.y1 && a.y2 <= b.y2;

/**
 * Scatter plot for visualizing correlations between two variables. It fills its
 * container (since 4.0) at a fixed `height`.
 *
 * Use for two measures of the same things, one dot each; a count over two categories as a grid is `lc-heatmap`.
 *
 * Features:
 * - Multiple data series with automatic color assignment
 * - Variable dot sizes for bubble-chart style (`size` on data points)
 * - Configurable axis labels (X / Y) and grid on a nice tick scale
 * - Interactive dots: hover/focus tooltip, click and Enter/Space emit `pointClick`
 * - Names beside the dots for a few named points (`showPointLabels`)
 * - Optional legend for multi-series data
 *
 * @example
 * ```html
 * <lc-scatter-plot [series]="data" xAxisLabel="Weight" yAxisLabel="Height" (pointClick)="select($event)" />
 * ```
 */
@Component({
  selector: 'lc-scatter-plot',
  standalone: true,
  templateUrl: './scatter-plot.component.html',
  styleUrls: ['./scatter-plot.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class ScatterPlotComponent {
  private readonly _el = inject(ElementRef);

  /** The tick label font size in px (since 3.63): read in the browser, again when the text size changes (since 4.1); 10 before. */
  private readonly _tickFontPx = signal<number>(CHART_TICK_FONT_PX);

  /** Rendered width of the SVG in px; 0 before it is measured. */
  private readonly _svgWidth = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const readTextSize = () => this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-scatter-plot__label'));
      readTextSize();
      destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
      destroyRef.onDestroy(observeSvgWidth(this._el.nativeElement, (width) => this._svgWidth.set(width)));
    });
  }

  /**
   * The series to draw; each point has an `x` and a `y` value.
   */
  readonly series = input.required<ScatterSeries[]>();
  /**
   * Largest chart width in pixels. The chart fills its container and draws at the
   * width it gets, so its text keeps its size (since 4.0; it was a fixed 400 px
   * before); `width` is the host's `max-width` and the width until the container
   * has been measured. The left band follows the widest formatted y tick
   * (since 3.63): a tick label never leaves the chart box; the plot shrinks
   * instead (the first and last x tick stay inside at both ends).
   * @default undefined (fills its container)
   */
  readonly width = input<number | undefined>(undefined);
  /**
   * Chart height in pixels, at every width (since 4.0).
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
   * Shows a legend below the chart, for a chart with several series.
   * @default false
   */
  readonly showLegend = input(false);
  /**
   * Alignment of the legend (since 4.0): `center` below the chart, or `start` at the edge
   * where the text of a card starts.
   * @default 'center'
   */
  readonly legendAlign = input<ScatterPlotLegendAlign>('center');
  /**
   * Show the point's name and values when it is hovered or focused; the values
   * alone when its name stands beside it (`showPointLabels`).
   * @default true
   */
  readonly showTooltip = input(true);
  /**
   * Write each point's `label` beside its dot (since 4.0): for a few named points,
   * such as projects. The name goes to the right of the dot, else to its left, above
   * or below it: to the first place inside the chart that covers no dot and no other
   * name. A name without such a place is left out; the tooltip and the dot's
   * accessible name still have it.
   * @default false
   */
  readonly showPointLabels = input(false);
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
  /**
   * The words the generated name starts with (since 4.1); German „Streudiagramm“. An empty
   * string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Scatter plot'
   */
  readonly chartLabel = input('Scatter plot');
  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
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
   * How the names of the two axes are joined in the generated name (since 4.1); German „{x} zu
   * {y}“.
   * @default '{x} vs {y}'
   */
  readonly axesLabel = input('{x} vs {y}');

  readonly pointClick = output<{ series: string; point: ScatterPoint }>();

  /** Tooltip: label, backplate centre x / top y and width (SVG units). */
  protected hoveredPoint = signal<{ label: string; sx: number; ty: number; w: number } | null>(null);

  private readonly PL = 48;
  private readonly PR = 16;
  private readonly PT = 16;
  private readonly PB = 36;

  /** The width the plot is drawn in: the measured container (4.0: the chart fills it), else `width`. */
  private readonly effectiveWidth = computed(() => this._svgWidth() || this.width() || DEFAULT_WIDTH);

  protected readonly viewBox = computed(() => `0 0 ${this.effectiveWidth()} ${this.height()}`);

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
    const px = this._tickFontPx();
    const yBand = tickBandStart(y, 0, px);
    const title = yBand && this.yAxisLabel() ? this.TITLE_COLUMN : 0;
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
      w: this.effectiveWidth() - left - right,
      h: this.height() - this.PT - this.PB,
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
    const ticks = this.xScale().ticks;
    // The x ticks stand side by side and must not touch (since 4.0).
    const texts = thinTickLabels(ticks.map((tick) => fmt(tick)), ticks, this.plotArea().w, this._tickFontPx());
    return ticks.map((tick, i) => ({ x: this.toSx(tick), label: texts[i] }));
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
        const r = Math.max(0, toFinite(p.size, dr));
        return {
          cx: this.toSx(p.x),
          cy: this.toSy(p.y),
          r,
          hit: Math.max(r, HIT_RADIUS),
          name: p.label ?? '',
          coords,
          ariaLabel: `${ser.label}: ${p.label ? `${p.label} ${coords}` : coords}`,
          orig: p,
        };
      });
      return { label: ser.label, color, points };
    });
  });

  /**
   * The names beside the dots (since 4.0), each at its first free side: right, left,
   * above, below. Free is a place inside the plot, or in the padding around it,
   * that covers no dot and no name placed before.
   */
  protected readonly pointNames = computed(() => {
    if (!this.showPointLabels()) return [];
    const px = this._tickFontPx() * NAME_SCALE;
    const half = px * 0.7;
    const { x, y, h } = this.plotArea();
    const room: Box = { x1: x, y1: 0, x2: this.effectiveWidth(), y2: y + h };
    const points = this.renderedSeries().flatMap((ser) => ser.points);
    const taken: Box[] = points.map((p) => ({ x1: p.cx - p.r, y1: p.cy - p.r, x2: p.cx + p.r, y2: p.cy + p.r }));
    const names: { point: ScatterPoint; text: string; x: number; y: number; anchor: 'start' | 'end' | 'middle' }[] = [];
    for (const { name, cx, cy, r, orig } of points) {
      if (!name) continue;
      const width = Math.ceil(1.04 * estimateTextWidth(name, px));
      const gap = r + NAME_GAP;
      const box = (x1: number, middle: number): Box => ({ x1, y1: middle - half, x2: x1 + width, y2: middle + half });
      const sides = [
        { anchor: 'start', x: cx + gap, y: cy, box: box(cx + gap, cy) },
        { anchor: 'end', x: cx - gap, y: cy, box: box(cx - gap - width, cy) },
        { anchor: 'middle', x: cx, y: cy - gap - half, box: box(cx - width / 2, cy - gap - half) },
        { anchor: 'middle', x: cx, y: cy + gap + half, box: box(cx - width / 2, cy + gap + half) },
      ] as const;
      const free = sides.find((side) => within(side.box, room) && !taken.some((other) => overlap(other, side.box)));
      if (!free) continue;
      taken.push(free.box);
      names.push({ point: orig, text: name, x: free.x, y: free.y, anchor: free.anchor });
    }
    return names;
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
    const axes = xl || yl ? fillLabel(this.axesLabel(), { x: xl || 'x', y: yl || 'y' }) : '';
    const start = chartNameStart(this.chartLabel(), axes);
    if (!series.length) return `${start}${this.emptyMessage()}`;
    const parts = series.map(
      (s, i) => `${s.label || fillLabel(this.unnamedSeriesLabel(), { n: i + 1 })} ${this.pointsLabel()(s.data.length)}`
    );
    return `${start}${parts.join(', ')}`;
  });

  protected onDotEnter(dot: { cx: number; cy: number; r: number; name: string; coords: string; orig: ScatterPoint }): void {
    if (!this.showTooltip()) return;
    const { cx, cy, r, name, coords, orig } = dot;
    const beside = this.pointNames().some((placed) => placed.point === orig);
    const px = this._tickFontPx();
    const chart = this.effectiveWidth();
    // Size the backplate from the label and keep it inside the SVG: clamped
    // horizontally, flipped below the dot when there is no room above it.
    const label = shortenToWidth(name && !beside ? `${name} ${coords}` : coords, chart - 2 * TOOLTIP_PAD_X, px);
    const w = Math.ceil(1.04 * estimateTextWidth(label, px)) + 2 * TOOLTIP_PAD_X;
    const half = w / 2;
    const sx = Math.max(half, Math.min(cx, chart - half));
    const gap = Math.max(HIT_RADIUS, r + 6);
    const above = cy - gap - this.tooltipH();
    this.hoveredPoint.set({ label, sx, ty: above < 0 ? cy + gap : above, w });
  }

  protected onDotLeave(): void {
    this.hoveredPoint.set(null);
  }

  protected onDotClick(seriesLabel: string, point: ScatterPoint): void {
    this.pointClick.emit({ series: seriesLabel, point });
  }

  protected readonly tooltipH = computed(() => (TOOLTIP_H * this._tickFontPx()) / CHART_TICK_FONT_PX);
}
