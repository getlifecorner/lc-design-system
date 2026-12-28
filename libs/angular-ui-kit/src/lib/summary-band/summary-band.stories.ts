import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { formatMoney } from '@lifecorner/angular-ui-kit/money';
import { SummaryBandComponent } from './summary-band.component';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonComponent } from '../button/button.component';
import { MoneyComponent } from '../money/money.component';
import { StatusDotComponent } from '../status-dot/status-dot.component';

const meta: Meta<SummaryBandComponent> = {
  title: 'Data Display/Summary Band',
  component: SummaryBandComponent,
  decorators: [moduleMetadata({ imports: [BadgeComponent, ButtonComponent, MoneyComponent, StatusDotComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
The most important number or sentence of a page on one area in the brand colour, with up to four more figures. Since 4.0.

**Key Features:**
- One value (\`value\`) with a line above (\`label\`), a text below (\`note\`) and an optional bar (\`progress\`)
- \`valueAriaLabel\` (since 4.1): the value in words for screen readers, "1,236 euros" for \`€1,236\`
- Up to four \`figures\` as a description list; a figure takes its value in words, too (\`valueAriaLabel\`, since 4.2)
- \`layout="split"\` puts the figures beside the value; below 640 px of its own width the band is always one column
- Slots: \`[slot=status]\` (since 4.1) for a status beside the value, an \`lc-badge\` or an \`lc-status-dot\` with its text; \`[slot=action]\` for one or two buttons; the default slot (a hint, below the figures)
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
    valueAriaLabel: { control: 'text', description: 'Since 4.1: spoken text of the value, for an amount or a short form (`€1,236` is read as "1,236 euros"). The shown value is then hidden from assistive technology; `formatMoney()` returns both texts', table: { defaultValue: { summary: "''" } } },
    note: { control: 'text', description: 'Text below the value and the bar; it wraps over as many lines as it needs', table: { defaultValue: { summary: 'undefined' } } },
    progress: { control: { type: 'range', min: 0, max: 100 }, description: 'A share from 0 to 100 as a bar. Say the same in `note`', table: { defaultValue: { summary: 'undefined' } } },
    progressAriaLabel: { control: 'text', description: 'Accessible name of the bar; without it the bar is hidden from assistive technology', table: { defaultValue: { summary: 'undefined' } } },
    figures: { control: 'object', description: 'Up to four figures (`{ label, value }`) as a description list. Since 4.2 a figure takes `valueAriaLabel`, the spoken text of its value (`€3,420` is read as "3,420 euros"); the shown value is then hidden from assistive technology', table: { defaultValue: { summary: '[]' } } },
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

const STATUS_TEXTS = {
  en: {
    label: 'Left in November', value: '€12,360', note: '64% of the monthly budget is spent', budget: 'Budget', spent: 'Spent',
    short: 'On track', long: '€360 below October',
    greeting: 'Good morning, Marlene', due: 'Two tasks are due today, the first at 14:30.', delayed: '1 project delayed',
    amounts: ['€34,200', '€21,840'],
  },
  de: {
    label: 'Im November übrig', value: '12.360 €', note: '64 % des Monatsbudgets sind ausgegeben', budget: 'Budget', spent: 'Ausgaben',
    short: 'Im Plan', long: '360 € unter Oktober',
    greeting: 'Guten Morgen, Marlene', due: 'Zwei Aufgaben sind heute fällig, die erste um 14:30 Uhr.', delayed: '1 Projekt verzögert',
    amounts: ['34.200 €', '21.840 €'],
  },
};

/** One number and one sentence, each with a short and a long status. */
const statusBands = (lang: 'en' | 'de', width = '') => {
  const t = STATUS_TEXTS[lang];
  const amount = (status: string) => `
        <lc-summary-band label="${t.label}" value="${t.value}" valueSize="lg" [progress]="64" note="${t.note}" [figures]="figures" layout="split" [headingLevel]="2">
          ${status}
        </lc-summary-band>`;
  const greeting = (status: string) => `
        <lc-summary-band value="${t.greeting}" note="${t.due}" [headingLevel]="2">
          ${status}
        </lc-summary-band>`;
  return {
    props: { figures: [{ label: t.budget, value: t.amounts[0] }, { label: t.spent, value: t.amounts[1] }] },
    template: `
      <div lang="${lang}" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--lc-gap);${width ? ` max-width: ${width};` : ''}">
        ${amount(`<lc-badge slot="status" tone="success">${t.short}</lc-badge>`)}
        ${amount(`<lc-badge slot="status" tone="success" [wrap]="true">${t.long}</lc-badge>`)}
        ${greeting(`<lc-badge slot="status" tone="warning" [wrap]="true">${t.delayed}</lc-badge>`)}
        ${greeting(`<span slot="status"><lc-status-dot tone="success" /> ${t.short}</span>`)}
      </div>`,
  };
};

const STATUS_STORY = {
  controls: { disable: true },
  docs: {
    description: {
      story:
        'Since 4.1: `[slot=status]` puts a status beside the value, centred on its figures and 12 px away; it goes under the value where both don\'t fit. An `lc-badge` (with `[wrap]="true"` for more than two words) or `<span slot="status"><lc-status-dot tone="success" /> On track</span>`. The status is read after the heading and isn\'t part of its name.',
    },
  },
};

/** Since 4.1: a status beside the value, as a badge or as a dot with its text. */
export const StatusBesideTheValue: Story = {
  parameters: STATUS_STORY,
  render: () => statusBands('en'),
};

/** Since 4.1: the same in German. */
export const StatusBesideTheValueDe: Story = {
  name: 'Status Beside The Value (DE)',
  parameters: STATUS_STORY,
  render: () => statusBands('de'),
};

/** Since 4.1: the same at 328 px: a long status stands under the value. */
export const StatusNarrowDe: Story = {
  name: 'Status narrow (DE)',
  parameters: STATUS_STORY,
  render: () => statusBands('de', '328px'),
};

/** Since 4.1: an amount and its words for screen readers. */
export const SpokenValue: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `valueAriaLabel` says the value in words. Both bands are read as the heading "Left in November 1,236 euros"; the shown "€1,236" is hidden from assistive technology. The first gives two strings, the second the two texts of `formatMoney()`. An `lc-money` in the default slot brings its own words and is read once.',
      },
    },
  },
  render: () => ({
    props: { left: formatMoney(123600, 'EUR', { locale: 'en-US', precision: 'whole' }) },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--lc-gap);">
        <lc-summary-band label="Left in November" value="€1,236" valueAriaLabel="1,236 euros" valueSize="lg" [headingLevel]="2"
          note="64% of the monthly budget is spent" />
        <lc-summary-band label="Left in November" [value]="left.text" [valueAriaLabel]="left.spoken" valueSize="lg" [headingLevel]="2">
          <span>Still to be paid: <lc-money [amountMinor]="89000" currency="EUR" locale="en-US" precision="whole" /></span>
        </lc-summary-band>
      </div>`,
  }),
};

/** Since 4.2: figures that are amounts are read in words, too. */
export const SpokenFigures: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: `valueAriaLabel` of a figure says its value in words. The list is read as "Budget 34,200 euros, Spent 21,840 euros"; the shown amounts are hidden from assistive technology. `formatMoney()` returns both texts.',
      },
    },
  },
  render: () => {
    const money = (amountMinor: number) => formatMoney(amountMinor, 'EUR', { locale: 'en-US', precision: 'whole' });
    const [left, budget, spent] = [1236000, 3420000, 2184000].map(money);
    return {
      props: {
        left,
        figures: [
          { label: 'Budget', value: budget?.text, valueAriaLabel: budget?.spoken },
          { label: 'Spent', value: spent?.text, valueAriaLabel: spent?.spoken },
        ],
      },
      template: `
        <lc-summary-band label="Left in November" [value]="left.text" [valueAriaLabel]="left.spoken" valueSize="lg" [headingLevel]="2"
          note="64% of the monthly budget is spent" layout="split" [figures]="figures" />`,
    };
  },
};

