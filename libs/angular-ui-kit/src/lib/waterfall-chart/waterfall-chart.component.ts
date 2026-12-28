import { NgTemplateOutlet } from '@angular/common';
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
  CHART_NAME_DROP,
  CHART_TICK_FONT_PX,
  CHART_TICK_GAP,
  chartNameStart,
  ChartValueFormatter,
  fillLabel,
  formatChartValue,
  labelWidth,
  niceScale,
  observeTextSize,
  readSvgTextFontPx,
  tickBandStart,
  toFinite,
  VALUE_PER_TICK_FONT,
  VALUE_RISE,
  valueOnTick,
} from '@lifecorner/angular-ui-kit/internal/chart';
import { columnsFrom, LEAST_COLUMNS_PX, MOST_COLUMNS_PX, valuesTouch, WaterfallColumn } from './waterfall-columns';
import {
  WATERFALL_LABEL_FONT_PX,
  estimateLabelWidth,
  layoutWaterfallLabels,
  plainLabel,
} from './waterfall-labels';

export interface WaterfallItem {
  /**
   * The category under the bar. A label wider than its room wraps onto a second
   * line or ends in „…“ (`wrapLabels`, since 3.47). Give long single words a
   * soft hyphen (U+00AD) where they may break; it is drawn as „-“ only there,
   * and the accessible name and the `<title>` drop it.
   */
  label: string;
  /**
   * The bar's amount. For an incremental step the sign gives the direction
   * unless `type` says otherwise; for a `total` it is the absolute level.
   */
  value: number;
  /**
   * `'total'` renders from 0 to `value` instead of incrementally.
   * `'increase'` / `'decrease'` force the direction: the step moves the running
   * total by `|value|` up or down regardless of the sign of `value`. When
   * omitted the sign of `value` decides.
   */
  type?: 'increase' | 'decrease' | 'total';
  /**
   * CSS colour of this bar, for one that stands apart (since 4.0), such as an
   * unexplained rest. Wins over the colours of the type; the label does not change.
   * @default undefined
   */
  color?: string;
}

/**
 * How the steps are drawn: columns, a row per step, or `'auto'`, which takes the
 * rows where a name or a value has no room in the columns.
 */
export type WaterfallLayout = 'auto' | 'columns' | 'rows';

/** viewBox width used until the container has been measured. */
const DEFAULT_WIDTH = 500;

const SVG_NS = 'http://www.w3.org/2000/svg';

/** A category label drawn on two lines or cut (since 3.47); `null` in `labelLayout` = drawn as before. */
interface WaterfallLabelView {
  lines: string[];
  /** The full label as the `<text>`'s `<title>` when a line was cut, else `''`. */
  title: string;
}

/**
 * Waterfall chart component for visualizing cumulative value changes.
 *
 * Use when values add up from a start to an end through up and down steps; a value that stands on its own is `lc-bar-chart`.
 *
 * Features:
 * - Increase, decrease, and total bar types
 * - Connector lines between bars
 * - Configurable colors for increase, decrease, and total
 * - Optional value labels and grid on a nice tick scale
 * - Adjustable bar gap spacing
 * - Responsive SVG rendering
 * - Since 3.47: category labels wider than their room wrap onto two lines or
 *   end in „…“ with the full text as `<title>` (`wrapLabels`), also prerendered
 * - Since 4.0: where a name would be cut or two values would touch, as with nine
 *   steps on a phone, each step is a row with its full name and its value above
 *   a bar (`layout`)
 *
 * @example
 * ```html
 * <lc-waterfall-chart [data]="items" [showConnectors]="true" />
 * ```
 */
@Component({
  selector: 'lc-waterfall-chart',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './waterfall-chart.component.html',
  styleUrls: ['./waterfall-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width.px]': 'width()',
  },
})
export class WaterfallChartComponent {
  private readonly _el = inject(ElementRef);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _containerWidth = signal<number>(0);

  /**
   * Measures a label's width in the browser (since 3.47): `null` until the
   * first render (and in prerendering and jsdom), where the width is estimated.
   */
  private readonly _measure = signal<((text: string) => number) | null>(null);

  /** The label font size in px (since 3.47): computed in the browser, again when the text size changes (since 4.1); 11 before. */
  private readonly _labelFontPx = signal<number>(WATERFALL_LABEL_FONT_PX);

