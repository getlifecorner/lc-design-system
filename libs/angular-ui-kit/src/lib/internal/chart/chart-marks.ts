import type { Tone } from '@lifecorner/angular-ui-kit/tone';

export { dateOfDay, dayNumber } from '@lifecorner/angular-ui-kit/internal/date';

/**
 * Shared by the drawings of values on one scale (since 3.65): `lc-target-bar`,
 * the bar column and the head of `lc-table`, `lc-term-band`, `lc-bar-chart`.
 * They place their marks with SVG percent attributes: nothing is measured, so
 * the prerendered HTML is final, and there is no inline style. The matching
 * styles are the mixins in `_chart-marks.scss`.
 */

/** The tones of a mark. Each entry exports its own alias. */
export type ChartTone = Exclude<Tone, 'pending'>;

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

/** `Intl.DateTimeFormat` for the dates of `dateOfDay`; an invalid locale falls back to English. */
export function dayFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const utc: Intl.DateTimeFormatOptions = { ...options, timeZone: 'UTC' };
  try {
    return new Intl.DateTimeFormat(locale || 'en', utc);
  } catch {
    return new Intl.DateTimeFormat('en', utc);
  }
}
