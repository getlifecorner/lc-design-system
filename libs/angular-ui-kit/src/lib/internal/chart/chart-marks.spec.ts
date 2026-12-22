import type { ProgressBarFillColor } from '../../progress-bar/progress-bar.component';
import { type ChartTone, dateOfDay, dayFormat, dayNumber, joinParts, percentOf } from './chart-marks';

/** Compiles only while both unions have the same members (3.65, AC-87). */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const sameTones: Same<ChartTone, ProgressBarFillColor> = true;

describe('chart marks (3.65)', () => {
  it('ChartTone is the fill set of lc-progress-bar', () => {
    expect(sameTones).toBe(true);
  });

  it('percentOf: the share of the scale, clamped, four decimals', () => {
    expect(percentOf(60, 0, 109.2)).toBe('54.9451%');
    expect(percentOf(0, -10, 30)).toBe('25%');
    expect(percentOf(-5, 0, 10)).toBe('0%');
    expect(percentOf(12, 0, 10)).toBe('100%');
  });

  it('percentOf: an empty or invalid scale gives 0', () => {
    expect(percentOf(5, 5, 5)).toBe('0%');
    expect(percentOf(NaN, 0, 10)).toBe('0%');
    expect(percentOf(5, 0, Infinity)).toBe('0%');
  });

  it('joinParts drops empty and missing parts', () => {
    expect(joinParts(['Actual 60', '', null, undefined, false, 'target 100'])).toBe('Actual 60, target 100');
    expect(joinParts(['a', 'b'], '; ')).toBe('a; b');
    expect(joinParts([])).toBe('');
  });

  describe('dayNumber', () => {
    const day = Date.UTC(2026, 10, 17) / 86_400_000;

    it('takes YYYY-MM-DD as that calendar day', () => {
      expect(dayNumber('2026-11-17')).toBe(day);
      expect(dayNumber(' 2026-11-17 ')).toBe(day);
      expect(dayNumber('2027-01-01')).toBe((dayNumber('2026-12-31') ?? 0) + 1);
    });

    it('takes a Date and a string with a time as the local calendar day', () => {
      expect(dayNumber(new Date(2026, 10, 17, 0, 5))).toBe(day);
      expect(dayNumber(new Date(2026, 10, 17, 23, 55))).toBe(day);
      expect(dayNumber('2026-11-17T23:55:00')).toBe(day);
    });

    it('is null for missing and invalid input, also for a day that does not exist', () => {
      for (const value of [null, undefined, '', 'soon', '2026-02-30', '2026-13-01', new Date(NaN)]) {
        expect(dayNumber(value)).toBeNull();
      }
    });

    it('comes back through dateOfDay and dayFormat', () => {
      expect(dayFormat('en-GB', { dateStyle: 'medium' }).format(dateOfDay(day))).toBe('17 Nov 2026');
      expect(dayFormat('de', { dateStyle: 'medium' }).format(dateOfDay(day))).toBe('17.11.2026');
      expect(dayFormat('not a locale', { year: 'numeric' }).format(dateOfDay(day))).toBe('2026');
    });
  });
});
