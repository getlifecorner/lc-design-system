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
import { linearPath, smoothPath } from '@lifecorner/angular-ui-kit/internal/chart';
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

export interface AreaChartSeries {
  label: string;
  data: number[];
  color?: string;
}

/** Where the legend stands: in the middle, or at the edge where the text of a card starts. */
export type AreaChartLegendAlign = 'center' | 'start';

/** Opacity of the area under a line; several areas over each other share it. */
const WASH = 0.14;

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 400;

/**
 * Area chart component for visualizing trends over time.
 *
 * Use for how an amount changes over time, stacked or not; how categories make up a total is `lc-stacked-bar-chart`.
 *
 * With enlarged text (WCAG 1.4.4) a label of the x-axis may be left out where it would touch the next one, and the
 * accessible name gives only the number of points and the range of each series, at every text size: show the data in a table
 * beside the chart as well.
 *
 * Features:
 * - Multiple data series with stacking support
 * - Smooth or linear curve interpolation
 * - Areas that suit the chart: a light wash, and clear colours when they are stacked
 * - Optional grid on a nice tick scale, axis labels, dots, and legend
 * - Responsive SVG rendering with configurable dimensions
 *
 * @example
 * ```html
 * <lc-area-chart [series]="data" [labels]="months" [showLegend]="true" />
 * ```
 */