  /** The tick label font size in px (since 3.63): read in the browser, again when the text size changes (since 4.1); 10 before. */
  private readonly _tickFontPx = signal<number>(CHART_TICK_FONT_PX);

  constructor() {
    afterNextRender(() => {
      const obs = new ResizeObserver(([entry]) => {
        this._containerWidth.set(entry.contentRect.width);
      });
      obs.observe(this._el.nativeElement);
      let destroyed = false;
      this._destroyRef.onDestroy(() => {
        destroyed = true;
        obs.disconnect();
      });
      // Since 3.47: real label widths, again once the web fonts are in and, since 4.1, when the text size changes.
      const readTextSize = () => {
        this._tickFontPx.set(readSvgTextFontPx(this._el.nativeElement, 'lc-waterfall-chart__grid-label'));
        this.installMeasure();
      };
      readTextSize();
      this._destroyRef.onDestroy(observeTextSize(this._el.nativeElement, readTextSize));
      (this._el.nativeElement as HTMLElement).ownerDocument?.fonts?.ready?.then(() => {
        if (!destroyed) this.installMeasure();
      });
    });
  }

  /**
   * A browser measure of the label text (since 3.47): a temporary label
   * `<text>` in the chart's SVG (with its encapsulation attribute, so it gets
   * the label font), `getComputedTextLength()`, removed again; cached by text.
   * Without the method (jsdom) the estimate stays.
   */
  private installMeasure(): void {
    const svg = (this._el.nativeElement as HTMLElement).querySelector('svg');
    if (!svg) return;
    const probe = svg.ownerDocument.createElementNS(SVG_NS, 'text') as SVGTextElement;
    if (typeof probe.getComputedTextLength !== 'function') return;
    for (const attr of Array.from(svg.attributes)) {
      if (attr.name.startsWith('_ngcontent')) probe.setAttribute(attr.name, attr.value);
    }
    probe.setAttribute('class', 'lc-waterfall-chart__label');
    svg.appendChild(probe);
    const px = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    const fontPx = px > 0 ? px : WATERFALL_LABEL_FONT_PX;
    const cache = new Map<string, number>();
    this._labelFontPx.set(fontPx);
    this._measure.set((text: string) => {
      const known = cache.get(text);
      if (known !== undefined) return known;
      probe.textContent = text;
      svg.appendChild(probe);
      const width = probe.getComputedTextLength();
      probe.remove();
      // A chart that isn't laid out (display: none) measures 0: estimate, don't cache.
      if (!(width > 0) && text) return estimateLabelWidth(text, fontPx);
      cache.set(text, width);
      return width;
    });
  }

  /**
   * The steps in order: each has a `label` and a `value`; `type: 'total'` draws
   * a bar from 0 to its value instead of a step.
   */
  data = input.required<WaterfallItem[]>();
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
   * How the steps are drawn (since 4.0). `'auto'`: columns, and rows where a name
   * would be cut or two amounts would touch, for example on a phone. `'columns'`:
   * columns from left to right; where two amounts would touch, on a phone or with
   * enlarged text, the chart shows rows all the same, because amounts over each
   * other can't be read. `'rows'`: a row per step, the full name and the value
   * above a bar, in text that follows the page.
   * @default 'auto'
   */
  readonly layout = input<WaterfallLayout>('auto');
  /**
   * Height of the chart in pixels. Rows are as high as their text needs.
   * @default 250
   */
  height = input<number>(250);
  /**
   * Show each step's value.
   * @default true
   */
  showValues = input<boolean>(true);
  /**
   * Show the grid lines.
   * @default true
   */
  showGrid = input<boolean>(true);
  /**
   * Draw a line from the end of each bar to the start of the next.
   * @default true
   */
  showConnectors = input<boolean>(true);
  /**
   * Colour of an increasing step: a calm hue, light against the decrease (4.0).
   * Red and green only where they mean something to the reader.
   * @default 'var(--lc-area-3)'
   */
  increaseColor = input<string>('var(--lc-area-3)');
  /**
   * Colour of a decreasing step: a calm hue, lighter than the increase (4.0).
   * @default 'var(--lc-area-4)'
   */
  decreaseColor = input<string>('var(--lc-area-4)');
  /**
   * Colour of a total bar: the brand.
   * @default 'var(--lc-mark)'
   */
  totalColor = input<string>('var(--lc-mark)');
  /**
   * Gap between the bars as a share of the bar width.
   * @default 0.3
   */
  barGap = input<number>(0.3);
  /**
   * Formats value labels and axis ticks. Defaults to a float-safe
   * `String(value)`; incremental steps are additionally prefixed with their sign.
   * The left band follows the widest formatted tick (since 3.63): a tick label
   * never leaves the chart box; the plot shrinks instead.
   * @default float-safe `String(value)`
   */
  formatValue = input<ChartValueFormatter>(formatChartValue);
  /**
   * Accessible name of the chart. Defaults to a generated summary listing every
   * bar's label and signed value (totals unsigned).
   * @default ''
   */
  ariaLabel = input<string>('');
  /**
   * The words the generated name starts with (since 4.1); German „Wasserfalldiagramm“. An empty
   * string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Waterfall chart'
   */
  readonly chartLabel = input('Waterfall chart');
  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');
  /**
   * Name of a bar without `label` in the generated name (since 4.1); `{n}` is its position from
   * 1. German „Balken {n}“.
   * @default 'Bar {n}'
   */
  readonly unnamedBarLabel = input('Bar {n}');
  /**
   * A category label that would run into a neighbour wraps onto a second line
   * at a space, after a hyphen or at a soft hyphen (U+00AD, drawn as „-“); a
   * line still too wide, or a single word, ends in „…“ and gets an SVG
   * `<title>` with the full label (since 3.47). The chart grows by one line (14
   * px at 11 px text) only when a label wraps. Labels that fit draw as before.
   * Prerendered with estimated widths, measured in the browser. `false`: one
   * line each, as before 3.47; enlarged text wraps all the same (since 4.1).
   * @default true
   */
  wrapLabels = input<boolean>(true);

