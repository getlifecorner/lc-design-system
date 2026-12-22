import { dateOfDay, dayNumber, percentOf } from '@lifecorner/angular-ui-kit/internal/chart';

/** `YYYY-MM-DD` (that calendar day in every time zone) or a `Date`. */
export type TermDate = string | Date;

/** The days a band and its scale show: both place everything on the same plot. */
export interface TermPlot {
  first: number;
  last: number;
  /** Position of a day's start; `0.5` later is its noon, `1` later its end. */
  at(day: number): string;
  /** The same as a share of the plot, not clamped. */
  share(day: number): number;
}

/** The plot from the first to the last day shown; `null` when a date is missing or the end lies before the start. */
export function termPlot(scaleStart: TermDate, scaleEnd: TermDate): TermPlot | null {
  const first = dayNumber(scaleStart);
  const last = dayNumber(scaleEnd);
  if (first === null || last === null || last < first) return null;
  const days = last - first + 1;
  return { first, last, at: (day) => percentOf(day, first, first + days), share: (day) => (day - first) / days };
}

/** `undefined` is the current day, `null` no day. */
export function todayNumber(today: TermDate | null | undefined): number | null {
  return today === null ? null : dayNumber(today ?? new Date());
}

/** The first days of the months inside the plot. */
export function monthStarts(plot: TermPlot): { day: number; year: number; month: number }[] {
  const from = dateOfDay(plot.first);
  const starts: { day: number; year: number; month: number }[] = [];
  for (let i = 0; ; i++) {
    const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    const day = dayNumber(start.toISOString().slice(0, 10)) ?? 0;
    if (day > plot.last) return starts;
    if (day >= plot.first) starts.push({ day, year: start.getUTCFullYear(), month: start.getUTCMonth() });
  }
}