@Component({
  selector: 'lc-area-chart',
  standalone: true,
  templateUrl: './area-chart.component.html',
  styleUrls: ['./area-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class AreaChartComponent {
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
      const readTextSize = () => this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-area-chart__axis-label'));
      readTextSize();
      this._destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
    });
  }

  /**
   * Series to draw, each with its own colour (the palette when none is set).
   */
  series = input.required<AreaChartSeries[]>();
  /**
   * X-axis labels, one per data point of the series. With enlarged text only every second,
   * third, … label is drawn where they would touch (since 4.1); the accessible name doesn't
   * give them, so show the data in a table beside the chart as well.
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
   * Height of the chart in pixels.
   * @default 200
   */
  height = input<number>(200);
  /**
   * Width of the series lines in pixels.
   * @default 2
   */
  strokeWidth = input<number>(2);
  /**
   * Draw a dot on each data point.
   * @default false
   */
  showDots = input<boolean>(false);
  /**
   * Show the horizontal grid lines.
   * @default true
   */
  showGrid = input<boolean>(true);
  /**
   * Show the X-axis labels.
   * @default true
   */
  showXLabels = input<boolean>(true);
  /**
   * Show the Y-axis tick labels.
   * @default true
   */
  showYLabels = input<boolean>(true);
  /**
   * Shows a legend below the chart, for a chart with several series.
   * @default false
   */
  showLegend = input<boolean>(false);
  /**
   * Alignment of the legend (since 4.0): `center` below the chart, or `start` at the edge
   * where the text of a card starts.
   * @default 'center'
   */
  readonly legendAlign = input<AreaChartLegendAlign>('center');
  /**
   * Draw the lines as smooth curves instead of straight segments.
   * @default true
   */
  smooth = input<boolean>(true);
  /**
   * Opacity of the areas (0–1). Without it the chart chooses (since 4.0): a light wash, 0.14 for
   * one series and shared by several, so areas over each other don't mix to grey; stacked areas get a clear
   * tint, 0.4 on a light ground and 0.85 on a dark one, where a thin tint turns brown.
   * @default chosen by the chart
   */
  fillOpacity = input<number | undefined>(undefined);
  /**
   * Stack areas on top of each other.
   * @default false
   */
  stacked = input<boolean>(false);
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
   * The words the generated name starts with (since 4.1); German „Flächendiagramm“ or
   * „Gestapeltes Flächendiagramm“. An empty string leaves them and the colon out. Not used with
   * `ariaLabel`.
   * @default 'Area chart', with `stacked` 'Stacked area chart'
   */
  readonly chartLabel = input<string | undefined>(undefined);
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

  private readonly PL = 40;
  private readonly PR = 10;
  private readonly PT = 10;
  private readonly PB = 30;

  protected readonly effectiveWidth = computed(
    () => this._containerWidth() || this.width() || DEFAULT_WIDTH
  );

  protected readonly viewBox = computed(() => `0 0 ${this.effectiveWidth()} ${this.height()}`);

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

  private readonly cleanSeries = computed(() =>
    (this.series() ?? []).map((ser) => ({
      ...ser,
      data: (ser.data ?? []).map((v) => toFinite(v)),
    }))
  );

  protected readonly computedSeries = computed(() => {
    const allSeries = this.cleanSeries();
    if (!allSeries.length) return [];

    if (this.stacked()) {
      const maxLen = Math.max(...allSeries.map(s => s.data.length));
      const stackedData: number[][] = [];
      const cumulative = new Array(maxLen).fill(0);

      for (const ser of allSeries) {
        const row = ser.data.map((v, i) => {
          cumulative[i] = (cumulative[i] || 0) + v;
          return cumulative[i];
        });
        stackedData.push(row);
      }
      return allSeries.map((ser, i) => ({
        ...ser,
        computedData: stackedData[i],
        prevData: i > 0 ? stackedData[i - 1] : null,
      }));
    }

    return allSeries.map(ser => ({
      ...ser,
      computedData: ser.data,
      prevData: null as number[] | null,
    }));
  });

  /** Opacity of the areas; null: a stacked chart's tint, which the stylesheet sets by theme. */
  protected readonly areaOpacity = computed(
    () => this.fillOpacity() ?? (this.stacked() ? null : WASH / Math.max(1, this.cleanSeries().length))
  );

  protected readonly minValue = computed(() => {
    if (this.stacked()) return 0;
    const all = this.cleanSeries().flatMap(s => s.data);
    return all.length ? Math.min(...all, 0) : 0;
  });

  protected readonly maxValue = computed(() => {
    // Every series may be empty ([{ data: [] }]) — Math.max() of nothing is -Infinity.
    const all = this.computedSeries().flatMap(s => s.computedData);
    return all.length ? Math.max(...all) : 0;
  });

  /** Y scale with nice tick bounds; the plot edges sit on the outermost ticks. */
  protected readonly scale = computed(() => niceScale(this.minValue(), this.maxValue(), 4));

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

  protected readonly xLabelItems = computed(() => {
    const { names, nameStep } = this.axisNames();
    const pa = this.plotArea();
    const y = this.height() - this.PB + 16 + CHART_NAME_DROP * this.textGrowth();
    const labels = this.labels();
    return names.flatMap((drawn, i) => {
      const name = i % nameStep ? null : axisName(drawn, labels[i]);
      return name ? [{ x: pa.x + (names.length > 1 ? (i / (names.length - 1)) * pa.w : pa.w / 2), y, ...name }] : [];
    });
  });

  private toPoints(data: number[]) {
    const pa = this.plotArea();
    return data.map((v, i) => ({
      x: pa.x + (data.length > 1 ? (i / (data.length - 1)) * pa.w : pa.w / 2),
      y: this.valueToY(v),
    }));
  }

  protected readonly renderedSeries = computed(() => {
    const cs = this.computedSeries();
    const pa = this.plotArea();
    const bottomY = pa.y + pa.h;
    const path = this.smooth() ? smoothPath : linearPath;

    return cs.map((ser, si) => {
      const color = ser.color || chartColor(si);
      const points = this.toPoints(ser.computedData);
      const lineD = path(points);

      let areaD = '';
      if (lineD) {
        // The lower edge is the line of the area below, so the two neither overlap nor gape.
        const lowerD = ser.prevData ? path(this.toPoints(ser.prevData).reverse()) : '';
        if (lowerD) {
          areaD = `${lineD} L${lowerD.slice(1)} Z`;
        } else {
          const lastX = points[points.length - 1].x;
          const firstX = points[0].x;
          areaD = `${lineD} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
        }
      }

      return {
        label: ser.label,
        color,
        lineD,
        areaD,
        points: this.showDots() ? points : points.slice(-1),
      };
    });
  });

  protected readonly axisLine = computed(() => {
    const pa = this.plotArea();
    return {
      vx1: pa.x, vy1: pa.y, vx2: pa.x, vy2: pa.y + pa.h,
      hx1: pa.x, hy1: pa.y + pa.h, hx2: pa.x + pa.w, hy2: pa.y + pa.h,
    };
  });

  protected readonly legendItems = computed(() => {
    if (!this.showLegend()) return [];
    return this.renderedSeries().map(s => ({ label: s.label, color: s.color }));
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const series = this.cleanSeries();
    const word = this.chartLabel();
    if (!series.length) return `${chartNameStart(word ?? 'Area chart')}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const parts = series.map((s, i) => {
      const name = s.label || fillLabel(this.unnamedSeriesLabel(), { n: i + 1 });
      if (!s.data.length) return `${name} (${this.emptyMessage()})`;
      const range = fillLabel(this.rangeLabel(), { min: fmt(Math.min(...s.data)), max: fmt(Math.max(...s.data)) });
      return `${name} (${this.pointsLabel()(s.data.length)}, ${range})`;
    });
    return `${chartNameStart(word ?? (this.stacked() ? 'Stacked area chart' : 'Area chart'))}${parts.join(', ')}`;
  });
}
