import type { Meta, StoryObj } from '@storybook/angular';
import { KanbanBoardComponent, type KanbanLabel } from './kanban-board.component';

const meta: Meta<KanbanBoardComponent> = {
  title: 'Data Display/Kanban Board',
  component: KanbanBoardComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Kanban board with drag-and-drop card management across multiple columns.

Use for cards that move between status columns by drag and drop or keyboard; pairing items with one slot each is \`lc-assignment\`.

**Key Features:**
- HTML5 drag & drop between columns and within columns
- Keyboard alternative: cards are focusable, Enter / Space activate, Alt+Arrow keys move a card between / within columns
- Column headers with colour dot, card count, and WIP limit
- WIP limit enforcement with over-limit highlighting
- Card priorities (urgent, high, medium, low) with \`lc-icon\` indicators
- Card labels in a colour of your choice, for example the area colour of a project
- Descriptions, and the person who works on a card: an avatar with the initials beside the name (\`assignee\`, \`assigneeColor\`, since 4.0)
- Readonly mode to disable all drag interactions
- Card click and move event outputs
- Dark mode compatible
- Columns share the board's width; below \`--lc-kanban-column-width\` (default \`280px\`, since 4.0) the board scrolls sideways
        `,
      },
    },
  },
  argTypes: {
    showCardCount: { control: 'boolean', description: 'Display the number of cards in each column header', table: { defaultValue: { summary: 'true' } } },
    showWipLimit: { control: 'boolean', description: 'Show WIP limit in column header and highlight over-limit columns', table: { defaultValue: { summary: 'true' } } },
    readonly: { control: 'boolean', description: 'Disable drag-and-drop and keyboard moves (cards stay activatable)', table: { defaultValue: { summary: 'false' } } },
    priorityLabels: { control: 'object', description: 'Since 4.0: the word of each priority, shown beside its icon', table: { defaultValue: { summary: "{ low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' }" } } },
  },
};
export default meta;
type Story = StoryObj<KanbanBoardComponent>;

/** The projects of the board: every card carries the area colour of its project. */
const roof = (text: string): KanbanLabel[] => [{ text, color: 'var(--lc-area-1)' }];
const green = (text: string): KanbanLabel[] => [{ text, color: 'var(--lc-area-2)' }];
const reading = (text: string): KanbanLabel[] => [{ text, color: 'var(--lc-area-3)' }];
const court = (text: string): KanbanLabel[] => [{ text, color: 'var(--lc-area-5)' }];

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Tasks of several projects: the label says the project in its area colour, the avatar and the name say who works on it (`assignee`, `assigneeColor`), a priority stands only where it matters, and "In progress" holds three cards at most.',
      },
    },
  },
  args: {
    columns: [
      {
        id: 'open', title: 'Open', color: 'var(--lc-signal-neutral)',
        cards: [
          { id: 't10', title: 'Book the crane for Monday', priority: 'high', labels: green('Halmgrund'), assignee: 'Jonas Weber', assigneeColor: 'member-4' },
          { id: 't4', title: 'Choose the lighting', labels: roof('Morgenbucht'), assignee: 'Ben Ito', assigneeColor: 'member-2' },
          { id: 't7', title: 'Send the interim invoice', priority: 'urgent', labels: court('Ostkai'), assignee: 'Nora Castellan', assigneeColor: 'member-5' },
        ],
      },
      {
        id: 'progress', title: 'In progress', color: 'var(--lc-signal-info)', limit: 3,
        cards: [
          { id: 't3', title: 'Order the raised beds', description: 'Six beds, weatherproof wood, delivery in week 48', priority: 'medium', labels: roof('Morgenbucht'), assignee: 'Ben Ito', assigneeColor: 'member-2' },
          { id: 't9', title: 'Have the substrate delivered', labels: green('Halmgrund'), assignee: 'Jonas Weber', assigneeColor: 'member-4' },
        ],
      },
      {
        id: 'review', title: 'In review', color: 'var(--lc-signal-warning)',
        cards: [{ id: 't6', title: 'Plan the irrigation', labels: court('Ostkai'), assignee: 'Emil Sandoval', assigneeColor: 'member-2' }],
      },
      {
        id: 'done', title: 'Done', color: 'var(--lc-signal-success)',
        cards: [
          { id: 't2', title: 'Agree the planting plan', labels: roof('Morgenbucht'), assignee: 'Aylin Demir', assigneeColor: 'member-3' },
          { id: 't8', title: 'Offer a maintenance contract', labels: reading('Talbrück'), assignee: 'Ravi Menon', assigneeColor: 'member-6' },
        ],
      },
    ],
  },
};

