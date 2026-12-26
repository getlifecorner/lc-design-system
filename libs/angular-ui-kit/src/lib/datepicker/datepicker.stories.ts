import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { fn, userEvent } from 'storybook/test';
import { DatepickerComponent, type DatepickerMode, type DatepickerValueType } from './datepicker.component';

/** The date field in any mode and with any value type. */
type AnyDatepicker = DatepickerComponent<DatepickerValueType, DatepickerMode>;

/**
 * A date selection input with a dropdown calendar. Supports date formatting,
 * min/max date constraints, disabled dates, weekend disabling, and both
 * outline and filled visual variants.
 */
const meta: Meta<AnyDatepicker> = {
  title: 'Form/Datepicker',
  component: DatepickerComponent,
  args: {
    valueChange: fn(),
    opened: fn(),
    closed: fn(),
  },
  argTypes: {
    valueChange: { action: 'valueChange', description: 'The new value on every change: a `Date`, or ISO text with `valueType="string"` and `mode="time"`; `null` when the field is emptied. Since 4.0 the only event for the value' },
    opened: { action: 'opened', description: 'Emitted when the calendar dropdown opens' },
    closed: { action: 'closed', description: 'Emitted when the calendar dropdown closes' },
    variant: {
      control: 'select',
      options: ['outline', 'filled'],
      description: 'Look of the field: `outline` (a 1 px border) or `filled` (a sunken fill with the same field boundary)',
      table: { defaultValue: { summary: 'outline' } },
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
      description: 'Height of the field: `xs` 24 px, `sm` 32 px, `md` 36 px (the default), `lg` 44 px; below 1024 px and on a touch screen every size is at least 44 px',
      table: { defaultValue: { summary: 'md' } },
    },
    placeholder: { description: 'Placeholder text when no date is selected', table: { defaultValue: { summary: 'Select a date' } } },
    format: {
      description: 'How the field writes and reads a date, with `YYYY`, `MM` and `DD`, e.g. `YYYY-MM-DD`. Empty follows the language of the field (since 4.0, see *Written like the language*)',
      table: { defaultValue: { summary: "''" } },
    },
    helperText: { description: 'Help text displayed below the input; since 4.0 an error text replaces it', table: { defaultValue: { summary: 'undefined' } } },
    error: {
      description:
        'Since 4.0: error text below the input, in place of the helper text. It marks the field invalid (error border, `aria-invalid="true"`); for the state without a text use `invalid`. A set `error` wins over the message of a bound form',
      table: { defaultValue: { summary: 'undefined' } },
    },
    disabled: { description: 'Prevents interaction', table: { defaultValue: { summary: 'false' } } },
    readonly: { description: 'Shows value but prevents editing', table: { defaultValue: { summary: 'false' } } },
    required: { description: 'Marks the field as required', table: { defaultValue: { summary: 'false' } } },
    disableWeekends: { description: 'Prevents selecting Saturday/Sunday', table: { defaultValue: { summary: 'false' } } },
    locale: {
      control: 'text',
      description:
        'BCP 47 locale for the month and weekday names and the names of the day buttons, e.g. `de-DE`. Empty: the language of the page (closest `lang`), else English',
      table: { defaultValue: { summary: "''" } },
    },
    firstDayOfWeek: {
      control: { type: 'number', min: 0, max: 6 },
      description: 'First column of the grid: `0` Sunday, `1` Monday … `6` Saturday',
      table: { defaultValue: { summary: '1' } },
    },
    granularity: {
      control: 'inline-radio',
      options: ['day', 'month'],
      description:
        "Since 3.29: pick a day or a month. `month`: a 12-month grid with year navigation; the value is the 1st of the month (local midnight); use a month `format` (`'YYYY-MM'`). `minDate`/`maxDate` keep a month selectable when any of its days is in range, a `disabledDates` entry disables its whole month, `disableWeekends` is ignored.",
      table: { defaultValue: { summary: 'day' } },
    },
    previousYearAriaLabel: {
      control: 'text',
      description: 'Since 3.29: accessible name of the previous-year button (month mode)',
      table: { defaultValue: { summary: 'Previous year' } },
    },
    nextYearAriaLabel: {
      control: 'text',
      description: 'Since 3.29: accessible name of the next-year button (month mode)',
      table: { defaultValue: { summary: 'Next year' } },
    },
    monthDialogAriaLabel: {
      control: 'text',
      description: "Since 3.29: accessible name of the month dialog (month mode; `dialogAriaLabel` stays the day dialog's)",
      table: { defaultValue: { summary: 'Choose month' } },
    },
    currentMonthLabel: {
      control: 'text',
      description: 'Since 3.29: label of the quick action that shows the current year (month mode; day mode keeps `todayLabel`)',
      table: { defaultValue: { summary: 'This month' } },
    },
    label: {
      control: 'text',
      description:
        'Since 3.30: visible label above the field: a `<label for>` in day and month mode that names the field, so `ariaLabel` is not used while it is set. Empty: no label element, as before.',
      table: { defaultValue: { summary: "''" } },
    },
    mode: {
      control: 'inline-radio',
      options: ['date', 'time', 'datetime'],
      description:
        'Since 3.48: `time`: one time field (24 h, a list of `timeStep` options, typed `930`, `9.30` → 09:30 on Enter or blur). `datetime`: a date and a time field in one value, a `role="group"` named by the label, each field named „<label> Datum / Uhrzeit“; they wrap below 19.5rem. `date`: as before',
      table: { defaultValue: { summary: "'date'" } },
    },
    valueType: {
      control: 'inline-radio',
      options: ['date', 'string'],
      description:
        'Since 3.48: `string`: the value is ISO 8601 local text (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`), no `Date`, no zone; validators `lcDatepickerParse` (invalid text, kept in the field), `lcDatepickerMin` / `lcDatepickerMax`, `lcDatepickerIncomplete`. `mode="time"` always uses strings',
      table: { defaultValue: { summary: "'date'" } },
    },
    timeStep: { control: 'number', description: 'Since 3.48: minutes between the time list\'s options', table: { defaultValue: { summary: '15' } } },
    minTime: { control: 'text', description: 'Since 3.48: earliest time `HH:mm` (inclusive; options before it are disabled)', table: { defaultValue: { summary: "''" } } },
    maxTime: { control: 'text', description: 'Since 3.48: latest time `HH:mm` (inclusive)', table: { defaultValue: { summary: "''" } } },
    timePlaceholder: { control: 'text', description: 'Since 3.48: placeholder of the time field', table: { defaultValue: { summary: 'HH:MM' } } },
    dateAriaLabel: { control: 'text', description: 'Since 3.48: the date part\'s name after the label in `datetime` (German „Datum“)', table: { defaultValue: { summary: 'Date' } } },
    timeAriaLabel: { control: 'text', description: 'Since 3.48: the time part\'s name after the label (German „Uhrzeit“)', table: { defaultValue: { summary: 'Time' } } },
    timeListAriaLabel: { control: 'text', description: 'Since 3.48: name of the time list (German „Uhrzeit wählen“)', table: { defaultValue: { summary: 'Choose time' } } },
    clearTimeAriaLabel: { control: 'text', description: 'Since 3.48: name of the time field\'s clear button (German „Uhrzeit löschen“)', table: { defaultValue: { summary: 'Clear time' } } },
  },
  parameters: {
    docs: {
      description: {
        component: `
Datepicker component for date selection with calendar overlay.

Use for one date or one month (\`granularity="month"\`). A start and an end date is \`lc-date-range-picker\`; a visible calendar with events is \`lc-calendar\`.

**Key Features:**
- Calendar popup with month and year navigation
- Min/max date constraints
- Disabled specific dates and weekends
- Configurable date format string
- Variant styles (outline, filled)
- Size presets (xs, sm, md, lg)
- Disabled and readonly states
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
`,
      },
    },
  },
};

