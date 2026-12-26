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
  chartNameStart,
  chartTextScale,
  ChartValueFormatter,
  cleanNumber,
  fillLabel,
  formatChartValue,
  observeSvgWidth,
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
 * Features:
 * - Cells blended from `colorMin` (lowest value) to `colorMax` (highest value)
 * - Configurable cell size, gap, and corner radius
 * - Custom min/max color range
 * - Optional row and column labels
 * - Optional value display within cells, ink chosen per cell for contrast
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

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      destroyRef.onDestroy(observeSvgWidth(host, (width) => this._svgWidth.set(width)));
    });
  }

  /** 2D data: array of rows, each row an array of values. */
  data = input.required<number[][]>();

  /**
   * Row labels (Y axis).
   * @default []
   */
  rowLabels = input<string[]>([]);

  /**
   * Column labels (X axis).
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
   * Show values inside cells.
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
   * shape and value range, e.g. "Heatmap: 5 rows by 7 columns, values from 0 to 15".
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

  /** The width of a cell in px: the input, else what fills the measured width (640 px before it is measured). */
  protected readonly cellW = computed(() => {
    const fixed = this.cellSize();
    if (fixed) return fixed;
    const room = (this._svgWidth() || 640) - (this.rowLabels().length ? this.LABEL_W : 0);
    return Math.max(12, Math.floor(room / Math.max(1, this.cols())) - this.cellGap());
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
    chartTextScale(this._svgWidth(), this.cellsWidth(), this.rowLabels().length ? this.LABEL_W : 0)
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

  protected readonly offsetX = computed(() => this.rowLabels().length ? this.LABEL_W * this.textScale() : 0);
  protected readonly offsetY = computed(() => this.colLabels().length ? this.LABEL_H * this.textScale() : 0);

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
          // Strong cells sit near colorMax (a mid/light brand shade depending on
          // theme) and read best in the surface colour; weak cells sit near
          // colorMin (close to the surface) and take primary text.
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
    return labels.map((l, i) => ({
      x: (this.LABEL_W - 6) * this.textScale(),
      y: oy + i * (cs + cg) + cs / 2,
      label: l,
    }));
  });

  protected readonly colLabelItems = computed(() => {
    const labels = this.colLabels();
    if (!labels.length) return [];
    const cs = this.cellW();
    const cg = this.cellGap();
    const ox = this.offsetX();
    return labels.map((l, i) => ({
      x: ox + i * (cs + cg) + cs / 2,
      y: (this.LABEL_H - 4) * this.textScale(),
      label: l,
    }));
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
