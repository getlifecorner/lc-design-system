import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import { chartColor, chartNameStart, fillLabel, toFinite } from '@lifecorner/angular-ui-kit/internal/chart';

export interface DonutSegment {
  /** Share of the whole. Non-finite and negative values count as 0. */
  value: number;
  label?: string;
  color?: string;
}

export type DonutChartSize = 'sm' | 'md' | 'lg';
/** Where the legend sits (since 3.53): `center` (default) or `start`. */
export type DonutChartLegendAlign = 'center' | 'start';

/**
 * Donut chart component for proportional data with center content.
 *
 * Use for one total with a figure in its center; a row of parts across the page is `lc-stacked-bar-chart` with `variant="band"`.
 *
 * Features:
 * - Color-coded ring segments
 * - Configurable ring thickness; `thickness="1"` is a pie without a hole
 * - Center label and value display
 * - Size presets (sm, md, lg)
 * - Optional legend display
 * - Responsive SVG rendering
 *
 * @example
 * ```html
 * <lc-donut-chart [segments]="data" centerLabel="Total" centerValue="100" />
 * ```
 */
@Component({
  selector: 'lc-donut-chart',
  standalone: true,
  templateUrl: './donut-chart.component.html',
  styleUrls: ['./donut-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChartComponent {
  /** Segments to render. */
  segments = input.required<DonutSegment[]>();

  /**
   * Size preset: the ring is 96 (`sm`), 140 (`md`) or 200 (`lg`) px across. With enlarged
   * text it grows together with the texts in it, as far as its container is wide (since 4.1).
   * @default 'md'
   */
  size = input<DonutChartSize>('md');

  /**
   * Thickness of the ring as a ratio of the radius. `1` removes the hole and
   * draws a pie.
   * @default 0.35
   */
  thickness = input<number>(0.35);

  /**
   * Show the center label area.
   * @default true
   */
  showCenter = input<boolean>(true);

  /**
   * Center label text.
   * @default ''
   */
  centerLabel = input<string>('');

  /**
   * Center value text (large number).
   * @default ''
   */
  centerValue = input<string>('');

  /**
   * Shows a legend below the chart.
   * @default false
   */
  showLegend = input<boolean>(false);

  /**
   * Where the legend sits (since 3.53): `center` (as before) or `start`, at the
   * chart's start edge (the left, the right in RTL), wrapping from there.
   * Order, colours and dots stay.
   * @default 'center'
   */
  readonly legendAlign = input<DonutChartLegendAlign>('center');

  /**
   * Accessible name of the chart. Defaults to a generated summary listing
   * every segment's label and share, e.g. "Donut chart: A 40%, B 60%"
   * ("Pie chart: …" when `thickness` is `1`).
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Ringdiagramm“ or
   * „Kreisdiagramm“. An empty string leaves them and the colon out. Not used with `ariaLabel`.
   * @default 'Donut chart', with a `thickness` of 1 'Pie chart'
   */
  readonly chartLabel = input<string | undefined>(undefined);

  /**
   * Words for a chart without data in the generated name (since 4.1); German „keine Daten“.
   * @default 'no data'
   */
  readonly emptyMessage = input('no data');

  /**
   * Name of a segment without `label` in the generated name (since 4.1); `{n}` is its position
   * from 1. German „Segment {n}“.
   * @default 'Segment {n}'
   */
  readonly unnamedSegmentLabel = input('Segment {n}');

  protected readonly sizeMap: Record<DonutChartSize, number> = {
    sm: 96,
    md: 140,
    lg: 200,
  };

  protected readonly svgSize = computed(() => this.sizeMap[this.size()]);
  protected readonly viewBox = computed(() => {
    const s = this.svgSize();
    return `0 0 ${s} ${s}`;
  });

  protected readonly center = computed(() => this.svgSize() / 2);
  protected readonly outerRadius = computed(() => this.svgSize() / 2 - 2);
  protected readonly innerRadius = computed(
    () => this.outerRadius() * (1 - this.thickness())
  );

  protected readonly arcs = computed(() => {
    const segs = this.segments();
    if (!segs || segs.length === 0) return [];

    const values = segs.map((s) => Math.max(0, toFinite(s.value)));
    const total = values.reduce((sum, v) => sum + v, 0);
    if (total === 0) return [];

    const cx = this.center();
    const cy = this.center();
    const r = this.outerRadius();
    const ir = this.innerRadius();

    let startAngle = -Math.PI / 2; // start at top
    const gap = segs.length > 1 ? 0.02 : 0; // small gap between segments

    return segs.map((seg, i) => {
      const fraction = values[i] / total;
      const sweepAngle = fraction * Math.PI * 2 - gap;
      const endAngle = startAngle + sweepAngle;

      let d: string;
      if (sweepAngle >= Math.PI * 2 - 1e-9) {
        // A full ring: an arc whose start and end coincide collapses to nothing,
        // so draw it as two half-circles, the inner ring wound the other way.
        d = [
          `M${cx},${cy - r}`,
          `A${r},${r} 0 1 1 ${cx},${cy + r}`,
          `A${r},${r} 0 1 1 ${cx},${cy - r}`,
          `M${cx},${cy - ir}`,
          `A${ir},${ir} 0 1 0 ${cx},${cy + ir}`,
          `A${ir},${ir} 0 1 0 ${cx},${cy - ir}`,
          'Z',
        ].join(' ');
      } else {
        const largeArc = sweepAngle > Math.PI ? 1 : 0;

        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);

        const ix1 = cx + ir * Math.cos(endAngle);
        const iy1 = cy + ir * Math.sin(endAngle);
        const ix2 = cx + ir * Math.cos(startAngle);
        const iy2 = cy + ir * Math.sin(startAngle);

        d = [
          `M${x1},${y1}`,
          `A${r},${r} 0 ${largeArc} 1 ${x2},${y2}`,
          `L${ix1},${iy1}`,
          `A${ir},${ir} 0 ${largeArc} 0 ${ix2},${iy2}`,
          'Z',
        ].join(' ');
      }

      startAngle = endAngle + gap;

      return {
        d,
        color: seg.color || chartColor(i),
        label: seg.label || '',
        value: values[i],
        percentage: Math.round(fraction * 100),
      };
    });
  });

  private readonly lang = injectLang();

  protected readonly legendItems = computed(() =>
    this.arcs().map((arc) => ({
      color: arc.color,
      label: arc.label,
      value: arc.value,
      share: percentText(arc.percentage, this.lang()),
    }))
  );

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const arcs = this.arcs();
    const start = chartNameStart(this.chartLabel() ?? (this.thickness() >= 1 ? 'Pie chart' : 'Donut chart'));
    if (!arcs.length) return `${start}${this.emptyMessage()}`;
    return `${start}${arcs
      .map((a, i) => `${a.label || fillLabel(this.unnamedSegmentLabel(), { n: i + 1 })} ${percentText(a.percentage, this.lang())}`)
      .join(', ')}`;
  });
}
