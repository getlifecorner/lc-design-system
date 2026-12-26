import { addDays, dateOfDay, dayNumber, daysBetween, isSameDay, isoDateOf, parseIsoDate, startOfDay, toDate } from './calendar-day';

/** One reading of `YYYY-MM-DD` and one way to count days for every component with dates. */
describe('calendar days', () => {
  const at = (year: number, month: number, day: number, hours = 0, minutes = 0) => new Date(year, month - 1, day, hours, minutes);

  it('reads YYYY-MM-DD as midnight where the visitor is, and any other text as the browser does', () => {
    expect(toDate('2026-11-17')).toEqual(at(2026, 11, 17));
    expect(toDate('2026-11-17T09:30')).toEqual(at(2026, 11, 17, 9, 30));
    expect(toDate('2026-11-17T08:30:00Z').getTime()).toBe(Date.UTC(2026, 10, 17, 8, 30));
    const date = at(2026, 11, 17, 9, 30);
    expect(toDate(date)).toBe(date);
    expect(toDate('no date').getTime()).toBeNaN();
    expect(parseIsoDate(' 2026-11-17 ')).toEqual(at(2026, 11, 17));
  });

  it('writes the day a date falls on, whatever its time', () => {
    expect(isoDateOf(at(2026, 1, 5))).toBe('2026-01-05');
    expect(isoDateOf(at(2026, 12, 31, 23, 59))).toBe('2026-12-31');
    expect(isoDateOf(at(826, 3, 1))).toBe('0826-03-01');
  });

  it('a day that does not exist rolls over for the components that only show it, and is refused where one is taken', () => {
    expect(toDate('2026-02-31')).toEqual(at(2026, 3, 3));
    for (const text of ['2026-02-31', '2026-13-01', '2026-00-10', '2026-04-00']) {
      expect(parseIsoDate(text)).toBeNull();
      expect(dayNumber(text)).toBeNull();
    }
    for (const text of ['', '17.11.2026', '2026-11-17T09:30', '2026-1-5']) expect(parseIsoDate(text)).toBeNull();
  });

  it('steps, compares and counts by the day', () => {
    expect(addDays(at(2026, 11, 17, 9, 30), 14)).toEqual(at(2026, 12, 1));
    expect(addDays(at(2026, 1, 1, 23, 59), -1)).toEqual(at(2025, 12, 31));
    expect(startOfDay(at(2026, 11, 17, 23, 59))).toEqual(at(2026, 11, 17));
    expect(isSameDay(at(2026, 11, 17), at(2026, 11, 17, 23, 59))).toBe(true);
    expect(isSameDay(at(2026, 11, 17, 23, 59), at(2026, 11, 18))).toBe(false);
    expect(isSameDay(null, at(2026, 11, 17))).toBe(false);
    expect(isSameDay(null, null)).toBe(false);
    expect(daysBetween(at(2026, 11, 17), at(2026, 12, 1))).toBe(14);
    expect(daysBetween(at(2026, 11, 17), at(2026, 11, 18, 12))).toBe(1.5);
    expect(daysBetween(at(2026, 12, 1), at(2026, 11, 17))).toBe(-14);
  });

  it('counts a day the same in every time zone', () => {
    const day = dayNumber('2026-11-17') ?? NaN;
    expect(dateOfDay(day).toISOString()).toBe('2026-11-17T00:00:00.000Z');
    expect([at(2026, 11, 17), at(2026, 11, 17, 23, 59), '2026-11-17T23:59'].map(dayNumber)).toEqual([day, day, day]);
    expect([null, undefined, '', 'no date', new Date(NaN)].map(dayNumber)).toEqual([null, null, null, null, null]);
  });

  /** `jest.global-setup.mjs` sets the zone where the machine names none, as in CI. */
  describe('in Europe/Berlin', () => {
    it('is the zone of this run', () => {
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('Europe/Berlin');
    });

    it.each([
      ['2026-03-29', 23, 'begins'],
      ['2026-10-25', 25, 'ends'],
    ])('%s has %d hours, because summer time %s, and is one day', (iso, hours) => {
      const day = toDate(iso);
      const [before, after] = [addDays(day, -1), addDays(day, 1)];
      expect((after.getTime() - day.getTime()) / 3_600_000).toBe(hours);

      expect([before, day, after].map((date) => date.getHours())).toEqual([0, 0, 0]);
      expect(daysBetween(day, after)).toBe(1);
      expect(daysBetween(before, after)).toBe(2);
      expect((dayNumber(after) ?? NaN) - (dayNumber(day) ?? NaN)).toBe(1);
      expect(isoDateOf(addDays(before, 1))).toBe(iso);
      expect(parseIsoDate(iso)).toEqual(day);

      const evening = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 30);
      expect(isSameDay(day, evening)).toBe(true);
      expect(startOfDay(evening)).toEqual(day);
      expect(daysBetween(day, evening)).toBeCloseTo(23.5 / 24, 10);
    });

    it('counts a whole year with both nights in it', () => {
      expect(daysBetween(toDate('2026-01-01'), toDate('2027-01-01'))).toBe(365);
      expect(isoDateOf(addDays(toDate('2026-01-01'), 364))).toBe('2026-12-31');
    });

    it('knows the leap day', () => {
      expect(isoDateOf(addDays(toDate('2028-02-28'), 1))).toBe('2028-02-29');
      expect(isoDateOf(addDays(toDate('2028-02-29'), 1))).toBe('2028-03-01');
      expect(daysBetween(toDate('2028-02-28'), toDate('2028-03-01'))).toBe(2);
      expect((dayNumber('2028-03-01') ?? NaN) - (dayNumber('2028-02-29') ?? NaN)).toBe(1);
      expect(parseIsoDate('2028-02-29')).toEqual(at(2028, 2, 29));
      expect(parseIsoDate('2027-02-29')).toBeNull();
      expect(dayNumber('2027-02-29')).toBeNull();
    });
  });
});
