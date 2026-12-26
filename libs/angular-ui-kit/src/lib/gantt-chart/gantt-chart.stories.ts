import type { Meta, StoryObj } from '@storybook/angular';
import { GanttChartComponent, GanttTask, GanttDependency } from './gantt-chart.component';

const d = (year: number, month: number, day: number) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const projectTasks: GanttTask[] = [
  { id: '1', title: 'Requirements', start: d(2025, 3, 1), end: d(2025, 3, 7), progress: 100, tone: 'success' },
  { id: '2', title: 'UI Design', start: d(2025, 3, 8), end: d(2025, 3, 15), progress: 80, tone: 'primary' },
  { id: '3', title: 'Backend API', start: d(2025, 3, 10), end: d(2025, 3, 26), progress: 60, tone: 'info' },
  { id: '4', title: 'Frontend Dev', start: d(2025, 3, 16), end: d(2025, 3, 30), progress: 30, tone: 'primary' },
  { id: '5', title: 'Integration', start: d(2025, 3, 31), end: d(2025, 4, 8), progress: 0, tone: 'neutral' },
  { id: '6', title: 'QA Testing', start: d(2025, 4, 9), end: d(2025, 4, 16), progress: 0, tone: 'warning' },
  { id: '7', title: 'Release', start: d(2025, 4, 17), end: d(2025, 4, 19), progress: 0, tone: 'danger' },
];

const projectDeps: GanttDependency[] = [
  { from: '1', to: '2' },
  { from: '1', to: '3' },
  { from: '2', to: '4' },
  { from: '3', to: '5' },
  { from: '4', to: '5' },
  { from: '5', to: '6' },
  { from: '6', to: '7' },
];

const meta: Meta<GanttChartComponent> = {
  title: 'Charts/Gantt Chart',
  component: GanttChartComponent,
  tags: ['autodocs'],

  parameters: {
    docs: {
      description: {
        component: `
Gantt chart component for project timeline visualization.

Use for many tasks with their own rows, dependencies and a line for today; one term inside a table row is \`lc-term-band\`.

**Key Features:**
- Task bars with progress indicators
- Dependency lines with Bézier curves and arrowheads
- Monthly and daily header timeline
- Today: a thin line in ink-2 and the word \`todayLabel\` over its column (since 4.0)
- Weekends barely visible; calm bars: the soft ground of the tone, the finished part in its full hue, the name in the label column
- Group rows (since 4.0): a task's \`group\` opens a band with the group's name above its tasks
- Rows are 42 px by default (\`rowHeight\`); the name column stays in view with a hairline
- Configurable row height, label width, day width, \`locale\` (month labels) and \`labelsHeader\`; the built-in texts are English by default, the German story sets them
- Task click event handling — bars are focusable, Enter / Space activate
`,
      },
    },
  },
  argTypes: {
    today: {
      control: false,
      description: 'The day of the today marker (since 4.0). Unset is the day of the clock',
      table: { defaultValue: { summary: 'undefined' } },
    },
    framed: {
      control: 'boolean',
      description: 'A card of its own: hairline and card corners (since 4.0). Not set, it has no frame in a card, a drawer, a dialog or a popover (see *Components/Card → Parts in a card*)',
      table: { defaultValue: { summary: 'true, false on a card' } },
    },
    locale: { control: 'text', description: 'BCP 47 locale of the month header labels. Empty: the language of the page (the closest `lang`), else English.', table: { defaultValue: { summary: "''" } } },
    labelsHeader: { control: 'text', description: 'Header text of the task label column. The German story sets „Aufgaben“.', table: { defaultValue: { summary: "'Tasks'" } } },
    todayLabel: { control: 'text', description: 'The word over today\'s column in the day header; the today line runs through it. Since 4.0', table: { defaultValue: { summary: "'Today'" } } },
    rowHeight: { control: 'number', description: 'Row height in px; the bars sit centred in it. Since 4.0 the default is 42', table: { defaultValue: { summary: '42' } } },
  },
};
export default meta;
type Story = StoryObj<GanttChartComponent>;

