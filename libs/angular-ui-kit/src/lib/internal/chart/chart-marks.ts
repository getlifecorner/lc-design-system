/**
 * Shared by the drawings of values on one scale (since 3.65): `lc-target-bar`,
 * the bar column and the head of `lc-table`, `lc-term-band`, `lc-bar-chart`.
 * They place their marks with SVG percent attributes: nothing is measured, so
 * the prerendered HTML is final, and there is no inline style. The matching
 * styles are the mixins in `_chart-marks.scss`.
 */

/**
 * The tones of a mark: the status tones and `neutral`, the same set as
 * `ProgressBarFillColor`. Each entry exports its own alias.
 */
export type ChartTone = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

/** Milliseconds of a day. */
const DAY_MS = 86_400_000;

/**
 * Where `value` stands on the scale from `min` to `max`, as a percentage for an
 * SVG attribute (`'54.9451%'`), clamped to 0–100. Four decimals: less than
 * 0.001 px at 1000 px. An empty or invalid scale gives `'0%'`.
 */
export function percentOf(value: number, min: number, max: number): string {
  const share = (value - min) / (max - min);
  if (!Number.isFinite(share)) return '0%';
  return `${Number((Math.min(1, Math.max(0, share)) * 100).toFixed(4))}%`;
}

/** Joins the parts of a text alternative; empty and missing parts drop out. */
export function joinParts(parts: readonly (string | null | undefined | false)[], separator = ', '): string {
  return parts.filter((part): part is string => !!part).join(separator);
}

/**
 * A calendar day as a number of days since 1 January 1970, the same in every
 * time zone. `YYYY-MM-DD` is that calendar day; a `Date` or a string with a
 * time is the day it falls on in the local time zone. Missing or invalid:
 * `null`.
 */
export function dayNumber(value: string | Date | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (iso) {
      const [year, month, day] = iso.slice(1).map(Number);
      const time = Date.UTC(year, month - 1, day);
      // 2026-02-30 is no day: Date.UTC would silently roll over to 2 March.
      return new Date(time).getUTCMonth() === month - 1 ? time / DAY_MS : null;
    }
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/** The date of a {@link dayNumber}, at midnight UTC: format it with `timeZone: 'UTC'`. */
export function dateOfDay(day: number): Date {
  return new Date(day * DAY_MS);
}

/** `Intl.DateTimeFormat` for {@link dateOfDay} dates; an invalid locale falls back to English. */
export function dayFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const utc: Intl.DateTimeFormatOptions = { ...options, timeZone: 'UTC' };
  try {
    return new Intl.DateTimeFormat(locale || 'en', utc);
  } catch {
    return new Intl.DateTimeFormat('en', utc);
  }
}