/** A Signal Form (since 4.0): `[formField]` binds the date, the state and the errors; `minDate` is the datepicker's own input. */
@Component({
  selector: 'lc-story-datepicker-form',
  imports: [DatepickerComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 320px">
      <lc-datepicker label="Start date" [minDate]="earliest" [formField]="f.start" />
      <p style="margin: 0">Saved start: {{ model().start ? model().start!.toLocaleDateString() : 'none' }}</p>
    </div>`,
})
class DatepickerFormStoryComponent {
  protected readonly earliest = new Date(2027, 0, 1);
  protected readonly model = signal<{ start: Date | null }>({ start: null });
  protected readonly f = form(this.model, (p) => {
    required(p.start, { message: 'Pick a start date.' });
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required, from 2027)',
  decorators: [moduleMetadata({ imports: [DatepickerFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-datepicker-form />' }),
};


export default meta;
type Story = StoryObj<AnyDatepicker>;

export const Default: Story = {
  args: { variant: 'outline', size: 'md', placeholder: 'Select a date' },
};

export const FilledVariant: Story = {
  name: 'Filled Variant',
  args: { variant: 'filled', size: 'md', placeholder: 'Select a date' },
};

export const WithHelperText: Story = {
  name: 'With Helper Text',
  args: { variant: 'outline', size: 'md', placeholder: 'Select a date', helperText: 'Choose your preferred start date' },
};

export const WithError: Story = {
  name: 'Error State',
  args: { variant: 'outline', size: 'md', placeholder: 'Select a date', error: 'Start date must be in the future' },
};

export const Required: Story = {
  args: { variant: 'outline', size: 'md', placeholder: 'Select a date', required: true },
};

export const Disabled: Story = {
  args: { variant: 'outline', size: 'md', placeholder: 'No date available', disabled: true },
};

export const DisableWeekends: Story = {
  name: 'Weekends Disabled',
  args: { variant: 'outline', size: 'md', placeholder: 'Select a weekday', disableWeekends: true, helperText: 'Only business days are selectable' },
};

export const Sizes: Story = {
  name: 'Size Comparison',
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 300px;">
        <lc-datepicker size="xs" placeholder="Extra small"></lc-datepicker>
        <lc-datepicker size="sm" placeholder="Small"></lc-datepicker>
        <lc-datepicker size="md" placeholder="Medium (default)"></lc-datepicker>
        <lc-datepicker size="lg" placeholder="Large"></lc-datepicker>
      </div>`,
  }),
};

