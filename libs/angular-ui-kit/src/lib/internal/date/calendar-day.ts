/**
 * Calendar days, shared by the components that show or take dates. A day is the visitor's day,
 * not one in UTC, and days are counted by the calendar: the night the clock changes is as long
 * as any other.
 */

/** Milliseconds of a day in UTC. */
const DAY_MS = 86_400_000;

/** The year, the month from 0 and the day in `YYYY-MM-DD`, unchecked; `null` for any other text. */
function partsOf(text: string): [year: number, month: number, day: number] | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  return iso && [Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])];
}

/**
 * The date an app passes: `YYYY-MM-DD` is midnight of that day in the visitor's time zone, any
 * other text is read by the browser. A day that doesn't exist rolls over (2026-02-31 is 3 March);
 * `parseIsoDate` and `dayNumber` refuse it.
 */
export function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const day = partsOf(value);
  return day ? new Date(...day) : new Date(value);
}

/** `YYYY-MM-DD` of the day of `date`. */
export function isoDateOf(date: Date): string {
  const two = (value: number) => String(value).padStart(2, '0');
  return `${String(date.getFullYear()).padStart(4, '0')}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Midnight of the day in `YYYY-MM-DD`; `null` for any other text and for a day that doesn't exist. */
export function parseIsoDate(text: string): Date | null {
  const iso = text.trim();
  const day = partsOf(iso);
  if (!day) return null;
  const date = new Date(...day);
  return isoDateOf(date) === iso ? date : null;
}

/** Midnight of the day `days` after `date`. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Midnight of the day of `date`. */
export function startOfDay(date: Date): Date {
  return addDays(date, 0);
}

/** Whether both dates fall on the same day; `false` when one is missing. */
export function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** The days between two dates by the visitor's clock, with the part of a day their times leave. */
export function daysBetween(from: Date, to: Date): number {
  const change = (from.getTimezoneOffset() - to.getTimezoneOffset()) * 60_000;
  return (to.getTime() - from.getTime() + change) / DAY_MS;
}

/**
 * A calendar day as a number of days since 1 January 1970, the same in every
 * time zone. `YYYY-MM-DD` is that calendar day; a `Date` or a string with a
 * time is the day it falls on in the local time zone. Missing or invalid:
 * `null`.
 */
export function dayNumber(value: string | Date | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const day = typeof value === 'string' ? partsOf(value.trim()) : null;
  if (day) {
    const time = Date.UTC(...day);
    // 2026-02-30 is no day: Date.UTC would silently roll over to 2 March.
    return new Date(time).getUTCMonth() === day[1] ? time / DAY_MS : null;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/** The date of a {@link dayNumber}, at midnight UTC: format it with `timeZone: 'UTC'`. */
export function dateOfDay(day: number): Date {
  return new Date(day * DAY_MS);
}
