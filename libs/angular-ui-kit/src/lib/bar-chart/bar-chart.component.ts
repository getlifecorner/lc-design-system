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
  axisName,
  barPath,
  chartColor,
  CHART_LABEL_GAP,
  CHART_NAME_DROP,
  CHART_TICK_FONT_PX,
  CHART_TICK_GAP,
  drawnWidth,
  evenFigures,
  FIGURES_PER_TICK_FONT,
  fillValues,
  formatChartValue,
  niceScale,
  estimateTextWidth,
  joinParts,
  LABEL_PER_TICK_FONT,
  labelsApart,
  labelWidth,
  layoutColumns,
  MAX_LABEL_SHARE,
  percentOf,
  placeValuesWith,
  observeTextSize,
  readSvgTextFontPx,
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
  valueWidth,
} from '@lifecorner/angular-ui-kit/internal/chart';

export interface BarChartItem {
  /** Bar value. Negative values draw downward (left) from the zero baseline. */
  value: number;
  label?: string;
  color?: string;
  /**
   * The series this bar belongs to (since 4.0). Bars of one group share a colour
   * (the next palette colour per group) and the legend gets one entry per group,
   * named by it. Without groups every bar has the first area colour.
   * @default undefined
   */
  group?: string;
  /**
   * The text shown as this bar's value and read in the generated aria label,
   * instead of `formatValue(value, item)`, for example "313.000,00 · 54,8 %".
   * The kit shows it as given and never formats or computes it. An empty
   * string shows no value for this bar.
   */
  valueText?: string;
  /**
   * A reference value (plan, budget), drawn as a tick across the bar and read
   * in the generated aria label (since 3.65). The scale includes it.
   * @default undefined
   */
  target?: number;
  /**
   * There is no value yet (since 3.65): no bar and no value label, only `label`
   * and `target`. Set `value` to 0.
   * @default undefined
   */
  noValue?: boolean;
}

export type BarChartOrientation = 'vertical' | 'horizontal';

/**
 * How the category labels are set: `'axis'` (one line of SVG text on the
 * category axis), `'thin'` (the same, but only every n-th label where they would
 * crowd, since 3.65) or `'wrap'` (HTML text that wraps and follows the text size).
 */
export type BarChartLabelLayout = 'axis' | 'thin' | 'wrap';

/**
 * Signature of `lc-bar-chart`'s `formatValue`. A bar's value label passes the
 * bar's item; an axis tick passes the tick only (`item` is `undefined`).
 * One-argument formatters keep working.
 */
export type BarChartValueFormatter = (value: number, item?: BarChartItem) => string;

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 400;

/** Thickest bar in user units (px): wider slots keep the gap, not a fat bar. */
const MAX_BAR_THICKNESS = 36;

/** Corner radius of a bar at its data end, in px. */
const BAR_RADIUS = 4;

/** Colour of a bar without a group, colour or chart colour: the first area colour. */
const SERIES_COLOR = 'var(--lc-area-1)';

/**
 * Vertical, per px that the tick labels grow (since 4.1): how far the baseline of a value
 * below a negative bar moves down, so its figures stay clear of the bar.
 */
const VALUE_DROP = 0.95;

/** The line that a value under a negative bar gets where it would stand on a name, per px of the tick labels: 12 px at 100 % text. */
const NEGATIVE_VALUE_LINE = 1.2;

/** The box of a line of text: 0.95 of its font over the baseline, with the dots of an "Ä", and 0.2 under it. */
const LINE_OVER = 0.95;
const LINE_UNDER = 0.2;

/** The least height of a horizontal bar's row with enlarged text, in lines: the height of a line in the kit's font. */
const ROW_LINE = 1.2;

/**
 * Bar chart component for comparing categorical data.
 *
 * Use when the scale, the grid or a target is the point, with one value per category; names that are the reading are `lc-bar-list`.
 *
 * Features:
 * - Vertical and horizontal orientation
 * - Per-bar or uniform color support
 * - Negative values drawn from a zero baseline
 * - Optional value labels on bars
 * - A reference value per bar as a tick (`target`), and bars without a value yet (`noValue`), since 3.65
 * - Configurable grid and axis labels on a nice tick scale
 * - Adjustable bar gap spacing
 * - Responsive SVG rendering
 *
 * @example
 * ```html
 * <lc-bar-chart [data]="items" orientation="vertical" [showValues]="true" />
 * ```
 */
