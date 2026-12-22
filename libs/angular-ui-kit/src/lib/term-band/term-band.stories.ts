import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { TermBandComponent } from './term-band.component';
import { TermScaleComponent } from './term-scale.component';

const TONES = ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'neutral'];

/** 18 months; „today“ is the reference day of the sample data, never the current day. */
const SCALE = { scaleStart: '2026-10-01', scaleEnd: '2028-03-31', today: '2026-11-17' };

const LABELS_DE = {
  range: 'Laufzeit {start} bis {end}',
  openEnd: 'Laufzeit seit {start}, unbefristet',
  openStart: 'Laufzeit bis {end}',
  startsBefore: 'beginnt vor dem gezeigten Zeitraum',
  runsOn: 'läuft über den gezeigten Zeitraum hinaus',
  before: 'vor dem gezeigten Zeitraum',
  after: 'nach dem gezeigten Zeitraum',
  marker: '{label} {date}',
  today: 'heute {date}, {place}',
  todayBefore: 'vor Beginn der Laufzeit',
  todayWithin: 'innerhalb der Laufzeit',
  todayAfter: 'nach Ende der Laufzeit',
  noTerm: 'Keine Laufzeit',
};

/** The one input only `lc-term-scale` has; its dates and `locale` are described as the band's. */
const SCALE_ARG_TYPES = {
  quarterLabel: {
    control: false as const,
    description: 'Text of a quarter on `lc-term-scale`; `{n}` is its number. German „{n}. Quartal“ or „Q{n}“',
    table: { category: 'lc-term-scale', defaultValue: { summary: "'Q{n}'" } },
  },
};

const meta: Meta<TermBandComponent> = {
  title: 'Charts/Term Band',
  component: TermBandComponent,
  decorators: [moduleMetadata({ imports: [TermScaleComponent] })],
  parameters: {
    docs: {
      description: {
        component: `
A term on a time scale, with date markers and a line for today: contracts, leases or projects, one band per table row. Since 3.65.

**Key Features:**
- Bands with the same \`scaleStart\` and \`scaleEnd\` share one scale; \`lc-term-scale\` with the same two dates names its months or quarters, in the head of a table column (\`lcTableHead\`) or above a list
- An arrow tip where the term runs on past the period shown, or where the whole term lies
- Markers in four shapes, so kinds of date never differ by tone alone
- As high as a line of text: a table row doesn't grow (see *Data Display/Table*, *Variance Table*)
- Pure SVG with percentages: final in prerendered HTML, no measuring, no inline style, no motion
- Runs from the right in RTL, system colours under \`forced-colors: active\`

It is one image whose name says the term, every marker and where today lies; it is not a tab stop. Never make it the only carrier of a date that matters: put that date as text beside it. For many tasks with their own rows and a calendar use \`lc-gantt-chart\`.

**\`lc-term-scale\`** takes \`scaleStart\`, \`scaleEnd\`, \`today\`, \`locale\` and \`quarterLabel\` (default \`Q{n}\`). Up to 8 months it names months, else quarters; January shows the year. Labels that don't fit beside their neighbours drop out, years last, and so does a tick that would run through a label. It is \`aria-hidden\`.

On prerendered pages set \`today\`: without it the server draws its own day first.
        `,
      },
    },
  },
  argTypes: {
    scaleStart: { control: 'text', description: 'First day shown, `YYYY-MM-DD` or a `Date`; the same for all bands and the scale', table: { defaultValue: { summary: 'required' } } },
    scaleEnd: { control: 'text', description: 'Last day shown, `YYYY-MM-DD` or a `Date`; the same for all bands and the scale', table: { defaultValue: { summary: 'required' } } },
    start: { control: 'text', description: 'First day of the term. Unset with an `end`: it started at an unknown day', table: { defaultValue: { summary: 'undefined' } } },
    end: { control: 'text', description: 'Last day of the term. Unset: open ended; neither `start` nor `end`: no term', table: { defaultValue: { summary: 'undefined' } } },
    markers: {
      control: 'object',
      description: 'Dates on the band: `{ date, label, tone?, shape? }`. Give each kind of date its own shape',
      table: { defaultValue: { summary: '[]' } },
    },
    today: { control: 'text', description: 'The day of the line for today; `null`: no line', table: { defaultValue: { summary: 'the current day' } } },
    tone: { control: 'select', options: TONES, description: 'Tone of the term', table: { defaultValue: { summary: 'primary' } } },
    showLegend: { control: 'boolean', description: 'Shows the markers with label and date in a line under the band', table: { defaultValue: { summary: 'false' } } },
    locale: { control: 'text', description: 'BCP 47 locale of the dates. Empty: the closest `lang` attribute, else English', table: { defaultValue: { summary: "''" } } },
    labels: { control: 'object', description: 'Texts of the accessible name (`TermBandLabels`); missing keys stay English', table: { defaultValue: { summary: '{} (English)' } } },
    ariaLabel: { control: 'text', description: 'Replaces the generated name', table: { defaultValue: { summary: "''" } } },
    ...SCALE_ARG_TYPES,
  },
};

export default meta;
type Story = StoryObj<TermBandComponent>;

export const Default: Story = {
  args: {
    ...SCALE,
    start: '2026-10-15',
    end: '2027-04-14',
    markers: [{ date: '2027-01-14', label: 'Notice by' }],
    locale: 'en-GB',
  },
};

