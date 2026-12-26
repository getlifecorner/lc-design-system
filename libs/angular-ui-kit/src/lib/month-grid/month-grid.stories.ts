import type { Meta, StoryObj } from '@storybook/angular';
import { MonthGridComponent, type MonthGridMonth, type MonthGridStateLabels } from './month-grid.component';

/** German state words for a page that imports delivery notes. */
const GERMAN: MonthGridStateLabels = { covered: 'vorhanden', missing: 'fehlt', before: 'vor dem ersten Schein' };

/** A year of delivery notes: two months before the first one, a gap in March and July, the last month not due yet. */
const year = (de = false): MonthGridMonth[] => {
  const n = (count: number) => (de ? `${count} ${count === 1 ? 'Schein' : 'Scheine'}` : `${count} ${count === 1 ? 'note' : 'notes'}`);
  return [
    { state: 'before' },
    { state: 'before' },
    { state: 'missing' },
    { state: 'covered', label: n(1) },
    { state: 'covered', label: n(2) },
    { state: 'covered', label: n(1) },
    { state: 'missing' },
    { state: 'covered', label: n(1) },
    { state: 'covered', label: n(3) },
    { state: 'covered', label: n(1) },
    { state: 'covered', label: n(1) },
    { state: 'neutral' },
  ];
};

const meta: Meta<MonthGridComponent> = {
  title: 'Data Display/Month Grid',
  component: MonthGridComponent,
  parameters: {
    docs: {
      description: {
        component: `
The twelve months of one year at a glance (since 3.61), for example which months have a delivery note.

Use for one state per month of a year, each month a button; events with times on days are \`lc-calendar\`.

**Key Features:**
- Each month is a button; the state is a glyph and a word, not only a colour: covered a check on a success tile, missing
  an exclamation mark on a warning tile, before a dash, neutral a quiet tile (a future month, or no entry). Since 4.0 today's
  month has a ring
- Columns follow the container: 6 on a phone (two rows), 12 from 60rem (container queries, so it holds in
  prerendered HTML; at 200 % text a phone keeps 6). Every cell is at least 44 × 44 px
- Each button is named by the visible short month, the year and the state word („Feb. 2026, fehlt“), then the
  optional \`label\` („2 Scheine“)
- One Tab stop (January first, then the last focused month); Arrow Left/Right by one month (mirrored in
  right-to-left), Arrow Up/Down by one row, Home/End to January and December; Enter and Space emit \`monthClick\`
- Month names follow \`locale\` (empty: the closest \`lang\`, else English); the state words come from \`stateLabels\`
`,
      },
    },
  },
  argTypes: {
    year: {
      control: 'number',
      description: 'The year the grid shows, in the cell names („Feb. 2026, fehlt“) and in `monthClick` (required)',
      table: { defaultValue: { summary: '—' } },
    },
    months: {
      control: 'object',
      description: 'The months `{ state, label? }[]`, January first. Missing entries and unknown states render as neutral',
      table: { defaultValue: { summary: '[]' } },
    },
    stateLabels: {
      control: 'object',
      description: 'Words of the three marked states for the names and the legend, over the English defaults (covered, missing, not tracked yet)',
      table: { defaultValue: { summary: '{}' } },
    },
    locale: {
      control: 'text',
      description: 'Locale of the short month names (`Intl.DateTimeFormat`). Empty uses the closest `lang` attribute, else English',
      table: { defaultValue: { summary: "''" } },
    },
    today: {
      control: false,
      description: 'The day whose month has the ring (since 4.0). Unset is the day of the clock',
      table: { defaultValue: { summary: 'undefined' } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the group. Empty names it by the year',
      table: { defaultValue: { summary: "''" } },
    },
    showLegend: {
      control: 'boolean',
      description: 'Show the legend of the three marks under the grid',
      table: { defaultValue: { summary: 'true' } },
    },
    monthClick: {
      description: 'A month was clicked (pointer, Enter or Space): `{ month: 1–12, year, state }`',
      table: { category: 'Outputs' },
    },
  },
};

export default meta;
type Story = StoryObj<MonthGridComponent>;

export const Default: Story = {
  args: { year: 2026, months: year(), stateLabels: {}, locale: '', ariaLabel: 'Delivery notes 2026', showLegend: true },
  parameters: {
    docs: {
      description: {
        story:
          'All four states with labels, in English: January and February before the first delivery note, gaps in March and July, December not due yet. 6 columns in a phone container, 12 from 60rem.',
      },
    },
  },
};

export const German: Story = {
  args: { year: 2026, months: year(true), stateLabels: GERMAN, locale: '', ariaLabel: 'Lieferscheine 2026', showLegend: true },
  parameters: {
    docs: {
      description: {
        story:
          'German month names from the closest `lang="de"` („Jan.“, „März“, „Sept.“) and the German state words. Buttons are named „März 2026, fehlt“, „Apr. 2026, vorhanden, 1 Schein“.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div lang="de">
        <lc-month-grid [year]="year" [months]="months" [stateLabels]="stateLabels" [locale]="locale" [ariaLabel]="ariaLabel" [showLegend]="showLegend" (monthClick)="monthClick($event)" />
      </div>`,
  }),
};

export const ShortMonths: Story = {
  name: 'Short Months',
  args: {
    year: 2026,
    months: year(true).slice(0, 5),
    stateLabels: GERMAN,
    locale: 'de',
    ariaLabel: 'Lieferscheine 2026',
    showLegend: true,
  },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story: 'Only five entries: June to December render neutral (no mark, the month in the secondary text colour, „Juni 2026“), without an error.',
      },
    },
  },
};

export const Keyboard: Story = {
  args: { year: 2026, months: year(true), stateLabels: GERMAN, locale: 'de', ariaLabel: 'Lieferscheine 2026', showLegend: true },
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'February focused, as after Tab (January) and Arrow Right: a 2 px `--lc-mark` ring outside the cell. Arrow Up/Down move by one row of the rendered columns, Home/End go to January and December.',
      },
    },
  },
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelectorAll<HTMLElement>('.lc-month-grid__cell')[1]?.focus();
  },
};