export const DefaultDe: Story = {
  name: 'Default (DE)',
  parameters: {
    lang: 'de',
    docs: { description: { story: 'The same board in German, with `priorityLabels`, `priorityAriaLabel` and `emptyColumnLabel` in the language of the page.' } },
  },
  args: {
    emptyColumnLabel: 'Hier ablegen',
    priorityAriaLabel: 'Priorität:',
    priorityLabels: { low: 'Niedrig', medium: 'Mittel', high: 'Hoch', urgent: 'Dringend' },
    columns: [
      {
        id: 'open', title: 'Offen', color: 'var(--lc-signal-neutral)',
        cards: [
          { id: 't10', title: 'Kran für Montag buchen', priority: 'high', labels: green('Halmgrund'), assignee: 'Jonas Weber', assigneeColor: 'member-4' },
          { id: 't7', title: 'Abschlagsrechnung senden', priority: 'urgent', labels: court('Ostkai'), assignee: 'Nora Castellan', assigneeColor: 'member-5' },
          { id: 't12', title: 'Angebot für die Terrasse schreiben', labels: [{ text: 'Rotkessel', color: 'var(--lc-area-4)' }], assignee: 'Aylin Demir', assigneeColor: 'member-3' },
        ],
      },
      {
        id: 'progress', title: 'In Arbeit', color: 'var(--lc-signal-info)', limit: 3,
        cards: [
          { id: 't3', title: 'Hochbeete bestellen', priority: 'medium', labels: roof('Morgenbucht'), assignee: 'Ben Ito', assigneeColor: 'member-2' },
          { id: 't8', title: 'Pflegevertrag anbieten', labels: reading('Talbrück'), assignee: 'Ravi Menon', assigneeColor: 'member-6' },
        ],
      },
      {
        id: 'review', title: 'In Prüfung', color: 'var(--lc-signal-warning)',
        cards: [{ id: 't11', title: 'Abdichtung abnehmen', labels: green('Halmgrund'), assignee: 'Emil Sandoval', assigneeColor: 'member-2' }],
      },
      { id: 'done', title: 'Erledigt', color: 'var(--lc-signal-success)', cards: [] },
    ],
  },
};

export const Simple: Story = {
  parameters: {
    docs: { description: { story: 'Minimal board without WIP limits or priorities — a simple task list.' } },
  },
  args: {
    columns: [
      {
        id: 'todo', title: 'To Do',
        cards: [
          { id: '1', title: 'Buy groceries' },
          { id: '2', title: 'Clean house' },
          { id: '3', title: 'Read book' },
        ],
      },
      { id: 'doing', title: 'Doing', cards: [{ id: '4', title: 'Exercise' }] },
      { id: 'done', title: 'Done', cards: [] },
    ],
    showWipLimit: false,
  },
};

export const WithWipOverflow: Story = {
  parameters: {
    docs: { description: { story: 'Column over its WIP limit: the count and the limit sit in a warning badge in the head (since 4.0).' } },
  },
  args: {
    columns: [
      {
        id: 'wip', title: 'In Progress', color: '#f59e0b', limit: 2,
        cards: [
          { id: '1', title: 'Task A', priority: 'high' },
          { id: '2', title: 'Task B', priority: 'medium' },
          { id: '3', title: 'Task C (over limit)', priority: 'low' },
        ],
      },
      {
        id: 'done', title: 'Done', color: '#22c55e',
        cards: [],
      },
    ],
  },
};

export const Readonly: Story = {
  parameters: {
    docs: { description: { story: 'Readonly mode — cards are not draggable and no drop targets are shown.' } },
  },
  args: {
    columns: [
      {
        id: 'col1', title: 'Column 1',
        cards: [
          { id: '1', title: 'Read-only card', description: 'Cannot be dragged' },
        ],
      },
      { id: 'col2', title: 'Column 2', cards: [] },
    ],
    readonly: true,
  },
};

export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'The first card is focused as Tab would focus it (in the story view). Cards show the kit ring with the primary border: 2 px `--lc-mark`, 2 px inside the card edge (at least 3:1 in both themes on the card, in any column), `Highlight` in forced colours. A mouse click shows none (`:focus-visible`).',
      },
    },
  },
  args: {
    columns: [
      {
        id: 'todo', title: 'To Do',
        cards: [
          { id: '1', title: 'Buy groceries' },
          { id: '2', title: 'Clean house' },
        ],
      },
      { id: 'doing', title: 'Doing', cards: [{ id: '3', title: 'Exercise' }] },
    ],
    showWipLimit: false,
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLElement>('.lc-kanban__card')?.focus({ preventScroll: true });
  },
};

/** Since 4.0: the columns share the width of the board. */
export const ColumnWidth: Story = {
  name: 'Column Width',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0 the columns grow to the width of the board. `--lc-kanban-column-width` (default `280px`) is the width below which the board scrolls sideways instead of shrinking them further, here `200px`.',
      },
    },
  },
  render: () => ({
    props: {
      columns: [
        { id: 'open', title: 'Open', color: '#4f86c6', cards: [{ id: '2042', title: 'Loose paving slab at the entrance', priority: 'high' }, { id: '2046', title: 'Outdoor light flickers', priority: 'medium' }] },
        { id: 'progress', title: 'In progress', color: '#c78a1b', cards: [{ id: '2041', title: 'Irrigation runs twice at night', priority: 'high' }] },
        { id: 'waiting', title: 'Waiting for a reply', color: '#8a6fd1', cards: [{ id: '2048', title: 'Move the maintenance visit', priority: 'low' }] },
        { id: 'solved', title: 'Solved', color: '#4c8f46', cards: [{ id: '2043', title: 'No access to the workspace', priority: 'medium' }] },
      ],
    },
    template: `<lc-kanban-board style="--lc-kanban-column-width: 200px" [columns]="columns" />`,
  }),
};