  private readonly PL = 50;
  private readonly PR = 10;
  private readonly PT = 15;
  private readonly PB = 30;

  protected readonly effectiveWidth = computed(
    () => this._containerWidth() || this.width() || DEFAULT_WIDTH
  );

  /** What enlarged text adds to the tick label's 10 px (since 4.1): 0 at 100 %, 10 at 200 %. */
  private readonly textGrowth = computed(() => Math.max(0, this._tickFontPx() - CHART_TICK_FONT_PX));

  /** The room over the plot: with enlarged text the value of the highest column needs more (since 4.1). */
  private topAt(growth: number): number {
    return this.PT + (this.showValues() ? VALUE_RISE * growth : 0);
  }

  private readonly padTop = computed(() => this.topAt(this.textGrowth()));

  /** The formatted value ticks (none without data or with `showGrid` off). */
  private readonly tickLabels = computed(() => {
    if (!this.showGrid() || !this.entries().length) return [];
    const fmt = this.formatValue();
    return this.scale().ticks.map((tick) => fmt(tick));
  });

  /** The left band (since 3.63): the widest value tick plus its 6 px gap, at least 50. */
  private leftAt(tickPx: number): number {
    return tickBandStart(this.tickLabels(), this.PL, tickPx);
  }

  private readonly bandLeft = computed(() => this.leftAt(this._tickFontPx()));

  /**
   * Per bar: the wrapped or cut label (since 3.47), or `null` when it is drawn
   * as before (it fits, or `wrapLabels` is off and the text isn't enlarged).
   */
  protected readonly labelLayout = computed<(WaterfallLabelView | null)[]>(() => {
    const labels = this.entries().map((e) => e.label);
    if (!labels.length || !(this.wrapLabels() || this.textGrowth())) return labels.map(() => null);
    const fontPx = this._labelFontPx();
    const measure = this._measure() ?? ((text: string) => estimateLabelWidth(text, fontPx));
    return layoutWaterfallLabels(labels, this.effectiveWidth(), measure, this.bandLeft()).map((r, i) =>
      r.lines.length === 1 && !r.cut ? null : { lines: r.lines, title: r.cut ? plainLabel(labels[i]) : '' },
    );
  });

  /** Rows instead of columns: asked for, or because the columns have no room for the text. */
  private readonly inRows = computed(() => {
    const layout = this.layout();
    if (layout === 'rows') return true;
    // Where columns were asked for, a cut name alone gives way to enlarged text only.
    const cut = (layout === 'auto' || this.textGrowth() > 0) && this.labelLayout().some((label) => !!label?.title);
    return cut || (this.showValues() && valuesTouch(this.computedBars().bars, this._tickFontPx() * VALUE_PER_TICK_FONT));
  });

