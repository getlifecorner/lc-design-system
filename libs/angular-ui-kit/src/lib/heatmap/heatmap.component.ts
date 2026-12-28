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
import {
  CHART_TICK_FONT_PX,
  chartNameStart,
  chartTextScale,
  ChartValueFormatter,
  cleanNumber,
  fillLabel,
  formatChartValue,
  LABEL_PER_TICK_FONT,
  labelWidth,
  MAX_LABEL_SHARE,
  observeSvgWidth,
  observeTextSize,
  placeGridNames,
  placeRowTexts,
  SEMIBOLD_FIGURES,
  shortenToWidth,
  tickBandStart,
  toFinite,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface HeatmapCell {
  row: number;
  col: number;
  value: number;
}

/** The default of `sizeLabel`: `5 rows by 7 columns`. */
const sizeText = (rows: number, columns: number): string =>
  `${rows} ${rows === 1 ? 'row' : 'rows'} by ${columns} ${columns === 1 ? 'column' : 'columns'}`;

/**
 * Heatmap component for visualizing 2D data density.
 *
 * Use for a count over two categories, shown as a grid; two measures of the same things as dots are `lc-scatter-plot`.
 *
 * With enlarged text (WCAG 1.4.4) a label of a row or a column may be left out where it would touch the next one, and the
 * accessible name gives only the size of the grid and the range of the values, at every text size: show the data in a table
 * beside the chart as well.
 *
 * Features:
 * - Cells blended from `colorMin` (lowest value) to `colorMax` (highest value)
 * - Configurable cell size, gap, and corner radius
 * - Custom min/max color range
 * - Optional row and column labels
 * - Optional value display within cells, in black or white, whichever is stronger on the cell
 * - Responsive SVG rendering
 *
 * @example
 * ```html
 * <lc-heatmap [data]="matrix" [rowLabels]="days" [colLabels]="hours" />
 * ```
 */
@Component({
  selector: 'lc-heatmap',
  standalone: true,
  templateUrl: './heatmap.component.html',
  styleUrls: ['./heatmap.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeatmapComponent {
  /** Rendered width of the SVG in px; 0 before it is measured. */
  private readonly _svgWidth = signal(0);

  /** The size of the smallest text in px: read in the browser, again when the text size changes (since 4.1); 10 before. */
  private readonly _tickFontPx = signal<number>(CHART_TICK_FONT_PX);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      destroyRef.onDestroy(observeSvgWidth(host, (width) => this._svgWidth.set(width)));
      destroyRef.onDestroy(observeTextSize(host, (px) => this._tickFontPx.set(px)));
    });
  }

  /** 2D data: array of rows, each row an array of values. */
  data = input.required<number[][]>();

  /**
   * Row labels (Y axis). With enlarged text (since 4.1) their column grows with the longest
   * label, up to 40 % of the width; a longer one ends in „…“, and where rows are lower than
   * a line only every second, third, … row keeps its label. The accessible name doesn't give
   * them, so show the data in a table beside the chart as well.
   * @default []
   */
  rowLabels = input<string[]>([]);

  /**
   * Column labels (X axis). With enlarged text only every second, third, … label is drawn
   * where they would touch (since 4.1); the accessible name doesn't give them, so show the
   * data in a table beside the chart as well.
   * @default []
   */
  colLabels = input<string[]>([]);

  /**
   * Cell size in pixels. Unset (4.0): the cells fill the width of the container, at
   * least 12 px wide each, and are up to 40 px high; so the heatmap has no empty edge,
   * and its text has the same size in every container. A set size is kept, and the
   * heatmap then shrinks with its container (since 3.65), its text keeping at least
   * 90 % of its size down to about 56 % of the width.
   * @default undefined
   */
  cellSize = input<number | undefined>(undefined);

  /**
   * Gap between cells in pixels.
   * @default 2
   */
  cellGap = input<number>(2);

  /**
   * Low-value color (the fill of the minimum value).
   * @default 'var(--lc-selected)'
   */
  colorMin = input<string>('var(--lc-selected)');

  /**
   * High-value color (the fill of the maximum value).
   * @default 'var(--lc-mark)'
   */
  colorMax = input<string>('var(--lc-mark)');

  /**
   * Show values inside cells, in black or white, whichever is stronger on the cell: at least
   * 4.5:1 with any two colours (since 4.2). With enlarged text they grow as far as the widest
   * one has room in its cell, all to the same size (since 4.1).
   * @default false
   */
  showValues = input<boolean>(false);

  /**
   * Corner radius of cells, in pixels (4.0: 4 px, from the design tokens' mark radius).
   * @default 4
   */
  cellRadius = input<number>(4);

  /**
   * Show the scale under the cells: a ramp from the lowest to the highest colour,
   * with the two end labels from `scaleLabels` (since 4.0).
   * @default true
   */
  showScale = input<boolean>(true);

  /**
   * The words at the low and the high end of the scale, in the language of the page.
   * @default ['Less', 'More']
   */
  scaleLabels = input<readonly [string, string]>(['Less', 'More']);

  /**
   * Formats cell values. Defaults to a float-safe `String(value)`.
   * @default formatChartValue
   */
  formatValue = input<ChartValueFormatter>(formatChartValue);

  /**
   * Accessible name of the chart. Defaults to a generated summary of the grid
   * shape and value range, e.g. "Heatmap: 5 rows by 7 columns, values from 0 to 15",
   * not the single cells.
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Heatmap“. An empty string
   * leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Heatmap'
   */
  readonly chartLabel = input('Heatmap');

  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');

  /**
   * Size of the grid in the generated name (since 4.1). A function, because the words change
   * with the numbers; German „1 Zeile mal 7 Spalten“.
   * @default (rows, columns) => `${rows} rows by ${columns} columns`, with 'row' and 'column' for 1
   */
  readonly sizeLabel = input<(rows: number, columns: number) => string>(sizeText);

  /**
   * Lowest and highest value in the generated name (since 4.1); German „Werte von {min} bis
   * {max}“.
   * @default 'values from {min} to {max}'
   */
  readonly rangeLabel = input('values from {min} to {max}');

  private readonly LABEL_W = 60;
  private readonly LABEL_H = 20;

  /** How many times its size at 100 % the visitor's text has (since 4.1): 2 at 200 % text, never less than 1. */
  private readonly textZoom = computed(() => Math.max(1, this._tickFontPx() / CHART_TICK_FONT_PX));

  /** The font size of the labels in px, before the text scale. */
  private readonly labelPx = computed(() => CHART_TICK_FONT_PX * this.textZoom() * LABEL_PER_TICK_FONT);

  /**
   * The font size of the values in the cells with enlarged text (since 4.1), one for the whole
   * grid: it grows as far as the widest value stays 2 px clear of both sides of its cell, and is
   * never smaller than at 100 %. `null` at 100 %, where the style sheet sets it.
   */
  protected readonly valueSize = computed(() => {
    if (this.textZoom() === 1 || !this.showValues()) return null;
    const scale = this.textScale();
    const widest = Math.max(0, ...this.cells().map(({ valueText }) => labelWidth(valueText, SEMIBOLD_FIGURES)));
    const room = widest ? (this.cellW() - 4) / widest : Infinity;
    const px = Math.max(CHART_TICK_FONT_PX * LABEL_PER_TICK_FONT * scale, Math.min(this.labelPx() * scale, room));
    return `${Math.floor(px * 100) / 100}px`;
  });

  /** The measured width, 640 px before it is measured. */
  private readonly room = computed(() => this._svgWidth() || 640);

  /** The column of the row labels in px, before the text scale: 60, with enlarged text as wide as the longest label needs. */
  private readonly labelW = computed(() => {
    const labels = this.rowLabels();
    if (!labels.length) return 0;
    if (this.textZoom() === 1) return this.LABEL_W;
    const most = Math.max(this.LABEL_W, this.room() * MAX_LABEL_SHARE);
    return Math.min(tickBandStart(labels, this.LABEL_W, this.labelPx()), most);
  });

  /** The width of a cell in px: the input, else what fills the measured width. */
  protected readonly cellW = computed(() => {
    const fixed = this.cellSize();
    if (fixed) return fixed;
    return Math.max(12, Math.floor((this.room() - this.labelW()) / Math.max(1, this.cols())) - this.cellGap());
  });

  /** The height of a cell in px: a square, and in a wide container no higher than a row of a table. */
  protected readonly cellH = computed(() => this.cellSize() || Math.min(this.cellW(), 40));

  /** The ramp of the scale: five steps from the lowest to the highest colour. */
  protected readonly scaleSteps = computed(() =>
    [0, 25, 50, 75, 100].map((p) => `color-mix(in srgb, ${this.colorMax()} ${p}%, ${this.colorMin()})`)
  );

  /** Width of all cells with their gaps. */
  private readonly cellsWidth = computed(() => this.cols() * (this.cellW() + this.cellGap()));

  /** Factor on font size and label room, so a shrunken heatmap stays readable (since 3.65). */
  protected readonly textScale = computed(() =>
    chartTextScale(this._svgWidth(), this.cellsWidth(), this.labelW())
  );

  /** Rows with every value coerced to a finite number (holes → 0). */
  private readonly cleanData = computed(() =>
    (this.data() ?? []).map((row) => (row ?? []).map((v) => toFinite(v)))
  );

  protected readonly minVal = computed(() => {
    const flat = this.cleanData().flat();
    return flat.length ? Math.min(...flat) : 0;
  });

  protected readonly maxVal = computed(() => {
    const flat = this.cleanData().flat();
    return flat.length ? Math.max(...flat) : 0;
  });

  protected readonly rows = computed(() => this.cleanData().length);
  protected readonly cols = computed(() => {
    const d = this.cleanData();
    return d.length ? Math.max(...d.map(r => r.length)) : 0;
  });

  protected readonly svgWidth = computed(() =>
    this.offsetX() + this.cellsWidth()
  );

  protected readonly svgHeight = computed(() =>
    this.offsetY() + this.rows() * (this.cellH() + this.cellGap())
  );

  protected readonly viewBox = computed(() => `0 0 ${this.svgWidth()} ${this.svgHeight()}`);

  protected readonly offsetX = computed(() => this.labelW() * this.textScale());
  protected readonly offsetY = computed(() => this.colLabels().length ? this.LABEL_H * this.textScale() * this.textZoom() : 0);

  protected readonly cells = computed(() => {
    const d = this.cleanData();
    const cw = this.cellW();
    const ch = this.cellH();
    const cg = this.cellGap();
    const ox = this.offsetX();
    const oy = this.offsetY();
    const min = this.minVal();
    const max = this.maxVal();
    const range = max - min || 1;
    const lo = this.colorMin();
    const hi = this.colorMax();
    const fmt = this.formatValue();

    const result: {
      x: number; y: number; w: number; h: number;
      value: number; valueText: string; fill: string; ink: string;
    }[] = [];

    for (let r = 0; r < d.length; r++) {
      for (let c = 0; c < d[r].length; c++) {
        const val = d[r][c];
        const t = (val - min) / range;
        result.push({
          x: ox + c * (cw + cg),
          y: oy + r * (ch + cg),
          w: cw,
          h: ch,
          value: val,
          valueText: fmt(val),
          fill: `color-mix(in srgb, ${hi} ${cleanNumber(t * 100)}%, ${lo})`,
          // The sheet picks black or white from the painted colour (4.2). This is the ink of a
          // browser that can't: the surface colour on strong cells, the text colour on weak ones.
          ink: t > 0.5 ? 'var(--lc-surface)' : 'var(--lc-ink)',
        });
      }
    }
    return result;
  });

  protected readonly rowLabelItems = computed(() => {
    const labels = this.rowLabels();
    if (!labels.length) return [];
    const cs = this.cellH();
    const cg = this.cellGap();
    const oy = this.offsetY();
    const scale = this.textScale();
    const width = this.labelW() - 6;
    const middles = labels.map((_, i) => oy + i * (cs + cg) + cs / 2);
    if (this.textZoom() === 1) return labels.map((label, i) => ({ x: width * scale, y: middles[i], label }));
    // Since 4.1: a name that is too long ends in an ellipsis, and rows lower than a line have every n-th name.
    const px = this.labelPx();
    const places = placeRowTexts({ middles, fontPx: px * scale, top: oy, bottom: this.svgHeight() });
    return labels.flatMap((label, i) => {
      const y = places[i];
      return y === null ? [] : [{ x: width * scale, y, label: shortenToWidth(label, width, px) }];
    });
  });

  protected readonly colLabelItems = computed(() => {
    const labels = this.colLabels();
    if (!labels.length) return [];
    const cs = this.cellW();
    const cg = this.cellGap();
    const ox = this.offsetX();
    const scale = this.textScale();
    const y = (this.LABEL_H - 4) * scale * this.textZoom();
    if (this.textZoom() === 1) return labels.map((label, i) => ({ x: ox + i * (cs + cg) + cs / 2, y, label }));
    // The grid reaches to the end of the chart, so a label at the edge moves inside (since 4.1).
    const places = placeGridNames({ names: labels, namePx: this.labelPx() * scale, start: ox - cg / 2, slot: cs + cg, width: this.svgWidth() });
    return labels.flatMap((label, i) => {
      const x = places[i];
      return x === null ? [] : [{ x, y, label }];
    });
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const rows = this.rows();
    const cols = this.cols();
    const start = chartNameStart(this.chartLabel());
    if (!rows || !cols) return `${start}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const range = fillLabel(this.rangeLabel(), { min: fmt(this.minVal()), max: fmt(this.maxVal()) });
    return `${start}${this.sizeLabel()(rows, cols)}, ${range}`;
  });
}