/** Since 3.27.2: the filled field's boundary in every size and state, in German. */
export const FilledStates: Story = {
  name: 'Filled States (DE)',
  parameters: {
    lang: 'de',
    docs: {
      description: {
        story:
          'Since 3.27.2: `variant="filled"` in every size, with an error, disabled and read-only. The filled field now draws the field boundary of the outline variant (its border was transparent at rest and `--lc-hairline` under the pointer, below 3:1): `--lc-field-line` at rest, 4.01:1 light and 5.80:1 dark on the page, 3.94:1 / 5.57:1 on its own sunken fill; `--lc-ink-2` on hover, 7.07:1 light and 6.10:1 dark on the hover fill (WCAG 1.4.11). The border was already 1 px, so the heights (xs to lg 24/32/36/44) do not change. A filled error field now shows its `--lc-tone-danger` border (it was transparent: the filled rule came after the error rule), also on focus; disabled shows the muted `--lc-hairline` of the outline variant; read-only keeps the boundary with no hover change.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 300px;">
        @for (size of sizes; track size) {
          <lc-datepicker variant="filled" [size]="size" placeholder="Datum wählen" [ariaLabel]="'Datum (' + size + ')'"></lc-datepicker>
        }
        <lc-datepicker variant="filled" placeholder="Datum wählen" ariaLabel="Datum (Fehler)" error="Bitte ein gültiges Datum wählen"></lc-datepicker>
        <lc-datepicker variant="filled" placeholder="Datum wählen" ariaLabel="Datum (deaktiviert)" [disabled]="true"></lc-datepicker>
        <lc-datepicker variant="filled" placeholder="Datum wählen" ariaLabel="Datum (schreibgeschützt)" [readonly]="true"></lc-datepicker>
      </div>`,
  }),
};

/** Opens the panel of the story's datepicker with a click (focus stays in the field), after ngModel wrote its value. */
const openByClick: Story['play'] = async ({ canvasElement, viewMode }) => {
  if (viewMode !== 'story') return;
  await new Promise((resolve) => setTimeout(resolve, 50));
  canvasElement.querySelector<HTMLInputElement>('lc-datepicker input')?.click();
};

/** Since 3.29: month granularity. */
export const Month: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29 ("Gilt ab"): `granularity="month" format="YYYY-MM"` picks a month, so the day does not seem to matter. The panel (opened here) has the same 312 px width as the day calendar: the year with previous/next-year buttons, a "This month" quick action that shows the current year, and twelve months in a 3 × 4 grid, every target at least 44 px high. Choosing July 2026 emits `valueChange` with 1 July 2026 (local midnight); the field shows "2026-07"; typing "2026-07" commits too. Keyboard: ArrowDown, Enter or Space on the closed field open the panel with focus in the grid (ArrowDown also from the open field); arrows move by month and row, PageUp/PageDown by year, Home/End to the first/last month, Enter/Space select, Escape closes, focus returns to the field. Each month is named with its year ("July 2026"); the selected one is `aria-selected` and has an inset ring (its fill alone is 2.78:1 on the dark surface), the current month is `aria-current="date"`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    template: `
      <div style="max-width: 400px;">
        <lc-datepicker granularity="month" format="YYYY-MM" placeholder="Select a month" ariaLabel="Valid from" [ngModel]="'2026-07'"></lc-datepicker>
      </div>`,
  }),
  play: openByClick,
};

/** Since 3.29: month granularity in German, with a range. */
export const MonthDe: Story = {
  name: 'Month DE',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.29: `locale="de-DE"` names the months („Juli“, read „Juli 2026“), and the story sets every built-in string in German: `previousYearAriaLabel` „Vorheriges Jahr“, `nextYearAriaLabel` „Nächstes Jahr“, `monthDialogAriaLabel` „Monat wählen“, `currentMonthLabel` „Dieser Monat“, `clearAriaLabel` and `placeholder`. `minDate` 1 March 2026 and `maxDate` 28 February 2027 keep a month selectable when any of its days is in range: January and February 2026 are disabled (`aria-disabled`, skipped by the keys), and so is every month after February 2027 behind the next-year button.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    props: { monthMin: new Date(2026, 2, 1), monthMax: new Date(2027, 1, 28) },
    template: `
      <div lang="de" style="max-width: 400px;">
        <lc-datepicker
          granularity="month"
          format="YYYY-MM"
          locale="de-DE"
          placeholder="Monat wählen"
          ariaLabel="Gilt ab"
          clearAriaLabel="Monat löschen"
          previousYearAriaLabel="Vorheriges Jahr"
          nextYearAriaLabel="Nächstes Jahr"
          monthDialogAriaLabel="Monat wählen"
          currentMonthLabel="Dieser Monat"
          [minDate]="monthMin"
          [maxDate]="monthMax"
          [ngModel]="'2026-07'"
        ></lc-datepicker>
      </div>`,
  }),
  play: openByClick,
};

/** Since 4.0: without a `format` the field writes a date as its language does. */
export const WrittenLikeTheLanguage: Story = {
  name: 'Written like the language',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.0: without a `format` the field follows its `locale`, or the closest `lang` of the page, as the open panel does. On Enter and when the field is left it also reads a date without zeros (`9.2.2026`), with other separators or with a short year, and `2026-02-09` always works. Text that is no date goes back to the last one.',
      },
    },
  },
  render: () => ({
    props: { day: new Date(2026, 1, 9) },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; max-width: 760px;">
        <lc-datepicker label="German" locale="de-DE" [value]="day" />
        <lc-datepicker label="British English" locale="en-GB" [value]="day" />
        <lc-datepicker label="American English" locale="en-US" [value]="day" />
        <lc-datepicker label="Month" locale="en-GB" granularity="month" [value]="day" />
        <lc-datepicker label="format" format="YYYY-MM-DD" [value]="day" />
      </div>`,
  }),
};

/** Since 4.1: a date typed with another mark than the one the field writes. */
export const TypedSeparators: Story = {
  name: 'Typed separators',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 4.1: `.`, `/` and `-` are one and the same to the field, and the order of day and month is its own. `10.11.2026`, `10/11/2026` and `10-11-2026` are October 11 in the English field and 10 November in the German one. A complete date counts while it is typed; Enter, Space and ArrowDown open the calendar on it. When the field is left, the text takes the marks of the field. A day that does not exist, such as `31/02/2026` in German, is no date.',
      },
    },
  },
  render: () => ({
    props: { english: null, german: null },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 24px 16px; max-width: 640px;">
        <div style="display: grid; gap: 4px; align-content: start;">
          <lc-datepicker valueType="string" label="Planting starts" locale="en-US" placeholder="MM/DD/YYYY"
            helperText="Type 10.11.2026, 10/11/2026 or 10-11-2026" [(value)]="english" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Value: {{ english ?? 'null' }}</code>
        </div>
        <div lang="de" style="display: grid; gap: 4px; align-content: start;">
          <lc-datepicker valueType="string" label="Pflanzbeginn" locale="de-DE" placeholder="TT.MM.JJJJ" clearAriaLabel="Datum löschen"
            todayLabel="Heute" dialogAriaLabel="Datum wählen" previousMonthAriaLabel="Vorheriger Monat" nextMonthAriaLabel="Nächster Monat"
            selectedAriaLabel="ausgewählt" helperText="10.11.2026, 10/11/2026 oder 10-11-2026 tippen" [(value)]="german" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Wert: {{ german ?? 'null' }}</code>
        </div>
      </div>`,
  }),
  // Types with a foreign mark into both fields and leaves them.
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const [english, german] = canvasElement.querySelectorAll<HTMLInputElement>('lc-datepicker input');
    for (const [field, text] of [[english, '10.11.2026'], [german, '10/11/2026']] as const) {
      field.focus();
      await userEvent.type(field, text, { skipClick: true });
      field.blur();
    }
  },
};

/** Since 3.30: a visible label. */
export const WithLabel: Story = {
  name: 'With Label',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30: `label="Start date"` renders a visible `<label for>` above the field, styled like the labels of lc-combobox and lc-number-input (13 px at compact, 14 px roomy, medium, in the label ink: at least 4.5:1 in both themes on the page; 6 px above the field). It names the field in day and month mode, so `ariaLabel` is not used while it is set. A click on it focuses the field and opens the calendar. With the default `\'\'` there is no label element and the field renders as before.',
      },
    },
  },
  args: {
    variant: 'outline',
    size: 'md',
    label: 'Start date',
    placeholder: 'Select a date',
    helperText: 'The first day of the booking',
  },
};