@Component({
  selector: 'lc-bar-chart',
  standalone: true,
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class BarChartComponent {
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
      const readTextSize = () => this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-bar-chart__grid-label'));
      readTextSize();
      this._destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
    });
  }

  /** Data items. */
  data = input.required<BarChartItem[]>();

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
   * Chart height in pixels. A horizontal `'wrap'` chart takes the height of
   * its rows; a vertical `'wrap'` chart adds its label row below this height.
   * With enlarged text a horizontal chart is higher where a bar would have less
   * than one line of text (since 4.2).
   * @default 200
   */
  height = input<number>(200);

  /**
   * Bar orientation.
   * @default 'vertical'
   */
  orientation = input<BarChartOrientation>('vertical');

  /**
   * Show value labels on bars. In horizontal `'wrap'` rows the value sits at
   * the end of the label line. Where values would run into each other, or a higher bar
   * beside one would cover it, it moves aside over its own bar or is left out; the
   * accessible name keeps every value (since 4.1). A column with a name keeps its value
   * first, and so does every other one where it has room between them (since 4.3.1).
   * @default true
   */
  showValues = input<boolean>(true);

  /**
   * Show the category labels. Under vertical columns a name that has no room ends in „…“,
   * or only every second, third, … column keeps its name: with enlarged text (since 4.1), and
   * at every text size where two names would touch (since 4.3.1). The accessible name keeps
   * every name; `orientation="horizontal"` has room for many long ones.
   * @default true
   */
  showLabels = input<boolean>(true);

  /**
   * How the category labels are set. `'axis'`: one line of SVG text on the
   * category axis, left of a horizontal bar or centred under a vertical column.
   * Beside horizontal bars the band is as wide as the longest label needs, from
   * 40 px up to 40 % of the chart; a longer label ends in an ellipsis (since 4.0),
   * and the accessible name keeps all of it. Under vertical columns labels that
   * would touch end in an ellipsis, or are left out as in `'thin'` (with enlarged
   * text since 4.1, at every text size since 4.3.1). `'thin'` (since 3.65): as `'axis'`, but
   * where the labels under vertical columns would come closer than 4 px, only every
   * second (third, …) one is drawn, from the first on. The last drawn label ends
   * inside the chart (since 4.1). For a sequence such as months or days, where the
   * reader fills in the rest; for names take `'wrap'`. The accessible name keeps
   * every label, and a horizontal chart looks as with `'axis'`. `'wrap'`:
   * HTML text that wraps to the room it needs and follows the text size. A
   * horizontal chart becomes a list of rows: the label and the value on one
   * line (the value moves under the label when both don't fit), and below
   * them the bar across the full width. The longest bar fills the width, and
   * `height`, `barGap` and `showGrid` don't apply. A vertical chart keeps its
   * plot and wraps each label within its column, under the chart.
   * @default 'axis'
   */
  labelLayout = input<BarChartLabelLayout>('axis');

  /**
   * Show grid lines. Not used by horizontal `'wrap'` rows.
   * @default true
   */
  showGrid = input<boolean>(true);

  /**
   * Gap between bars as ratio (0-1). Not used by horizontal `'wrap'` rows.
   * @default 0.3
   */
  barGap = input<number>(0.3);

  /**
   * Use a single color for all bars.
   * @default ''
   */
  color = input<string>('');

  /**
   * Formats the value labels and the axis ticks. For a bar it gets the bar's
   * item as the second argument; for an axis tick it gets the tick only (`item`
   * is `undefined`). An item's `valueText` takes precedence. The left band
   * follows the widest formatted tick (since 3.63): a tick label never leaves
   * the chart box; the plot shrinks instead (horizontal: the first and last
   * tick stay inside at both ends).
   * @default float-safe `String(value)`
   */
  formatValue = input<BarChartValueFormatter>(formatChartValue);

  /**
   * Accessible name of the chart. Defaults to a generated summary that lists
   * every bar's label and value, so assistive technology hears the data and
   * not just "Bar chart".
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with ("Bar chart: March 45"), since 3.65;
   * German „Balkendiagramm“, or the chart's title. An empty string leaves them and
   * the colon out. Not used with `ariaLabel`.
   * @default 'Bar chart'
   */
  chartLabel = input<string>('Bar chart');

  /**
   * Words for a chart without data in the generated name ("Bar chart: No data"),
   * since 3.65; German „keine Daten“.
   * @default 'No data'
   */
  emptyMessage = input<string>('No data');

  /**
   * Name of a bar without a `label` in the generated name, since 3.65; `{n}` is
   * its position from 1. German „Balken {n}“.
   * @default 'Bar {n}'
   */
  unnamedBarLabel = input<string>('Bar {n}');

  /**
   * Word for the targets: the legend text of the ticks, and the word before a
   * target in the generated name ("March 45, Target 50"). Since 4.0 one input
   * for both; German „Plan“ or „Ziel“.
   * @default 'Target'
   */
  targetLabel = input<string>('Target');

  /**
   * Words for a bar with `noValue` in the generated name ("November no value,
   * Target 58"), since 3.65; German „kein Wert“.
   * @default 'no value'
   */
  noValueLabel = input<string>('no value');

  /**
   * Shows a legend above the plot, at the start: one entry per `group` (since
   * 4.0), else the value's swatch in the bars' colour, and with targets the tick
   * (since 3.65).
   * @default false
   */
  showLegend = input<boolean>(false);

  /**
   * Legend text for the bars (since 3.65); German „Ist“.
   * @default 'Value'
   */
  valueLegend = input<string>('Value');

  // Layout constants
  private readonly PADDING_LEFT = 40;
  private readonly PADDING_RIGHT = 10;
  private readonly PADDING_TOP = 10;
  private readonly PADDING_BOTTOM = 30;

  protected readonly effectiveWidth = computed(
    () => this._containerWidth() || this.width() || DEFAULT_WIDTH
  );

  protected readonly viewBox = computed(
    () => `0 0 ${this.effectiveWidth()} ${this.drawnHeight()}`
  );

  protected readonly isVertical = computed(() => this.orientation() === 'vertical');

  /** Horizontal `'wrap'`: HTML rows instead of the SVG plot. */
  protected readonly wrapRows = computed(
    () => this.labelLayout() === 'wrap' && !this.isVertical()
  );

  /** Vertical `'wrap'`: the SVG plot, with the category labels as an HTML row under it. */
  protected readonly wrapColumns = computed(
    () => this.labelLayout() === 'wrap' && this.isVertical()
  );

  /** Font size of the value labels for the width estimate, in px. */
  private readonly valueFontPx = computed(() => this._tickFontPx() * VALUE_PER_TICK_FONT);

  /** What enlarged text adds to the tick label's 10 px (since 4.1): 0 at 100 %, 10 at 200 %. */
  private readonly textGrowth = computed(() => Math.max(0, this._tickFontPx() - CHART_TICK_FONT_PX));

  /**
   * The height of the drawing: `height`, and with enlarged text at least one line of text per
   * horizontal bar (since 4.2), so every name and every value has its row.
   */
  protected readonly drawnHeight = computed(() => {
    const height = this.height();
    if (this.isVertical() || !this.textGrowth()) return height;
    const px = this._tickFontPx() * (this.showValues() ? VALUE_SIZE_PER_TICK_FONT : LABEL_PER_TICK_FONT);
    return Math.max(height, Math.ceil(this.PADDING_TOP + this.PADDING_BOTTOM + (this.data()?.length ?? 0) * ROW_LINE * px));
  });

  /** Vertical with the labels in the SVG: what the columns are laid out from. */
  private readonly columnTexts = computed(() => {
    const data = this.data() ?? [];
    const px = this._tickFontPx();
    const width = this.effectiveWidth();
    const fmt = this.formatValue();
    const { values } = this.numbers();
    const named = this.showLabels() && !this.wrapColumns();
    return {
      width,
      names: data.map((item) => (named ? item.label ?? '' : '')),
      values: data.map((item, i) => {
        const value = values[i];
        return this.showValues() && !this.wrapColumns() && value !== null ? this.textOf(item, value, fmt) : '';
      }),
      namePx: px * LABEL_PER_TICK_FONT,
      valuePx: this.valueFontPx(),
      left: tickBandStart(this.tickLabels(), this.PADDING_LEFT, px),
      right: this.PADDING_RIGHT,
      most: width * MAX_LABEL_SHARE,
    };
  });

  /**
   * Vertical `'axis'` at 100 % text: whether two names would touch with every one drawn (since 4.3.1).
   * Then the rules for enlarged text hold; a chart whose names have room keeps its drawing.
   */
  private readonly crowded = computed(() => {
    if (!this.isVertical() || this.labelLayout() !== 'axis' || this.textGrowth()) return false;
    const texts = this.columnTexts();
    const { left, right, names } = layoutColumns({ ...texts, crowded: 'keep' });
    const widths = names.map((name) => drawnWidth(name, texts.namePx));
    return !labelsApart(widths, (texts.width - left - right) / names.length, 1, 0);
  });

  /** Vertical with the labels in the SVG: the side bands, and which names and values are drawn (since 4.1). */
  private readonly columns = computed(() => {
    const shorten = this.textGrowth() > 0 || this.crowded();
    return layoutColumns({ ...this.columnTexts(), crowded: this.labelLayout() === 'thin' ? 'thin' : shorten ? 'shorten' : 'keep' });
  });

  /** The numbers drawn: bars (`null` without a value) and targets (`null` without one). */
  private readonly numbers = computed(() => {
    const d = this.data() ?? [];
    const values = d.map((i) => (i.noValue ? null : toFinite(i.value)));
    const targets = d.map((i) => (typeof i.target === 'number' && Number.isFinite(i.target) ? i.target : null));
    const given = [...values, ...targets].filter((n): n is number => n !== null);
    return { values, targets, min: Math.min(0, ...given), max: Math.max(0, ...given) };
  });

  protected readonly hasTargets = computed(() => this.numbers().targets.some((t) => t !== null));

  /** Value labels move past the ticks (since 3.65), so they need more room around the plot. */
  private readonly labelsPassTicks = computed(() => this.showValues() && this.hasTargets());

  /**
   * Room under the plot. `'axis'` keeps 30 for the SVG labels; vertical
   * `'wrap'` labels sit under the SVG, so only 2 are left, or 18 when a
   * negative bar's value label hangs below it. A negative target adds 14, and
   * such a value takes more with enlarged text (since 4.1, with `'wrap'` since 4.2).
   * Where the value of a negative bar would stand on a name, it gets its own line (since 4.3.1).
   */
  private readonly paddingBottom = computed(() => {
    const { values, targets } = this.numbers();
    const pastTick = this.isVertical() && this.labelsPassTicks() && targets.some((t) => (t ?? 0) < 0) ? 14 : 0;
    const negative = this.showValues() && values.some((v) => (v ?? 0) < 0);
    const rise = this.isVertical() && negative ? VALUE_RISE * this.textGrowth() : 0;
    if (this.wrapColumns()) return (negative ? 18 : 2) + pastTick + rise;
    const least = this.PADDING_BOTTOM + pastTick + rise;
    if (!this.isVertical() || !negative || !this.valueMeetsName(least)) return least;
    return this.PADDING_BOTTOM + Math.max(pastTick, NEGATIVE_VALUE_LINE * this._tickFontPx()) + rise;
  });

  /** Vertical: whether the value under a negative bar would stand on a name, with `bottom` px under the plot. */
  private valueMeetsName(bottom: number): boolean {
    const { values, targets, min, max } = { ...this.numbers(), ...this.scale() };
    const { width, values: texts, valuePx } = this.columnTexts();
    const { left, right, names, valueStep } = this.columns();
    const slot = (width - left - right) / names.length;
    const floor = this.height() - bottom;
    const room = floor - this.topOver(bottom);
    const posOf = (value: number) => floor - ((value - min) / (max - min || 1)) * room;
    return values.some((value, i) => {
      if (value === null || value >= 0 || i % valueStep || !texts[i]) return false;
      const target = targets[i];
      const y = this.valueYPastTick(posOf(value) + this.valueDrop(), value, target === null ? null : posOf(target));
      return this.standsOnName(left + (i + 0.5) * slot, valueWidth(texts[i], valuePx) / 2, y);
    });
  }

  /** Vertical: whether a value with its middle at `middle`, `half` of its width and the baseline `y` stands on a name that is drawn. */
  private standsOnName(middle: number, half: number, y: number): boolean {
    const { width, namePx } = this.columnTexts();
    const { left, right, names, nameStep } = this.columns();
    const slot = (width - left - right) / names.length;
    if (y + LINE_UNDER * VALUE_SIZE_PER_TICK_FONT * this._tickFontPx() <= this.nameY() - LINE_OVER * namePx) return false;
    return names.some((name, k) => !!name && k % nameStep === 0 && Math.abs(left + (k + 0.5) * slot - middle) < half + labelWidth(name, namePx) / 2);
  }

  /** Vertical: the baseline of the names under the columns. */
  private readonly nameY = computed(() => this.height() - this.PADDING_BOTTOM + 16 + CHART_NAME_DROP * this.textGrowth());

  /** Vertical: how far under the end of a negative bar the baseline of its value stands. */
  private readonly valueDrop = computed(() => 12 + VALUE_DROP * this.textGrowth());

  /** The formatted axis ticks (none without data or with `showGrid` off). */
  private readonly tickLabels = computed(() => {
    if (!this.showGrid() || !this.data()?.length) return [];
    const fmt = this.formatValue();
    return this.scale().ticks.map((tick) => fmt(tick));
  });

  /**
   * Start and end bands of the plot (since 3.63): vertical, the left band holds
   * the widest tick (`text-anchor="end"`), and both hold their half of the first and
   * the last category label (since 4.1); horizontal, the first and last tick
   * are centred on the plot's ends, and the bands also hold the category labels
   * and the value label of the longest bar. 40 / 10 for everything that fits.
   */
  private readonly bands = computed(() => {
    if (this.isVertical()) return this.columns();
    const labels = this.tickLabels();
    const px = this._tickFontPx();
    const left = Math.max(tickBandEnd(labels[0], this.PADDING_LEFT, px), this.categoryBand()) + this.negativeBand();
    return { left, right: this.valueBand(left, tickBandEnd(labels[labels.length - 1], this.PADDING_RIGHT, px)) };
  });

  /** Horizontal: the room of the longest category label, 40 px to 40 % of the chart (since 4.0). */
  private readonly categoryBand = computed(() => {
    if (!this.showLabels()) return 0;
    const labels = (this.data() ?? []).map((item) => item.label ?? '');
    const most = Math.max(this.PADDING_LEFT, Math.floor(this.effectiveWidth() * MAX_LABEL_SHARE));
    return Math.min(tickBandStart(labels, 0, this._tickFontPx() * LABEL_PER_TICK_FONT), most);
  });

  /**
   * Horizontal: the end band in which every value label right of its bar stays
   * inside the chart. A bar that ends at the share `f` of the plot and needs `n` px
   * after it fits when `left + f × plot + n ≤ width`. With targets a label can move
   * past the tick, so the further of the two counts.
   */
  private valueBand(left: number, least: number): number {
    if (!this.showValues()) return least;
    const { values, targets } = this.numbers();
    const { min, max } = this.scale();
    const room = this.effectiveWidth() - left;
    const fmt = this.formatValue();
    return (this.data() ?? []).reduce((band, item, i) => {
      const value = values[i];
      if (value === null || value < 0) return band;
      const share = (Math.max(value, targets[i] ?? value) - min) / (max - min || 1);
      const needs = tickBandStart([evenFigures(this.textOf(item, value, fmt))], 0, this.valueFontPx());
      return share > 0 ? Math.max(band, Math.ceil(room - (room - needs) / share)) : band;
    }, least);
  }

  /** Horizontal: room for the value labels of negative bars, between the category labels and the plot. */
  private readonly negativeBand = computed(() => {
    if (this.isVertical() || !this.showValues()) return 0;
    const fmt = this.formatValue();
    const { values } = this.numbers();
    const texts = (this.data() ?? []).flatMap((item, i) => {
      const value = values[i];
      return value !== null && value < 0 ? [this.textOf(item, value, fmt)] : [];
    });
    if (!texts.length) return 0;
    // Since 4.2: a value of several ones is wider than the estimate; it keeps the gap of two names.
    const drawn = tickBandStart(texts.map(evenFigures), 0, VALUE_SIZE_PER_TICK_FONT * this._tickFontPx()) - CHART_TICK_GAP;
    return Math.max(tickBandStart(texts, 0, this.valueFontPx()), drawn + CHART_LABEL_GAP);
  });

  /**
   * Vertical: the room over the plot, in which the value over every bar stays inside the chart
   * (since 4.2). A value that moved past its target needs no more than the 18 px it has.
   */
  private readonly paddingTop = computed(() => this.topOver(this.paddingBottom()));

  /** {@link paddingTop} over a plot that leaves `bottom` px under it. */
  private topOver(bottom: number): number {
    if (!this.isVertical()) return this.PADDING_TOP;
    const least = this.PADDING_TOP + (this.labelsPassTicks() ? 8 : 0) + (this.wrapColumns() ? 0 : VALUE_RISE * this.textGrowth());
    if (!this.showValues()) return least;
    const { values } = this.numbers();
    const { min, max } = this.scale();
    const fmt = this.formatValue();
    const shares = (this.data() ?? []).flatMap((item, i) => {
      const value = values[i];
      return value !== null && value >= 0 && this.textOf(item, value, fmt) ? [(value - min) / (max - min || 1)] : [];
    });
    return topBand(shares, this.height() - bottom, this._tickFontPx(), least);
  }

  private readonly plot = computed(() => {
    const w = this.effectiveWidth();
    const h = this.drawnHeight();
    const { left, right } = this.bands();
    const top = this.paddingTop();
    return {
      x: left,
      y: top,
      w: w - left - right,
      h: h - top - this.paddingBottom(),
    };
  });

  /** A bar's text: `valueText`, else `formatValue(value, item)`. */
  private textOf(item: BarChartItem, value: number, fmt: BarChartValueFormatter): string {
    return item.valueText ?? fmt(value, item);
  }

  /**
   * One scale for grid *and* bars: bounds are nice multiples of the tick step,
   * always include zero, and extend below zero when the data does — so the top
   * tick is the value at the plot edge and negative bars hang off the baseline.
   * Every target is inside it, too.
   */
  protected readonly scale = computed(() => {
    const { min, max } = this.numbers();
    return niceScale(min, max, 4);
  });

  /** Maps a data value to a pixel position along the value axis. */
  private valueToPos(value: number): number {
    const { min, max } = this.scale();
    const p = this.plot();
    const frac = (value - min) / (max - min || 1);
    return this.isVertical() ? p.y + p.h - frac * p.h : p.x + frac * p.w;
  }

  protected readonly gridLines = computed(() => {
    const labels = this.tickLabels();
    const ticks = this.scale().ticks.slice(0, labels.length);
    const vertical = this.isVertical();
    // Horizontal, the tick labels stand side by side and must not touch (since 4.0).
    const texts = vertical ? labels : thinTickLabels(labels, ticks, this.plot().w, this._tickFontPx());
    return ticks.map((tick, i) => {
      const pos = this.valueToPos(tick);
      return { pos, label: vertical && this.meetsValue(pos) ? '' : texts[i] };
    });
  });

  /** With enlarged text (since 4.1) or crowded names (since 4.3.1) the tick label at the height of a value gives way where they meet. */
  private meetsValue(pos: number): boolean {
    if (!(this.textGrowth() || this.crowded()) || !this.showValues() || this.wrapColumns()) return false;
    const middles = this.valueMiddles();
    return this.bars().some((bar, i) => {
      const middle = middles[i];
      if (middle === null) return false;
      const start = middle - valueWidth(bar.valueText, this.valueFontPx()) / 2;
      return valueOnTick({ start, baseline: bar.valueY }, pos, this.plot().x - CHART_TICK_GAP, this._tickFontPx());
    });
  }

  protected readonly bars = computed(() => {
    const d = this.data();
    if (!d || d.length === 0) return [];

    const isVertical = this.isVertical();
    const p = this.plot();
    const gap = this.barGap();
    const fmt = this.formatValue();
    const zero = this.valueToPos(0);
    const { values, targets } = this.numbers();
    const tickPos = (i: number) => {
      const target = targets[i];
      return target === null ? null : this.valueToPos(target);
    };

    if (isVertical) {
      const names = this.wrapColumns() ? d.map((item) => item.label || '') : this.columns().names;
      const totalBarWidth = p.w / d.length;
      const barWidth = Math.min(totalBarWidth * (1 - gap), MAX_BAR_THICKNESS);
      const barOffset = (totalBarWidth - barWidth) / 2;

      return d.map((item, i) => {
        const value = values[i] ?? 0;
        const end = this.valueToPos(value);
        const y = Math.min(zero, end);
        const barH = Math.abs(end - zero);
        return {
          x: p.x + i * totalBarWidth + barOffset,
          y,
          width: barWidth,
          height: barH,
          color: this.barColor(item),
          label: names[i],
          value,
          drawn: values[i] !== null,
          tick: tickPos(i),
          valueText: this.textOf(item, value, fmt),
          labelX: p.x + i * totalBarWidth + totalBarWidth / 2,
          labelY: this.nameY(),
          valueX: p.x + i * totalBarWidth + totalBarWidth / 2,
          // Above a positive bar, below a negative one.
          valueY: this.valueYPastTick(value >= 0 ? y - 6 : y + barH + this.valueDrop(), value, tickPos(i)),
          valueAnchor: 'middle',
        };
      });
    } else {
      const totalBarHeight = p.h / d.length;
      const barHeight = Math.min(totalBarHeight * (1 - gap), MAX_BAR_THICKNESS);
      const barOffset = (totalBarHeight - barHeight) / 2;
      const labelX = p.x - CHART_TICK_GAP - this.negativeBand();
      const labelPx = this._tickFontPx() * LABEL_PER_TICK_FONT;

      return d.map((item, i) => {
        const value = values[i] ?? 0;
        const end = this.valueToPos(value);
        const x = Math.min(zero, end);
        const barW = Math.abs(end - zero);
        const valueText = this.textOf(item, value, fmt);
        return {
          x,
          y: p.y + i * totalBarHeight + barOffset,
          width: barW,
          height: barHeight,
          color: this.barColor(item),
          label: shortenToWidth(item.label || '', labelX, labelPx),
          value,
          drawn: values[i] !== null,
          tick: tickPos(i),
          valueText,
          labelX,
          labelY: p.y + i * totalBarHeight + totalBarHeight / 2,
          // Right of a positive bar, left of a negative one.
          valueX: this.valueXPastTick(value >= 0 ? x + barW + 6 : x - 6, value, tickPos(i), valueText),
          valueY: p.y + i * totalBarHeight + totalBarHeight / 2,
          valueAnchor: value >= 0 ? 'start' : 'end',
        };
      });
    }
  });

  /**
   * Vertical: a value label whose box is within 2 px of its bar's tick moves
   * past the tick. The box follows the font size: 9 above and 2 below the
   * baseline at 10 px. Without a tick the position stays.
   */
  private valueYPastTick(y: number, value: number, tick: number | null): number {
    const px = this.valueFontPx();
    if (tick === null || tick + 3 <= y - 0.9 * px || tick - 3 >= y + 0.2 * px) return y;
    return value >= 0 ? tick - 3 - 0.2 * px : tick + 4 + 0.9 * px;
  }

  /** Horizontal: the same test along the label's estimated width. */
  private valueXPastTick(x: number, value: number, tick: number | null, text: string): number {
    if (tick === null || text === '') return x;
    const width = estimateTextWidth(text, this.valueFontPx()) * 1.04;
    const [start, end] = value >= 0 ? [x, x + width] : [x - width, x];
    if (tick + 3 <= start || tick - 3 >= end) return x;
    return value >= 0 ? tick + 6 : tick - 6;
  }

  /**
   * Where the value of each bar stands along the category axis, `null` for none. Vertical
   * with values drawn in steps or with enlarged text, a value keeps clear of the bars and
   * the targets beside it (since 4.1), and every other value that has room between those of
   * the step is drawn too (since 4.3.1); everywhere else it stands where its bar puts it.
   */
  private readonly valueMiddles = computed<(number | null)[]>(() => {
    const bars = this.bars();
    const { valueStep, nameStep } = this.isVertical() ? this.columns() : { valueStep: 1, nameStep: 1 };
    if (!this.isVertical() || this.wrapColumns() || (valueStep === 1 && !this.textGrowth())) {
      return bars.map((bar, i) => (bar.drawn && i % valueStep === 0 ? bar.valueX : null));
    }
    const figures = FIGURES_PER_TICK_FONT * this._tickFontPx();
    const width = this.effectiveWidth();
    const values = bars.map((bar) =>
      bar.drawn && bar.valueText
        ? {
            middle: bar.valueX,
            half: valueWidth(bar.valueText, this.valueFontPx()) / 2,
            top: bar.valueY - figures - 1,
            bottom: bar.valueY + 1,
            reach: bar.width / 2,
          }
        : null
    );
    const shapes = bars.flatMap((bar, column) => {
      const target = this.targetBox(bar);
      return [...(bar.drawn && bar.height ? [bar] : []), ...(target ? [target] : [])].map(({ x, y, width, height }) => ({
        column,
        start: x,
        end: x + width,
        top: y,
        bottom: y + height,
      }));
    });
    const inSteps = placeValuesWith(-1, values.map((value, i) => (i % valueStep ? null : value)), shapes, width, (column) => column % nameStep === 0);
    const fontPx = VALUE_SIZE_PER_TICK_FONT * this._tickFontPx();
    const places = fillValues(inSteps, values, shapes, width, fontPx, (column, middle, half) => !this.standsOnName(middle, half, bars[column].valueY));
    return places.map((place) => place?.middle ?? null);
  });

  /** The tick of a bar's target across the bar; `null` without a target. */
  private targetBox(bar: { x: number; y: number; width: number; height: number; tick: number | null }) {
    if (bar.tick === null) return null;
    const vertical = this.isVertical();
    const slot = (vertical ? this.plot().w : this.plot().h) / this.bars().length;
    const thickness = vertical ? bar.width : bar.height;
    // 2 to 3 px past the bar at each side, 1 px free between two ticks.
    const past = Math.max(2, Math.min(3, (slot - thickness) / 2 - 0.5));
    const across = { from: (vertical ? bar.x : bar.y) - past, size: thickness + 2 * past };
    return vertical
      ? { x: across.from, y: bar.tick - 1, width: across.size, height: 2 }
      : { x: bar.tick - 1, y: across.from, width: 2, height: across.size };
  }

  /**
   * What the plot's one loop draws: the bars with their texts, then every tick,
   * so no bar covers a tick. One loop, because a block of its own would add a
   * comment anchor to the SVG of every chart without targets.
   */
  protected readonly marks = computed(() => {
    const bars = this.bars();
    const vertical = this.isVertical();
    // What is left out stays in the accessible name.
    const { nameStep } = vertical ? this.columns() : { nameStep: 1 };
    const middles = this.valueMiddles();
    const data = this.data() ?? [];
    return [
      ...bars.map((bar, i) => {
        const name = i % nameStep ? null : axisName(bar.label, data[i].label);
        const text = { text: name !== null, title: name?.title ?? '' };
        return bar.drawn
          ? {
              ...bar,
              ...text,
              valueText: middles[i] === null ? null : bar.valueText,
              valueX: middles[i] ?? bar.valueX,
              d: barPath(bar.x, bar.y, bar.width, bar.height, BAR_RADIUS, vertical ? (bar.value >= 0 ? 'up' : 'down') : bar.value >= 0 ? 'right' : 'left'),
              class: 'lc-bar-chart__bar',
            }
          : { ...bar, ...text, x: null, y: null, width: null, height: null, color: null, d: null, class: 'lc-bar-chart__no-value', valueText: null };
      }),
      ...bars.flatMap((bar) => {
        const box = this.targetBox(bar);
        return box ? [{ ...bar, ...box, color: null, d: null, class: 'lc-bar-chart__target', valueText: null, text: false, title: '' }] : [];
      }),
    ];
  });

  /** The colour of a bar: the chart's `color`, the bar's own, its group's, else the first area colour. */
  private barColor(item: BarChartItem): string {
    return this.color() || item.color || (item.group ? this.groupColors().get(item.group) : undefined) || SERIES_COLOR;
  }

  /** One colour per group, in the palette's order of first appearance. */
  private readonly groupColors = computed(() => {
    const colors = new Map<string, string>();
    for (const item of this.data() ?? []) {
      if (item.group && !colors.has(item.group)) colors.set(item.group, chartColor(colors.size));
    }
    return colors;
  });

  /**
   * The legend (since 4.0): one entry per group, named by it, else the value with
   * the colour of a bar. Only colours that a bar has.
   */
  protected readonly legendEntries = computed<readonly { label: string; color: string }[]>(() => {
    const data = this.data() ?? [];
    const groups = new Map<string, string>();
    for (const item of data) {
      if (item.group && !groups.has(item.group)) groups.set(item.group, this.barColor(item));
    }
    if (groups.size) return [...groups].map(([label, color]) => ({ label, color }));
    const first = data.find((item) => !item.noValue);
    return [{ label: this.valueLegend(), color: first ? this.barColor(first) : SERIES_COLOR }];
  });

  /**
   * Value axis along the plot edge plus the zero baseline, which sits inside
   * the plot when the data goes negative.
   */
  protected readonly axisLine = computed(() => {
    const p = this.plot();
    const isVertical = this.isVertical();
    const zero = this.data()?.length ? this.valueToPos(0) : (isVertical ? p.y + p.h : p.x);
    return {
      x1: isVertical ? p.x : zero,
      y1: p.y,
      x2: isVertical ? p.x : zero,
      y2: p.y + p.h,
      bx1: p.x,
      by1: isVertical ? zero : p.y + p.h,
      bx2: p.x + p.w,
      by2: isVertical ? zero : p.y + p.h,
    };
  });

  /** Baseline of the tick labels under a horizontal chart. Enlarged, it moves down, clear of the axis (since 4.2). */
  protected readonly tickLabelY = computed(() => this.plot().y + this.plot().h + 12 + CHART_NAME_DROP * this.textGrowth());

  /**
   * Bounds of the horizontal `'wrap'` rows: zero is always inside, and the
   * longest bar, or the furthest target, fills the track.
   */
  private readonly rowBounds = computed(() => {
    const { values, targets, min: lo, max: hi } = this.numbers();
    return { values, targets, lo, range: hi - lo || 1 };
  });

  /**
   * Horizontal `'wrap'` rows. Bar `x` and `width` are percentages of the
   * track, so the server HTML is final before the container is measured.
   */
  protected readonly rows = computed(() => {
    const d = this.data() ?? [];
    const { values, targets, lo, range } = this.rowBounds();
    const fmt = this.formatValue();
    return d.map((item, i) => {
      const value = values[i] ?? 0;
      const target = targets[i];
      return {
        label: item.label || '',
        drawn: values[i] !== null,
        target: target === null ? null : percentOf(target, lo, lo + range),
        valueText: values[i] === null ? '' : this.textOf(item, value, fmt),
        color: this.barColor(item),
        x: `${((Math.min(value, 0) - lo) / range) * 100}%`,
        width: `${(Math.abs(value) / range) * 100}%`,
      };
    });
  });

  /** Position of the zero line in the `'wrap'` rows; `null` without negative values. */
  protected readonly rowZero = computed(() => {
    const { lo, range } = this.rowBounds();
    return lo < 0 ? `${(-lo / range) * 100}%` : null;
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const d = this.data() ?? [];
    const prefix = this.chartLabel() && `${this.chartLabel()}: `;
    if (!d.length) return `${prefix}${this.emptyMessage()}`;
    const fmt = this.formatValue();
    const { targets } = this.numbers();
    return `${prefix}${d
      .map((item, i) => {
        const label = item.label || this.unnamedBarLabel().replace('{n}', String(i + 1));
        const text = item.noValue ? this.noValueLabel() : this.textOf(item, toFinite(item.value), fmt);
        const target = targets[i];
        return joinParts([
          text === '' ? label : `${label} ${text}`,
          target !== null && `${this.targetLabel()} ${fmt(target, item)}`.trim(),
        ]);
      })
      .join(', ')}`;
  });
}
