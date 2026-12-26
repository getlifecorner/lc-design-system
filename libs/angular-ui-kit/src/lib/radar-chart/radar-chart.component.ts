import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  chartNameStart,
  ChartValueFormatter,
  estimateTextWidth,
  fillLabel,
  formatChartValue,
  observeSvgWidth,
  observeTextSize,
  readSvgTextFontPx,
  shortenToWidth,
  toFinite,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface RadarChartSeries {
  label: string;
  /** One value per axis; drawn clamped to [0, max]. */
  data: number[];
  color?: string;
}

/** Where the legend stands: in the middle, or at the edge where the text of a card starts. */
export type RadarChartLegendAlign = 'center' | 'start';

/** The room around the web, for the names above and below it. */
const MARGIN = 30;
/** Distance of a name to the web. */
const LABEL_GAP = 14;
/** The web gives up no more than this for the names beside it: then the names are shortened. */
const MIN_RADIUS = 48;
/** Opacity of the area of a series; several over each other share it. */
const WASH = 0.14;
/** Font size of the names in px (`--lc-font-size-2xs`) until it is read in the browser. */
const LABEL_FONT_PX = 11;

/**
 * Radar chart component for multi-axis data comparison.
 *
 * Use to compare a few things over the same axes; two measures of the same things, one dot each, is `lc-scatter-plot`.
 *
 * Features:
 * - Several series over each other
 * - As many rings as you give it
 * - A name at each axis, with one maximum for all of them
 * - A light wash, which several series share
 * - A legend for several series
 * - The names stay inside the chart (since 4.0): in a narrow container the web gets
 *   smaller first, then a name is shortened; the text keeps its size
 *
 * @example
 * ```html
 * <lc-radar-chart [series]="data" [axes]="categories" [showLegend]="true" />
 * ```
 */