  /** The width in px from which on the columns hold, for text at 100 %: estimated, because the server measures nothing. */
  private readonly columnsHoldFrom = computed(() => {
    const labels = this.layout() === 'auto' && this.wrapLabels() ? this.entries().map((e) => e.label) : [];
    const left = this.leftAt(CHART_TICK_FONT_PX);
    return columnsFrom((width) => {
      if (this.showValues() && valuesTouch(this.columnsAt(width, CHART_TICK_FONT_PX), CHART_TICK_FONT_PX * VALUE_PER_TICK_FONT)) return false;
      return layoutWaterfallLabels(labels, width, (text) => estimateLabelWidth(text), left).every((label) => !label.cut);
    });
  });

  /**
   * What is drawn. Until the chart has measured itself, on the server and in the first render, that
   * is `'both'` forms where the width decides between them (since 4.2), and CSS shows one of them.
   */
  protected readonly form = computed<'columns' | 'rows' | 'both'>(() => {
    if (this._containerWidth() || this.layout() === 'rows') return this.inRows() ? 'rows' : 'columns';
    const from = this.columnsHoldFrom();
    return from <= LEAST_COLUMNS_PX ? 'columns' : from > MOST_COLUMNS_PX ? 'rows' : 'both';
  });

  /** The same width in `rem`, so it follows the text size of the visitor. */
  protected readonly columnsFromRem = computed(() => `${this.columnsHoldFrom() / 16}rem`);

  /** The steps as rows: the place of each bar in percent of the row, final in the server HTML. */
  protected readonly rows = computed(() => {
    const entries = this.entries();
    const levels = entries.flatMap((e) => [e.start, e.end]);
    const min = Math.min(0, ...levels);
    const span = Math.max(0, ...levels) - min || 1;
    const percent = (part: number) => Math.round((part / span) * 1e4) / 100;
    return {
      zero: min < 0 ? `${percent(-min)}%` : null,
      steps: entries.map((e) => ({
        label: plainLabel(e.label),
        valueText: this.valueLabel(e),
        total: e.type === 'total',
        color: this.barColor(e),
        x: `${percent(Math.min(e.start, e.end) - min)}%`,
        width: `${Math.max(percent(Math.abs(e.end - e.start)), 0.5)}%`,
      })),
    };
  });

  /** Extra height for a second label line (since 3.47): one line of label text when any label wraps, else 0. */
  private readonly labelGrowth = computed(() =>
    this.labelLayout().some((l) => l !== null && l.lines.length > 1) ? Math.ceil(1.2 * this._labelFontPx()) : 0,
  );

  /** The SVG's height: `height` plus a second label line when one wraps (since 3.47). */
  protected readonly svgHeight = computed(() => this.height() + this.labelGrowth());

  protected readonly viewBox = computed(() => `0 0 ${this.effectiveWidth()} ${this.svgHeight()}`);

  /** Running totals with the explicit `type` applied. */
  private readonly entries = computed(() => {
    const entries: { label: string; start: number; end: number; delta: number; type: 'increase' | 'decrease' | 'total'; color?: string }[] = [];
    let running = 0;

    for (const item of this.data() ?? []) {
      const raw = toFinite(item.value);
      if (item.type === 'total') {
        entries.push({ label: item.label, start: 0, end: raw, delta: raw, type: 'total', color: item.color });
        running = raw;
        continue;
      }
      // An explicit direction wins over the sign of the value.
      const delta = item.type === 'increase' ? Math.abs(raw)
        : item.type === 'decrease' ? -Math.abs(raw)
        : raw;
      const start = running;
      running += delta;
      entries.push({
        label: item.label,
        start,
        end: running,
        delta,
        type: delta >= 0 ? 'increase' : 'decrease',
        color: item.color,
      });
    }
    return entries;
  });

  private barColor(e: { type: string; color?: string }): string {
    if (e.color) return e.color;
    return e.type === 'total' ? this.totalColor() : e.type === 'increase' ? this.increaseColor() : this.decreaseColor();
  }

  private valueLabel(e: { delta: number; type: string }): string {
    const fmt = this.formatValue();
    const text = fmt(e.delta);
    return e.type !== 'total' && e.delta > 0 ? `+${text}` : text;
  }

