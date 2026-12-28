import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { BarListComponent, type BarListItem } from './bar-list.component';
import { CardComponent } from '../card/card.component';

const meta: Meta<BarListComponent> = {
  title: 'Charts/Bar List',
  component: BarListComponent,
  decorators: [moduleMetadata({ imports: [CardComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
How a total spreads over a few names, one row each with the name, a bar and the number. For a small card beside or above a list. Since 4.0.

Use for a few names with one number each, optionally as filters; rows that carry further columns are a table with a bar column (\`lc-table\`).

**Key Features:**
- Plain rows show the numbers; with \`href\` or \`route\` a row is a link to what it counts
- \`layout="stacked"\` puts the bar over the full width below the name, for narrow cards and long names
- \`description\` adds a short line under a name, in both layouts; \`showBars\` = false leaves names and numbers, as stages of a process need
- \`selectable\` makes every row a toggle button (\`aria-pressed\`), so the card is the filter of the list below it: bind \`[(selected)]\`
- All bars start at 0 and share one scale, up to the largest value or to \`max\`
- The number is always written beside the bar; \`formatValue\` or \`valueText\` for the language, \`valueAriaLabel\` for what is read aloud ("4 tasks")
- Colours: \`accent\` 1 to 6 as on navigation items and tabs, or a \`color\` of its own for a meaning such as a status
- A row is 24 px high beside a mouse and 44 px on touch devices and below 1024 px

Up to about eight rows. For axes, negative values or a target use \`lc-bar-chart\`, for parts of a whole in one bar \`lc-stacked-bar-chart\`.

| CSS hook | Default | |
|---|---|---|
| \`--lc-bar-list-label-width\` | as wide as the longest name, up to 40 % | width of the names' column, for lists that stand side by side |
| \`--lc-bar-list-row-height\` | \`24px\` | least height of a row beside a mouse |
        `,
      },
    },
  },
  argTypes: {
    items: { control: 'object', description: 'The rows: `{ id?, label, description?, value, valueText?, accent?, color?, href?, route?, queryParams? }`', table: { defaultValue: { summary: '(required)' } } },
    layout: { control: 'select', options: ['rows', 'stacked'], description: 'Name, bar and number on one line, or the bar over the full width below the name. The number never wraps, so with enlarged text a fixed `--lc-bar-list-label-width` can leave no room for the bar in `rows`: use `stacked` in a narrow list, or give that width in %', table: { defaultValue: { summary: "'rows'" } } },
    showBars: { control: 'boolean', description: 'Draws the bar of each row; off for names and numbers only', table: { defaultValue: { summary: 'true' } } },
    selectable: { control: 'boolean', description: 'Makes every row a toggle button; links are ignored then', table: { defaultValue: { summary: 'false' } } },
    selected: { control: 'object', description: 'The ids of the pressed rows (`item.id`, else `item.label`); two-way', table: { defaultValue: { summary: '[]' } } },
    accent: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6], description: 'Area colour of all bars without a colour of their own', table: { defaultValue: { summary: '1' } } },
    max: { control: 'number', description: 'The value of a full bar, for lists that share a scale', table: { defaultValue: { summary: 'the largest value' } } },
    formatValue: { control: false, description: 'Formats the number of a row; its `valueText` wins', table: { defaultValue: { summary: 'String(value)' } } },
    valueAriaLabel: { control: false, description: 'What assistive technology hears instead of the shown number, for example "4 tasks"', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabel: { control: 'text', description: 'Accessible name of the list, without a visible title', table: { defaultValue: { summary: 'undefined' } } },
    ariaLabelledBy: { control: 'text', description: 'Id of the element that names the list; wins over `ariaLabel`', table: { defaultValue: { summary: 'undefined' } } },
    linkClick: { description: 'A plain click on a row with `href`: `{ item, event }`' },
  },
};

export default meta;
type Story = StoryObj<BarListComponent>;

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** The numbers of a month, formatted for the language. */
export const Default: Story = {
  args: {
    items: [
      { label: 'Garden care', value: 8640 },
      { label: 'Planning', value: 5120 },
      { label: 'Construction', value: 4730 },
      { label: 'Yard and vehicles', value: 3350 },
    ],
    selectable: false,
    accent: 1,
  },
  render: (args) => ({
    props: { ...args, format: (value: number) => euro.format(value) },
    template: `
      <div style="max-width: 420px">
        <lc-card variant="outlined" title="Costs in November" [headingLevel]="3">
          <lc-bar-list ariaLabel="Costs in November" [items]="items" [selectable]="selectable" [accent]="accent" [max]="max" [formatValue]="format" />
        </lc-card>
      </div>`,
  }),
};

const titleDe = 'style="margin: 0 0 8px; font-size: 0.875rem; font-weight: 640; line-height: 1.4"';

/** Three cards above a list: a click on a row filters it, a second click takes the filter back. */
export const FiltersDe: StoryObj<BarListComponent & { status: BarListItem[]; priority: BarListItem[]; lead: BarListItem[] }> = {
  name: 'Filters (DE)',
  args: {
    status: [
      { label: 'Offen', value: 31, accent: 5 },
      { label: 'In Arbeit', value: 52, accent: 4 },
      { label: 'Wartet auf Kundschaft', value: 27, accent: 3 },
      { label: 'Erledigt', value: 18, color: 'var(--lc-signal-success)' },
    ],
    priority: [
      { label: 'Kritisch', value: 0, color: 'var(--lc-signal-danger)' },
      { label: 'Hoch', value: 22, accent: 2 },
      { label: 'Mittel', value: 75, accent: 4 },
      { label: 'Niedrig', value: 31, accent: 0 },
    ],
    lead: [
      { label: 'Ben Ito', value: 44 },
      { label: 'Aylin Demir', value: 31 },
      { label: 'Jonas Weber', value: 28 },
      { label: 'Clara Bennett', value: 25 },
    ],
    selected: ['In Arbeit'],
  },
  render: (args) => ({
    props: { ...args, read: (value: number) => (value === 1 ? '1 Aufgabe' : `${value} Aufgaben`) },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px">
        <lc-card variant="outlined">
          <h3 id="bars-status" ${titleDe}>Status</h3>
          <lc-bar-list ariaLabelledBy="bars-status" [items]="status" [selectable]="true" [(selected)]="selected" [valueAriaLabel]="read" />
        </lc-card>
        <lc-card variant="outlined">
          <h3 id="bars-priority" ${titleDe}>Priorität</h3>
          <lc-bar-list ariaLabelledBy="bars-priority" [items]="priority" [selectable]="true" [valueAriaLabel]="read" />
        </lc-card>
        <lc-card variant="outlined">
          <h3 id="bars-lead" ${titleDe}>Verantwortlich</h3>
          <lc-bar-list ariaLabelledBy="bars-lead" [items]="lead" [selectable]="true" [valueAriaLabel]="read" />
        </lc-card>
      </div>`,
  }),
};

/** Every row leads to what it counts. */
export const LinksDe: Story = {
  name: 'Links (DE)',
  args: {
    items: [
      { label: 'Dachbegrünung', value: 12, href: '#dachbegruenung' },
      { label: 'Innenhöfe', value: 7, href: '#innenhoefe' },
      { label: 'Bewässerung', value: 4, href: '#bewaesserung' },
      { label: 'Beleuchtung', value: 1, href: '#beleuchtung' },
    ],
    accent: 3,
  },
  render: (args) => ({
    props: { ...args, read: (value: number) => (value === 1 ? '1 Projekt' : `${value} Projekte`) },
    template: `
      <div lang="de" style="max-width: 420px">
        <lc-card variant="outlined">
          <h3 id="bars-services" ${titleDe}>Projekte nach Leistung</h3>
          <lc-bar-list ariaLabelledBy="bars-services" [items]="items" [accent]="accent" [valueAriaLabel]="read" />
        </lc-card>
      </div>`,
  }),
};

/**
 * Narrow cards and long names: the bar takes the full width under the name. It keeps that width with
 * enlarged text too, where a fixed `--lc-bar-list-label-width` beside a number that never wraps leaves no
 * room for the bar in `rows`; in a narrow list use this layout, or give that width in %.
 */
export const Stacked: Story = {
  args: {
    items: [
      { label: 'Roof gardens with a sedum layer and irrigation', description: 'Extensive, 14 projects', value: 14 },
      { label: 'Courtyards', description: 'Paving, beds and trees', value: 9 },
      { label: 'Lighting on timers', value: 4 },
      { label: 'Garden care', value: 2 },
    ],
    layout: 'stacked',
    accent: 2,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 300px">
        <lc-card variant="outlined" title="Projects by service" [headingLevel]="3">
          <lc-bar-list ariaLabel="Projects by service" [items]="items" [layout]="layout" [accent]="accent" />
        </lc-card>
      </div>`,
  }),
};

/** A process in stages: name, a line on what the stage means, the count, and a click that filters the list below. */
export const Stages: Story = {
  name: 'Stages of a process',
  args: {
    items: [
      { id: 'site', label: 'Site visit', description: 'Measuring, soil and load check', value: 3, accent: 1 },
      { id: 'plan', label: 'Planting plan', description: 'Plant list and drawing for the owner', value: 5, accent: 2 },
      { id: 'build', label: 'Construction', description: 'Roof structure, drainage and substrate', value: 18, accent: 3 },
      { id: 'handover', label: 'Handover', description: 'Acceptance and care plan', value: 1, accent: 4 },
    ],
    selectable: true,
    showBars: false,
    selected: [],
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <lc-card variant="outlined" title="Stages of a project" [headingLevel]="3">
          <lc-bar-list ariaLabel="Stages of a project" [items]="items" [selectable]="selectable" [showBars]="showBars" [(selected)]="selected" />
          <p style="margin: 12px 0 0; color: var(--lc-ink-2); font-size: var(--lc-text-sm)">Selected: {{ selected.length ? selected.join(', ') : 'none' }}</p>
        </lc-card>
      </div>`,
  }),
};
