import { BidiModule } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, validate } from '@angular/forms/signals';
import { moduleMetadata } from '@storybook/angular';
import type { Meta, StoryObj } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../button/button.component';
import { DrawerComponent } from '../drawer/drawer.component';
import { ModalComponent } from '../modal/modal.component';
import { DateRangePickerComponent } from './date-range-picker.component';

const meta: Meta<DateRangePickerComponent> = {
  title: 'Form/Date Range Picker',
  component: DateRangePickerComponent,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Date range picker with a calendar dropdown for selecting start and end dates.

Use for a start and an end date with one calendar; a single date is \`lc-datepicker\`.

**Key Features:**
- Calendar dropdown with month navigation
- Range highlighting (start, end, in-range states)
- Min/max date constraints
- Automatic date swap when end date precedes start date
- Localised dates, month title and weekday headers via \`locale\` (an empty one follows the page's language, else English; Monday-first grid); every built-in text is a label input
- Since 3.64: below 1024 px the panel's days and month arrows are 44 px targets (the panel is up to 334 px wide, 280 px from 1024 px)
- Since 3.65: the panel opens in the overlay layer, as \`lc-datepicker\`'s: a dialog's body, a drawer or a scroll box no longer cuts it, it keeps 8 px to the window's edges and opens upwards without room below; the first click outside only closes it
- Keyboard: trigger is a real button, Escape closes, focus lands on the calendar and returns to the trigger
- Signal Forms: \`[formField]="f.name"\` binds the value, the state and the errors; \`[formControl]\` and \`[(ngModel)]\` work too
- Disabled state support
- Label and placeholder customisation
- Helper text below the field, and an error in its place (\`helperText\`, \`error\`, since 4.1)
        `,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Label displayed above the input', table: { defaultValue: { summary: "''" } } },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible `label` names the field (since 4.0); a `label` wins. A screen reader reads the name and then the chosen range', table: { defaultValue: { summary: 'undefined' } } },
    placeholder: { control: 'text', description: 'Placeholder when no range is selected', table: { defaultValue: { summary: 'Select date range' } } },
    helperText: { control: 'text', description: 'Helper text below the field (since 4.1); an error replaces it', table: { defaultValue: { summary: 'undefined' } } },
    error: { control: 'text', description: 'Error message below the field (since 4.1): it replaces the helper text, marks the field invalid and wins over the errors of the form', table: { defaultValue: { summary: 'undefined' } } },
    disabled: { control: 'boolean', description: 'Disable the picker', table: { defaultValue: { summary: 'false' } } },
    minDate: { control: 'date', description: 'Earliest selectable date', table: { defaultValue: { summary: 'null' } } },
    maxDate: { control: 'date', description: 'Latest selectable date', table: { defaultValue: { summary: 'null' } } },
    locale: { control: 'text', description: 'BCP 47 locale for the displayed dates. Empty: the language of the page (closest `lang`), else English', table: { defaultValue: { summary: "''" } } },
    selectStartLabel: {
      control: 'text',
      description: 'Hint under the calendar (announced) while the start date is chosen (since 3.64)',
      table: { defaultValue: { summary: 'Select start date' } },
    },
    selectEndLabel: {
      control: 'text',
      description: 'Hint under the calendar (announced) while the end date is chosen (since 3.64)',
      table: { defaultValue: { summary: 'Select end date' } },
    },
  },
};
/** A Signal Form (since 4.0): `[formField]` binds the range, the state and the errors. */
@Component({
  selector: 'lc-story-date-range-form',
  imports: [DateRangePickerComponent, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 12px; max-width: 360px">
      <lc-date-range-picker label="Period" [formField]="f.period" />
      <p style="margin: 0">Saved: {{ model().period.start ? 'from ' + model().period.start!.toLocaleDateString() : 'none' }}</p>
    </div>`,
})
class DateRangeFormStoryComponent {
  protected readonly model = signal<{ period: { start: Date | null; end: Date | null } }>({
    period: { start: null, end: null },
  });
  protected readonly f = form(this.model, (p) => {
    validate(p.period, ({ value }) =>
      value().start && value().end ? undefined : { kind: 'range', message: 'Pick the first and the last day.' },
    );
  });
}

export const SignalForm: Story = {
  name: 'Signal Form (required range)',
  decorators: [moduleMetadata({ imports: [DateRangeFormStoryComponent] })],
  parameters: { controls: { disable: true } },
  render: () => ({ template: '<lc-story-date-range-form />' }),
};


export default meta;
type Story = StoryObj<DateRangePickerComponent>;

export const Default: Story = {
  parameters: {
    docs: { description: { story: 'Default date range picker with label and placeholder.' } },
  },
  args: {
    label: 'Date range',
    placeholder: 'Select date range',
  },
};

export const WithMinMax: Story = {
  parameters: {
    docs: { description: { story: 'Constrained to a 90-day booking window starting today. Dates outside the range are disabled.' } },
  },
  args: {
    label: 'Booking period',
    minDate: new Date(),
    maxDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
  },
};

export const Disabled: Story = {
  parameters: {
    docs: { description: { story: 'Fully disabled state — the calendar cannot be opened.' } },
  },
  args: {
    label: 'Locked range',
    disabled: true,
  },
};

export const EnglishLocale: Story = {
  parameters: {
    docs: { description: { story: 'Dates, month title and weekday headers rendered with `locale="en-US"`.' } },
  },
  args: {
    label: 'Reporting period',
    locale: 'en-US',
  },
};

/** Since 3.64: every built-in text in German, with the calendar open in the story view. */
export const LabelsDe: Story = {
  name: 'Labels DE',
  parameters: {
    docs: {
      description: {
        story:
          'Every built-in text in German. Since 3.64 the hint under the calendar is translatable too: `selectStartLabel` „Startdatum wählen“ while the first day is chosen, then `selectEndLabel` „Enddatum wählen“; a screen reader announces the change. Below 1024 px the days are 44 px high (at least 44 px wide on a 360 px page) and the month arrows 44 × 44 px; from 1024 px the panel is 280 px wide with 40 px days.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DateRangePickerComponent, FormsModule] },
    props: { november: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) } },
    template: `
      <div lang="de" style="max-width: 400px;">
        <lc-date-range-picker
          label="Zeitraum"
          placeholder="Von – bis wählen"
          locale="de-DE"
          clearAriaLabel="Zeitraum löschen"
          previousMonthAriaLabel="Vorheriger Monat"
          nextMonthAriaLabel="Nächster Monat"
          selectStartLabel="Startdatum wählen"
          selectEndLabel="Enddatum wählen"
          [ngModel]="november"
        ></lc-date-range-picker>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    // ngModel writes its value after the first render.
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('.lc-drp__trigger')?.click();
  },
};

export const NoLabel: Story = {
  parameters: {
    docs: { description: { story: 'Without a visible label, for example in a toolbar: the placeholder guides the eye, and `ariaLabel` names the field for a screen reader (since 4.0).' } },
  },
  args: {
    placeholder: 'Pick dates…',
    ariaLabel: 'Travel period',
  },
};

const GERMAN_TEXTS = `
          placeholder="Von – bis wählen"
          locale="de-DE"
          clearAriaLabel="Zeitraum löschen"
          previousMonthAriaLabel="Vorheriger Monat"
          nextMonthAriaLabel="Nächster Monat"
          selectStartLabel="Startdatum wählen"
          selectEndLabel="Enddatum wählen"`;

/** Opens the picker once the dialog or the drawer around it is in place. */
const openPicker = async () => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  document.querySelector<HTMLButtonElement>('.lc-drp__trigger')?.click();
};