/** Since 3.30: German labels, month and day mode, a long compound in a narrow column. */
export const LabelDe: Story = {
  name: 'Label (DE)',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30: the field „Gilt ab“ (`granularity="month"`) and „Buchungsdatum“ (day mode) with visible German labels; at 360 px „Gilt ab“ is one 19.5 px line over a 328 px field. In the two-column row of `size="sm"` fields (158 px each at 360 px), „Leistungsverrechnungsschlüssel ab“ breaks with a hyphen over two lines (39 px) instead of overflowing. The clear buttons are named „Monat löschen“ and „Datum löschen“. The open panel of „Buchungsdatum“ has German texts only (since 3.30.1): „Heute“, the dialog „Datum wählen“, „Vorheriger Monat“ and „Nächster Monat“, and the selected day is named „Mittwoch, 4. November 2026, ausgewählt“. The open panel is marked `lang="de"` (since 3.30.2). Since 3.33 the other panels are German too: „Gilt ab“ passes „Monat wählen“, „Vorheriges Jahr“, „Nächstes Jahr“, „Dieser Monat“ and „ausgewählt“, and both sm fields „Heute“, „Datum wählen“, „Vorheriger Monat“, „Nächster Monat“ and „ausgewählt“.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-datepicker
          label="Gilt ab"
          granularity="month"
          format="YYYY-MM"
          locale="de-DE"
          placeholder="Monat wählen"
          clearAriaLabel="Monat löschen"
          monthDialogAriaLabel="Monat wählen"
          previousYearAriaLabel="Vorheriges Jahr"
          nextYearAriaLabel="Nächstes Jahr"
          currentMonthLabel="Dieser Monat"
          selectedAriaLabel="ausgewählt"
          [ngModel]="'2026-07'"
        ></lc-datepicker>
        <lc-datepicker
          label="Buchungsdatum"
          locale="de-DE"
          placeholder="Datum wählen"
          clearAriaLabel="Datum löschen"
          todayLabel="Heute"
          selectedAriaLabel="ausgewählt"
          dialogAriaLabel="Datum wählen"
          previousMonthAriaLabel="Vorheriger Monat"
          nextMonthAriaLabel="Nächster Monat"
          helperText="Nur Werktage"
          [ngModel]="'2026-11-04'"
        ></lc-datepicker>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <lc-datepicker size="sm" label="Leistungsverrechnungsschlüssel ab" locale="de-DE" placeholder="Datum wählen" clearAriaLabel="Datum löschen" todayLabel="Heute" dialogAriaLabel="Datum wählen" previousMonthAriaLabel="Vorheriger Monat" nextMonthAriaLabel="Nächster Monat" selectedAriaLabel="ausgewählt"></lc-datepicker>
          <lc-datepicker size="sm" label="Leistungsverrechnungsschlüssel bis" locale="de-DE" placeholder="Datum wählen" clearAriaLabel="Datum löschen" todayLabel="Heute" dialogAriaLabel="Datum wählen" previousMonthAriaLabel="Vorheriger Monat" nextMonthAriaLabel="Nächster Monat" selectedAriaLabel="ausgewählt"></lc-datepicker>
        </div>
      </div>`,
  }),
};

/** Since 3.30.2: the panel takes the host's language context. */
export const PanelLanguage: Story = {
  name: 'Panel Language',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30.2: the panel renders under `<body>`, outside the page\'s `lang` wrapper; it now takes the host\'s closest `[lang]` (else `locale`), so screen readers read the German panel with German rules. Layout unchanged.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px;">
        <lc-datepicker label="Start date" [ngModel]="'2026-07-15'"></lc-datepicker>
        <div lang="de">
          <lc-datepicker
            label="Buchungsdatum"
            locale="de-DE"
            placeholder="Datum wählen"
            clearAriaLabel="Datum löschen"
            todayLabel="Heute"
            selectedAriaLabel="ausgewählt"
            dialogAriaLabel="Datum wählen"
            previousMonthAriaLabel="Vorheriger Monat"
            nextMonthAriaLabel="Nächster Monat"
            [ngModel]="'2026-07-15'"
          ></lc-datepicker>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLInputElement>('[lang="de"] lc-datepicker input')?.click();
  },
};

/** Since 3.30: the clear button's hit area in every size, day and month mode. */
export const ClearTargets: Story = {
  name: 'Clear Targets',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30 (WCAG 2.5.8): the clear button is a 24 × 24 px box in every size (it was 20 × 20); the glyph (16 px), the 20 px hover fill and the focus ring stay where they were, and the field heights stay 24/32/36/44 px. In md and lg a transparent hit area makes it 44 × 44 px: it reaches 18 px towards the text and ends at the calendar icon (at md 4 px past the 36 px frame). After a clear, focus returns to the field. Day fields xs to lg, month fields md and lg.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    props: { sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 300px;">
        @for (size of sizes; track size) {
          <lc-datepicker [size]="size" [label]="'Day ' + size" [ngModel]="'2026-07-15'"></lc-datepicker>
        }
        <lc-datepicker size="md" label="Month md" granularity="month" format="YYYY-MM" placeholder="Select a month" [ngModel]="'2026-07'"></lc-datepicker>
        <lc-datepicker size="lg" label="Month lg" granularity="month" format="YYYY-MM" placeholder="Select a month" [ngModel]="'2026-07'"></lc-datepicker>
      </div>`,
  }),
};

