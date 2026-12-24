import type { Meta, StoryObj } from '@storybook/angular';
import { CalendarComponent, CalendarEvent } from './calendar.component';

const today = new Date();
const d = (offset: number, h = 0, m = 0) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + offset);
  dt.setHours(h, m, 0, 0);
  return dt;
};

const sampleEvents: CalendarEvent[] = [
  { id: '1', title: 'Team Standup', start: d(0, 9, 0), end: d(0, 9, 30), tone: 'primary' },
  { id: '2', title: 'Sprint Planning', start: d(1, 10, 0), end: d(1, 12, 0), tone: 'info' },
  { id: '3', title: 'Lunch break', start: d(0, 12, 0), end: d(0, 13, 0), tone: 'success' },
  { id: '4', title: 'Code Review', start: d(2, 14, 0), end: d(2, 15, 0), tone: 'neutral' },
  { id: '5', title: 'Deadline: Release', start: d(3, 9, 0), end: d(3, 9, 30), tone: 'danger' },
  { id: '6', title: 'Design Workshop', start: d(-1, 13, 0), end: d(-1, 16, 0), tone: 'warning' },
  { id: '7', title: 'Client Call', start: d(0, 15, 0), end: d(0, 16, 0), tone: 'primary' },
  { id: '8', title: '1:1 Manager', start: d(4, 11, 0), end: d(4, 11, 30), tone: 'info' },
];

const meta: Meta<CalendarComponent> = {
  title: 'Data Display/Calendar',
  component: CalendarComponent,
  tags: ['autodocs'],
  argTypes: {
    date: {
      control: 'date',
      description: 'Since 4.0: the day whose month, week or day the calendar shows. Two-way bindable; the arrows and "Today" write it. Unset, it starts on today.',
      table: { defaultValue: { summary: 'undefined (today)' } },
    },
    today: {
      control: 'date',
      description: 'Since 4.0: the day that counts as today (its mark, the target of "Today", the now line). For fixed sample data, tests and prerendered pages. Unset, the visitor\'s own day.',
      table: { defaultValue: { summary: 'undefined (the visitor\'s day)' } },
    },
  },

  parameters: {
    docs: {
      description: {
        component: `
Calendar component for date-based event display and navigation.

**Key Features:**
- Day, week, and month view modes
- Events in six tones, or in the area colour of their project (\`accent\`, since 4.0)
- Navigation controls for previous/next/today
- Configurable first day of week and locale
- Built-in labels (Today, Day, Week, Month, Previous, Next) are English by default; \`labels\` overrides single keys. The German story sets them.
- Time grid for day and week views with hourly slots
- Click handlers for events and date cells
`,
      },
    },
  },
};
export default meta;
type Story = StoryObj<CalendarComponent>;

export const MonthView: Story = {
  render: () => ({
    template: `<lc-calendar view="month" [events]="events"></lc-calendar>`,
    props: { events: sampleEvents },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const WeekView: Story = {
  render: () => ({
    template: `<lc-calendar view="week" [events]="events"></lc-calendar>`,
    props: { events: sampleEvents },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const DayView: Story = {
  render: () => ({
    template: `<lc-calendar view="day" [events]="events"></lc-calendar>`,
    props: { events: sampleEvents },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** The chrome in German: `labels` and `locale` set the texts, `firstDayOfWeek` starts on Monday. */
export const MonthViewDe: Story = {
  name: 'Month View (DE)',
  render: () => ({
    template: `
      <div lang="de">
        <lc-calendar view="month" locale="de-DE" [firstDayOfWeek]="1" [labels]="labels" [events]="events"></lc-calendar>
      </div>
    `,
    props: {
      events: sampleEvents,
      labels: { today: 'Heute', day: 'Tag', week: 'Woche', month: 'Monat', previous: 'Zurück', next: 'Weiter' },
    },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

export const Empty: Story = {
  render: () => ({
    template: `<lc-calendar view="month" [events]="[]"></lc-calendar>`,
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Since 4.0: `accent` gives an event the area colour of its project. */
export const Projects: Story = {
  render: () => ({
    template: `<lc-calendar view="month" [date]="date" [today]="date" [events]="events"></lc-calendar>`,
    props: {
      date: new Date(2026, 10, 17),
      events: [
        { id: 'v1', title: 'Roof load: check on site', start: new Date(2026, 10, 3, 9, 0), end: new Date(2026, 10, 3, 11, 0), accent: 1 },
        { id: 'v2', title: 'Measure the terrace', start: new Date(2026, 10, 10, 11, 0), end: new Date(2026, 10, 10, 12, 30), accent: 4 },
        { id: 'v3', title: 'Check the waterproofing', start: new Date(2026, 10, 12, 14, 0), end: new Date(2026, 10, 12, 16, 0), accent: 2 },
        { id: 'v4', title: 'Choose the lights on site', start: new Date(2026, 10, 18, 10, 0), end: new Date(2026, 10, 18, 11, 30), accent: 1 },
        { id: 'v5', title: 'Take a soil sample', start: new Date(2026, 10, 20, 14, 0), end: new Date(2026, 10, 20, 15, 0), accent: 5 },
        { id: 'v6', title: 'Site visit', start: new Date(2026, 10, 24, 9, 0), end: new Date(2026, 10, 24, 10, 30), accent: 2 },
        { id: 'v7', title: 'Autumn care', start: new Date(2026, 10, 26, 13, 0), end: new Date(2026, 10, 26, 16, 0), accent: 3 },
        { id: 'v8', title: 'Crane arrives', start: new Date(2026, 10, 24, 7, 0), end: new Date(2026, 10, 24, 8, 0), accent: 6 },
      ] satisfies CalendarEvent[],
    },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};

/** Since 4.0: a fixed day, so the sample is the same on the server and in the browser. */
export const FixedDay: Story = {
  name: 'Fixed day',
  render: () => ({
    template: `<lc-calendar view="week" [date]="date" [today]="today" [events]="events"></lc-calendar>`,
    props: {
      date: new Date(2026, 11, 24),
      today: new Date(2026, 11, 24, 10, 30),
      events: [
        { id: 'f1', title: 'Team Standup', start: new Date(2026, 11, 24, 9, 0), end: new Date(2026, 11, 24, 9, 30), tone: 'primary' },
        { id: 'f2', title: 'Sprint Planning', start: new Date(2026, 11, 25, 10, 0), end: new Date(2026, 11, 25, 12, 0), tone: 'info' },
      ] satisfies CalendarEvent[],
    },
    moduleMetadata: { imports: [CalendarComponent] },
  }),
};