/** The German texts: `lang`, `locale` and `labelsHeader` are set by the story. */
export const German: Story = {
  name: 'German (DE)',
  render: () => ({
    template: `
      <div lang="de">
        <lc-gantt-chart [tasks]="tasks" [dependencies]="deps" locale="de-DE" labelsHeader="Aufgaben" todayLabel="Heute"></lc-gantt-chart>
      </div>
    `,
    props: {
      tasks: [
        { id: '1', title: 'Anforderungen', start: d(2025, 3, 1), end: d(2025, 3, 7), progress: 100, tone: 'success' },
        { id: '2', title: 'UI-Entwurf', start: d(2025, 3, 8), end: d(2025, 3, 15), progress: 80, tone: 'primary' },
        { id: '3', title: 'Backend-API', start: d(2025, 3, 10), end: d(2025, 3, 26), progress: 60, tone: 'info' },
        { id: '4', title: 'Frontend-Entwicklung', start: d(2025, 3, 16), end: d(2025, 3, 30), progress: 30, tone: 'primary' },
        { id: '5', title: 'Integration', start: d(2025, 3, 31), end: d(2025, 4, 8), progress: 0, tone: 'neutral' },
      ],
      deps: [{ from: '1', to: '2' }, { from: '1', to: '3' }, { from: '2', to: '4' }, { from: '3', to: '5' }, { from: '4', to: '5' }],
    },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};

export const Default: Story = {
  render: () => ({
    template: `<lc-gantt-chart [tasks]="tasks" [dependencies]="deps"></lc-gantt-chart>`,
    props: { tasks: projectTasks, deps: projectDeps },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};

export const NoDependencies: Story = {
  render: () => ({
    template: `<lc-gantt-chart [tasks]="tasks" [dependencies]="[]"></lc-gantt-chart>`,
    props: { tasks: projectTasks },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};

export const Grouped: Story = {
  name: 'Grouped',
  parameters: {
    docs: {
      description: {
        story:
          'Since 4.0: tasks with a `group` sit under a band with the group\'s name; the name column and the band stay in view while the timeline scrolls. Tasks without a group have no band.',
      },
    },
  },
  render: () => ({
    template: `<lc-gantt-chart [tasks]="tasks" [dependencies]="deps"></lc-gantt-chart>`,
    props: {
      tasks: [
        { id: '1', title: 'Requirements', group: 'Design', start: d(2025, 3, 1), end: d(2025, 3, 7), progress: 100, tone: 'success' },
        { id: '2', title: 'UI Design', group: 'Design', start: d(2025, 3, 8), end: d(2025, 3, 15), progress: 80, tone: 'primary' },
        { id: '3', title: 'Backend API', group: 'Build', start: d(2025, 3, 10), end: d(2025, 3, 26), progress: 60, tone: 'info' },
        { id: '4', title: 'Frontend', group: 'Build', start: d(2025, 3, 16), end: d(2025, 3, 30), progress: 30, tone: 'primary' },
        { id: '5', title: 'Release', group: 'Launch', start: d(2025, 3, 31), end: d(2025, 4, 8), progress: 0, tone: 'neutral' },
      ],
      deps: [{ from: '1', to: '2' }, { from: '2', to: '4' }, { from: '3', to: '5' }, { from: '4', to: '5' }],
    },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};

export const Simple: Story = {
  render: () => ({
    template: `<lc-gantt-chart [tasks]="tasks" [dependencies]="deps"></lc-gantt-chart>`,
    props: {
      tasks: [
        { id: '1', title: 'Task A', start: d(2025, 5, 1), end: d(2025, 5, 10), progress: 50, tone: 'primary' },
        { id: '2', title: 'Task B', start: d(2025, 5, 11), end: d(2025, 5, 18), progress: 20, tone: 'success' },
        { id: '3', title: 'Task C', start: d(2025, 5, 19), end: d(2025, 5, 27), progress: 0, tone: 'warning' },
      ],
      deps: [{ from: '1', to: '2' }, { from: '2', to: '3' }],
    },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};

export const WideTimeline: Story = {
  render: () => ({
    template: `<lc-gantt-chart [tasks]="tasks" [dependencies]="deps" [dayWidth]="48" [rowHeight]="48"></lc-gantt-chart>`,
    props: { tasks: projectTasks, deps: projectDeps },
    moduleMetadata: { imports: [GanttChartComponent] },
  }),
};