/** Since 4.2: an amount keeps its order in a page from right to left. */
export const BudgetRtl: Story = {
  name: 'Budget (RTL)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.2: in a page from right to left the value and the figures keep the order of their language, "12.360 €", and stand at the start edge. Until then the sign turned to the other side of the number. Label and note are sentences in the language of the page.',
      },
    },
  },
  render: () => ({
    props: { figures: [{ label: 'الميزانية', value: '34.200 €' }, { label: 'المصروفات', value: '21.840 €' }] },
    template: `
      <div dir="rtl" lang="ar">
        <lc-summary-band label="المتبقي في نوفمبر" value="12.360 €" valueSize="lg" [progress]="64" [headingLevel]="2"
          note="تم إنفاق 64٪ من الميزانية الشهرية" layout="split" [figures]="figures" />
      </div>`,
  }),
};

/** Raises the root text in the canvas only (`#storybook-root`), so the docs page keeps 100 %. */
const TEXT_SIZE_STYLE = `<style>::ng-deep html:has(#storybook-root [data-lc-story-text="200%"]) { font-size: 200%; }</style>`;

/** Keeps the day and the month of a date on one line. */
const NO_BREAK_SPACE = String.fromCharCode(0xa0);

/** Since 4.1: the note takes the lines it needs, and at large text the figures stand one below the other. */
export const LongNoteDe: StoryObj<SummaryBandComponent & { textSize: '200%' | '100%' }> = {
  name: 'Long note (DE)',
  args: { textSize: '100%' },
  argTypes: {
    textSize: {
      control: 'inline-radio',
      options: ['200%', '100%'],
      description:
        "Root font size of the canvas (`html { font-size }`), the way a phone's large-text setting raises it; every rem value doubles at `200%`. Story only, not a component input; the docs page stays at 100 %",
      table: { defaultValue: { summary: "'100%'" } },
    },
  },
  parameters: {
    controls: { include: ['textSize'] },
    docs: {
      description: {
        story:
          'A `note` of two sentences on a band of 328 px: it wraps over as many lines as it needs, three here and five at 200 % text. Since 4.1 the figures stand one below the other where a name of 6.5rem no longer fits beside another, on a phone from about 150 % text. Since 4.2 the number keeps to one line there: at 200 % it is 51 px high on a window of 360 px instead of 72 px, still the largest text of the band.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      amounts: [{ label: 'Budget', value: '34.200 €' }, { label: 'Ausgaben', value: '21.840 €' }],
      counts: [{ label: 'Offene Aufgaben', value: '12' }, { label: 'Heute fällig', value: '2' }, { label: 'Ortstermine', value: '3' }, { label: 'Auf Kunden warten', value: '5' }],
    },
    template: `
      <div lang="de" [attr.data-lc-story-text]="textSize" style="display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--lc-gap); max-width: 328px;">
        <lc-summary-band label="Im November übrig" value="12.360 €" valueSize="lg" [progress]="64" [figures]="amounts"
          note="Der größte Posten ist die Gartenpflege. Die nächste Rechnung kommt am Montag, 30.${NO_BREAK_SPACE}November." />
        <lc-summary-band value="Guten Morgen, Marlene" [figures]="counts"
          note="Zwei Aufgaben sind heute fällig, die erste um 14:30 Uhr. Freitag ist Ortstermin am Ostkai." />
      </div>
      ${TEXT_SIZE_STYLE}`,
  }),
};
