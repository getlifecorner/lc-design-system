import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  model,
  output,
  computed,
} from '@angular/core';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { injectLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

export type CalendarView = 'day' | 'week' | 'month';

/** UI strings of the calendar chrome; override individual keys via the `labels` input. */
export interface CalendarLabels {
  today: string;
  day: string;
  week: string;
  month: string;
  previous: string;
  next: string;
  /** Accessible name of the switch between day, week and month (since 4.0). */
  view: string;
  /** The time of an event that covers whole days (since 4.0). */
  allDay: string;
  /** A day without events in the lists of a narrow calendar (since 4.0). */
  noEvents: string;
  /** The events of a month's day that have no room; `{count}` is their number (since 4.0). */
  more: string;
}

const DEFAULT_LABELS: CalendarLabels = {
  today: 'Today',
  day: 'Day',
  week: 'Week',
  month: 'Month',
  previous: 'Previous',
  next: 'Next',
  view: 'View',
  allDay: 'All day',
  noEvents: 'No events',
  more: '+{count} more',
};

/** Tone of an event. */
export type CalendarEventTone = Exclude<Tone, 'pending'>;

/** One of the six area colours (`--lc-area-1` to `--lc-area-6`). */
export type CalendarEventAccent = 1 | 2 | 3 | 4 | 5 | 6;

export interface CalendarEvent {
  id: string;
  title: string;
  /** Start; a date without a time (`'2026-11-18'`) is that day in the visitor's time zone. */
  start: Date | string;
  /** End. An event that ends at midnight doesn't touch the next day. */
  end: Date | string;
  /** What the event says. @default 'primary' */
  tone?: CalendarEventTone;
  /**
   * Where the event belongs: the area colour of its project or its calendar (since 4.0).
   * Wins over the look of `tone`. Name the area in the `title`, or in a legend beside the
   * calendar, since the colour alone doesn't say it.
   */
  accent?: CalendarEventAccent;
  /** Covers whole days, from the day of `start` to the day of `end`, both included. @default false */
  allDay?: boolean;
}

/** An event with parsed dates. */
type DatedEvent = CalendarEvent & { start: Date; end: Date };

/** An event as one entry: its time in words, and the accessible name made of title and time. */
interface EventEntry {
  readonly event: DatedEvent;
  readonly time: string;
  readonly label: string;
}

/** An event in the time grid: its place in minutes, and its lane beside the events it overlaps. */
interface EventBlock extends EventEntry {
  readonly from: number;
  readonly minutes: number;
  readonly lane: number;
  lanes: number;
  /** The lines the title has room for, and whether the time fits below it. */
  readonly titleLines: number;
  readonly showsTime: boolean;
}

interface DayCell {
  readonly date: Date;
  readonly isToday: boolean;
  readonly isPicked: boolean;
  readonly isCurrentMonth: boolean;
  readonly label: string;
  /** The entries that have room in the cell, and the text for the rest. */
  readonly shown: readonly EventEntry[];
  readonly more: string;
  /** The titles of all events: the name of the dots of a narrow calendar. */
  readonly titles: string;
}

interface GridDay {
  readonly date: Date;
  readonly weekday: string;
  readonly ariaLabel: string;
  readonly isToday: boolean;
  readonly allDay: readonly EventEntry[];
  readonly blocks: readonly EventBlock[];
}

interface AgendaDay {
  readonly date: Date;
  readonly label: string;
  readonly isToday: boolean;
  readonly entries: readonly EventEntry[];
}

interface HourSlot {
  readonly hour: number;
  readonly label: string;
}

/** The events a day cell of the month has room for, with one more line for a fourth or for "+n more". */
const CHIPS = 3;
/** The shortest block of the time grid, in minutes: 24 px at the default height of an hour. */
const SHORTEST = 24;
/** A line of text and the padding of a block, in minutes at the default height of an hour. */
const LINE = 19.5;
const PADDING = 6;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Calendar component for date-based event display and navigation.
 *
 * Use for events with times on days and weeks; one date in a field is
 * `lc-datepicker`, one state per month is `lc-month-grid`.
 *
 * Features:
 * - Day, week, and month view modes
 * - Events in six tones, or in the area colour of their project (`accent`, since 4.0)
 * - Navigation controls for previous/next/today
 * - Configurable first day of week and locale
 * - Time grid for day and week views with hourly slots; events that overlap stand side by
 *   side, and events of whole days have a row above the hours (since 4.0)
 * - Follows its own width (since 4.0): below 40rem a month shows dots and, under it, the
 *   events of the picked day, and a week is a list of its seven days
 * - Click handlers for events and date cells
 *
 * Targets (since 3.64): below 1024 px the nav, today and view buttons take
 * taps on 44 × 44 px. In the month view the day cell (about 44 × 52 px at
 * 360 px, seven equal columns) is the day's target; its event chips are
 * 24 px high (WCAG 2.5.8 by size), as seven columns leave no room for 44 px
 * chips. A narrow calendar shows dots instead and lists the events of the
 * picked day on rows of 44 px. Event chips use the tone's quiet ground and
 * its ink (at least 4.5:1).
 *
 * @cssprop [--lc-calendar-hour-height=3.75rem] Least height of an hour in the week and day views (since 4.0). All hours
 *   show and the page scrolls; in a row of a grid they share the height of the row.
 *
 * @example
 * ```html
 * <lc-calendar [events]="events" view="month" [firstDayOfWeek]="1" />
 * ```
 */
@Component({
  selector: 'lc-calendar',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class CalendarComponent {
  /**
   * The calendar as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /**
   * Current view mode. Two-way bindable; the view toggle writes it and emits `viewChange`.
   * @default 'month'
   */
  view = model<CalendarView>('month');

  /**
   * Events to display.
   * @default []
   */
  events = input<CalendarEvent[]>([]);

  /**
   * First day of week (0=Sunday, 1=Monday).
   * @default 1
   */
  firstDayOfWeek = input<number>(1);

  /**
   * BCP 47 locale of the dates. Empty: the language of the page (the closest `lang`), else English.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Built-in texts over the English defaults. German: `{ today: 'Heute', day: 'Tag', week: 'Woche',
   * month: 'Monat', previous: 'Zurück', next: 'Weiter', view: 'Ansicht', allDay: 'Ganztägig',
   * noEvents: 'Keine Termine', more: '+{count} weitere' }`.
   * @default {}
   */
  labels = input<Partial<CalendarLabels>>({});

  /**
   * Start hour for day/week view. An earlier event stays visible at the top edge.
   * @default 6
   */
  startHour = input<number>(6);

  /**
   * End hour for day/week view. A later event stays visible at the bottom edge.
   * @default 22
   */
  endHour = input<number>(22);

  /** Emits when an event is clicked. */
  eventClick = output<CalendarEvent>();

  /**
   * Emits when a day is clicked: a cell of the month, a day of the week, the empty time
   * grid. The calendar moves to that day by itself (`date`, since 4.0); the view stays.
   */
  dateClick = output<Date>();

  /**
   * The day whose month, week or day the calendar shows (since 4.0). Two-way
   * bindable: the arrows, "Today" and a click on a day write it and emit
   * `dateChange`. Unset, the calendar starts on today.
   * @default undefined
   */
  date = model<Date | undefined>(undefined);

  /**
   * The day that counts as today (since 4.0): its mark, the target of "Today" and
   * the now line of the week and day views. For fixed sample data, tests and
   * prerendered pages, so that server and browser agree. Unset, the visitor's own
   * day.
   * @default undefined
   */
  today = input<Date | undefined>(undefined);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly lang = injectLang(this.locale);

  private readonly startDay = new Date();

  /** The day the views show: the `date` input, or the day the calendar started on. */
  protected readonly currentDate = computed(() => this.date() ?? this.startDay);

  /** The day that counts as today: the `today` input, or the visitor's own day. */
  protected readonly todayDate = computed(() => this.today() ?? new Date());

  /** The now line in minutes from the first hour, or null outside the grid. */
  protected readonly now = computed<number | null>(() => {
    const now = this.todayDate();
    const minutes = (now.getHours() - this.startHour()) * 60 + now.getMinutes();
    return minutes >= 0 && now.getHours() < this.endHour() ? minutes : null;
  });

  protected readonly text = computed<CalendarLabels>(() => ({ ...DEFAULT_LABELS, ...this.labels() }));

  protected readonly views: readonly CalendarView[] = ['day', 'week', 'month'];

  protected readonly headerTitle = computed(() => {
    const d = this.currentDate();
    const loc = this.lang();
    const v = this.view();
    if (v === 'month') {
      return d.toLocaleDateString(loc, { month: 'long', year: 'numeric' });
    }
    if (v === 'week') {
      const start = weekStart(d, this.firstDayOfWeek());
      return range(loc, { day: 'numeric', month: 'short', year: 'numeric' }, start, addDays(start, 6));
    }
    // On a phone the title breaks after the weekday, not inside the date.
    return new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      .formatToParts(d)
      .map(({ type, value }, i, parts) => (type === 'literal' && parts[i - 1]?.type !== 'weekday' ? value.replace(/ /g, '\u00a0') : value))
      .join('');
  });

  protected readonly weekDayNames = computed(() => {
    const loc = this.lang();
    const fdow = this.firstDayOfWeek();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2024, 0, fdow + i); // Jan 2024 starts on Monday
      return d.toLocaleDateString(loc, { weekday: 'short' });
    });
  });

  protected readonly monthGrid = computed((): DayCell[][] => {
    const d = this.currentDate();
    const month = d.getMonth();
    const today = this.todayDate();
    const more = this.text().more;
    const first = weekStart(new Date(d.getFullYear(), month, 1), this.firstDayOfWeek());

    return Array.from({ length: 6 }, (_, w) =>
      Array.from({ length: 7 }, (_unused, wd): DayCell => {
        const date = addDays(first, w * 7 + wd);
        const entries = this.entriesOn(date);
        // A single event more takes the line "+1 more" would take.
        const shown = entries.length > CHIPS + 1 ? entries.slice(0, CHIPS) : entries;
        const rest = entries.length - shown.length;
        return {
          date,
          isToday: isSameDay(date, today),
          isPicked: isSameDay(date, d),
          isCurrentMonth: date.getMonth() === month,
          label: this.dateLabel(date),
          shown,
          more: rest > 0 ? more.replace('{count}', String(rest)) : '',
          titles: entries.map(({ event }) => event.title).join(', '),
        };
      })
    );
  });

  protected readonly hourSlots = computed((): HourSlot[] => {
    const start = this.startHour();
    const loc = this.lang();
    const format = new Intl.DateTimeFormat(loc, usesHalfDays(loc) ? { hour: 'numeric' } : { hour: '2-digit', minute: '2-digit' });
    return Array.from({ length: Math.max(0, this.endHour() - start) }, (_, i) => ({
      hour: start + i,
      label: format.format(new Date(2024, 0, 1, start + i)),
    }));
  });

  /** The columns of the time grid: seven days in the week view, one in the day view. */
  protected readonly gridDays = computed((): GridDay[] => {
    const d = this.currentDate();
    const loc = this.lang();
    const today = this.todayDate();
    const week = this.view() === 'week';
    const first = week ? weekStart(d, this.firstDayOfWeek()) : d;

    return Array.from({ length: week ? 7 : 1 }, (_, i): GridDay => {
      const date = addDays(first, i);
      const weekday = date.toLocaleDateString(loc, { weekday: 'short' });
      const entries = this.entriesOn(date);
      return {
        date,
        weekday,
        // The visible text, then the day's own month and year (WCAG 2.5.3 Label
        // in Name): "Mon 19, October 2026".
        ariaLabel: `${weekday} ${date.getDate()}, ${date.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}`,
        isToday: isSameDay(date, today),
        allDay: entries.filter(({ event }) => coversDay(event, date)),
        blocks: this.blocks(entries.filter(({ event }) => !coversDay(event, date)), date),
      };
    });
  });

  /** Whether the time grid has a row for events of whole days. */
  protected readonly hasAllDay = computed(() => this.gridDays().some((day) => day.allDay.length > 0));

  /**
   * The lists of a narrow calendar: the picked day under a month, the seven days in
   * place of the time grid of a week. They are always in the page, and the sheet
   * decides by the calendar's width which of them shows.
   */
  protected readonly agenda = computed((): AgendaDay[] => {
    const view = this.view();
    if (view === 'day') return [];
    const d = this.currentDate();
    const loc = this.lang();
    const today = this.todayDate();
    const week = view === 'week';
    const first = week ? weekStart(d, this.firstDayOfWeek()) : d;
    return Array.from({ length: week ? 7 : 1 }, (_, i): AgendaDay => {
      const date = addDays(first, i);
      return {
        date,
        label: date.toLocaleDateString(loc, { weekday: week ? 'short' : 'long', day: 'numeric', month: 'long' }),
        isToday: isSameDay(date, today),
        entries: this.entriesOn(date),
      };
    });
  });

  /** The events with parsed dates in the order of a day: whole days first, then by start. */
  private readonly entries = computed((): EventEntry[] => {
    const allDay = this.text().allDay;
    const loc = this.lang();
    return this.events()
      .map((e): DatedEvent => {
        const start = toDate(e.start);
        const end = toDate(e.end);
        return { ...e, start, end: end < start ? start : end };
      })
      // A date that can't be read has no day to stand on.
      .filter(({ start, end }) => !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()))
      .sort((a, b) => Number(b.allDay ?? false) - Number(a.allDay ?? false) || a.start.getTime() - b.start.getTime())
      .map((event): EventEntry => {
        const time = timeText(event, loc, allDay);
        return { event, time, label: `${event.title}, ${time}` };
      });
  });

  protected navigatePrev(): void {
    this.navigate(-1);
  }

  protected navigateNext(): void {
    this.navigate(1);
  }

  protected navigateToday(): void {
    this.date.set(new Date(this.todayDate()));
  }

  protected setView(v: CalendarView): void {
    this.view.set(v);
  }

  protected onEventClick(event: CalendarEvent, e: Event): void {
    // The event button sits inside a clickable cell/column; don't let it count as a date click too.
    e.stopPropagation();
    this.eventClick.emit(event);
  }

  protected onDateClick(date: Date, e?: Event): void {
    e?.stopPropagation();
    if (!isSameDay(date, this.currentDate())) {
      this.keepFocus('.lc-calendar__day-number[aria-pressed]');
      this.date.set(date);
    }
    this.dateClick.emit(date);
  }

  /** Opens the day view of a month's day that has more events than room. */
  protected showDay(date: Date, e: Event): void {
    e.stopPropagation();
    this.keepFocus('.lc-calendar__view-toggle [aria-pressed="true"]');
    this.date.set(date);
    this.view.set('day');
  }

  /** Full, localized accessible name for a day button (e.g. "Montag, 15. Januar 2024"). */
  private dateLabel(date: Date): string {
    return date.toLocaleDateString(this.lang(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  private entriesOn(date: Date): EventEntry[] {
    return this.entries().filter(({ event }) => isOnDay(event, date));
  }

  /**
   * Places the events of a day: cut to the hours shown, so an earlier or later event
   * stays visible at the edge, and in lanes side by side where they overlap.
   */
  private blocks(entries: readonly EventEntry[], day: Date): EventBlock[] {
    const first = this.startHour() * 60;
    const last = Math.max(this.endHour() * 60, first + SHORTEST);
    const placed = entries
      .map((entry) => {
        const { start, end } = entry.event;
        const from = Math.min(Math.max(start < day ? 0 : minutesOf(start), first), last - SHORTEST);
        const to = end >= addDays(day, 1) ? 24 * 60 : minutesOf(end);
        return { entry, from, to: Math.min(Math.max(to, from + SHORTEST), last) };
      })
      .sort((a, b) => a.from - b.from);

    const blocks: EventBlock[] = [];
    let group: EventBlock[] = [];
    let lanes: number[] = [];
    for (const { entry, from, to } of placed) {
      // Nothing of the group reaches this event: the next group starts with its own lanes.
      if (lanes.every((end) => end <= from)) {
        group = [];
        lanes = [];
      }
      const free = lanes.findIndex((end) => end <= from);
      const lane = free < 0 ? lanes.length : free;
      lanes[lane] = to;
      const minutes = to - from;
      const lines = Math.floor((minutes - PADDING) / LINE);
      const block: EventBlock = {
        ...entry,
        from: from - first,
        minutes,
        lane,
        lanes: 1,
        titleLines: Math.max(1, lines - 1),
        showsTime: lines > 1,
      };
      group.push(block);
      blocks.push(block);
      for (const member of group) member.lanes = lanes.length;
    }
    return blocks;
  }

  private navigate(direction: number): void {
    const d = this.currentDate();
    const v = this.view();
    if (v !== 'month') {
      this.date.set(addDays(d, v === 'week' ? direction * 7 : direction));
      return;
    }
    // The 31st has no place in a shorter month: its last day, not the month after it.
    const next = new Date(d);
    next.setDate(1);
    next.setMonth(next.getMonth() + direction);
    next.setDate(Math.min(d.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
    this.date.set(next);
  }

  /**
   * A click can rebuild the place it was made on (a day of the next month, "+2 more").
   * The focus then goes to `selector` instead of getting lost (WCAG 2.4.3).
   */
  private keepFocus(selector: string): void {
    const host = this.host.nativeElement;
    const before = this.document.activeElement;
    if (!before || !host.contains(before)) return;
    afterNextRender(
      () => {
        if (!before.isConnected) host.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
      },
      { injector: this.injector }
    );
  }
}

/** A date without a time is that day in the visitor's time zone, not midnight in UTC. */
function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const day = DATE_ONLY.exec(value);
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
}

/** Midnight of the day `days` after `date`. */
function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function weekStart(date: Date, firstDayOfWeek: number): Date {
  return addDays(date, -((date.getDay() - firstDayOfWeek + 7) % 7));
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function minutesOf(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function isOnDay(event: DatedEvent, date: Date): boolean {
  const from = addDays(date, 0);
  const to = addDays(date, 1);
  if (event.allDay) return event.start < to && event.end >= from;
  // An end at midnight belongs to the day before; an event without a length to its own day.
  return event.start < to && (event.end > from || event.start >= from);
}

/** Whether an event covers the whole day: an all-day event, or the days between its first and last. */
function coversDay(event: DatedEvent, date: Date): boolean {
  return !!event.allDay || (event.start <= addDays(date, 0) && event.end >= addDays(date, 1));
}

/** Whether a locale counts the hours twice to twelve ("9 AM"). */
function usesHalfDays(locale: string): boolean {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 === true;
}

/** "16.–22. Nov. 2026", as the locale writes a range of dates. */
function range(locale: string, options: Intl.DateTimeFormatOptions, start: Date, end: Date): string {
  // ES2021; the compiler's library of the kit is older.
  const format = new Intl.DateTimeFormat(locale, options) as Intl.DateTimeFormat & {
    formatRange(start: Date, end: Date): string;
  };
  return format.formatRange(start, end);
}

/** When an event is: "10:00–11:30", "9:00 – 10:30 AM", "2 – 3 PM", "All day", with the dates when it lasts longer than a day. */
function timeText({ start, end, allDay }: DatedEvent, locale: string, allDayText: string): string {
  if (allDay) {
    return isSameDay(start, end) ? allDayText : `${allDayText}, ${range(locale, { day: 'numeric', month: 'short' }, start, end)}`;
  }
  // Full hours without minutes on a 12-hour clock, as on the axis: "10 AM – 12 PM".
  const hoursOnly = usesHalfDays(locale) && !start.getMinutes() && !end.getMinutes();
  const time: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: hoursOnly ? undefined : '2-digit' };
  if (!isSameDay(start, end)) return range(locale, { day: 'numeric', month: 'short', ...time }, start, end);
  if (start.getTime() === end.getTime()) return start.toLocaleTimeString(locale, time);
  return usesHalfDays(locale)
    ? range(locale, time, start, end)
    : `${start.toLocaleTimeString(locale, time)}–${end.toLocaleTimeString(locale, time)}`;
}
