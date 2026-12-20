import type { Meta, StoryObj } from '@storybook/angular';
import { FormsModule } from '@angular/forms';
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

**Key Features:**
- Calendar dropdown with month navigation
- Range highlighting (start, end, in-range states)
- Min/max date constraints
- Automatic date swap when end date precedes start date
- Localised dates, month title and weekday headers via \`locale\` (default \`de-DE\`, Monday-first grid); every built-in text is a label input
- Since 3.64: below 1024 px the panel's days and month arrows are 44 px targets (the panel is up to 334 px wide, 280 px from 1024 px); where the field leaves too little room, the panel opens further left, 8 px from the page's edge
- Keyboard: trigger is a real button, Escape closes, focus lands on the calendar and returns to the trigger
- ControlValueAccessor for Angular reactive forms
- Disabled state support
- Label and placeholder customisation
        `,
      },
    },
  },
  argTypes: {
    label: { control: 'text', description: 'Label displayed above the input' },
    placeholder: { control: 'text', description: 'Placeholder when no range is selected' },
    disabled: { control: 'boolean', description: 'Disable the picker' },
    minDate: { control: 'date', description: 'Earliest selectable date' },
    maxDate: { control: 'date', description: 'Latest selectable date' },
    locale: { control: 'text', description: 'BCP 47 locale for the displayed dates (default de-DE)' },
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
          'Every built-in text in German. Since 3.64 the hint under the calendar is translatable too: `selectStartLabel` „Startdatum wählen“ while the first day is chosen, then `selectEndLabel` „Enddatum wählen“; a screen reader announces the change. Below 1024 px the days are 44 px high (44.3 px wide on a 360 px page) and the month arrows 44 × 44 px; from 1024 px the panel is 280 px wide with 36 px days.',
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
    docs: { description: { story: 'Picker without a label, using only the placeholder for guidance.' } },
  },
  args: {
    placeholder: 'Pick dates…',
  },
};
