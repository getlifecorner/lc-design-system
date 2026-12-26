import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { SummaryBandComponent } from './summary-band.component';
import { ButtonComponent } from '../button/button.component';
import { StatusDotComponent } from '../status-dot/status-dot.component';

const meta: Meta<SummaryBandComponent> = {
  title: 'Data Display/Summary Band',
  component: SummaryBandComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent, StatusDotComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
The most important number or sentence of a page on one area in the brand colour, with up to four more figures. Since 4.0.

**Key Features:**
- One value (\`value\`) with a line above (\`label\`), a line below (\`note\`) and an optional bar (\`progress\`)
- Up to four \`figures\` as a description list
- \`layout="split"\` puts the figures beside the value; below 640 px of its own width the band is always one column
- Slots: \`[slot=action]\` for one or two buttons, the default slot for a hint or a status
- The same in both themes, computed from the project's brand colour; text keeps 4.5:1 for every brand colour the foundation spec rates

Use it once per page, right below the title. Buttons on it are \`variant="outline"\`. For a page with more figures use cards with \`lc-stat-trend\`, for a website \`lc-hero\`.
        `,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Small line above the value: what the number is, or a date', table: { defaultValue: { summary: 'undefined' } } },
    value: { control: 'text', description: 'The number or the sentence the band is about, already formatted', table: { defaultValue: { summary: '(required)' } } },
    valueSize: { control: 'inline-radio', options: ['md', 'lg'], description: '`md` (24 px, 28 px from 640 px band width) for a sentence, `lg` (36 px, 44 px from 640 px band width) for one number', table: { defaultValue: { summary: "'md'" } } },
    note: { control: 'text', description: 'One line below the value and the bar', table: { defaultValue: { summary: 'undefined' } } },
    progress: { control: { type: 'range', min: 0, max: 100 }, description: 'A share from 0 to 100 as a bar. Say the same in `note`', table: { defaultValue: { summary: 'undefined' } } },
    progressAriaLabel: { control: 'text', description: 'Accessible name of the bar; without it the bar is hidden from assistive technology', table: { defaultValue: { summary: 'undefined' } } },
    figures: { control: 'object', description: 'Up to four figures (`{ label, value }`) as a description list', table: { defaultValue: { summary: '[]' } } },
    layout: { control: 'inline-radio', options: ['stacked', 'split'], description: '`stacked`: the figures below in one row; `split`: beside the value (from 640 px of its own width)', table: { defaultValue: { summary: "'stacked'" } } },
    headingLevel: { control: 'select', options: [undefined, 1, 2, 3, 4, 5, 6], description: 'Makes label and value one heading of this level; 1 when the band is the page\'s title', table: { defaultValue: { summary: 'undefined' } } },
  },
};

export default meta;
type Story = StoryObj<SummaryBandComponent>;

/** One number with its share, the figures beside it. */
export const BudgetDe: Story = {
  name: 'Budget (DE)',
  args: {
    label: 'Im November übrig',
    value: '12.360 €',
    valueSize: 'lg',
    progress: 64,
    note: '64 % des Monatsbudgets sind ausgegeben',
    figures: [
      { label: 'Budget', value: '34.200 €' },
      { label: 'Ausgaben', value: '21.840 €' },
    ],
    layout: 'split',
    headingLevel: 2,
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-summary-band lang="de" [label]="label" [value]="value" [valueSize]="valueSize" [progress]="progress" [note]="note"
        [figures]="figures" [layout]="layout" [headingLevel]="headingLevel">
        <span style="display: inline-flex; align-items: center; gap: 8px"><lc-status-dot tone="success" />Die Gartenpflege liegt 360 € unter dem Oktober.</span>
      </lc-summary-band>`,
  }),
};

/** A greeting with a button and four figures in one row. */
export const GreetingDe: Story = {
  name: 'Greeting (DE)',
  args: {
    value: 'Guten Morgen, Marlene',
    note: 'Zwei Aufgaben sind heute fällig, die erste um 14:30 Uhr.',
    figures: [
      { label: 'Offene Aufgaben', value: '12' },
      { label: 'Heute fällig', value: '2' },
      { label: 'Ortstermine', value: '3' },
      { label: 'Auf Kunden warten', value: '5' },
    ],
    headingLevel: 2,
  },
  render: (args) => ({
    props: args,
    template: `
      <lc-summary-band lang="de" [value]="value" [note]="note" [figures]="figures" [headingLevel]="headingLevel">
        <lc-button slot="action" variant="outline">Meine Aufgaben</lc-button>
      </lc-summary-band>`,
  }),
};

/** Since 4.0: the greeting at 328 px: the button takes the row under the note, the figures stay in two columns. */
export const GreetingNarrowDe: Story = {
  ...GreetingDe,
  name: 'Greeting narrow (DE)',
  decorators: [(story) => {
    const s = story();
    return { ...s, template: `<div style="max-width: 328px">${s.template}</div>` };
  }],
};

/** The same band at 328 px, the width a phone leaves. */
export const NarrowDe: Story = {
  ...BudgetDe,
  name: 'Narrow (DE)',
  decorators: [(story) => {
    const s = story();
    return { ...s, template: `<div style="max-width: 328px">${s.template}</div>` };
  }],
};
