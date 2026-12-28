import type { Meta, StoryObj } from '@storybook/angular';
import { CalendarComponent, type CalendarEvent, type CalendarLabels } from './calendar.component';

/** "Today" of the sample company: Tuesday, 17 November 2026, 9:00. */
const today = new Date(2026, 10, 17, 9, 0);

const at = (day: number, hour = 0, minute = 0): Date => new Date(2026, 10, day, hour, minute);

/** The site visits of November 2026; the area colour is the one of the project. */
const visits: CalendarEvent[] = [
  { id: 'v1', title: 'Check the roof load on site', start: at(3, 9), end: at(3, 11), accent: 1 },
  { id: 'v2', title: 'Measure the terrace', start: at(10, 11), end: at(10, 12, 30), accent: 4 },
  { id: 'v3', title: 'Inspect the waterproofing', start: at(12, 14), end: at(12, 16), accent: 2 },
  { id: 'v4', title: 'Choose the lights on site', start: at(18, 10), end: at(18, 11, 30), accent: 1 },
  { id: 'v5', title: 'Take a soil sample', start: at(20, 14), end: at(20, 15), accent: 5 },
  { id: 'v8', title: 'Crane on site', start: at(23), end: at(24), allDay: true, accent: 2 },
  { id: 'v6', title: 'Site visit', start: at(24, 9), end: at(24, 10, 30), accent: 2 },
  { id: 'v9', title: 'Substrate delivery', start: at(24, 10), end: at(24, 12), accent: 2 },
  { id: 'v10', title: 'Sign off the waterproofing', start: at(24, 14), end: at(24, 15), accent: 2 },
  { id: 'v7', title: 'Autumn care', start: at(26, 13), end: at(26, 16), accent: 3 },
];

const titlesDe: Record<string, string> = {
  v1: 'Traglast vor Ort prüfen',
  v2: 'Terrasse aufmessen',
  v3: 'Abdichtung prüfen',
  v4: 'Leuchten vor Ort auswählen',
  v5: 'Bodenprobe nehmen',
  v6: 'Ortstermin',
  v7: 'Herbstpflege',
  v8: 'Kran vor Ort',
  v9: 'Substratlieferung',
  v10: 'Abdichtung abnehmen',
};
const visitsDe = visits.map((visit): CalendarEvent => ({ ...visit, title: titlesDe[visit.id] }));

const labelsDe: CalendarLabels = {
  today: 'Heute',
  day: 'Tag',
  week: 'Woche',
  month: 'Monat',
  previous: 'Zurück',
  next: 'Weiter',
  view: 'Ansicht',
  allDay: 'Ganztägig',
  noEvents: 'Keine Termine',
  more: '+{count} weitere',
};

