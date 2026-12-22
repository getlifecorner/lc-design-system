import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input } from '@angular/core';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { type ChartTone, dateOfDay, dayFormat, dayNumber, joinParts } from '@lifecorner/angular-ui-kit/internal/chart';
import { type TermDate, termPlot, todayNumber } from './term-plot';

export type { TermDate } from './term-plot';

/**
 * Tone of the term or of a marker in `lc-term-band`: `'primary'`,
 * `'secondary'`, `'success'`, `'warning'`, `'error'`, `'info'` or `'neutral'`.
 */
export type TermBandTone = ChartTone;

/** Shape of a marker: give each kind of date its own. */
export type TermMarkerShape = 'diamond' | 'triangle' | 'circle' | 'square';

/** A date on the band of `lc-term-band`, for example the last day to give notice. */
export interface TermMarker {
  /** The day, `YYYY-MM-DD` or a `Date`. Outside the period shown it is only in the name and the legend. */
  date: TermDate;
  /** What the day is, for example „Notice by“. */
  label: string;
  /**
   * Tone of the marker.
   * @default 'warning'
   */
  tone?: TermBandTone;
  /**
   * Shape of the marker. Give each kind of date its own shape.
   * @default 'diamond'
   */
  shape?: TermMarkerShape;
}

/** Texts of the accessible name (and the legend) of `lc-term-band`; `{start}`, `{end}`, `{label}`, `{date}` and `{place}` are filled in. */
export interface TermBandLabels {
  /** Start and end. Default `'Term {start} to {end}'`. */
  range: string;
  /** No end date. Default `'Term since {start}, no end date'`. */
  openEnd: string;
  /** No start date. Default `'Term until {end}'`. */
  openStart: string;
  /** Default `'starts before the period shown'`. */
  startsBefore: string;
  /** Default `'runs on past the period shown'`. */
  runsOn: string;
  /** The whole term lies before the scale. Default `'before the period shown'`. */
  before: string;
  /** The whole term lies after the scale. Default `'after the period shown'`. */
  after: string;
  /** One marker. Default `'{label} {date}'`. */
  marker: string;
  /** Default `'today {date}, {place}'`; without a term `{place}` and the comma drop out. */
  today: string;
  /** `{place}` before the term. Default `'before the term'`. */
  todayBefore: string;
  /** `{place}` within the term. Default `'within the term'`. */
  todayWithin: string;
  /** `{place}` after the term. Default `'after the term'`. */
  todayAfter: string;
  /** Neither start nor end. Default `'No term'`. */
  noTerm: string;
}

const LABELS: TermBandLabels = {
  range: 'Term {start} to {end}',
  openEnd: 'Term since {start}, no end date',
  openStart: 'Term until {end}',
  startsBefore: 'starts before the period shown',
  runsOn: 'runs on past the period shown',
  before: 'before the period shown',
  after: 'after the period shown',
  marker: '{label} {date}',
  today: 'today {date}, {place}',
  todayBefore: 'before the term',
  todayWithin: 'within the term',
  todayAfter: 'after the term',
  noTerm: 'No term',
};

/** Fills `{name}` placeholders. */
const fill = (text: string, values: Record<string, string>): string => text.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);

/** 11 px shapes around their centre. */
const SHAPES: Record<TermMarkerShape, string> = {
  diamond: 'M0-5.5L5.5 0L0 5.5L-5.5 0Z',
  triangle: 'M0-5.5L5.5 5.5H-5.5Z',
  circle: 'M-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0Z',
  square: 'M-5.5-5.5H5.5V5.5H-5.5Z',
};

/**
 * A term on a time scale, with date markers and a line for today: contracts,
 * leases, projects, one band per table row. Since 3.65.
 *
 * Features:
 * - Every band with the same `scaleStart` and `scaleEnd` shares one scale; put
 *   `lc-term-scale` with the same two dates in the column's head (`lcTableHead`)
 * - An arrow tip at the end where the term runs on past the period shown, or
 *   where the whole term lies
 * - Markers in four shapes, so kinds of date never differ by tone alone
 * - As high as a line of text: a table row doesn't grow
 * - Pure SVG with percentages: final in prerendered HTML, no measuring, no motion
 * - Runs from the right in RTL, system colours under `forced-colors: active`
 *
 * It is one image (`role="img"`) whose name says the term, every marker and
 * where today lies. It must never be the only carrier of a date that matters:
 * put that date as text beside it, for example in a column of its own.
 *
 * @example
 * ```html
 * <lc-term-band
 *   scaleStart="2026-10-01" scaleEnd="2028-03-31"
 *   start="2025-03-01" end="2027-02-28"
 *   [markers]="[{ date: '2026-11-30', label: 'Notice by' }]"
 * />
 * ```
 */
