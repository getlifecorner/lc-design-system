import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  isDevMode,
  computed,
  signal,
} from '@angular/core';
import { chartColor, readableInk } from '@lifecorner/angular-ui-kit/internal/chart';
import {
  axisName,
  CHART_NAME_DROP,
  CHART_TICK_FONT_PX,
  CHART_TICK_GAP,
  chartNameStart,
  ChartValueFormatter,
  ColumnShape,
  drawnWidth,
  evenFigures,
  FIGURES_PER_TICK_FONT,
  figuresWidth,
  fillValues,
  formatChartValue,
  LABEL_PER_TICK_FONT,
  labelsApart,
  labelText,
  labelWidth,
  layoutColumns,
  MAX_LABEL_SHARE,
  niceScale,
  observeTextSize,
  placeRowTexts,
  placeValuesWith,
  readSvgTextFontPx,
  SEMIBOLD_FIGURES,
  shortenToWidth,
  thinTickLabels,
  tickBandEnd,
  tickBandStart,
  toFinite,
  topBand,
  VALUE_PER_TICK_FONT,
  VALUE_RISE,
  VALUE_SIZE_PER_TICK_FONT,
  valueOnTick,
  ValuePlace,
  valueWidth,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface StackedBarCategory {
  label: string;
  /** One value per series. Negative values stack downward (left) from the zero baseline. */
  values: number[];
}

export interface StackedBarLegend {
  label: string;
  color?: string;
  /** The value of the series, shown in bold after its name (since 4.0), for example „41 %“. */
  value?: string;
}

export type StackedBarOrientation = 'vertical' | 'horizontal';

/**
 * Form of `lc-stacked-bar-chart` (since 3.36): `chart` (axes, grid, labels and
 * paddings, as before) or `band` (one horizontal bar edge to edge). Since 4.0
 * `plain` (bars edge to edge with their totals, without axes and grid).
 */
export type StackedBarVariant = 'chart' | 'band' | 'plain';

/** Where the legend sits (since 3.53): `center` (default) or `start`. */
export type StackedBarChartLegendAlign = 'center' | 'start';

/** Percentages are rounded so the prerendered markup is the same everywhere. */
const roundPercent = (value: number): number => Math.round(value * 10000) / 10000;

/** The box of the bars in the chart, in px. */
interface PlotBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 400;

/** The thickest bar of `variant="plain"`: a few categories on a wide card stay bars, not blocks. */
const PLAIN_MAX_BAR_PX = 46;

/** Segments shorter than this along the value axis get no inline value label. */
const MIN_SEGMENT_LABEL_PX = 14;

/** The names of `variant="plain"` (0.75rem) are 1.2 times as large as the tick labels. */
const PLAIN_LABEL_PER_TICK_FONT = 1.2;

/** How often the plot may start lower for the `emphasized` total: each time the columns are lower, and so is what it stands over. */
const ROOM_ROUNDS = 5;

/** An area colour token, such as `var(--lc-area-1)`. */
const AREA_TOKEN = /^var\(--lc-area-\d\)$/;

/**
 * Stacked bar chart component for comparing category compositions.
 *
 * Use for categories made of parts that add up to a total, or `variant="band"` for one row of parts; one total with a center figure is `lc-donut-chart`.
 *
 * Features:
 * - Multiple stacked value segments per category
 * - Vertical and horizontal orientation
 * - Negative values stacked downward from a zero baseline
 * - Optional legend, grid, value labels (segments + totals), and axis labels
 * - Configurable bar gap spacing
 * - Color-coded segments with legend mapping
 * - Responsive SVG rendering
 * - `variant="band"` (since 3.36): one horizontal distribution bar edge to
 *   edge, without axes, grid or paddings
 * - `variant="plain"` (since 4.0): bars with their totals, without axes and grid
 *
 * @example
 * ```html
 * <lc-stacked-bar-chart [categories]="data" [legends]="legends" [showLegend]="true" />
 * ```
 */
@Component({
  selector: 'lc-stacked-bar-chart',
  standalone: true,
  templateUrl: './stacked-bar-chart.component.html',
  styleUrls: ['./stacked-bar-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class StackedBarChartComponent {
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
      const readTextSize = () => this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-stacked-bar-chart__grid-label'));
      readTextSize();
      this._destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
    });
    if (isDevMode()) {
      effect(() => {
        const count = (this.categories() ?? []).length;
        if (this.variant() === 'band' && count !== 1) {
          console.warn(`[lc-stacked-bar-chart] variant="band" needs exactly one category (got ${count}): rendering as chart`);
        }
      });
    }
  }

  /** Categories with stacked values. */
  categories = input.required<StackedBarCategory[]>();

  /**
   * Legend items mapping to each value index.
   * @default []
   */
  legends = input<StackedBarLegend[]>([]);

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
   * `vertical` (columns) or `horizontal` (bars).
   * @default 'vertical'
   */
  orientation = input<StackedBarOrientation>('vertical');
  /**
   * Show the category labels. With enlarged text (since 4.1), and at every text size where two
   * names or two totals under and over the columns would touch (since 4.3), a name that has no
   * room ends in „…“, or only every second, third, … column keeps its name, the `emphasized` one
   * always. `orientation="horizontal"` has room for many long names.
   * @default true
   */
  showLabels = input<boolean>(true);
  /**
   * Show the value inside each segment (when it fits: since 4.2 also one that is wider than its
   * segment is left out at every text size) and the total at the end of each stack.
   * In a vertical chart a total that would end under a higher stack beside it moves aside over its own
   * stack or is left out, and the `emphasized` one rises over it (since 4.3.1; before, only with enlarged
   * text or crowded names); where that one would leave the chart at the top, the plot starts lower.
   * Where only some columns keep their name, their totals come first, and every other one is drawn where
   * it has room between them (since 4.3.1). The accessible name keeps every total.
   * The value is black or white, whichever is stronger on its segment: at least 4.5:1 (since 4.2).
   * @default false
   */
  showValues = input<boolean>(false);
  /**
   * Shows the legend. On unless switched off: a segment carries no name.
   * @default true
   */
  showLegend = input<boolean>(true);
  /**
   * Where the legend sits (since 3.53): `center` (as before) or `start`, at the
   * chart's start edge (the left, the right in RTL), wrapping from there.
   * Order, colours and dots stay.
   * @default 'center'
   */
  readonly legendAlign = input<StackedBarChartLegendAlign>('center');
  /**
   * Show the grid lines.
   * @default true
   */
  showGrid = input<boolean>(true);
  /**
   * Gap between the bars as a share of the bar width.
   * @default 0.3
   */
  barGap = input<number>(0.3);

  /**
   * Formats segment/total value labels and axis ticks. Defaults to a float-safe
   * `String(value)`. The left band follows the widest formatted tick
   * (since 3.63): a tick label never leaves the chart box; the plot shrinks
   * instead (horizontal: the first and last tick stay inside at both ends).
   * @default float-safe `String(value)`
   */
  formatValue = input<ChartValueFormatter>(formatChartValue);

  /**
   * Accessible name of the chart. Defaults to a generated summary listing the
   * series names and every category's total.
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Gestapeltes Balkendiagramm“.
   * An empty string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Stacked bar chart'
   */
  readonly chartLabel = input('Stacked bar chart');

  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');

  /**
   * Form of the chart (since 3.36). `chart`: axes, grid, labels and paddings,
   * as before. `band`: one horizontal bar that fills the host's width edge to
   * edge, `height` px thick, scaled from 0 to the sum of the values, without
   * axes, grid, labels, values or paddings; the parts are split by a 2 px gap
   * in the surface colour (CSS hooks `--lc-stacked-bar-chart-band-gap`, default
   * `2px`, and `--lc-stacked-bar-chart-band-gap-color`, default
   * `var(--lc-surface)`: set it to the band's background off a card).
   * `ariaLabel`, `legends` and the legend work as in `chart`. Needs exactly one
   * category (otherwise it renders as `chart`, with a warning in dev mode);
   * `orientation` is ignored; negative values draw nothing, and a sum of 0
   * draws no parts. Part widths are percentages, so the band is exact in
   * prerendered HTML.
   * `plain` (since 4.0): the bars edge to edge, at most 46 px thick, each with
   * its total, the parts split by the same gap as in `band`; no axes, no grid
   * and no values in the parts (`showGrid` and `showValues` are ignored). For a
   * card that compares a few months.
   * @default 'chart'
   */
  variant = input<StackedBarVariant>('chart');

  /**
   * Index of the category whose label and total stand out (since 4.0), for
   * example the current month. Shown in bold; the accessible name doesn't
   * mention it, so say it in the text beside the chart.
   * @default undefined
   */
  readonly emphasized = input<number | undefined>(undefined);

  protected readonly isPlain = computed(() => this.variant() === 'plain');

  /** `band` with exactly one category (since 3.36); otherwise the chart renders. */
  protected readonly isBand = computed(() => this.variant() === 'band' && (this.categories() ?? []).length === 1);

  /** The band's parts as percentages of the width: 0 … sum of the positive values. */
  protected readonly bandParts = computed(() => {
    if (!this.isBand()) return [];
    const legs = this.legends();
    const values = (this.categories()[0].values ?? []).map((raw) => Math.max(0, toFinite(raw)));
    const sum = values.reduce((a, b) => a + b, 0);
    if (sum <= 0) return [];
    let at = 0;
    return values.map((value, i) => {
      const x = (at / sum) * 100;
      at += value;
      return { x: roundPercent(x), w: roundPercent((value / sum) * 100), color: legs[i]?.color || chartColor(i) };
    });
  });

  /** The boundaries between two drawn parts, where the band's gap lines sit. */
  protected readonly bandGaps = computed(() => {
    const drawn = this.bandParts().filter((part) => part.w > 0);
    return drawn.slice(1).map((part) => part.x);
  });

  private readonly PL = 40;
  private readonly PR = 10;
  private readonly PT = 10;
  private readonly PB = 30;

  /** What enlarged text adds to the tick label's 10 px (since 4.1): 0 at 100 %, 10 at 200 %. */
  private readonly textGrowth = computed(() => Math.max(0, this._tickFontPx() - CHART_TICK_FONT_PX));

  private readonly drawsTotals = computed(() => this.showValues() || this.isPlain());

  /** The names and the totals that the chart shows, `''` where it shows none, and their font sizes in px. */
  private readonly texts = computed(() => {
    const fmt = this.formatValue();
    return {
      names: (this.categories() ?? []).map((cat) => (this.showLabels() ? cat.label : '')),
      totals: this.extents().map(({ total }) => (this.drawsTotals() ? fmt(total) : '')),
      namePx: this._tickFontPx() * (this.isPlain() ? PLAIN_LABEL_PER_TICK_FONT : LABEL_PER_TICK_FONT),
      totalPx: this._tickFontPx() * VALUE_PER_TICK_FONT,
    };
  });

  /** The paddings of the plot: `plain` has only the lines of its labels and totals. With enlarged text these lines grow (since 4.1). */
  private readonly pads = computed(() => {
    const isV = this.isVertical();
    const growth = this.textGrowth();
    if (!this.isPlain()) return { l: this.PL, r: this.PR, t: this.withTotal(this.PT, this.PB), b: this.PB };
    const labels = this.showLabels();
    if (!isV) return { l: labels ? 72 : 0, r: 56, t: 0, b: 0 };
    const b = labels ? 22 + PLAIN_LABEL_PER_TICK_FONT * growth : 0;
    return { l: 0, r: 0, t: this.withTotal(20, b), b };
  });

  /** Vertical: the top band, at least `top`, in which the totals over the stacks stay inside the chart. */
  private withTotal(top: number, bottom: number): number {
    const growth = this.textGrowth();
    const px = this._tickFontPx();
    if (!this.isVertical() || !this.drawsTotals()) return top;
    // Enlarged, the total of the highest stack stands 6 px over the plot, and 1 px stays free above it.
    if (growth) return Math.max(top + VALUE_RISE * growth, 7 + FIGURES_PER_TICK_FONT * px);
    const { min, max } = this.scale();
    return topBand(this.extents().map(({ pos }) => (pos - min) / (max - min || 1)), this.height() - bottom, px, top);
  }

  protected readonly effectiveWidth = computed(
    () => this._containerWidth() || this.width() || DEFAULT_WIDTH
  );

  protected readonly viewBox = computed(() => `0 0 ${this.effectiveWidth()} ${this.height()}`);

  protected readonly isVertical = computed(() => this.orientation() === 'vertical');

  /** The formatted axis ticks (none without categories or with `showGrid` off). */
  private readonly tickLabels = computed(() => {
    if (!this.showGrid() || this.isPlain() || !this.categories()?.length) return [];
    const fmt = this.formatValue();
    return this.scale().ticks.map((tick) => fmt(tick));
  });

  /**
   * Start and end bands of the plot (since 3.63): vertical, the left band holds
   * the widest tick; horizontal, the first and last tick are centred on the
   * plot's ends. 40 / 10 for every tick that fits.
   */
  private readonly tickBands = computed(() => {
    const labels = this.tickLabels();
    const px = this._tickFontPx();
    if (this.isPlain()) return { left: this.pads().l, right: this.pads().r };
    if (this.isVertical()) return { left: tickBandStart(labels, this.PL, px), right: this.PR };
    return {
      left: tickBandEnd(labels[0], this.PL, px),
      right: tickBandEnd(labels[labels.length - 1], this.PR, px),
    };
  });

  /** The column whose name and total are drawn in any case. */
  private readonly kept = computed(() => Math.max(0, this.emphasized() ?? 0));

  /** Whether the column `ci` is one of every `step`-th, counted from {@link kept}. */
  private inStep(ci: number, step = 1): boolean {
    return (ci - this.kept()) % step === 0;
  }

  /**
   * Vertical: whether two names, or two totals at about the same height, would touch with every text drawn
   * (since 4.3). Read from the texts and the bands of the ticks alone, before anything gives way.
   * An emphasized name is bold, so its chart keeps the reserve of the estimate; `plain` has figures of one width.
   */
  private readonly crowded = computed(() => {
    const { names, totals, namePx, totalPx } = this.texts();
    const { left, right } = this.tickBands();
    const slot = (this.effectiveWidth() - left - right) / names.length;
    const widths = names.map(labelText).map((name) =>
      this.emphasized() !== undefined ? labelWidth(name, namePx) : drawnWidth(this.isPlain() ? evenFigures(name) : name, namePx)
    );
    if (!labelsApart(widths, slot, 1, 0)) return true;
    const { min, max } = this.scale();
    const { t, b } = this.pads();
    const ends = this.extents().map(({ pos }) => ((pos - min) / (max - min || 1)) * (this.height() - t - b));
    const totalWidths = totals.map((text) => valueWidth(text, totalPx));
    const level = FIGURES_PER_TICK_FONT * this._tickFontPx() + 1;
    return totalWidths.some((width, i) =>
      totalWidths.some((other, k) => k > i && width > 0 && other > 0 && (k - i) * slot < (width + other) / 2 && Math.abs(ends[i] - ends[k]) < level)
    );
  });

  /** Vertical with enlarged text (since 4.1), or where texts would touch (since 4.3): bands, names and steps by the rules of `lc-bar-chart`; else `null`. */
  private readonly columns = computed(() => {
    if (!this.isVertical() || !(this.textGrowth() || this.crowded())) return null;
    const { names, totals, namePx, totalPx } = this.texts();
    const width = this.effectiveWidth();
    return layoutColumns({
      width, names, values: totals, namePx, valuePx: totalPx, ...this.tickBands(), most: width * MAX_LABEL_SHARE, crowded: 'shorten', keep: this.kept(),
    });
  });

  /**
   * The side bands of the plot. Horizontal they also hold the names, up to 40 % of the width, and
   * at the end the totals (at every text size since 4.2); vertical with enlarged text (since 4.1)
   * or crowded ones (since 4.3) the halves of the first and the last name.
   */
  private readonly bands = computed(() => {
    const ticks = this.tickBands();
    if (this.isVertical()) return this.columns() ?? ticks;
    const { names, namePx } = this.texts();
    const width = this.effectiveWidth();
    const left = Math.max(ticks.left, Math.min(tickBandStart(names, 0, namePx), width * MAX_LABEL_SHARE));
    return { left, right: this.totalBand(width - left, ticks.right) };
  });

  /**
   * Horizontal: the end band in which every total stays inside the chart, at most half of the
   * `room` right of the names. A stack that ends at the share `f` of the plot and needs `n` px
   * after it fits when `f × plot + n ≤ room`.
   */
  private totalBand(room: number, least: number): number {
    const { totals, totalPx } = this.texts();
    const { min, max } = this.scale();
    return this.extents().reduce((band, { pos }, i) => {
      const share = (pos - min) / (max - min || 1);
      const needs = tickBandStart([evenFigures(totals[i])], 0, totalPx);
      return share > 0 && needs ? Math.max(band, Math.min(Math.ceil(room - (room - needs) / share), room / 2)) : band;
    }, least);
  }

  /** The box of the bars, `room` px lower than the paddings ask for. */
  private plotWith(room: number): PlotBox {
    const { left, right } = this.bands();
    const { t, b } = this.pads();
    const y = t + room;
    return { x: left, y, w: this.effectiveWidth() - left - right, h: this.height() - y - b };
  }

  private readonly plot = computed(() => this.plotWith(this.room()));

  /**
   * Vertical: how many px lower the plot starts so that the `emphasized` total, which rises over the columns
   * beside it and their totals, stays inside the chart (since 4.3.1). 0 wherever it is inside already, and with
   * enlarged or crowded texts, where it rises over the columns alone. Not in {@link pads}: {@link crowded} reads them.
   */
  private readonly room = computed(() => {
    const strong = this.emphasized() ?? -1;
    if (!this.isVertical() || strong < 0 || !this.drawsTotals() || this.columns()) return 0;
    // The figures end 1 px over the end of their box, and 1 px stays free above them.
    const needs = FIGURES_PER_TICK_FONT * this._tickFontPx() + 2;
    let room = 0;
    for (let round = 0; round < ROOM_ROUNDS; round++) {
      const place = this.placeTotals(this.plotWith(room))[strong];
      if (!place || place.bottom >= needs) break;
      room += Math.ceil(needs - place.bottom);
    }
    return room;
  });

  /** Positive and negative stack extents per category (positives and negatives stack separately). */
  private readonly extents = computed(() =>
    (this.categories() ?? []).map((c) => {
      let pos = 0;
      let neg = 0;
      for (const raw of c.values ?? []) {
        const v = toFinite(raw);
        if (v >= 0) pos += v;
        else neg += v;
      }
      return { pos, neg, total: pos + neg };
    })
  );

  /**
   * One scale for grid *and* segments: nice tick bounds that always include
   * zero and extend below it when a stack goes negative.
   */
  protected readonly scale = computed(() => {
    const ext = this.extents();
    const max = Math.max(0, ...ext.map((e) => e.pos));
    const min = Math.min(0, ...ext.map((e) => e.neg));
    // Without ticks the highest bar fills the plot.
    if (this.isPlain() && max > min) return { min, max, ticks: [] as number[] };
    return niceScale(min, max, 4);
  });

  private valueToPos(value: number, p = this.plot()): number {
    const { min, max } = this.scale();
    const frac = (value - min) / (max - min || 1);
    return this.isVertical() ? p.y + p.h - frac * p.h : p.x + frac * p.w;
  }

  protected readonly gridLines = computed(() => {
    const labels = this.tickLabels();
    const ticks = this.scale().ticks.slice(0, labels.length);
    // Horizontal, the tick labels stand side by side and must not touch (since 4.0).
    const texts = this.isVertical() ? labels : thinTickLabels(labels, ticks, this.plot().w, this._tickFontPx());
    return ticks.map((tick, i) => {
      const pos = this.valueToPos(tick);
      return { pos, label: this.meetsTotal(pos) ? '' : texts[i] };
    });
  });

  /**
   * With enlarged or crowded texts the tick label at the height of a total gives way where they meet (since 4.1),
   * as it does for a total that had to move aside (since 4.3.1).
   */
  private meetsTotal(tick: number): boolean {
    const { totalPx } = this.texts();
    return this.stacks().some(({ placed, totalText, totalPos }) => {
      const start = totalPos.x - valueWidth(totalText, totalPx) / 2;
      return placed && valueOnTick({ start, baseline: totalPos.y }, tick, this.plot().x - CHART_TICK_GAP, this._tickFontPx());
    });
  }

  /** How the bars stand side by side in the plot `p`: the length of a slot, the thickness of a bar, and where each bar starts. */
  private lanes(p: PlotBox) {
    const isV = this.isVertical();
    const gap = this.barGap();
    const slot = (isV ? p.w : p.h) / this.extents().length;
    const thickness = this.isPlain() ? Math.min(slot * (1 - gap), PLAIN_MAX_BAR_PX) : slot * (1 - gap);
    const off = (slot - thickness) / 2;
    return { slot, thickness, startOf: (ci: number) => (isV ? p.x : p.y) + ci * slot + off };
  }

  /**
   * Vertical: where the totals stand in the plot `p`, `null` for one that is left out and `undefined` for one
   * that stands as given, 6 px over the middle of its stack. With enlarged text (since 4.1) or crowded ones (since 4.3) the
   * totals of the step keep clear of the stacks beside them, and so does every other one that has room between
   * them (since 4.3.1). Else only a total that ends under a stack beside it moves aside or is left out (since 4.3.1).
   */
  private placeTotals(p: PlotBox): (ValuePlace | null | undefined)[] {
    const { thickness, startOf } = this.lanes(p);
    const stacks: ColumnShape[] = this.extents().map(({ pos, neg }, column) => ({
      column, start: startOf(column), end: startOf(column) + thickness, top: this.valueToPos(pos, p), bottom: this.valueToPos(neg, p),
    }));
    const { totals, totalPx } = this.texts();
    const columns = this.columns();
    const width = this.effectiveWidth();
    const emphasized = this.emphasized() ?? -1;
    const figures = FIGURES_PER_TICK_FONT * this._tickFontPx();
    const boxes = totals.map((text, ci) => {
      const bottom = stacks[ci].top - 6;
      return text
        ? { middle: stacks[ci].start + thickness / 2, half: valueWidth(text, totalPx) / 2, top: bottom - figures - 1, bottom: bottom + 1, reach: thickness / 2 }
        : null;
    });
    if (columns) {
      const inSteps = boxes.map((box, ci) => (this.inStep(ci, columns.valueStep) ? box : null));
      const places = placeValuesWith(emphasized, inSteps, stacks, width, (ci) => this.inStep(ci, columns.nameStep));
      return fillValues(places, boxes, stacks, width, VALUE_SIZE_PER_TICK_FONT * this._tickFontPx());
    }

    const covered = boxes.map((box, ci) => {
      const half = figuresWidth(totals[ci], totalPx) / 2;
      return !!box && stacks.some(({ column, start, end, top, bottom }) =>
        column !== ci && start < box.middle + half && end > box.middle - half && top < box.bottom && bottom > box.top
      );
    });
    if (!covered.includes(true)) return [];
    const standing = boxes.flatMap((box, column) =>
      box && !covered[column] ? [{ column, start: box.middle - box.half, end: box.middle + box.half, top: box.top, bottom: box.bottom }] : []
    );
    const places = placeValuesWith(emphasized, boxes.map((box, ci) => (covered[ci] ? box : null)), [...stacks, ...standing], width);
    return places.map((place, ci) => (covered[ci] ? place : undefined));
  }

  protected readonly stacks = computed(() => {
    const cats = this.categories();
    const legs = this.legends();
    if (!cats?.length) return [];

    const p = this.plot();
    const h = this.height();
    const isV = this.isVertical();
    const fmt = this.formatValue();
    const ext = this.extents();
    const { slot, thickness, startOf: alongOf } = this.lanes(p);

    // With enlarged text (since 4.1) or crowded ones (since 4.3) not every text is drawn.
    const px = this._tickFontPx();
    const growth = this.textGrowth();
    const columns = this.columns();
    const { totals, namePx } = this.texts();
    const middleOf = (ci: number) => alongOf(ci) + thickness / 2;
    const overColumns = isV ? this.placeTotals(p) : [];
    const besideRows = growth && !isV
      ? placeRowTexts({ middles: cats.map((_, ci) => p.y + (ci + 0.5) * slot), fontPx: namePx, top: 0, bottom: p.y + p.h, keep: this.kept() })
      : null;
    /** Whether a segment, `len` px long on the value axis, has room for its value; at every text size since 4.2. */
    const valueFits = (text: string, len: number) => {
      const [wide, high] = isV ? [thickness, len] : [len, thickness];
      return len >= MIN_SEGMENT_LABEL_PX && high >= 0.73 * px + 3 && wide >= labelWidth(text, px * SEMIBOLD_FIGURES);
    };

    return cats.map((cat, ci) => {
      const along = alongOf(ci);
      let cumPos = 0;
      let cumNeg = 0;

      const segments = (cat.values ?? []).map((raw, vi) => {
        const val = toFinite(raw);
        const color = legs[vi]?.color || chartColor(vi);
        const from = val >= 0 ? cumPos : cumNeg;
        const to = from + val;
        if (val >= 0) cumPos = to;
        else cumNeg = to;

        const a = this.valueToPos(from);
        const b = this.valueToPos(to);
        const start = Math.min(a, b);
        const len = Math.abs(b - a);
        const rect = isV
          ? { x: along, y: start, w: thickness, h: len }
          : { x: start, y: along, w: len, h: thickness };
        // A value stands on a literal colour or an area colour, else there is none inside (4.0).
        // The sheet picks black or white from the painted colour (4.2); this ink is for a
        // browser that can't.
        const valueInk = readableInk(color) ?? (AREA_TOKEN.test(color) ? 'var(--lc-on-area)' : null);
        const valueText = fmt(val);
        return {
          ...rect,
          color,
          value: val,
          valueText,
          valueInk,
          showValue: valueInk !== null && valueFits(valueText, len),
          valueX: rect.x + rect.w / 2,
          valueY: rect.y + rect.h / 2,
        };
      });

      const total = ext[ci].total;
      const posEnd = this.valueToPos(ext[ci].pos);
      const row = besideRows ? besideRows[ci] : p.y + (ci + 0.5) * slot;
      const labelPos = isV
        ? { x: p.x + (ci + 0.5) * slot, y: h - this.pads().b + 16 + CHART_NAME_DROP * growth }
        : { x: p.x - CHART_TICK_GAP, y: row ?? 0 };
      const name = axisName(columns ? columns.names[ci] : isV ? cat.label : shortenToWidth(labelText(cat.label), labelPos.x, namePx), cat.label);
      // Total sits past the positive end of the stack (or at the baseline for all-negative stacks).
      const place = overColumns[ci];
      const totalPos = isV
        ? { x: place?.middle ?? middleOf(ci), y: place ? place.bottom - 1 : posEnd - 6, anchor: 'middle' }
        : { x: posEnd + 6, y: besideRows ? row ?? 0 : middleOf(ci), anchor: 'start' };

      return {
        label: name?.label,
        title: name?.title,
        segments,
        labelPos,
        showLabel: this.showLabels() && name !== null && row !== null && this.inStep(ci, columns?.nameStep),
        total,
        totalText: totals[ci],
        totalPos,
        placed: !!place,
        showTotal: this.drawsTotals() && row !== null && place !== null,
        strong: ci === this.emphasized(),
      };
    });
  });

  protected readonly legendItems = computed(() => {
    const legs = this.legends();
    return legs.map((l, i) => ({
      label: l.label,
      color: l.color || chartColor(i),
      value: l.value,
    }));
  });

  /** Value axis along the plot edge plus the zero baseline (inside the plot when data goes negative). */
  protected readonly axisLine = computed(() => {
    const p = this.plot();
    const isV = this.isVertical();
    const zero = this.categories()?.length ? this.valueToPos(0) : (isV ? p.y + p.h : p.x);
    return {
      vx1: isV ? p.x : zero, vy1: p.y,
      vx2: isV ? p.x : zero, vy2: p.y + p.h,
      hx1: p.x, hy1: isV ? zero : p.y + p.h,
      hx2: p.x + p.w, hy2: isV ? zero : p.y + p.h,
    };
  });

  /** Horizontal: the baseline of the ticks under the plot; with enlarged text it moves down, clear of the axis (since 4.1). */
  protected readonly tickBaseline = computed(() => this.plot().y + this.plot().h + 12 + CHART_NAME_DROP * this.textGrowth());

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const cats = this.categories() ?? [];
    if (!cats.length) return `${chartNameStart(this.chartLabel())}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const ext = this.extents();
    const series = this.legends().map((l) => l.label).filter(Boolean).join(', ');
    const totals = cats.map((c, i) => `${c.label} ${fmt(ext[i].total)}`).join(', ');
    return `${chartNameStart(this.chartLabel(), series)}${totals}`;
  });
}
