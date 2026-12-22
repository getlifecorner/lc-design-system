import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input } from '@angular/core';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { dateOfDay, dayFormat, estimateTextWidth } from '@lifecorner/angular-ui-kit/internal/chart';
import { type TermDate, monthStarts, termPlot, todayNumber } from './term-plot';

/** Label size of the scale at 16 px root text. */
const LABEL_PX = 12;

/** `padding-inline` of the band and the scale. */
const PADDING_PX = 6;

/**
 * Widths (px at 16 px root text) from which more labels stand, in the container
 * queries of `term-scale.component.scss`.
 */
const STEPS = [120, 160, 240, 360];

/** The narrowest width of each step for the ticks: the first starts at the host's own minimum. */
const TICK_STEPS = [80, ...STEPS];

/** Up to this many months the scale names months, else quarters. */
const MAX_MONTHS = 8;

/**
 * The months or quarters of the scale that `lc-term-band` draws on, for the head
 * of a table column (`lcTableHead`) or above a list of bands. Since 3.65.
 *
 * Features:
 * - The same `scaleStart` and `scaleEnd` as the bands: every tick stands at the
 *   first day of its month or quarter, at the bands' own positions
 * - Up to 8 months it names months, else quarters; January shows the year
 * - Labels that don't fit beside their neighbours drop out, years last, and
 *   so does a tick that would run through a label (container queries: also in
 *   prerendered HTML and at 200 % text)
 *
 * It is `aria-hidden`: each band says its own dates, and the column's label
 * stays the name of the column.
 *
 * @example
 * ```html
 * <ng-template lcTableHead="term">
 *   <lc-term-scale scaleStart="2026-10-01" scaleEnd="2028-03-31" />
 * </ng-template>
 * ```
 */
@Component({
  selector: 'lc-term-scale',
  standalone: true,
  templateUrl: './term-scale.component.html',
  styleUrl: './term-scale.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class TermScaleComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** First day shown, `YYYY-MM-DD` or a `Date`: the same as the bands'. */
  scaleStart = input.required<TermDate>();

  /** Last day shown, `YYYY-MM-DD` or a `Date`: the same as the bands'. */
  scaleEnd = input.required<TermDate>();

  /**
   * The day of the short mark for today under the scale, above the line in the
   * bands; `null`: no mark. Set it on prerendered pages, else the
   * server's day is shown first.
   * @default the current day
   */
  today = input<TermDate | null | undefined>(undefined);

  /**
   * BCP 47 locale of the month names. Empty: the closest `lang` attribute, else
   * English.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Text of a quarter; `{n}` is its number.
   * @default 'Q{n}'
   */
  quarterLabel = input<string>('Q{n}');

  private readonly plot = computed(() => termPlot(this.scaleStart(), this.scaleEnd()));

  protected readonly todayAt = computed(() => {
    const plot = this.plot();
    const today = todayNumber(this.today());
    return plot && today !== null && today >= plot.first && today <= plot.last ? plot.at(today + 0.5) : null;
  });

  protected readonly ticks = computed(() => {
    const plot = this.plot();
    if (!plot) return [];
    const starts = monthStarts(plot);
    const from = dateOfDay(plot.first);
    const to = dateOfDay(plot.last);
    const months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth() + 1;
    const byMonth = months <= MAX_MONTHS;
    const locale = this.locale().trim() || closestLang(this.host.nativeElement) || 'en';
    const monthName = dayFormat(locale, { month: 'short' });
    const ticks = starts
      .filter(({ month }) => byMonth || month % 3 === 0)
      .map(({ day, year, month }) => ({
        x: plot.at(day),
        share: plot.share(day),
        year: month === 0,
        label: month === 0 ? String(year) : byMonth ? monthName.format(dateOfDay(day)) : this.quarterLabel().replace('{n}', String(month / 3 + 1)),
      }));
    const steps = labelSteps(ticks);
    const covered = coveredSteps(ticks, steps);
    return ticks.map((tick, i) => ({
      ...tick,
      step: steps[i],
      tickClass: ['lc-term-scale__tick', ...covered[i].map((step) => `lc-term-scale__tick--off-${step}`)].join(' '),
    }));
  });
}

interface ScaleTick {
  readonly share: number;
  readonly year: boolean;
  readonly label: string;
}

/** Where a label stands on a scale of the given width: 3 px after its tick. */
function labelBox(tick: ScaleTick, width: number): { start: number; end: number } {
  const start = tick.share * (width - 2 * PADDING_PX) + 3;
  return { start, end: start + estimateTextWidth(tick.label, LABEL_PX) };
}

/**
 * The {@link TICK_STEPS} in which each tick is left out: its own label isn't shown
 * there, and at the step's narrowest width it falls into the box of a shown label,
 * plus 2 px on each side.
 */
function coveredSteps(ticks: readonly ScaleTick[], steps: readonly (number | null)[]): number[][] {
  // The first two tick steps show the labels of the first label step.
  const shown = (i: number, tickStep: number) => {
    const step = steps[i];
    return step !== null && step <= Math.max(tickStep - 1, 0);
  };
  return ticks.map((tick, i) =>
    TICK_STEPS.flatMap((width, tickStep) => {
      if (shown(i, tickStep)) return [];
      const x = tick.share * (width - 2 * PADDING_PX);
      const covers = (label: ScaleTick) => {
        const box = labelBox(label, width);
        return x + 1 > box.start - 2 && x < box.end + 2;
      };
      return ticks.some((label, other) => shown(other, tickStep) && covers(label)) ? [tickStep] : [];
    }),
  );
}

/**
 * The first of {@link STEPS} from which each label fits beside its neighbours
 * (0-based), or `null` when it never does. Years go first, then the others from
 * the start. Labels need 6 px beside a year and 12 px between two others, so
 * the years stand out in a row that is just wide enough. The narrowest step
 * shows years only, when the scale has one.
 */
function labelSteps(ticks: readonly ScaleTick[]): (number | null)[] {
  const steps: (number | null)[] = ticks.map(() => null);
  const hasYear = ticks.some((tick) => tick.year);
  const order = [...ticks.keys()].sort((a, b) => Number(ticks[b].year) - Number(ticks[a].year) || a - b);
  STEPS.forEach((width, step) => {
    const plot = width - 2 * PADDING_PX;
    for (const i of order) {
      if (steps[i] !== null || (step === 0 && hasYear && !ticks[i].year)) continue;
      const own = labelBox(ticks[i], width);
      // The last label may stand in the padding, and up to 4 px past it in the cell's own.
      const inside = own.end <= plot + PADDING_PX + 4;
      const free = ticks.every((_, other) => {
        if (steps[other] === null) return true;
        const next = labelBox(ticks[other], width);
        const gap = ticks[i].year || ticks[other].year ? 6 : 12;
        return own.end + gap <= next.start || next.end + gap <= own.start;
      });
      if (inside && free) steps[i] = step;
    }
  });
  return steps;
}
