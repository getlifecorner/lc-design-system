import type { Meta, StoryObj } from '@storybook/angular';
import { TargetBarComponent } from './target-bar.component';

const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'];

const euro = (locale: string) => {
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  return (value: number) => format.format(value);
};

const meta: Meta<TargetBarComponent> = {
  title: 'Charts/Target Bar',
  component: TargetBarComponent,
  parameters: {
    docs: {
      description: {
        component: `
Target bar (bullet chart): a value, a forecast and a target on one scale. Since 3.65.

Use for a value, a forecast and a target on one scale; completion from zero to 100 percent is \`lc-progress-bar\`.

**Key Features:**
- Solid up to \`value\`, lighter with stripes up to \`forecast\`, a tick at \`target\`
- A line under the track from the target to the furthest value: "over target" is never told by the tone alone
- Beyond \`max\`: a chevron for the bar, a triangle for the target
- Three sizes (track 6, 8, 12 px), a tone per part, \`inline\` in a line of text
- Pure SVG with percentages: final in prerendered HTML, no measuring, no inline style, no motion
- Grows from the right in RTL, system colours under \`forced-colors: active\`

It is one image whose name lists every number („Actual 60, Forecast 104, Target 100“); it is not a tab stop. Never make it the only carrier of a number that matters: put that number as text beside it. Bars that are compared need the same \`max\`. For progress from 0 to 100 % use \`lc-progress-bar\`.
        `,
      },
    },
  },
  argTypes: {
    value: { control: 'number', description: 'The solid part, for example actuals to date', table: { defaultValue: { summary: 'undefined' } } },
    forecast: {
      control: 'number',
      description: 'Where the lighter part ends: the expected total, not an addition to `value`',
      table: { defaultValue: { summary: 'undefined' } },
    },
    target: { control: 'number', description: 'The target: the value of the tick on the scale, for example the budget. No tick without it', table: { defaultValue: { summary: 'undefined' } } },
    max: {
      control: 'number',
      description: 'End of the scale. Unset: the largest number × 1.05. Give bars that are compared the same `max`',
      table: { defaultValue: { summary: 'undefined' } },
    },
    tone: { control: 'select', options: TONES, description: 'Tone of the solid part', table: { defaultValue: { summary: 'primary' } } },
    forecastTone: {
      control: 'select',
      options: [undefined, ...TONES],
      description: 'Tone of the lighter part. Unset: `tone`',
      table: { defaultValue: { summary: 'undefined' } },
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'Track 6, 8 or 12 px; box 12, 14 or 20 px', table: { defaultValue: { summary: 'md' } } },
    inline: {
      control: 'boolean',
      description: 'Flows in a line of text, `--lc-target-bar-inline-width` wide (default 5rem)',
      table: { defaultValue: { summary: 'false' } },
    },
    formatValue: { control: false, description: 'Formats the numbers in the accessible name', table: { defaultValue: { summary: 'String(value), float-safe' } } },
    valueLabel: { control: 'text', description: 'Name of `value` in the text alternative', table: { defaultValue: { summary: 'Actual' } } },
    forecastLabel: { control: 'text', description: 'Name of `forecast` in the text alternative', table: { defaultValue: { summary: 'Forecast' } } },
    targetLabel: { control: 'text', description: 'Name of `target` in the text alternative', table: { defaultValue: { summary: 'Target' } } },
    emptyMessage: { control: 'text', description: 'Text alternative without any number', table: { defaultValue: { summary: 'No data' } } },
    ariaLabel: { control: 'text', description: 'Replaces the generated name', table: { defaultValue: { summary: "''" } } },
  },
};

export default meta;
type Story = StoryObj<TargetBarComponent>;

export const Default: Story = {
  args: { value: 60, forecast: 104, target: 100 },
};

/** The target written above its mark, at the start, in the middle and at the end: the label turns inwards at both ends. */
export const TargetLabel: Story = {
  name: 'Target label',
  args: { value: 60, target: 100, max: 120, showTargetLabel: true, targetLabel: 'Plan' },
};