/** A term at every place of the scale, and the four marker shapes. */
export const Cases: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      scale: SCALE,
      cases: [
        { title: 'Within the period', start: '2027-01-01', end: '2027-12-31' },
        { title: 'Started before', start: '2025-03-01', end: '2027-02-28' },
        { title: 'Runs on', start: '2026-10-15', end: '2028-06-30' },
        { title: 'Both', start: '2024-07-01', end: '2028-06-30' },
        { title: 'The whole period', start: '2026-10-01', end: '2028-03-31' },
        { title: 'No end date', start: '2027-02-01' },
        { title: 'Start unknown', end: '2027-02-28' },
        { title: 'Over before the period', start: '2025-02-01', end: '2026-08-31' },
        { title: 'Begins after the period', start: '2028-05-01', end: '2030-04-30' },
        { title: 'No term', markers: [{ date: '2027-05-15', label: 'Review' }] },
        {
          title: 'Four shapes',
          start: '2026-12-01',
          end: '2028-01-31',
          tone: 'secondary',
          markers: [
            { date: '2027-01-14', label: 'Notice by' },
            { date: '2027-04-30', label: 'Price review', shape: 'triangle', tone: 'info' },
            { date: '2027-08-15', label: 'Inspection', shape: 'circle', tone: 'success' },
            { date: '2027-11-30', label: 'Deposit due', shape: 'square', tone: 'error' },
          ],
        },
        { title: 'A marker on today', start: '2026-10-15', end: '2027-04-14', markers: [{ date: '2026-11-17', label: 'Notice by' }] },
      ],
    },
    template: `
      <dl style="display: grid; grid-template-columns: minmax(0, max-content) minmax(0, 24rem); gap: 12px 16px; margin: 0;">
        <dt aria-hidden="true"></dt>
        <dd style="margin: 0;"><lc-term-scale [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" /></dd>
        @for (item of cases; track item.title) {
          <dt>{{ item.title }}</dt>
          <dd style="margin: 0;">
            <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB"
              [start]="item.start" [end]="item.end" [tone]="item.tone ?? 'primary'" [markers]="item.markers ?? []" />
          </dd>
        }
      </dl>`,
  }),
};

/** The scale over a band at 120, 200 and 360 px, for 18 and for 6 months: labels that don't fit drop out, years last. */
export const Widths: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      widths: [120, 200, 360],
      scales: [SCALE, { ...SCALE, scaleEnd: '2027-03-31' }],
    },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px;">
        @for (scale of scales; track scale.scaleEnd) {
          @for (width of widths; track width) {
            <div style="max-inline-size: 100%;" [style.inline-size.px]="width">
              <lc-term-scale [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB" />
              <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB"
                start="2026-10-15" end="2027-04-14" [markers]="[{ date: '2027-01-14', label: 'Notice by' }]" />
            </div>
          }
        }
      </div>`,
  }),
};

/** Outside a table: `showLegend` names the markers under the band. */
export const Legend: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      scale: SCALE,
      markers: [
        { date: '2027-01-31', label: 'Notice by' },
        { date: '2027-05-15', label: 'Price review', shape: 'triangle', tone: 'info' },
      ],
    },
    template: `
      <div style="max-inline-size: 28rem;">
        <p style="margin: 0 0 8px;"><strong>Office lease</strong>, 1 Aug 2023 to 31 Jul 2027</p>
        <lc-term-scale [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB" />
        <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB"
          start="2023-08-01" end="2027-07-31" [markers]="markers" [showLegend]="true" />
      </div>`,
  }),
};

/** German texts and dates: every built-in text is in `labels` and `quarterLabel`. */
export const De: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      scale: SCALE,
      labels: LABELS_DE,
      contracts: [
        { name: 'Gerüst-Mietvertrag', text: '15.10.2026 bis 14.04.2027', start: '2026-10-15', end: '2027-04-14', markers: [{ date: '2027-01-14', label: 'Kündigung bis' }] },
        { name: 'Gewächshaus-Mietvertrag', text: 'seit 01.01.2020, unbefristet', start: '2020-01-01', markers: [{ date: '2026-12-31', label: 'Kündigung bis' }] },
        { name: 'Büromietvertrag', text: '01.08.2023 bis 31.07.2027', start: '2023-08-01', end: '2027-07-31', markers: [{ date: '2027-01-31', label: 'Kündigung bis' }] },
      ],
    },
    template: `
      <div lang="de" style="display: grid; gap: 20px; max-inline-size: 28rem;">
        <lc-term-scale [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" />
        @for (contract of contracts; track contract.name) {
          <div>
            <p style="margin: 0 0 4px;"><strong>{{ contract.name }}</strong>, {{ contract.text }}</p>
            <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" [labels]="labels"
              [start]="contract.start" [end]="contract.end" [markers]="contract.markers" [showLegend]="true" />
          </div>
        }
      </div>`,
  }),
};

/** Time runs from the right; the labels of the scale stay readable at the left of their tick. */
export const Rtl: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { scale: SCALE },
    template: `
      <div dir="rtl" style="display: grid; gap: 16px; max-inline-size: 24rem;">
        <lc-term-scale [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" />
        <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB" start="2026-10-15" end="2027-04-14" [markers]="[{ date: '2027-01-14', label: 'Notice by' }]" />
        <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB" start="2027-02-01" />
        <lc-term-band [scaleStart]="scale.scaleStart" [scaleEnd]="scale.scaleEnd" [today]="scale.today" locale="en-GB" start="2025-02-01" end="2026-08-31" />
      </div>`,
  }),
};