  /** One nice scale for bars and grid, always including zero. */
  private readonly scale = computed(() => {
    const allVals = this.entries().flatMap(e => [e.start, e.end]);
    return niceScale(Math.min(0, ...allVals), Math.max(0, ...allVals), 4);
  });

  private readonly plotH = computed(() => this.height() - this.padTop() - this.PB);

  private toY(value: number, top = this.padTop()): number {
    const { min, max } = this.scale();
    const plotH = this.height() - top - this.PB;
    return top + plotH - ((value - min) / (max - min || 1)) * plotH;
  }

  /** The columns of a chart `width` px wide whose tick labels are `tickPx` large. */
  private columnsAt(width: number, tickPx: number): WaterfallColumn[] {
    const entries = this.entries();
    const top = this.topAt(Math.max(0, tickPx - CHART_TICK_FONT_PX));
    const left = this.leftAt(tickPx);
    const slot = (width - left - this.PR) / entries.length;
    const barW = slot * (1 - this.barGap());
    return entries.map((e, i) => {
      const y = this.toY(Math.max(e.start, e.end), top);
      return {
        x: left + i * slot + (slot - barW) / 2,
        y,
        width: barW,
        height: Math.max(this.toY(Math.min(e.start, e.end), top) - y, 1),
        labelX: left + i * slot + slot / 2,
        valueY: y - 6,
        valueText: this.valueLabel(e),
      };
    });
  }

  protected readonly computedBars = computed(() => {
    const entries = this.entries();
    if (!entries.length) return { bars: [], connectors: [], gridLines: [] };

    const w = this.effectiveWidth();
    const h = this.height();
    const left = this.bandLeft();
    const plotW = w - left - this.PR;
    const gap = this.barGap();

    const totalBarW = plotW / entries.length;
    const barW = totalBarW * (1 - gap);
    const barOff = (totalBarW - barW) / 2;

    const bars = this.columnsAt(w, this._tickFontPx()).map((column, i) => ({
      ...column,
      color: this.barColor(entries[i]),
      label: entries[i].label,
      // The item's own amount — not `end - start`, which drifts (0.1 + 0.2).
      value: entries[i].delta,
      labelY: h - this.PB + 16 + CHART_NAME_DROP * this.textGrowth(),
      endVal: entries[i].end,
    }));

    const connectors: { x1: number; x2: number; y: number }[] = [];
    if (this.showConnectors()) {
      for (let i = 0; i < entries.length - 1; i++) {
        connectors.push({
          x1: left + i * totalBarW + barOff + barW,
          x2: left + (i + 1) * totalBarW + barOff,
          y: this.toY(entries[i].end),
        });
      }
    }

    const labels = this.tickLabels();
    const px = this._tickFontPx();
    // With enlarged text the tick label at the height of a value gives way where they meet (since 4.1).
    const values = this.textGrowth() && this.showValues()
      ? bars.map((bar) => ({ start: bar.labelX - labelWidth(bar.valueText, px * VALUE_PER_TICK_FONT) / 2, baseline: bar.valueY }))
      : [];
    const gridLines = this.scale().ticks.slice(0, labels.length).map((tick, i) => {
      const y = this.toY(tick);
      return { y, label: values.some((value) => valueOnTick(value, y, left - CHART_TICK_GAP, px)) ? '' : labels[i] };
    });

    return { bars, connectors, gridLines };
  });

  /** Value axis on the left plus the zero baseline (inside the plot when the data goes negative). */
  protected readonly axisLine = computed(() => {
    const zeroY = this.entries().length ? this.toY(0) : this.height() - this.PB;
    const left = this.bandLeft();
    return {
      vx1: left, vy1: this.padTop(),
      vx2: left, vy2: this.height() - this.PB,
      hx1: left, hy1: zeroY,
      hx2: this.effectiveWidth() - this.PR, hy2: zeroY,
    };
  });

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const entries = this.entries();
    const start = chartNameStart(this.chartLabel());
    if (!entries.length) return `${start}${this.emptyMessage()}`;
    // Since 3.47: soft hyphens (break hints for wrapping) are not read.
    return `${start}${entries
      .map((e, i) => `${plainLabel(e.label) || fillLabel(this.unnamedBarLabel(), { n: i + 1 })} ${this.valueLabel(e)}`)
      .join(', ')}`;
  });
}