/** Since 3.30: the open day panel: selected-day ring, 44 px targets below 1024 px. */
export const DayPanel: Story = {
  name: 'Day Panel',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.30: the selected day has the inset 2 px `--lc-mark` ring of the month cells: 6.31:1 on the light panel, 6.88:1 on the dark one, where the dark fill alone stays below 3:1; its text stays 6.21:1 on the fill. Below 1024 px every target is 44 px: the month buttons 44 × 44, "Today" 44 high and the days 44 × 44 without gaps, so the panel is 344 × 447 px at 360 px and is pushed into the viewport, at x 8 with its right edge 8 px from the viewport edge (since 3.33: every push keeps 8 px from all edges; at 320 px the days are 38.56 px). From 1024 px the panel keeps its 312 × 392 px. The wrapper puts the field at x 24, as in lc-app-page. Without `locale`, each day is named with its long English date ("Wednesday, July 15, 2026, selected"), so the visible number is part of the name (WCAG 2.5.3, 3.30.1).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    template: `
      <div style="max-width: 400px; padding-inline: 8px;">
        <lc-datepicker ariaLabel="Booking date" [ngModel]="'2026-07-15'"></lc-datepicker>
      </div>`,
  }),
  play: openByClick,
};

/** Since 3.33: a field at the bottom of the viewport opens its panel above. */
export const OpensAbove: Story = {
  name: 'Opens Above',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.33: the field sits at the bottom of the viewport, so the panel opens above it, with the same 4 px gap as below (it was 0). The panel keeps 8 px from every viewport edge after a push (at 360 px it was end-aligned at x 2), is at most the viewport minus 16 px wide and high, and scrolls inside when it needs more (200 % text). Start and end edges stay aligned with the field when it fits.',
      },
      story: { inline: false, height: '560px' },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DatepickerComponent, FormsModule] },
    template: `
      <div style="display: flex; flex-direction: column; justify-content: flex-end; min-height: calc(100vh - 32px); max-width: 400px;">
        <lc-datepicker label="Start date" [ngModel]="'2026-07-15'"></lc-datepicker>
      </div>`,
  }),
  play: openByClick,
};

