import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarComponent, type CalendarEvent } from './calendar.component';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../../testing/css-rules';

/** What the three views show and where a click leads (since 4.0). */
describe('CalendarComponent: views', () => {
  let fixture: ComponentFixture<CalendarComponent>;
  let root: HTMLElement;

  /** Tuesday, 17 November 2026, 9:00. */
  const today = new Date(2026, 10, 17, 9, 0);
  const at = (day: number, hour = 0, minute = 0): Date => new Date(2026, 10, day, hour, minute);

  const show = (inputs: Record<string, unknown>): void => {
    // A new `Date` each time: `setInput` skips a value it was given before.
    for (const [name, value] of Object.entries({ today, date: new Date(today), locale: 'en-US', ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  };
  const all = <T extends HTMLElement = HTMLElement>(selector: string, within: ParentNode = root): T[] => [
    ...within.querySelectorAll<T>(selector),
  ];
  const one = <T extends HTMLElement = HTMLElement>(selector: string): T => {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error(`no ${selector}`);
    return found;
  };
  /** A text without the narrow and thin spaces ICU puts into ranges and times. */
  const plain = (text: string | null | undefined): string => (text ?? '').replace(/[\u2009\u202f\u00a0]/g, ' ').trim();
  const title = (): string => plain(one('.lc-calendar__title').textContent);
  const press = (label: string): void => {
    one<HTMLButtonElement>(`button[aria-label="${label}"]`).click();
    fixture.detectChanges();
  };
  /** The day columns of the time grid with their blocks: title, lane, lanes. */
  const lanes = (): string[][] =>
    all('.lc-calendar__time-col').map((column) =>
      all('.lc-calendar__time-event', column).map(
        (block) => `${plain(block.title)} ${block.style.getPropertyValue('--_lane')}/${block.style.getPropertyValue('--_lanes')}`
      )
    );
  const day = (cell: string): HTMLElement => {
    const found = all('.lc-calendar__day-cell').find(
      (element) => element.querySelector('.lc-calendar__day-number')?.getAttribute('aria-label') === cell
    );
    if (!found) throw new Error(`no day ${cell}`);
    return found;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CalendarComponent] }).compileComponents();
    fixture = TestBed.createComponent(CalendarComponent);
    root = fixture.nativeElement;
  });

  afterEach(() => jest.restoreAllMocks());

  describe('the way through the months', () => {
    it('goes from the 31st to the last day of a shorter month, not to the month after it', () => {
      show({ date: new Date(2026, 0, 31) });
      press('Next');
      expect(title()).toBe('February 2026');
      expect(fixture.componentInstance.date()?.getDate()).toBe(28);

      show({ date: new Date(2026, 2, 31) });
      press('Previous');
      expect(title()).toBe('February 2026');
    });

    // Stated reason (4.2): no-break spaces held the date together, so one wider than the line
    // (320 px, 200 % text) broke inside its year. The date is a box of its own now, with plain spaces.
    it('breaks the title of a day after the weekday, and a date wider than the line at a space', () => {
      show({ view: 'day' });
      expect(one('.lc-calendar__title').textContent?.trim()).toBe('Tuesday, November 17, 2026');
      expect(one('.lc-calendar__title-date').textContent).toBe('November 17, 2026');
      show({ view: 'day', locale: 'de-DE' });
      expect(one('.lc-calendar__title').textContent?.trim()).toBe('Dienstag, 17. November 2026');
      expect(one('.lc-calendar__title-date').textContent).toBe('17. November 2026');
      expect(valuesOf('calendar/calendar.component.scss', '.lc-calendar__title-date')).toEqual({ display: 'inline-block', 'text-wrap': 'wrap' });
      // As a box the date is neutral in a line from right to left: without the isolation an
      // English title read "November 17, 2026 Tuesday," there.
      expect([...one('.lc-calendar__title').children].map((child) => child.tagName)).toEqual(['BDI']);
      show({ view: 'month' });
      expect(all('.lc-calendar__title-date')).toHaveLength(0);
    });

    it('keeps the date whole in a language that writes the weekday last', () => {
      show({ view: 'day', locale: 'hu-HU' });
      expect(one('.lc-calendar__title').textContent).toBe(one('.lc-calendar__title-date').textContent);
      expect(plain(one('.lc-calendar__title').textContent)).toBe('2026. november 17., kedd');
    });

    // On a phone a column is less than 44 px wide: an area of 44 px around the number picked the day beside it.
    it('a day of a narrow month takes the taps on its cell and none beside it', () => {
      const narrow = (selector: string) => valuesOf('calendar/calendar.component.scss', selector, /^@container lc-calendar \(max-width: 40rem\)$/);
      expect(narrow('.lc-calendar__day-cell')['position']).toBe('relative');
      expect(narrow('.lc-calendar__day-number')['position']).toBe('static');
      expect(narrow('.lc-calendar__day-number::before')).toEqual({ inset: '0' });
    });

    it('writes the weekday before the day in every language', () => {
      const heads = (): string[] => all('.lc-calendar__time-col-header').map((head) => plain(head.textContent));
      show({ view: 'week' });
      expect(heads()).toEqual(['Mon 16', 'Tue 17', 'Wed 18', 'Thu 19', 'Fri 20', 'Sat 21', 'Sun 22']);
      show({ view: 'week', locale: 'de-DE' });
      expect(heads()).toEqual(['Mo 16', 'Di 17', 'Mi 18', 'Do 19', 'Fr 20', 'Sa 21', 'So 22']);
    });

    // The sheet shows the letter in columns narrower than the name (`labels.large-text.spec.ts`).
    it('gives a weekday name of more than two characters its letter', () => {
      const names = (): string[] => all('.lc-calendar__weekday').map((name) => `${plain(name.textContent)} ${name.getAttribute('data-letter') ?? '–'}`);
      show({});
      expect(names()).toEqual(['Mon M', 'Tue T', 'Wed W', 'Thu T', 'Fri F', 'Sat S', 'Sun S']);
      show({ locale: 'de-DE' });
      expect(names()).toEqual(['Mo –', 'Di –', 'Mi –', 'Do –', 'Fr –', 'Sa –', 'So –']);
    });

    it('moves a week by seven days and a day by one', () => {
      show({ view: 'week' });
      expect(title()).toMatch(/^Nov 16 – 22, 2026$/);
      press('Next');
      expect(title()).toMatch(/^Nov 23 – 29, 2026$/);

      show({ view: 'day' });
      press('Previous');
      expect(title()).toBe('Monday, November 16, 2026');
    });
  });

  describe('a click on a day', () => {
    it('sets the date and emits once', () => {
      const dates: (Date | undefined)[] = [];
      const clicks: Date[] = [];
      show({});
      fixture.componentInstance.date.subscribe((date) => dates.push(date));
      fixture.componentInstance.dateClick.subscribe((date) => clicks.push(date));

      press('Friday, November 20, 2026');
      expect(clicks.map((date) => date.getDate())).toEqual([20]);
      expect(dates.map((date) => date?.getDate())).toEqual([20]);
      expect(day('Friday, November 20, 2026').classList).toContain('lc-calendar__day-cell--picked');

      // The day that is picked already is still a click, but no change.
      press('Friday, November 20, 2026');
      expect(clicks).toHaveLength(2);
      expect(dates).toHaveLength(1);
    });

    it('keeps the focus on the day when the month around it is a new one', () => {
      show({});
      const button = one<HTMLButtonElement>('button[aria-label="Tuesday, December 1, 2026"]');
      button.focus();
      button.click();
      fixture.detectChanges();

      expect(title()).toBe('December 2026');
      expect(button.isConnected).toBe(false);
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Tuesday, December 1, 2026');
    });
  });

  describe('a day of the month with many events', () => {
    const calls = (count: number): CalendarEvent[] =>
      Array.from({ length: count }, (_, i) => ({ id: `c${i}`, title: `Call ${i + 1}`, start: at(18, 9 + i), end: at(18, 10 + i) }));
    const cell = (): HTMLElement => day('Wednesday, November 18, 2026');

    it('shows four events, since "+1 more" would take the same line', () => {
      show({ events: calls(4) });
      expect(all('.lc-calendar__event-dot', cell())).toHaveLength(4);
      expect(all('.lc-calendar__more', cell())).toHaveLength(0);
    });

    it('shows three of more events and opens the day with the rest', () => {
      const clicks = jest.fn();
      show({ events: calls(6) });
      fixture.componentInstance.dateClick.subscribe(clicks);
      const [more] = all<HTMLButtonElement>('.lc-calendar__more', cell());

      expect(all('.lc-calendar__event-dot', cell())).toHaveLength(3);
      expect(plain(more.textContent)).toBe('+3 more');
      // The name starts with the visible words and says the day (WCAG 2.5.3, 2.4.4).
      expect(more.getAttribute('aria-label')).toBe('+3 more, Wednesday, November 18, 2026');

      more.focus();
      more.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.view()).toBe('day');
      expect(title()).toBe('Wednesday, November 18, 2026');
      expect(all('.lc-calendar__time-event')).toHaveLength(6);
      expect(clicks).not.toHaveBeenCalled();
      // "+3 more" is gone; the pressed view takes the focus.
      expect(plain(document.activeElement?.textContent)).toBe('Day');
    });

    it('names the dots of a narrow calendar with all titles', () => {
      show({ events: calls(5) });
      const [marks] = all('.lc-calendar__marks', cell());
      expect(marks.getAttribute('role')).toBe('img');
      expect(marks.getAttribute('aria-label')).toBe('Call 1, Call 2, Call 3, Call 4, Call 5');
    });
  });

  describe('events in the time grid', () => {
    it('puts events that overlap side by side, and the next one over the whole width', () => {
      show({
        view: 'week',
        events: [
          { id: 'a', title: 'A', start: at(18, 9), end: at(18, 11) },
          { id: 'b', title: 'B', start: at(18, 10), end: at(18, 12) },
          { id: 'c', title: 'C', start: at(18, 11), end: at(18, 13) },
          { id: 'd', title: 'D', start: at(18, 14), end: at(18, 15) },
        ],
      });
      expect(lanes()[2]).toEqual(['A 0/2', 'B 1/2', 'C 0/2', 'D 0/1']);
    });

    it('places an event by its minutes from the first hour', () => {
      show({ view: 'day', startHour: 7, events: [{ id: 'a', title: 'A', start: at(17, 9, 30), end: at(17, 11) }] });
      const block = one('.lc-calendar__time-event');
      expect(block.style.getPropertyValue('--_from')).toBe('150');
      expect(block.style.getPropertyValue('--_minutes')).toBe('90');
    });

    it('keeps an event outside the hours at the edge', () => {
      show({
        view: 'day',
        startHour: 8,
        endHour: 18,
        events: [
          { id: 'early', title: 'Early', start: at(17, 5), end: at(17, 6) },
          { id: 'late', title: 'Late', start: at(17, 20), end: at(17, 21) },
        ],
      });
      expect(all('.lc-calendar__time-event').map((block) => [block.style.getPropertyValue('--_from'), block.style.getPropertyValue('--_minutes')])).toEqual([
        ['0', '24'],
        ['576', '24'],
      ]);
    });

    it('stands on every day it lasts, with its own hours at the start and the end', () => {
      show({ view: 'week', startHour: 6, endHour: 22, events: [{ id: 'a', title: 'A', start: at(17, 14), end: at(19, 10) }] });
      const columns = all('.lc-calendar__time-col').map((column) =>
        all('.lc-calendar__time-event', column).map((block) => [
          block.style.getPropertyValue('--_from'),
          block.style.getPropertyValue('--_minutes'),
        ])
      );
      expect(columns[1]).toEqual([['480', '480']]);
      expect(columns[3]).toEqual([['0', '240']]);
      // The day between is covered from midnight to midnight: a whole day.
      expect(columns[2]).toEqual([]);
      expect(all('.lc-calendar__all-day').map((column) => column.children.length)).toEqual([0, 0, 1, 0, 0, 0, 0]);
    });

    it('does not reach the next day with an end at midnight', () => {
      show({ view: 'week', events: [{ id: 'a', title: 'A', start: at(17, 20), end: at(18) }] });
      expect(lanes().map((column) => column.length)).toEqual([0, 1, 0, 0, 0, 0, 0]);
    });

    it('shows an event without a length', () => {
      show({ view: 'day', events: [{ id: 'a', title: 'A', start: at(17, 9), end: at(17, 9) }] });
      expect(one('.lc-calendar__time-event').style.getPropertyValue('--_minutes')).toBe('24');
      expect(plain(one('.lc-calendar__time-event').getAttribute('aria-label'))).toBe('A, 9 AM');
    });

    it('gives a title of one line the whole width, and a longer event several lines', () => {
      show({
        view: 'day',
        events: [
          { id: 'hour', title: 'An hour', start: at(17, 9), end: at(17, 10) },
          { id: 'two', title: 'Two hours', start: at(17, 11), end: at(17, 13) },
        ],
      });
      const [hour, two] = all('.lc-calendar__time-event');
      expect(hour.classList).toContain('lc-calendar__time-event--line');
      expect(two.classList).not.toContain('lc-calendar__time-event--line');
      expect(two.style.getPropertyValue('--_lines')).toBe('4');
    });

    it('leaves the time out where a column or a lane is too narrow for it, and the title takes its line', () => {
      show({
        view: 'week',
        events: [
          { id: 'a', title: 'A', start: at(17, 9), end: at(17, 11) },
          { id: 'b', title: 'B', start: at(17, 10), end: at(17, 12) },
          { id: 'c', title: 'C', start: at(18, 9), end: at(18, 11) },
        ],
      });
      expect(all('.lc-calendar__time-event').map((block) => block.classList.contains('lc-calendar__time-event--shared'))).toEqual([true, true, false]);
      const css = compile(resolve(__dirname, 'calendar.component.scss')).css;
      for (const [width, event] of [['6.875rem', 'time-event'], ['13.75rem', 'time-event--shared']]) {
        const rule = css.slice(css.indexOf(`@container lc-calendar-column (max-width: ${width})`));
        expect(rule.slice(0, 700)).toMatch(new RegExp(`\\.lc-calendar__${event} \\.lc-calendar__event-title:has\\(\\+ \\.lc-calendar__event-time\\) \\{[^}]*-webkit-line-clamp: calc\\(var\\(--_lines\\) \\+ 1\\);`));
        expect(rule.slice(0, 700)).toMatch(new RegExp(`\\.lc-calendar__${event} \\.lc-calendar__event-time \\{\\s*display: none;`));
      }
    });

    it('draws the now line on today only, and only within the hours', () => {
      show({ view: 'week', startHour: 7 });
      expect(all('.lc-calendar__now')).toHaveLength(1);
      expect(one('.lc-calendar__time-col--today .lc-calendar__now').style.getPropertyValue('--_from')).toBe('120');

      show({ view: 'week', startHour: 10 });
      expect(all('.lc-calendar__now')).toHaveLength(0);
    });
  });

  describe('whole days', () => {
    const crane: CalendarEvent = { id: 'crane', title: 'Crane on site', start: '2026-11-23', end: '2026-11-24', allDay: true };

    it('stand above the hours on each of their days', () => {
      show({ view: 'week', date: at(24), events: [crane] });
      expect(all('.lc-calendar__all-day').map((column) => column.children.length)).toEqual([1, 1, 0, 0, 0, 0, 0]);
      expect(all('.lc-calendar__time-event')).toHaveLength(0);
      expect(plain(one('.lc-calendar__all-day button').getAttribute('aria-label'))).toBe('Crane on site, All day, Nov 23 – 24');
    });

    it('have no row when there are none', () => {
      show({ view: 'week', events: [] });
      expect(all('.lc-calendar__all-day')).toHaveLength(0);
    });

    it('reads a date without a time as that day in the visitor\'s time zone', () => {
      const clicked: CalendarEvent[] = [];
      show({ view: 'week', date: at(24), events: [crane] });
      fixture.componentInstance.eventClick.subscribe((event) => clicked.push(event));
      one<HTMLButtonElement>('.lc-calendar__all-day button').click();
      const start = clicked[0].start as Date;
      expect([start.getDate(), start.getHours()]).toEqual([23, 0]);
    });

    it('come first among the events of a month\'s day', () => {
      show({
        date: at(24),
        events: [{ id: 'visit', title: 'Site visit', start: at(24, 9), end: at(24, 10) }, crane],
      });
      const cell = day('Tuesday, November 24, 2026');
      expect(all('.lc-calendar__event-dot', cell).map((chip) => plain(chip.textContent))).toEqual(['Crane on site', 'Site visit']);
    });
  });

  it('leaves out an event whose date can\'t be read', () => {
    show({ view: 'week', events: [{ id: 'x', title: 'X', start: 'soon', end: 'later' }, { id: 'a', title: 'A', start: at(17, 9), end: at(17, 10) }] });
    expect(all('.lc-calendar__time-event')).toHaveLength(1);
  });

  describe('times', () => {
    const time = (locale: string, start: Date, end: Date): string => {
      show({ view: 'day', locale, events: [{ id: 'a', title: 'A', start, end }] });
      return plain(one('.lc-calendar__event-time').textContent);
    };

    it('are short on a 12-hour clock and full on a 24-hour clock', () => {
      expect(time('en-US', at(17, 10), at(17, 12))).toBe('10 AM – 12 PM');
      expect(time('en-US', at(17, 9), at(17, 10, 30))).toBe('9:00 – 10:30 AM');
      expect(time('de-DE', at(17, 9), at(17, 10, 30))).toBe('9:00–10:30');
    });
  });

  describe('the lists of a narrow calendar', () => {
    const events: CalendarEvent[] = [
      { id: 'visit', title: 'Site visit', start: at(24, 9), end: at(24, 10, 30), accent: 2 },
      { id: 'delivery', title: 'Substrate delivery', start: at(24, 10), end: at(24, 12), accent: 2 },
      { id: 'care', title: 'Autumn care', start: at(26, 13), end: at(26, 16), accent: 3 },
    ];
    const entries = (within: ParentNode = root): string[] => all('.lc-calendar__entry-title', within).map((entry) => plain(entry.textContent));

    it('name the events of the picked day under a month', () => {
      show({ date: at(24), events });
      expect(all('.lc-calendar__agenda-day')).toHaveLength(1);
      expect(plain(one('.lc-calendar__agenda-date').textContent)).toBe('Tuesday, November 24');
      expect(entries()).toEqual(['Site visit', 'Substrate delivery']);
      // A tap on a day changes the list; a screen reader hears it.
      expect(one('.lc-calendar__agenda').getAttribute('aria-live')).toBe('polite');

      press('Friday, November 20, 2026');
      expect(entries()).toEqual([]);
      expect(plain(one('.lc-calendar__agenda-empty').textContent)).toBe('No events');
    });

    it('list the seven days of a week', () => {
      show({ view: 'week', date: at(24), events });
      const days = all('.lc-calendar__agenda-day');
      expect(days.map((element) => entries(element).length)).toEqual([0, 2, 0, 1, 0, 0, 0]);
      expect(all('.lc-calendar__agenda-date').every((head) => head.tagName === 'BUTTON')).toBe(true);
      expect(one('.lc-calendar__agenda').hasAttribute('aria-live')).toBe(false);
    });

    // Stated reason (4.2): the day has a list too, for enlarged text in a calendar of at most
    // 15rem. Else the sheet keeps it away, so the day still shows its hours at every width.
    it('name the events of the day, which shows its hours except at enlarged text in a very narrow calendar', () => {
      const NARROW = /^@container lc-calendar \(max-width: 40rem\)$/;
      const DAY = /^@container style\(--_lc-text-enlarged: 1px\) @container lc-calendar \(max-width: 15rem\)$/;
      const GRID = '.lc-calendar__time-grid--day';
      show({ view: 'day', date: at(24), events });
      expect(entries()).toEqual(['Site visit', 'Substrate delivery']);
      // The title above names the date, so nothing stands over the events.
      expect(all('.lc-calendar__agenda-head')).toHaveLength(0);
      expect(one('.lc-calendar__agenda').hasAttribute('aria-live')).toBe(false);

      const file = 'calendar/calendar.component.scss';
      expect(valuesOf(file, '.lc-calendar__agenda')).toEqual({ display: 'none' });
      expect(valuesOf(file, `${GRID} ~ .lc-calendar__agenda`, NARROW)).toEqual({ display: 'none' });
      expect(valuesOf(file, GRID, DAY)).toEqual({ display: 'none' });
      expect(valuesOf(file, `${GRID} ~ .lc-calendar__agenda`, DAY)).toMatchObject({ display: 'block', 'border-block-start': 'none' });
    });

    it('say "No events" for an empty day, in a line of 44 px', () => {
      show({ view: 'day', date: at(25), events });
      expect(entries()).toEqual([]);
      expect(all('.lc-calendar__agenda-date')).toHaveLength(0);
      expect(plain(one('.lc-calendar__agenda-head').textContent)).toBe('No events');
      expect(
        valuesOf('calendar/calendar.component.scss', '.lc-calendar__time-grid--day ~ .lc-calendar__agenda .lc-calendar__agenda-head', /max-width: 15rem/)
      ).toEqual({ 'align-items': 'center', 'min-block-size': '44px' });
    });

    it('emit the date on the free area of the day, and an event only its own click', () => {
      const dates = jest.fn();
      const clicked = jest.fn();
      fixture.componentInstance.dateClick.subscribe(dates);
      fixture.componentInstance.eventClick.subscribe(clicked);
      show({ view: 'day', date: at(24), events });
      one('.lc-calendar__agenda-day').click();
      expect(dates.mock.calls.map(([date]) => date.getDate())).toEqual([24]);
      one('.lc-calendar__entry').click();
      expect(dates).toHaveBeenCalledTimes(1);
      expect(clicked).toHaveBeenCalledTimes(1);

      // The days of a month and a week keep their own buttons.
      for (const view of ['month', 'week']) {
        show({ view, date: at(24), events });
        one('.lc-calendar__agenda-day').click();
      }
      expect(dates).toHaveBeenCalledTimes(1);
    });

    it('emit the click on an event', () => {
      const clicked = jest.fn();
      show({ date: at(24), events });
      fixture.componentInstance.eventClick.subscribe(clicked);
      all<HTMLButtonElement>('.lc-calendar__entry')[1].click();
      expect(clicked.mock.calls.map(([event]) => event.id)).toEqual(['delivery']);
    });
  });

  it('takes the new labels', () => {
    show({
      view: 'week',
      date: at(24),
      events: [{ id: 'crane', title: 'Kran vor Ort', start: at(24), end: at(24), allDay: true }],
      labels: { view: 'Ansicht', allDay: 'Ganztägig', noEvents: 'Keine Termine', more: '+{count} weitere' },
    });
    expect(one('.lc-calendar__view-toggle').getAttribute('aria-label')).toBe('Ansicht');
    expect(plain(one('.lc-calendar__time-header .lc-calendar__sr-only').textContent)).toBe('Ganztägig');
    expect(plain(one('.lc-calendar__entry-time').textContent)).toBe('Ganztägig');
    expect(plain(one('.lc-calendar__agenda-empty').textContent)).toBe('Keine Termine');
  });


  // jsdom has no layout: the page that shows it is the calendar beside two cards in the demo.
  it('fills the height of its row: the host like `lc-card`, the weeks share the room', () => {
    const css = compile(resolve(__dirname, 'calendar.component.scss')).css;
    expect(css).toMatch(/:host \{[^}]*block-size: 100%;/);
    expect(css).toMatch(/\n\.lc-calendar \{[^}]*display: flex;[^}]*min-block-size: 100%;/);
    expect(css).toMatch(/\.lc-calendar__month \{\s*flex: 1;/);
    expect(css).toMatch(/\.lc-calendar__week-row \{\s*flex: 1 0 auto;/);
  });

  it('shows every hour, without a scroll area of its own, and the hours share the room too', () => {
    const css = compile(resolve(__dirname, 'calendar.component.scss')).css;
    const grid = css.slice(css.indexOf('\n.lc-calendar__time-grid {'), css.indexOf('}', css.indexOf('\n.lc-calendar__time-grid {')));
    expect(grid).not.toMatch(/overflow|max-block-size/);
    expect(css).toMatch(/\.lc-calendar__time-slot \{[^}]*flex: 1 0 var\(--_hour\);/);
    // Events count in parts of the column, whose height is the hours' and what the row adds.
    expect(css).toMatch(/\.lc-calendar__time-event \{[^}]*inset-block-start: calc\(var\(--_from\) \/ var\(--_span\) \* 100%\);/);
    show({ view: 'day', startHour: 7, endHour: 18 });
    expect(one('.lc-calendar__time-grid').style.getPropertyValue('--_span')).toBe('660');
    // The days of a week stay below the header of the shell while the page scrolls.
    expect(css).toMatch(/\.lc-calendar__time-header \{\s*position: sticky;\s*inset-block-start: var\(--_lc-app-shell-header, 0px\);/);
    expect(css).toMatch(/\n\.lc-calendar \{[^}]*overflow: clip;/);
  });
});

/** Without background graphics a sheet showed names only: the tone, the area and today are grounds. */
describe('CalendarComponent: on paper (4.3)', () => {
  it.each([
    ['the event of a month', '.lc-calendar__event-dot'],
    ['the event of an hour', '.lc-calendar__time-event'],
    ['the dot in the list of a narrow calendar', '.lc-calendar__entry::before'],
    ['the dot in the month of a narrow calendar', '.lc-calendar__mark'],
    ['the number of today and of the picked day', '.lc-calendar__day-number'],
    ['the date of today in the week', '.lc-calendar__date--today'],
    ['the line of the time now', '.lc-calendar__now'],
  ])('%s keeps its ground without background graphics', (_, selector) => {
    expect(valuesOf('calendar/calendar.component.scss', selector, /^@media print$/)).toEqual({ 'print-color-adjust': 'exact' });
  });
});