@Component({
  selector: 'lc-radar-chart',
  standalone: true,
  templateUrl: './radar-chart.component.html',
  styleUrls: ['./radar-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadarChartComponent {
  private readonly _el = inject(ElementRef);

  /** Font size of the names in px: read in the browser, again when the text size changes (since 4.1). */
  private readonly _labelFontPx = signal(LABEL_FONT_PX);

  /** Rendered width of the SVG in px; 0 before it is measured. */
  private readonly _svgWidth = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const readTextSize = () => this._labelFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-radar-chart__label', LABEL_FONT_PX));
      readTextSize();
      destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
      destroyRef.onDestroy(observeSvgWidth(this._el.nativeElement, (width) => this._svgWidth.set(width)));
    });
  }

  /**
   * The series to draw: each one a polygon over the axes, with its own colour.
   */
  readonly series = input.required<RadarChartSeries[]>();
  /**
   * The names of the axes, clockwise from the top. An axis without one is "Axis 1",
   * "Axis 2" and so on.
   * @default []
   */
  readonly axes = input<string[]>([]);
  /**
   * The value at the outer ring, for every axis.
   * @default 100
   */
  readonly max = input<number>(100);
  /**
   * Height of the drawing in pixels: the web with 30 px above and below it. The names at
   * the sides stand beside the web, so the drawing is as wide as they need (since 4.0).
   * A narrower container makes the web smaller and leaves the text its size.
   * @default 280
   */
  readonly height = input<number>(280);
  /**
   * Number of rings.
   * @default 4
   */
  readonly rings = input<number>(4);
  /**
   * Show the names of the axes.
   * @default true
   */
  readonly showLabels = input<boolean>(true);
  /**
   * Opacity of the areas (0–1). Without it the chart chooses (since 4.0): a light wash, 0.14 for
   * one series and shared by several, so series over each other don't mix to grey.
   * @default chosen by the chart
   */
  readonly fillOpacity = input<number | undefined>(undefined);
  /**
   * Shows a legend below the chart, for a chart with several series.
   * @default false
   */
  readonly showLegend = input<boolean>(false);
  /**
   * Alignment of the legend (since 4.0): `center` below the chart, or `start` at the edge
   * where the text of a card starts.
   * @default 'center'
   */
  readonly legendAlign = input<RadarChartLegendAlign>('center');
  /**
   * Formats values in the generated accessible summary. Defaults to a float-safe `String(value)`.
   * @default formatChartValue
   */
  readonly formatValue = input<ChartValueFormatter>(formatChartValue);
  /**
   * Accessible name of the chart. Defaults to a generated summary listing each
   * series with its per-axis values.
   * @default ''
   */
  readonly ariaLabel = input<string>('');
  /**
   * The words the generated name starts with (since 4.1); German „Netzdiagramm“. An empty
   * string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Radar chart'
   */
  readonly chartLabel = input('Radar chart');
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
   * Name of an axis without a label, drawn and in the generated name (since 4.1); `{n}` is its
   * position from 1. German „Achse {n}“.
   * @default 'Axis {n}'
   */
  readonly unnamedAxisLabel = input('Axis {n}');

  protected readonly center = computed(() => this.height() / 2);

  /** The names with the direction of their axis and their width; 0 wide when they aren't shown. */
  private readonly axisNames = computed(() => {
    const count = this.axisCount();
    const names = this.axes() ?? [];
    const px = this._labelFontPx();
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const cos = Math.cos(angle);
      const label = names[i] || fillLabel(this.unnamedAxisLabel(), { n: i + 1 });
      const width = this.showLabels() ? Math.ceil(1.04 * estimateTextWidth(label, px)) : 0;
      return { label, cos, sin: Math.sin(angle), middle: Math.abs(cos) < 0.01, width };
    });
  });

  private readonly fullRadius = computed(() => Math.max(0, this.height() / 2 - MARGIN));

  /** The width that the full web and all names need. It doesn't depend on the measured width. */
  protected readonly wantedWidth = computed(() => {
    const reach = this.fullRadius() + LABEL_GAP;
    const sides = this.axisNames().map(({ cos, middle, width }) => {
      if (!width) return 0;
      return middle ? width / 2 : reach * Math.abs(cos) + width;
    });
    return 2 * Math.ceil(Math.max(this.height() / 2, ...sides));
  });

  private readonly drawnWidth = computed(() => Math.min(this.wantedWidth(), this._svgWidth() || this.wantedWidth()));

  /** The radius of the web: the full one, or what the names beside it leave. */
  protected readonly radius = computed(() => {
    const full = this.fullRadius();
    const half = this.drawnWidth() / 2;
    let radius = Math.min(full, half - MARGIN);
    for (const { cos, middle, width } of this.axisNames()) {
      if (width && !middle) radius = Math.min(radius, (half - width) / Math.abs(cos) - LABEL_GAP);
    }
    return Math.max(Math.min(MIN_RADIUS, full), radius);
  });

  /** The box of the drawing around the centre of the web. */
  protected readonly viewBox = computed(() => {
    const center = this.center();
    const width = this.drawnWidth();
    const height = 2 * (this.radius() + MARGIN);
    return `${center - width / 2} ${center - height / 2} ${width} ${height}`;
  });

  private readonly cleanSeries = computed(() =>
    (this.series() ?? []).map((ser) => ({
      ...ser,
      data: (ser.data ?? []).map((v) => toFinite(v)),
    }))
  );

  protected readonly axisCount = computed(() => {
    const s = this.cleanSeries();
    return s.length ? Math.max(...s.map(ser => ser.data.length)) : 0;
  });

  protected readonly gridRings = computed(() => {
    const n = this.rings();
    const r = this.radius();
    const cx = this.center();
    const cy = this.center();
    const ac = this.axisCount();
    if (!ac) return [];

    return Array.from({ length: n }, (_, ri) => {
      const ringR = ((ri + 1) / n) * r;
      const points = Array.from({ length: ac }, (_, ai) => {
        const angle = (ai / ac) * Math.PI * 2 - Math.PI / 2;
        return `${cx + ringR * Math.cos(angle)},${cy + ringR * Math.sin(angle)}`;
      });
      return points.join(' ');
    });
  });

  protected readonly axisLines = computed(() => {
    const ac = this.axisCount();
    const cx = this.center();
    const cy = this.center();
    const r = this.radius();
    if (!ac) return [];

    return Array.from({ length: ac }, (_, i) => {
      const angle = (i / ac) * Math.PI * 2 - Math.PI / 2;
      return {
        x2: cx + r * Math.cos(angle),
        y2: cy + r * Math.sin(angle),
      };
    });
  });

  protected readonly labelItems = computed(() => {
    if (!this.showLabels()) return [];
    const center = this.center();
    const reach = this.radius() + LABEL_GAP;
    const half = this.drawnWidth() / 2;
    const px = this._labelFontPx();

    return this.axisNames().map(({ label, cos, sin, middle }) => ({
      x: center + reach * cos,
      y: center + reach * sin,
      // One pixel over: the widths above are rounded up.
      label: shortenToWidth(label, (middle ? 2 * half : half - reach * Math.abs(cos)) + 1, px),
      anchor: middle ? 'middle' : cos > 0 ? 'start' : 'end',
    }));
  });

  protected readonly areaOpacity = computed(() => this.fillOpacity() ?? WASH / Math.max(1, this.cleanSeries().length));

  protected readonly seriesPolygons = computed(() => {
    const allSeries = this.cleanSeries();
    const cx = this.center();
    const cy = this.center();
    const r = this.radius();
    const m = toFinite(this.max()) || 1;
    const ac = this.axisCount();
    if (!ac) return [];

    return allSeries.map((ser, si) => {
      const vertices = ser.data.map((v, i) => {
        const angle = (i / ac) * Math.PI * 2 - Math.PI / 2;
        const vr = (Math.min(Math.max(v, 0), m) / m) * r;
        return { x: cx + vr * Math.cos(angle), y: cy + vr * Math.sin(angle) };
      });
      const points = vertices.map((p) => `${p.x},${p.y}`);
      // Seven series colours in the order of the area colours 1 to 6, then the grey 0 (4.0).
      return { points: points.join(' '), vertices, colorIndex: si % 7, customColor: ser.color || null, label: ser.label };
    });
  });

  protected readonly legendItems = computed(() => {
    if (!this.showLegend()) return [];
    return this.seriesPolygons().map(s => ({ label: s.label, colorIndex: s.colorIndex, customColor: s.customColor }));
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const series = this.cleanSeries();
    const start = chartNameStart(this.chartLabel());
    if (!series.length || !this.axisCount()) return `${start}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const axes = this.axes();
    const parts = series.map((s, si) => {
      const values = s.data
        .map((v, i) => `${axes[i] || fillLabel(this.unnamedAxisLabel(), { n: i + 1 })} ${fmt(v)}`)
        .join(', ');
      return `${s.label || fillLabel(this.unnamedSeriesLabel(), { n: si + 1 })} (${values})`;
    });
    return `${start}${parts.join('; ')}`;
  });
}