export const BookingForm: Story = {
  name: 'Booking Form (Composition)',
  render: () => ({
    template: `
      <div style="max-width: 380px;">
        <h4 style="margin: 0 0 16px; font-weight: 600;">Book a Meeting</h4>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <lc-datepicker
            placeholder="Select date"
            helperText="Available Monday through Friday"
            [disableWeekends]="true"
            [required]="true"
          ></lc-datepicker>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <lc-datepicker
              placeholder="Start time"
              size="sm"
            ></lc-datepicker>
            <lc-datepicker
              placeholder="End time"
              size="sm"
            ></lc-datepicker>
          </div>
        </div>
      </div>`,
  }),
};

// ── Since 3.48: time, date-time and the string value ──

export const Time: Story = {
  args: { mode: 'time', label: 'Start', timeStep: 15, minTime: '07:00', maxTime: '19:00' },
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.48: `mode="time"`: one 24 h time field with the date field\'s look and a clock icon. ArrowDown (or a click) opens a list of `timeStep` options (44 px rows, at most six, it scrolls itself), at the selected time or the next step from now; arrows, PageUp/Down (± 1 h), Home and End move, Enter picks, Escape closes. Typed `930`, `9.30` or `0930` become 09:30 on Enter or blur. Options outside `minTime`/`maxTime` (07:00–19:00 here) are disabled and skipped. The value is always text (`HH:mm`).',
      },
    },
  },
};