const meta: Meta<CalendarComponent> = {
  title: 'Data Display/Calendar',
  component: CalendarComponent,
  tags: ['autodocs'],
  argTypes: {
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    view: {
      control: 'inline-radio',
      options: ['day', 'week', 'month'],
      description: 'Day, week or month. Two-way bindable; the switch in the head writes it. Since 4.2 a day in a calendar of at most 15rem is the list of its events when the text is enlarged (from 125 %).',
      table: { defaultValue: { summary: "'month'" } },
    },
    date: {
      control: 'date',
      description: 'Since 4.0: the day whose month, week or day the calendar shows. Two-way bindable; the arrows, "Today" and a click on a day write it. Unset, it starts on today.',
      table: { defaultValue: { summary: 'undefined (today)' } },
    },
    today: {
      control: 'date',
      description: 'Since 4.0: the day that counts as today (its mark, the target of "Today", the now line). For fixed sample data, tests and prerendered pages. Unset, the visitor\'s own day.',
      table: { defaultValue: { summary: 'undefined (the visitor\'s day)' } },
    },
    events: {
      control: 'object',
      description: 'The events: `id`, `title`, `start` and `end` (a `Date` or an ISO string), and optionally `tone`, `accent` (since 4.0) and `allDay`.',
      table: { defaultValue: { summary: '[]' } },
    },
    firstDayOfWeek: {
      control: 'number',
      description: 'First day of the week: 0 is Sunday, 1 is Monday.',
      table: { defaultValue: { summary: '1' } },
    },
    startHour: {
      control: 'number',
      description: 'First hour of the week and day views. An earlier event stays visible at the top edge.',
      table: { defaultValue: { summary: '6' } },
    },
    endHour: {
      control: 'number',
      description: 'Last hour of the week and day views. A later event stays visible at the bottom edge.',
      table: { defaultValue: { summary: '22' } },
    },
    locale: {
      control: 'text',
      description: 'BCP 47 locale of the dates and times. Empty: the language of the page.',
      table: { defaultValue: { summary: "''" } },
    },
    labels: {
      control: 'object',
      description: 'Built-in texts: `today`, `day`, `week`, `month`, `previous`, `next`, and since 4.0 `view`, `allDay`, `noEvents` and `more`. Single keys can be set.',
      table: { defaultValue: { summary: '{} (English)' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Calendar component for date-based event display and navigation.

Use for events with times on days and weeks; one date in a field is \`lc-datepicker\`, one state per month is \`lc-month-grid\`.

**Key Features:**
- Day, week, and month view modes
- Events in six tones, or in the area colour of their project (\`accent\`, since 4.0)
- Navigation controls for previous/next/today; a click on a day moves the calendar there (\`date\`, since 4.0)
- Configurable first day of week and locale
- Built-in labels (Today, Day, Week, Month, …) are English by default; \`labels\` overrides single keys. The German stories set all of them.
- Time grid for day and week views with hourly slots. Events that overlap stand side by side, and events of whole days have a row above the hours (since 4.0).
- A day of the month with more than four events shows three and "+n more", which opens the day (since 4.0)
- Click handlers for events and date cells

**In a narrow place** (since 4.0): the calendar follows its own width, not the window's. Below 40rem a month shows a dot per event and lists the picked day under the grid, and a week is a list of its seven days. With enlarged text (from 125 %) a day in a calendar of at most 15rem is the list of its events (since 4.2).

**Colour never stands alone:** \`accent\` says where an event belongs. Name the project in the title, or put a legend beside the calendar.
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<CalendarComponent>;

export const MonthView: Story = {
  render: () => ({
    template: `<lc-calendar view="month" [date]="today" [today]="today" [events]="events" />`,
    props: { today, events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** The current week with the now line. An hour is at least 60 px high; `--lc-calendar-hour-height` changes it. */
export const WeekView: Story = {
  render: () => ({
    template: `<lc-calendar view="week" [startHour]="7" [endHour]="18" [date]="today" [today]="today" [events]="events" />`,
    props: { today, events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const DayView: Story = {
  render: () => ({
    template: `<lc-calendar view="day" [startHour]="7" [endHour]="18" [date]="date" [today]="today" [events]="events" />`,
    props: { today, date: at(24), events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Since 4.0: events of whole days stand above the hours, and events that overlap share the width of the day. */
export const FullWeek: Story = {
  name: 'Whole days and overlaps',
  render: () => ({
    template: `<lc-calendar view="week" [startHour]="7" [endHour]="18" [date]="date" [today]="today" [events]="events" />`,
    props: { today, date: at(24), events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Since 4.0: a day with more than four events shows three of them. "+3 more" opens the day. */
export const MoreThanRoom: Story = {
  name: 'More events than room',
  render: () => ({
    template: `<lc-calendar [date]="today" [today]="today" [events]="events" />`,
    props: {
      today,
      events: [
        { id: 'c1', title: 'Call about #2041', start: at(17, 9, 30), end: at(17, 10), tone: 'danger' },
        { id: 'c2', title: 'Call about #2042', start: at(17, 10), end: at(17, 10, 30), tone: 'danger' },
        { id: 'c3', title: 'Call about #2045', start: at(17, 11), end: at(17, 11, 30), tone: 'warning' },
        { id: 'c4', title: 'Call about #2046', start: at(17, 13), end: at(17, 13, 30), tone: 'warning' },
        { id: 'c5', title: 'Call about #2047', start: at(17, 14), end: at(17, 14, 30), tone: 'neutral' },
        { id: 'c6', title: 'Call about #2048', start: at(17, 15), end: at(17, 15, 30), tone: 'neutral' },
      ] satisfies CalendarEvent[],
    },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** `tone` says what an event means; its title says it in words. */
export const Tones: Story = {
  render: () => ({
    template: `<lc-calendar [date]="today" [today]="today" [events]="events" />`,
    props: {
      today,
      events: [
        { id: 't1', title: 'INV-2026-0407 paid', start: at(4), end: at(4), allDay: true, tone: 'success' },
        { id: 't2', title: 'INV-2026-0408 overdue', start: at(11), end: at(11), allDay: true, tone: 'danger' },
        { id: 't3', title: 'INV-2026-0412 draft', start: at(16), end: at(16), allDay: true, tone: 'neutral' },
        { id: 't4', title: 'INV-2026-0409 due', start: at(18), end: at(18), allDay: true, tone: 'warning' },
        { id: 't5', title: 'Site visit', start: at(24, 9), end: at(24, 10, 30), tone: 'primary' },
        { id: 't6', title: 'Autumn care', start: at(26, 13), end: at(26, 16), tone: 'info' },
      ] satisfies CalendarEvent[],
    },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const Empty: Story = {
  render: () => ({
    template: `<lc-calendar view="month" [date]="today" [today]="today" [events]="[]" />`,
    props: { today },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/**
 * Since 4.0: below 40rem of its own width the month shows a dot per event, and the list
 * under it names the events of the picked day. A tap on another day changes the list.
 */
export const NarrowMonth: Story = {
  name: 'Narrow month',
  render: () => ({
    template: `
      <div style="max-inline-size: 22.5rem">
        <lc-calendar [date]="date" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, date: at(24), events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Since 4.0: a narrow week is a list of its seven days, with rows of 44 px. */
export const NarrowWeek: Story = {
  name: 'Narrow week',
  render: () => ({
    template: `
      <div style="max-inline-size: 22.5rem">
        <lc-calendar view="week" [date]="date" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, date: at(24), events: visits },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Root text size of a large-text story: `200%` is a phone set to large text (not browser zoom). */
type StoryTextSize = '200%' | '100%';

const TEXT_SIZE = {
  control: 'inline-radio',
  options: ['200%', '100%'],
  description:
    "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
  table: { defaultValue: { summary: "'200%'" } },
} as const;

const TEXT_SIZE_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Since 4.1 (WCAG 1.4.4): every view, every name and every day in reach at enlarged text. */
export const LargeText: StoryObj<CalendarComponent & { textSize: StoryTextSize }> = {
  name: 'Month at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: TEXT_SIZE },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.1: from 125 % text size (a 20 px root) the view switch has a line of its own under "Today", and its options take rows where they don\'t fit beside each other. In a calendar of at most 13rem (416 px at 200 %) a weekday name of more than two characters shows its letter, and a day keeps to its column, so the filled circle covers no other number. "No events" stands under its date where both don\'t fit on one line. At 100 % (`textSize`) nothing changes. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, today, date: at(19), events: visits },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="padding: 16px;">
        <lc-calendar [date]="date" [today]="today" [events]="events" />
      </div>
      ${TEXT_SIZE_STYLE}`,
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const LargeTextWeek: StoryObj<CalendarComponent & { textSize: StoryTextSize }> = {
  name: 'Week at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: TEXT_SIZE },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.2: the date of a day and the pill of today reach out by 8 px at every text size, so date, dot and title stand on one line and the focus ring of a date stays whole. Until then the ring of a date was cut at the edge of the calendar at 200 %. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, today, events: visits },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="padding: 16px;">
        <lc-calendar view="week" [date]="today" [today]="today" [events]="events" />
      </div>
      ${TEXT_SIZE_STYLE}`,
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const LargeTextDay: StoryObj<CalendarComponent & { textSize: StoryTextSize }> = {
  name: 'Day at 200 % Text (phone)',
  args: { textSize: '200%' },
  argTypes: { textSize: TEXT_SIZE },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'Since 4.2: from 125 % text size (a 20 px root) a calendar of at most 15rem (480 px at 200 %) shows its day as the list of its events, as a week does below 40rem: every name is whole, with its time below. In the hours, an event of one hour showed two of the four lines of its name and no time. A wider calendar keeps the hours, and at 100 % (`textSize`) nothing changes. Open it in the canvas at 360 or 320 px.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, today, date: at(24), events: visits },
    template: `
      <div [attr.data-lc-story-text]="textSize" style="padding: 16px;">
        <lc-calendar view="day" [startHour]="7" [endHour]="18" [date]="date" [today]="today" [events]="events" />
      </div>
      ${TEXT_SIZE_STYLE}`,
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** The day as a list in German: long names break at a syllable. */
export const LargeTextDayDe: StoryObj<CalendarComponent & { textSize: StoryTextSize }> = {
  name: 'Day at 200 % Text (phone, DE)',
  args: { textSize: '200%' },
  argTypes: { textSize: TEXT_SIZE },
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'The day of the story above in German. Long names break at a syllable.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, today, date: at(24), labels: labelsDe, events: visitsDe },
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize" style="padding: 16px;">
        <lc-calendar view="day" locale="de-DE" [startHour]="7" [endHour]="18" [labels]="labels" [date]="date" [today]="today" [events]="events" />
      </div>
      ${TEXT_SIZE_STYLE}`,
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** The texts in German: `labels` and `locale` set them, `firstDayOfWeek` starts on Monday. */
export const MonthViewDe: Story = {
  name: 'Month View (DE)',
  render: () => ({
    template: `
      <div lang="de">
        <lc-calendar view="month" locale="de-DE" [firstDayOfWeek]="1" [labels]="labels" [date]="today" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, labels: labelsDe, events: visitsDe },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const WeekViewDe: Story = {
  name: 'Week View (DE)',
  render: () => ({
    template: `
      <div lang="de">
        <lc-calendar view="week" locale="de-DE" [startHour]="7" [endHour]="18" [labels]="labels" [date]="date" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, date: at(24), labels: labelsDe, events: visitsDe },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const NarrowDe: Story = {
  name: 'Narrow month (DE)',
  render: () => ({
    template: `
      <div lang="de" style="max-inline-size: 22.5rem">
        <lc-calendar locale="de-DE" [labels]="labels" [date]="date" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, date: at(24), labels: labelsDe, events: visitsDe },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** The number of a day on a tablet: its hit area stays in its cell. */
export const MonthOnATabletDe: Story = {
  name: 'Month on a tablet (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Below 1024 px and on every touch device a tap within 44 × 44 px at the start corner of a day hits its number. Since 4.3 the area ends with its cell, ' +
          'so a tap on the lowest line of a day never opens the day below it, and an event keeps the taps on its whole line.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="max-inline-size: 48rem">
        <lc-calendar view="month" locale="de-DE" [firstDayOfWeek]="1" [labels]="labels" [date]="today" [today]="today" [events]="events" />
      </div>
    `,
    props: { today, labels: labelsDe, events: visitsDe },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};