/** Since 3.65: the panel opens over a dialog that is lower than the calendar. */
export const InShortDialog: Story = {
  name: 'In Short Dialog',
  parameters: {
    docs: {
      story: { inline: false, height: '620px' },
      description: {
        story:
          'A dialog with one field: its body is far lower than the calendar. Since 3.65 the panel opens in the overlay layer above the dialog, complete and without scrolling the body. Escape or a click outside closes the calendar first; the dialog stays open.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DateRangePickerComponent, FormsModule, ModalComponent, ButtonComponent] },
    props: { open: false, november: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) } },
    template: `
      <div lang="de">
        <lc-button variant="outline" size="lg" (clicked)="open = true">Pflegezeitraum ändern</lc-button>
        <lc-modal [open]="open" (openChange)="open = $event" size="sm" ariaLabel="Pflegezeitraum" closeAriaLabel="Schließen">
          <div slot="header"><h2 style="margin: 0;">Pflegezeitraum</h2></div>
          <lc-date-range-picker label="Zeitraum"${GERMAN_TEXTS}
            [ngModel]="november"
          ></lc-date-range-picker>
        </lc-modal>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
    await openPicker();
  },
};

/** Since 3.65: the panel opens over a drawer and stays inside the window. */
export const InDrawer: Story = {
  name: 'In Drawer',
  parameters: {
    docs: {
      story: { inline: false, height: '620px' },
      description: {
        story:
          'A field near the end edge of a drawer. The panel is not cut by the drawer; where the window leaves too little room on one side, it moves inward and keeps 8 px to the edge.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DateRangePickerComponent, FormsModule, DrawerComponent, ButtonComponent] },
    props: { open: false, november: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) } },
    template: `
      <div lang="de">
        <lc-button variant="outline" size="lg" (clicked)="open = true">Rechnungen filtern</lc-button>
        <lc-drawer [open]="open" (closed)="open = false" size="sm" title="Rechnungen filtern" closeAriaLabel="Schließen">
          <lc-date-range-picker label="Rechnungsdatum"${GERMAN_TEXTS}
            [ngModel]="november"
          ></lc-date-range-picker>
        </lc-drawer>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.click();
    await openPicker();
  },
};