@Component({
  selector: 'lc-term-band',
  standalone: true,
  templateUrl: './term-band.component.html',
  styleUrl: './term-band.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermBandComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** First day shown, `YYYY-MM-DD` or a `Date`. All bands and the scale of a column take the same two dates. */
  scaleStart = input.required<TermDate>();

  /** Last day shown, `YYYY-MM-DD` or a `Date`. All bands and the scale of a column take the same two dates. */
  scaleEnd = input.required<TermDate>();

  /**
   * First day of the term. Unset with an `end`: it started at an unknown day.
   * @default undefined
   */
  start = input<TermDate | undefined>(undefined);

  /**
   * Last day of the term, drawn to the end of that day. Unset: open ended;
   * neither `start` nor `end`: no term.
   * @default undefined
   */
  end = input<TermDate | undefined>(undefined);

  /**
   * Dates on the band: `{ date, label, tone?, shape? }`, drawn at noon of their
   * day. Give each kind of date its own shape. The labels are in the accessible
   * name and, with `showLegend`, under the band.
   * @default []
   */
  markers = input<TermMarker[]>([]);

  /**
   * The day of the line for today; `null`: no line. Set it on prerendered
   * pages, else the server's day is shown first.
   * @default the current day
   */
  today = input<TermDate | null | undefined>(undefined);

  /**
   * Tone of the term.
   * @default 'primary'
   */
  tone = input<TermBandTone>('primary');

  /**
   * Shows the markers with label and date in a line under the band, for use
   * outside dense rows. Assistive technology has them in the band's name.
   * @default false
   */
  showLegend = input<boolean>(false);

  /**
   * BCP 47 locale of the dates in the name and the legend. Empty: the closest
   * `lang` attribute, else English.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Texts of the accessible name and the legend, for a translation. Missing
   * keys stay English.
   * @default {} (English)
   */
  labels = input<Partial<TermBandLabels>>({});

  /**
   * Replaces the generated name.
   * @default ''
   */
  ariaLabel = input<string>('');

  private readonly plot = computed(() => termPlot(this.scaleStart(), this.scaleEnd()));
  private readonly todayDay = computed(() => todayNumber(this.today()));
  private readonly startDay = computed(() => dayNumber(this.start()));
  private readonly endDay = computed(() => dayNumber(this.end()));

  /** `true` when the term has a first or a last day. */
  private readonly hasTerm = computed(() => this.startDay() !== null || this.endDay() !== null);

  /** The part of the term inside the plot, and where it runs on. */
  private readonly place = computed(() => {
    const plot = this.plot();
    if (!plot || !this.hasTerm()) return { before: false, after: false, startsBefore: false, runsOn: false };
    const start = this.startDay() ?? -Infinity;
    const end = this.endDay() ?? Infinity;
    const before = end < plot.first;
    const after = start > plot.last;
    return { before, after, startsBefore: !before && start < plot.first, runsOn: !after && end > plot.last };
  });

  private readonly formatDay = computed(() => {
    const locale = this.locale().trim() || closestLang(this.host.nativeElement) || 'en';
    const format = dayFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    return (day: number) => format.format(dateOfDay(day));
  });

  private readonly texts = computed<TermBandLabels>(() => ({ ...LABELS, ...this.labels() }));

  protected readonly drawing = computed(() => {
    const plot = this.plot();
    if (!plot) return null;
    const { before, after, startsBefore, runsOn } = this.place();
    const from = Math.max(this.startDay() ?? plot.first, plot.first);
    const to = Math.min(this.endDay() ?? plot.last, plot.last);
    const x = plot.share(from);
    const today = this.todayDay();
    const shown = (day: number) => day >= plot.first && day <= plot.last;
    return {
      term: this.hasTerm() && !before && !after && to >= from ? { x: plot.at(from), width: `${Number(((plot.share(to + 1) - x) * 100).toFixed(4))}%` } : null,
      tipStart: before || startsBefore,
      tipEnd: after || runsOn,
      today: today !== null && shown(today) ? plot.at(today + 0.5) : null,
      markers: this.dates().flatMap((marker) => (shown(marker.day) ? [{ ...marker, x: plot.at(marker.day + 0.5) }] : [])),
    };
  });

  /** The markers with a valid date, in the order given. */
  protected readonly dates = computed(() =>
    (this.markers() ?? []).flatMap(({ date, label, tone = 'warning', shape = 'diamond' }) => {
      const day = dayNumber(date);
      if (day === null) return [];
      return [{ day, tone, path: SHAPES[shape], text: fill(this.texts().marker, { label, date: this.formatDay()(day) }) }];
    })
  );

  protected readonly name = computed(() => {
    if (this.ariaLabel()) return this.ariaLabel();
    const texts = this.texts();
    const format = this.formatDay();
    const [start, end, today] = [this.startDay(), this.endDay(), this.todayDay()];
    const place = this.place();
    const values = { start: start === null ? '' : format(start), end: end === null ? '' : format(end) };
    const term = joinParts([
      fill(!this.hasTerm() ? texts.noTerm : end === null ? texts.openEnd : start === null ? texts.openStart : texts.range, values),
      place.before && texts.before,
      place.after && texts.after,
      // „no end date“ and „until“ say it already.
      place.startsBefore && start !== null && texts.startsBefore,
      place.runsOn && end !== null && texts.runsOn,
    ]);
    const todayPlace = !this.hasTerm() || today === null ? '' : today < (start ?? -Infinity) ? texts.todayBefore : today > (end ?? Infinity) ? texts.todayAfter : texts.todayWithin;
    const todayText = todayPlace ? texts.today : texts.today.replace(/[\s,;:·–-]*\{place\}/, '');
    return joinParts(
      [term, ...this.dates().map((marker) => marker.text), today !== null && fill(todayText, { date: format(today), place: todayPlace })],
      '; '
    );
  });
}