export const TimeDe: Story = {
  name: 'Time (DE)',
  parameters: {
    // Since 3.60: the play opens the list as soon as the story renders. In some
    // loads the canvas' 16 px layout padding was not applied yet at that moment
    // (story root at 0,0), so the list took the CDK's end-aligned position and kept
    // it when the padding arrived: it covered the field's edge and the helper. The
    // story brings its own padding instead.
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: the German texts (`timeAriaLabel`, `timeListAriaLabel`, `clearTimeAriaLabel`) on a field with a value, the list open on 14:30. The list takes the host\'s `lang`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [FormsModule] },
    props: { value: '14:30' },
    template: `
      <div style="padding: 1rem;">
        <div lang="de" style="max-width: 20rem; min-height: 340px;">
          <lc-datepicker mode="time" label="Beginn" [(ngModel)]="value" timeAriaLabel="Uhrzeit" timeListAriaLabel="Uhrzeit wählen" clearTimeAriaLabel="Uhrzeit löschen" helperText="Zwischen 07:00 und 19:00 Uhr" minTime="07:00" maxTime="19:00" />
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    const field = canvasElement.querySelector<HTMLInputElement>('input[aria-haspopup="listbox"]');
    if (!field) return;
    field.focus();
    await userEvent.keyboard('{ArrowDown}');
  },
};

export const DateAndTimeDe: Story = {
  name: 'Date And Time (DE)',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: `mode="datetime"`: „Termin“ names a `role="group"` with a date field („Termin Datum“) and a time field („Termin Uhrzeit“) in one row (date 11rem and growing, time 8rem); below 19.5rem they wrap and both take the full width. Each field opens its own panel. The value is one: here `valueType="string"`, `2026-11-18T14:30`; with one part only it is `null` and the field reports `lcDatepickerIncomplete`.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [FormsModule] },
    props: { value: '2026-11-18T14:30' },
    template: `
      <div lang="de" style="max-width: 26rem; display: grid; gap: 8px;">
        <lc-datepicker mode="datetime" valueType="string" label="Termin" format="DD.MM.YYYY" locale="de-DE" [firstDayOfWeek]="1"
          dateAriaLabel="Datum" timeAriaLabel="Uhrzeit" timeListAriaLabel="Uhrzeit wählen" clearAriaLabel="Datum löschen" clearTimeAriaLabel="Uhrzeit löschen"
          placeholder="TT.MM.JJJJ" helperText="Lokale Zeit, ohne Zeitzone" [(ngModel)]="value" />
        <code style="font-size: 12px; color: var(--lc-ink-2);">Wert: {{ value === null ? 'null' : value }}</code>
      </div>`,
  }),
};

export const StringValue: Story = {
  name: 'String Value',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Since 3.48: `valueType="string"` keeps the text the backend validates: the model under each field is ISO 8601 local text (`YYYY-MM-DD`, `HH:mm`), no `Date` and no zone; the shown date still follows `format`. Type an invalid date and leave the field: the text stays, the model is `null`, and the control reports `lcDatepickerParse` (the visible error is the app\'s, `error`).',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [FormsModule] },
    props: { day: '2026-11-18', time: '09:30' },
    template: `
      <div lang="de" style="max-width: 22rem; display: grid; gap: 16px;">
        <div style="display: grid; gap: 4px;">
          <lc-datepicker valueType="string" label="Fällig am" format="DD.MM.YYYY" placeholder="TT.MM.JJJJ" [(ngModel)]="day" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Modell: {{ day === null ? 'null' : '"' + day + '"' }}</code>
        </div>
        <div style="display: grid; gap: 4px;">
          <lc-datepicker mode="time" label="Uhrzeit" timeAriaLabel="Uhrzeit" [(ngModel)]="time" />
          <code style="font-size: 12px; color: var(--lc-ink-2);">Modell: {{ time === null ? 'null' : '"' + time + '"' }}</code>
        </div>
      </div>`,
  }),
};