/** Since 4.1: right to left, in the narrowest window, the panel keeps 8 px to both edges. */
export const AtTheWindowEdgeRtl: Story = {
  name: 'At the Window Edge RTL',
  parameters: {
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '520px' },
      description: {
        story:
          'A field of 140 px at the start edge of a page in Arabic. The panel begins at the start edge of the field and moves inward where the window is too narrow: since 4.1 it keeps 8 px to every edge of the window in both directions. Before, it touched the left edge at 320 px and stood 16 px before the right one. `dir="rtl"` belongs on `<html>`; here `BidiModule` tells the overlay the direction of the element.',
      },
    },
  },
  render: () => ({
    moduleMetadata: { imports: [DateRangePickerComponent, BidiModule, FormsModule] },
    props: { november: { start: new Date(2026, 10, 2), end: new Date(2026, 10, 13) } },
    template: `
      <div lang="ar" dir="rtl">
        <lc-date-range-picker
          style="inline-size: 140px;"
          label="الفترة"
          placeholder="اختر الفترة"
          locale="ar-EG-u-nu-latn"
          clearAriaLabel="مسح الفترة"
          previousMonthAriaLabel="الشهر السابق"
          nextMonthAriaLabel="الشهر التالي"
          selectStartLabel="اختر تاريخ البداية"
          selectEndLabel="اختر تاريخ النهاية"
          [ngModel]="november"
        ></lc-date-range-picker>
      </div>`,
  }),
  play: async ({ viewMode }) => {
    if (viewMode === 'story') await openPicker();
  },
};

/** Since 4.1: a helper text below the field, and an error in its place. */
export const WithHelpAndError: Story = {
  name: 'Help Text and Error',
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Since 4.1: `helperText` stands 4 px below the field. An `error` takes its place, marks the field invalid and is read with it (`aria-describedby`). A page that checks the value itself sets `error`; under `[formField]` the message of the form shows there.' } },
  },
  render: () => ({
    props: { november: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) } },
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 24rem;">
        <lc-date-range-picker label="Autumn care" helperText="Plan one day in reserve for rain." />
        <lc-date-range-picker label="Autumn care" helperText="Plan one day in reserve for rain."
          error="The crane stands in the courtyard until 24 November. Choose a later period." [value]="november" />
      </div>`,
  }),
};

export const WithHelpAndErrorDe: Story = {
  name: 'Help Text and Error DE',
  parameters: { lang: 'de', controls: { disable: true } },
  render: () => ({
    props: { november: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 20) } },
    template: `
      <div style="display: grid; gap: var(--lc-space-5); max-width: 24rem;">
        <lc-date-range-picker label="Herbstpflege"${GERMAN_TEXTS}
          helperText="Planen Sie einen Tag Reserve für Regen ein." />
        <lc-date-range-picker label="Herbstpflege"${GERMAN_TEXTS}
          helperText="Planen Sie einen Tag Reserve für Regen ein."
          error="Der Kran steht bis zum 24. November im Hof. Wählen Sie einen späteren Zeitraum." [value]="november" />
      </div>`,
  }),
};