/** The three sizes in boxes of 160, 320 and 720 px (at most the window). */
export const Sizes: Story = {
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], widths: [160, 320, 720] },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px;">
        @for (width of widths; track width) {
          <div style="display: grid; gap: 12px; max-inline-size: 100%;" [style.inline-size.px]="width">
            @for (size of sizes; track size) {
              <lc-target-bar [value]="60" [forecast]="104" [target]="100" [size]="size" />
            }
          </div>
        }
      </div>`,
  }),
};

/** Every tone as the solid and the lighter part, and the usual pair for a forecast over budget. */
export const Tones: Story = {
  render: () => ({
    props: { tones: TONES },
    template: `
      <dl style="display: grid; grid-template-columns: auto minmax(0, 20rem); gap: 12px 16px; align-items: center; margin: 0;">
        @for (tone of tones; track tone) {
          <dt>{{ tone }}</dt>
          <dd style="margin: 0;"><lc-target-bar [value]="60" [forecast]="104" [target]="100" [tone]="tone" /></dd>
        }
        <dt>primary, forecast in warning</dt>
        <dd style="margin: 0;"><lc-target-bar [value]="60" [forecast]="104" [target]="100" forecastTone="warning" /></dd>
      </dl>`,
  }),
};

/** What the bar does at the limits: no case throws, and the name keeps every number. */
export const Cases: Story = {
  render: () => ({
    props: {
      cases: [
        { title: 'Within the target', value: 60, forecast: 92, target: 100 },
        { title: 'Forecast over the target', value: 60, forecast: 104, target: 100 },
        { title: 'Value over the target', value: 112, target: 100 },
        { title: 'Forecast below the value', value: 60, forecast: 50, target: 100 },
        { title: 'Value alone', value: 60, max: 100 },
        { title: 'No target', value: 60, forecast: 104 },
        { title: 'Target alone', target: 100 },
        { title: 'Target at the end of the scale', value: 60, target: 100, max: 100 },
        { title: 'Forecast beyond max', value: 60, forecast: 140, target: 100, max: 120 },
        { title: 'Value beyond max', value: 140, target: 100, max: 120 },
        { title: 'Target beyond max', value: 60, forecast: 90, target: 140, max: 120 },
        { title: 'Target 0', value: 20, target: 0 },
        { title: 'Everything 0', value: 0, forecast: 0, target: 0 },
        { title: 'Negative value', value: -5, forecast: 40, target: 100 },
        { title: 'Value not a number', value: NaN, forecast: 40, target: 100 },
        { title: 'No data' },
      ],
    },
    template: `
      <ul style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); gap: 20px 24px; margin: 0; padding: 0; list-style: none;">
        @for (item of cases; track item.title) {
          <li style="display: grid; gap: 6px;">
            <span>{{ item.title }}</span>
            <lc-target-bar [value]="item.value" [forecast]="item.forecast" [target]="item.target" [max]="item.max" />
          </li>
        }
      </ul>`,
  }),
};

/** In a line of text; the hook \`--lc-target-bar-inline-width\` sets the width. */
export const Inline: Story = {
  render: () => ({
    props: { format: euro('en-GB') },
    template: `
      <div style="display: grid; gap: 12px; max-inline-size: 30rem;">
        <p style="margin: 0;">
          Garden care <lc-target-bar inline size="sm" [value]="71900" [forecast]="86400" [target]="84000" forecastTone="warning" [formatValue]="format" />
          forecast €86,400 of €84,000
        </p>
        <p style="margin: 0; --lc-target-bar-inline-width: 10rem;">
          Yard and vehicles <lc-target-bar inline [value]="35600" [forecast]="41200" [target]="46500" [formatValue]="format" />
          forecast €41,200 of €46,500
        </p>
      </div>`,
  }),
};

/** German texts; the numbers stand beside the bar, on the same scale for both rows. */
export const De: Story = {
  render: () => ({
    props: {
      format: euro('de-DE'),
      rows: [
        { name: 'Gartenpflege', value: 71900, forecast: 86400, target: 84000 },
        { name: 'Lager und Fuhrpark', value: 35600, forecast: 41200, target: 46500 },
      ],
    },
    template: `
      <div lang="de" style="display: grid; gap: 20px; max-inline-size: 24rem;">
        @for (row of rows; track row.name) {
          <div style="display: grid; gap: 6px;">
            <strong>{{ row.name }}</strong>
            <lc-target-bar
              [value]="row.value"
              [forecast]="row.forecast"
              [target]="row.target"
              [max]="90000"
              [forecastTone]="row.forecast > row.target ? 'warning' : undefined"
              [formatValue]="format"
              valueLabel="Ist"
              forecastLabel="Prognose"
              targetLabel="Budget"
              emptyMessage="Keine Daten"
            />
            <span>Ist {{ format(row.value) }} · Prognose {{ format(row.forecast) }} · Budget {{ format(row.target) }}</span>
          </div>
        }
      </div>`,
  }),
};

/** The scale starts at the right. */
export const Rtl: Story = {
  render: () => ({
    template: `
      <div dir="rtl" style="display: grid; gap: 16px; max-inline-size: 20rem;">
        <lc-target-bar [value]="60" [forecast]="104" [target]="100" />
        <lc-target-bar [value]="60" [forecast]="140" [target]="100" [max]="120" size="lg" />
        <lc-target-bar [value]="60" [target]="140" [max]="120" size="lg" />
      </div>`,
  }),
};
