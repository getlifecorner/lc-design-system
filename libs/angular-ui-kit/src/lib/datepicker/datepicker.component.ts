import {
  Component,
  input,
  model,
  output,
  signal,
  computed,
  effect,
  linkedSignal,
  untracked,
  ChangeDetectionStrategy,
  ElementRef,
  viewChild,
  inject,
  DOCUMENT,
  Injector,
  afterNextRender,
} from '@angular/core';
import { NG_VALIDATORS, type ValidationErrors } from '@angular/forms';
import { FORM_FIELD, transformedValue, type FormValueControl } from '@angular/forms/signals';
import { OverlayModule } from '@angular/cdk/overlay';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CALENDAR } from '@lifecorner/angular-ui-kit/icons';
import { injectLang, openPanelLang, readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { FieldErrors, FieldValidatorsDirective, focusLeft, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';
import { DatepickerValidator } from './datepicker-validator';

export type DateValue = Date | string | null;

/** What `lc-datepicker` picks: a day (`'day'`) or a month (`'month'`). */
export type DatepickerGranularity = 'day' | 'month';

/**
 * What `lc-datepicker` edits (since 3.48): a date (as before), a time of day
 * (24 h), or a date and a time in one value.
 */
export type DatepickerMode = 'date' | 'time' | 'datetime';

/**
 * The form value of `lc-datepicker` (since 3.48): a `Date` (as before) or ISO
 * 8601 local text without a zone (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`),
 * the text a backend validates.
 */
export type DatepickerValueType = 'date' | 'string';

/**
 * The type of `value` for a `valueType` and a `mode` (since 4.0): `string` with
 * `valueType="string"` and always with `mode="time"`, else `Date`; a template
 * that sets neither gets `Date` too.
 */
export type DatepickerValue<V extends DatepickerValueType, M extends DatepickerMode> = ['date'] extends [V]
  ? ['date'] extends [M]
    ? Date
    : ['datetime'] extends [M]
      ? Date
      : string
  : string;

/** What the date field and the time field hold (since 4.0). */
interface DatepickerEntry {
  readonly date: Date | null;
  /** `HH:mm`. */
  readonly time: string | null;
  /** Text in the date field that is no selectable date (string mode), else `''`. */
  readonly badDate: string;
  /** Text in the time field that is no time, else `''`. */
  readonly badTime: string;
}

/** One option of the time list (since 3.48). */
interface TimeOption {
  /** `HH:mm`. */
  value: string;
  id: string;
  disabled: boolean;
}

/** `HH:mm` of minutes after midnight. */
function timeOf(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * A typed time as `HH:mm` (since 3.48): `9`, `09`, `930`, `0930`, `9:30`,
 * `9.30` and `09:30` give `09:30` / `09:00`; anything else (`24:00`, `12:61`,
 * letters) is `null`.
 */
export function parseDatepickerTime(text: string): string | null {
  const t = text.trim();
  let hours: string;
  let minutes: string;
  const separated = /^(\d{1,2})[:.](\d{2})$/.exec(t);
  if (separated) {
    hours = separated[1];
    minutes = separated[2];
  } else if (/^\d{1,2}$/.test(t)) {
    hours = t;
    minutes = '00';
  } else if (/^\d{3,4}$/.test(t)) {
    hours = t.slice(0, -2);
    minutes = t.slice(-2);
  } else {
    return null;
  }
  const h = Number(hours);
  const m = Number(minutes);
  return h <= 23 && m <= 59 ? timeOf(h * 60 + m) : null;
}

/** `YYYY-MM-DD` of a local date. */
function isoDateOf(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** A local date from `YYYY-MM-DD`, or `null` (no rollover: `2026-02-31` is `null`). */
function parseIsoDate(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return isoDateOf(date) === text.trim() ? date : null;
}

/** `text` with the marks of `format` where it has `.`, `/` or `-` in their place. */
function withMarksOf(format: string, text: string): string {
  if (text.length !== format.length) return text;
  return text.replace(/[./-]/g, (mark, at: number) => (/[YMD]/.test(format[at]) ? mark : format[at]));
}

/** The tokens of a `format`, by the part of a date they stand for. */
const TOKENS: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = { year: 'YYYY', month: 'MM', day: 'DD' };

/** How a language writes a date in figures, as a `format`: `DD.MM.YYYY` in German, `MM/YYYY` for a month in English. */
function formatOf(locale: string, monthOnly: boolean): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', ...(monthOnly ? {} : { day: '2-digit' }),
  })
    .formatToParts(new Date(2026, 10, 17))
    .map(({ type, value }) => TOKENS[type] ?? value)
    .join('')
    // Marks for the direction of the text; nobody types them.
    .replace(/[\u061c\u200e\u200f]/g, '');
}

/** A year of two figures: up to 20 years ahead, else in the past (`26` is 2026, `85` is 1985). */
function fullYear(year: number): number {
  if (year > 99) return year;
  return year + (year > (new Date().getFullYear() % 100) + 20 ? 1900 : 2000);
}

/** `HH:mm` of a strict `HH:mm` text, or `null`. */
function parseIsoTime(text: string): string | null {
  return /^\d{2}:\d{2}$/.test(text.trim()) ? parseDatepickerTime(text) : null;
}

/** Whether two values of the field are the same; a `Date` counts by its time. */
function isSameValue(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime());
  return Object.is(a ?? null, b ?? null);
}

/** One cell of the month grid (`granularity="month"`). */
interface MonthCell {
  /** 0–11. */
  month: number;
  /** Visible name („Juli“). */
  name: string;
  /** Accessible name with the year („Juli 2026“). */
  label: string;
  selected: boolean;
  current: boolean;
  disabled: boolean;
}

/**
 * Datepicker component for date selection with calendar overlay.
 *
 * Use for one date or one month (`granularity="month"`). A start and an end
 * date is `lc-date-range-picker`; a visible calendar with events is `lc-calendar`.
 *
 * Features:
 * - Calendar popup with month and year navigation
 * - Month granularity (since 3.29): `granularity="month"` picks a month in a
 *   12-month grid with year navigation and emits its first day
 * - Manual date entry in the configured format
 * - Min/max date constraints
 * - Disabled specific dates and weekends
 * - Configurable date format string
 * - Variant styles (outline, filled)
 * - Size presets (xs, sm, md, lg)
 * - Disabled and readonly states
 * - Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 *   (since 4.0 as a `FormValueControl`)
 *
 * @example
 * ```html
 * <lc-datepicker placeholder="Select date" [(ngModel)]="selectedDate" />
 * <lc-datepicker granularity="month" format="YYYY-MM" placeholder="Select a month" [(ngModel)]="validFrom" />
 * ```
 */
@Component({
  selector: 'lc-datepicker',
  standalone: true,
  imports: [IconComponent, OverlayModule],
  viewProviders: [ɵprovideKitIcons([ICON_CALENDAR])],
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
  providers: [
    // Since 3.48: validation in the string value mode; always `null` otherwise
    DatepickerValidator,
    { provide: NG_VALIDATORS, useExisting: DatepickerValidator, multi: true },
  ],
})
export class DatepickerComponent<V extends DatepickerValueType = 'date', M extends DatepickerMode = 'date'>
  implements FormValueControl<DatepickerValue<V, M> | null>
{
  private static nextId = 0;

  /**
   * The value, two-way bindable since 4.0 (`[(value)]`): a `Date`, or ISO 8601
   * local text with `valueType="string"` and with `mode="time"`; `null` while
   * the field is empty, incomplete or holds text that is no date. Emits
   * `valueChange` for every change the user makes; a value written by a bound
   * form does not emit.
   * @default null
   */
  readonly value = model<DatepickerValue<V, M> | null>(null);

  /** Per-instance id for the input; helper/error text ids derive from it. */
  readonly inputId = `lc-datepicker-${++DatepickerComponent.nextId}`;

  /** Since 3.48: id of the time field (`mode` `time` / `datetime`). */
  readonly timeInputId = `${this.inputId}-time`;

  /** Since 3.48: id of the visible label (`mode` `time` / `datetime`). */
  protected readonly labelId = `${this.inputId}-label`;

  private readonly datepickerInput = viewChild<ElementRef<HTMLInputElement>>('datepickerInput');
  private readonly calendarPanel = viewChild<ElementRef<HTMLElement>>('calendarPanel');
  private readonly timeInput = viewChild<ElementRef<HTMLInputElement>>('timeInput');
  private readonly timeList = viewChild<ElementRef<HTMLElement>>('timeList');

  /**
   * Look of the field: `outline` (a 1 px border) or `filled` (a sunken fill with the same field boundary)
   * @default 'outline'
   */
  readonly variant = input<'outline' | 'filled'>('outline');

  /**
   * Height of the field: `xs` 24 px, `sm` 32 px, `md` 36 px, `lg` 44 px; below 1024 px and on a touch screen every size is at least 44 px
   * @default 'md'
   */
  readonly size = input<'xs' | 'sm' | 'md' | 'lg'>('md');

  /**
   * Whether the datepicker is disabled
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /**
   * Error text below the field, in place of the helper text (since 4.0). It marks the
   * field invalid (error border, `aria-invalid="true"`). For the state without a text
   * use `invalid`. A set `error` wins over the message of a bound form.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it. A
   * set `error` wins.
   * @default []
   */
  readonly errors = input<FieldErrors>([]);

  /**
   * Whether the user has been in the field (since 4.0), set by Angular's forms.
   * While it is `false`, errors of the form stay hidden, so a new form does not
   * open in red. Without a form `errors` and `invalid` show at once.
   * @default true
   */
  readonly touched = input<boolean>(true);

  /**
   * Marks the field invalid without a message (since 4.0), as in `lc-input`:
   * error border and `aria-invalid="true"`. Angular's forms set it.
   * @default false
   */
  readonly invalid = input<boolean>(false);

  /**
   * Whether the datepicker is required
   * @default false
   */
  readonly required = input<boolean>(false);

  /**
   * Whether the datepicker is readonly
   * @default false
   */
  readonly readonly = input<boolean>(false);

  /**
   * Placeholder text
   * @default 'Select a date'
   */
  readonly placeholder = input<string>('Select a date');

  /**
   * Helper text displayed below the datepicker; an error text replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * ARIA label for accessibility. Ignored while `label` is set.
   * @default undefined
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Visible label above the field (since 3.30): a `<label for>` in day and
   * month mode that names the field, so `ariaLabel` is not used while it is
   * set. Empty: no label element, as before.
   * @default ''
   */
  readonly label = input<string>('');

  /**
   * How the field writes a date and reads a typed one, with `YYYY`, `MM` and `DD`,
   * e.g. `'YYYY-MM-DD'`. Empty is the way of the field's language (since 4.0; it was
   * `YYYY-MM-DD`): `17.11.2026` in German, `17/11/2026` in British English, and
   * `11/2026` for a month. `2026-11-17` can be typed or pasted in every format, and on
   * Enter or when the field is left it also reads `1.2.2026` and `1.2.26`. Typed text may
   * use `.`, `/` or `-`; the order is the field's own.
   * @default ''
   */
  readonly format = input<string>('');

  /**
   * Minimum selectable date (compared by calendar day, time of day is ignored)
   * @default undefined
   */
  readonly minDate = input<Date | undefined>(undefined);

  /**
   * Maximum selectable date (compared by calendar day, time of day is ignored)
   * @default undefined
   */
  readonly maxDate = input<Date | undefined>(undefined);

  /**
   * Array of disabled dates
   * @default []
   */
  readonly disabledDates = input<Date[]>([]);

  /**
   * Whether to disable weekends
   * @default false
   */
  readonly disableWeekends = input<boolean>(false);

  /**
   * BCP 47 locale for month and weekday names and the day buttons' accessible
   * names (e.g. `'de-DE'`). Empty follows the page: the closest `lang` around
   * the field (since 4.0), and English when there is none. Also the open
   * panel's `lang` when the host has no `[lang]` ancestor (since 3.30.2).
   * @default ''
   */
  readonly locale = input('');

  /**
   * First column of the grid: `0` Sunday, `1` Monday … `6` Saturday. Monday
   * since 4.0, as in `lc-calendar` and `lc-date-range-picker`.
   * @default 1
   */
  readonly firstDayOfWeek = input(1);

  /**
   * Accessible name of the clear button.
   * @default 'Clear date'
   */
  readonly clearAriaLabel = input('Clear date');

  /**
   * Accessible name of the calendar dialog.
   * @default 'Choose date'
   */
  readonly dialogAriaLabel = input('Choose date');

  /**
   * Accessible name of the previous-month button.
   * @default 'Previous month'
   */
  readonly previousMonthAriaLabel = input('Previous month');

  /**
   * Accessible name of the next-month button.
   * @default 'Next month'
   */
  readonly nextMonthAriaLabel = input('Next month');

  /**
   * Label of the "go to today" button.
   * @default 'Today'
   */
  readonly todayLabel = input('Today');

  /**
   * Appended to the selected day's accessible name (`…, selected`).
   * @default 'selected'
   */
  readonly selectedAriaLabel = input('selected');

  /**
   * Pick a day (`'day'`) or a month (`'month'`, since 3.29). Month: a 12-month
   * grid with year navigation; the value is the 1st of the month (local
   * midnight, as day mode); `format` should be a month format
   * (`'YYYY-MM'`; a `DD` token shows `01`), and typing „2026-07“ commits like a
   * day. `minDate`/`maxDate` keep a month selectable when any of its days is in
   * range; a `disabledDates` entry disables its whole month; `disableWeekends`
   * is ignored. Set `placeholder` (e.g. "Select a month"). Keys in the grid:
   * arrows move by month and row, PageUp/PageDown by year, Home/End to the
   * first/last month of the year, Enter/Space select, Escape closes.
   * @default 'day'
   */
  readonly granularity = input<DatepickerGranularity>('day');

  /**
   * Accessible name of the previous-year button (month mode).
   * @default 'Previous year'
   */
  readonly previousYearAriaLabel = input('Previous year');

  /**
   * Accessible name of the next-year button (month mode).
   * @default 'Next year'
   */
  readonly nextYearAriaLabel = input('Next year');

  /**
   * Accessible name of the month dialog (month mode; `dialogAriaLabel`
   * stays the day dialog's).
   * @default 'Choose month'
   */
  readonly monthDialogAriaLabel = input('Choose month');

  /**
   * Label of the quick action that shows the current year (month mode; day
   * mode keeps `todayLabel`).
   * @default 'This month'
   */
  readonly currentMonthLabel = input('This month');

  /**
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  /**
   * Emitted when calendar opens
   */
  readonly opened = output<void>();

  /**
   * Emitted when calendar closes
   */
  readonly closed = output<void>();

  /**
   * Since 3.48: what the field edits. `'time'`: one time field (24 h, a list of
   * `timeStep` options, typed times like `930` or `9.30`). `'datetime'`: a date
   * field and a time field in one host and one value (a `role="group"` named by
   * the label; each field is named „<label> Datum“ / „<label> Uhrzeit“ from
   * `dateAriaLabel` / `timeAriaLabel`). `'date'`: as before (`granularity`
   * applies).
   * @default 'date'
   */
  readonly mode = input<M>('date' as M);

  /**
   * Since 3.48: `'string'`: the value is ISO 8601 local text without a zone
   * (`YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`), no `Date`, and the field
   * validates:
   * `lcDatepickerParse` (text that is not a complete valid value, kept in the
   * field), `lcDatepickerMin` / `lcDatepickerMax` (out of `minDate` / `maxDate`
   * / `minTime` / `maxTime`), `lcDatepickerIncomplete` (datetime with one
   * part). `mode="time"` always uses strings. The shown date still follows
   * `format`. Set it as an attribute, so templates type `value` as `string`.
   * `'date'`: as before (no validation).
   * @default 'date'
   */
  readonly valueType = input<V>('date' as V);

  /**
   * Since 3.48: minutes between the options of the time list. Typed times need
   * not match it.
   * @default 15
   */
  readonly timeStep = input(15);

  /**
   * Since 3.48: earliest time (`HH:mm`, inclusive). In `datetime` it bounds the
   * time of every day; earlier options are disabled. Empty: none.
   * @default ''
   */
  readonly minTime = input('');

  /**
   * Since 3.48: latest time (`HH:mm`, inclusive). Empty: none.
   * @default ''
   */
  readonly maxTime = input('');

  /**
   * Since 3.48: placeholder of the time field.
   * @default 'HH:MM'
   */
  readonly timePlaceholder = input('HH:MM');

  /**
   * Since 3.48: the date part's name in `datetime` (German „Datum“), after the label.
   * @default 'Date'
   */
  readonly dateAriaLabel = input('Date');

  /**
   * Since 3.48: the time part's name in `datetime` (German „Uhrzeit“), after
   * the label; the time field's name without a label.
   * @default 'Time'
   */
  readonly timeAriaLabel = input('Time');

  /**
   * Since 3.48: accessible name of the time list (German „Uhrzeit wählen“).
   * @default 'Choose time'
   */
  readonly timeListAriaLabel = input('Choose time');

  /**
   * Since 3.48: accessible name of the time field's clear button (German
   * „Uhrzeit löschen“).
   * @default 'Clear time'
   */
  readonly clearTimeAriaLabel = input('Clear time');

  /** The error the bound form reports, once the user has been in the field. */
  private readonly formError = shownFieldError(this.errors, this.invalid, this.touched);

  /** `error` or `invalid`, or an error of the form: the error border and `aria-invalid`. */
  protected readonly hasError = computed(() => !!this.error() || this.formError().shown);

  /** The message below the field: `error`, else the one of the form. */
  protected readonly shownError = computed(() => this.error() || this.formError().message);

  // Internal state
  private readonly validator = inject(DatepickerValidator, { self: true });
  private readonly formField = inject(FORM_FIELD, { self: true, optional: true });

  /**
   * What the two fields hold. It follows `value`, but keeps what `value` cannot
   * express: one part of a `datetime`, or text that is no date. A signal form
   * takes the field's own errors from here; the other forms ask the validator.
   */
  private readonly entry = transformedValue<DatepickerValue<V, M> | null, DatepickerEntry>(this.value, {
    format: (value) => this.entryOf(value),
    parse: (entry) => {
      const value = this.valueOf(entry);
      return {
        value: isSameValue(value, this.value()) ? undefined : value,
        error: this.formField ? Object.entries(this.check(entry) ?? {}).map(([kind, detail]) => ({ kind, ...detail })) : [],
      };
    },
  });

  /** The errors of what the fields hold now. */
  private readonly ownErrors = computed(() => this.check(this.entry()));

  /** The entry while it is being written: the form validates before `entry` holds it. */
  private entering: DatepickerEntry | null = null;

  /** The date part; the arrow keys move it, Enter takes it over. */
  readonly selectedDate = linkedSignal(() => this.entry().date);

  /** Since 3.48: the time part (`HH:mm`), or `null`. */
  readonly selectedTime = linkedSignal(() => this.entry().time);

  /** Since 3.48: the time field's text; typed text is committed on Enter or blur. */
  protected readonly timeText = linkedSignal(() => this.selectedTime() ?? this.entry().badTime);

  /** Since 3.48: whether the time list is open. */
  readonly timeOpen = signal<boolean>(false);

  /** Since 3.48: the option under the keyboard cursor of the time list. */
  protected readonly activeTime = signal<string | null>(null);

  /** Since 3.48: width of the time list: the field's, 8–16 rem. */
  protected readonly timePanelWidth = signal(128);

  /** Since 3.48: the form value is text (`valueType="string"`, or always in `mode="time"`). */
  protected readonly stringMode = computed(() => this.valueType() === 'string' || this.mode() === 'time');

  /** Since 3.48: the time list's options (`timeStep` apart; out of `minTime`/`maxTime` disabled). */
  protected readonly timeOptions = computed<TimeOption[]>(() => {
    const step = Math.max(1, Math.round(Number(this.timeStep())) || 15);
    const min = this.minTime();
    const max = this.maxTime();
    const options: TimeOption[] = [];
    for (let minutes = 0; minutes < 24 * 60; minutes += step) {
      const value = timeOf(minutes);
      options.push({ value, id: `${this.timeInputId}-option-${minutes}`, disabled: (!!min && value < min) || (!!max && value > max) });
    }
    return options;
  });

  /** Since 3.48: id of the active option (`aria-activedescendant`). */
  protected readonly activeTimeId = computed(() => {
    const active = this.activeTime();
    return this.timeOpen() && active ? (this.timeOptions().find((o) => o.value === active)?.id ?? null) : null;
  });

  /** Since 3.48: `aria-labelledby` of the date field in `datetime` (label + „Datum“). */
  protected readonly dateLabelledBy = computed(() =>
    this.mode() === 'datetime' && this.label() ? `${this.labelId} ${this.inputId}-part` : null,
  );

  /** Since 3.48: `aria-label` of the date field: as before; in `datetime` without a label, „<ariaLabel> Datum“. */
  protected readonly dateAriaLabelAttr = computed(() => {
    if (this.label()) return null;
    if (this.mode() !== 'datetime') return this.ariaLabel() || null;
    return [this.ariaLabel(), this.dateAriaLabel()].filter(Boolean).join(' ');
  });

  /** Since 3.48: `aria-labelledby` of the time field in `datetime` (label + „Uhrzeit“). */
  protected readonly timeLabelledBy = computed(() =>
    this.mode() === 'datetime' && this.label() ? `${this.labelId} ${this.timeInputId}-part` : null,
  );

  /** Since 3.48: `aria-label` of the time field without a label. */
  protected readonly timeAriaLabelAttr = computed(() => {
    if (this.label()) return null;
    if (this.mode() !== 'datetime') return this.ariaLabel() || this.timeAriaLabel();
    return [this.ariaLabel(), this.timeAriaLabel()].filter(Boolean).join(' ');
  });

  /** Since 3.48: classes of the time field (the date field's look). */
  protected readonly timeClasses = computed(() => {
    const classes = ['lc-datepicker', `lc-datepicker--${this.variant()}`, `lc-datepicker--${this.size()}`, 'lc-datepicker--time'];
    if (this.disabled()) classes.push('lc-datepicker--disabled');
    if (this.hasError()) classes.push('lc-datepicker--error');
    if (this.readonly()) classes.push('lc-datepicker--readonly');
    if (this.timeOpen()) classes.push('lc-datepicker--open');
    return classes.join(' ');
  });
  readonly isOpen = signal<boolean>(false);
  readonly currentMonth = signal<number>(new Date().getMonth());
  readonly currentYear = signal<number>(new Date().getFullYear());

  /** Month granularity (since 3.29). */
  protected readonly isMonthMode = computed(() => this.granularity() === 'month');

  /** The host's closest `[lang]` while the panel is open, kept live (since 3.33). */
  private readonly hostLang = openPanelLang(this.isOpen);

  /** Language of the names in the panel: `locale`, else the closest `[lang]`, else English. */
  private readonly lang = injectLang(() => this.locale().trim() || this.hostLang());

  /** The `format` in use: the one that is set, else the one of the language. */
  private readonly shownFormat = computed(() => this.format() || formatOf(this.lang(), this.isMonthMode()));

  /**
   * `lang` of the open panel (since 3.30.2, WCAG 3.1.2): the overlay renders
   * under `<body>`, so it takes the host's closest `[lang]`, else `locale`, else
   * none. Read at every opening and, since 3.33, again when a `lang` changes
   * while the panel is open; `null` while closed, so the server never reads the
   * DOM.
   */
  protected readonly panelLang = computed(() => (this.isOpen() ? (this.hostLang() ?? (this.locale() || null)) : null));

  /** Since 3.48: the host's closest `[lang]` while the time list is open. */
  private readonly timeHostLang = openPanelLang(this.timeOpen);

  /** Since 3.48: `lang` of the time list, as `panelLang`. */
  protected readonly timePanelLang = computed(() =>
    this.timeOpen() ? (this.timeHostLang() ?? (this.locale() || null)) : null,
  );

  // Computed values
  readonly formattedDate = computed(() => {
    const date = this.selectedDate();
    if (!date) return '';
    // Month mode shows the month: a `DD` token is the 1st.
    const shown = this.isMonthMode() ? new Date(date.getFullYear(), date.getMonth(), 1) : date;
    return this.formatDate(shown, this.shownFormat());
  });

  /**
   * Text currently shown in the input. Follows the selected date, but the user
   * can type freely; only a complete, valid date is committed to the model.
   */
  readonly inputValue = linkedSignal(() => this.formattedDate() || this.entry().badDate);

  /** Month name in the header, in the field's language. */
  readonly currentMonthName = computed(() =>
    new Date(this.currentYear(), this.currentMonth(), 1).toLocaleDateString(this.lang(), { month: 'long' }),
  );

  /** Weekday headers in grid order, starting at `firstDayOfWeek`. */
  readonly weekdayLabels = computed(() => {
    const lang = this.lang();
    const first = this.gridStart();
    // 1 Jan 2023 was a Sunday, so day d of that week has getDay() === d.
    return Array.from({ length: 7 }, (_, i) =>
      new Date(2023, 0, 1 + ((first + i) % 7)).toLocaleDateString(lang, { weekday: 'short' }).replace(/\.$/, ''),
    );
  });

  /** Header title: „July 2026“ (day mode) or the year „2026“ (month mode). */
  protected readonly headerTitle = computed(() =>
    this.isMonthMode() ? String(this.currentYear()) : `${this.currentMonthName()} ${this.currentYear()}`,
  );

  /** The twelve months of the shown year (month mode). */
  protected readonly monthCells = computed<MonthCell[]>(() => {
    const year = this.currentYear();
    const lang = this.lang();
    const selected = this.selectedDate();
    const today = new Date();
    return Array.from({ length: 12 }, (_, month) => {
      const first = new Date(year, month, 1);
      return {
        month,
        name: first.toLocaleDateString(lang, { month: 'long' }),
        label: first.toLocaleDateString(lang, { month: 'long', year: 'numeric' }),
        selected: !!selected && selected.getFullYear() === year && selected.getMonth() === month,
        current: today.getFullYear() === year && today.getMonth() === month,
        disabled: this.isMonthDisabled(year, month),
      };
    });
  });

  /** The month grid's four rows of three. */
  protected readonly monthRows = computed(() => [0, 3, 6, 9].map((i) => this.monthCells().slice(i, i + 3)));

  /**
   * The month cell that is the grid's one tab stop (roving `tabindex`): the
   * selected month in the shown year, else the current month, else the first
   * enabled one; `-1` when the whole year is disabled. Keys move it.
   */
  protected readonly monthTabStop = linkedSignal(() => this.defaultMonthTabStop());

  /** `firstDayOfWeek` clamped to 0–6. */
  private readonly gridStart = computed(() => {
    const day = Math.trunc(Number(this.firstDayOfWeek()));
    return Number.isFinite(day) ? ((day % 7) + 7) % 7 : 0;
  });

  /** id of the helper/error text the input is described by (aria-describedby) */
  readonly describedBy = computed(() => {
    if (this.shownError()) {
      return `${this.inputId}-error`;
    }
    return this.helperText() ? `${this.inputId}-helper` : null;
  });

  /**
   * Computed classes for the datepicker input element
   */
  readonly datepickerClasses = computed(() => {
    const classes = [
      'lc-datepicker',
      `lc-datepicker--${this.variant()}`,
      `lc-datepicker--${this.size()}`,
    ];

    if (this.disabled()) {
      classes.push('lc-datepicker--disabled');
    }

    if (this.hasError()) {
      classes.push('lc-datepicker--error');
    }

    if (this.readonly()) {
      classes.push('lc-datepicker--readonly');
    }

    if (this.isOpen()) {
      classes.push('lc-datepicker--open');
    }

    return classes.join(' ');
  });

  // Private properties
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The errors the reactive or `ngModel` control has from its last validation. */
  private validated: ValidationErrors | null = null;

  constructor() {
    this.validator.check = (value) => this.checkFormValue(value);
    // Limits, a value from outside and a form's reset change the errors as well.
    effect(() => {
      this.ownErrors();
      untracked(() => this.revalidate());
    });
    // A field that is disabled while one of its panels is open closes it.
    effect(() => {
      if (!this.disabled()) return;
      untracked(() => {
        this.isOpen.set(false);
        this.closeTimeList();
      });
    });
  }

  // Public methods
  /**
   * Moves the focus into the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    const field = this.datepickerInput() ?? this.timeInput();
    field?.nativeElement.focus(options);
  }

  /**
   * Toggle calendar open/closed
   */
  toggle(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open calendar
   */
  open(): void {
    if (this.disabled() || this.readonly() || this.isOpen()) {
      return;
    }
    // Since 4.1: a date typed into the closed field is the one the calendar opens on.
    this.takeTyped();
    this.isOpen.set(true);

    // Set calendar to selected date's month/year or current
    const date = this.selectedDate();
    if (date) {
      this.showMonthOf(date);
    }
    // Month mode: the grid's tab stop starts on the selected (or current) month again.
    if (this.isMonthMode()) {
      this.monthTabStop.set(this.defaultMonthTabStop());
    }

    this.opened.emit();
  }

  /**
   * Close calendar. Idempotent: the overlay's `detach` re-enters here after
   * `isOpen` flips, and that second call must not emit `closed` again.
   */
  close(): void {
    if (!this.isOpen()) {
      return;
    }
    // A day button inside the panel may hold focus; it is about to be removed,
    // so hand focus back to the input instead of letting it drop to <body>.
    this.restoreFocusFromPanel();
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Select a date
   */
  selectDate(date: Date): void {
    if (this.disabled() || this.readonly() || this.isDateDisabled(date)) {
      return;
    }

    this.commitDate(date);
    // The same day again: half-typed text gives way to it.
    this.inputValue.set(this.formattedDate());
    this.close();
  }

  /**
   * Clear selected date
   */
  clear(): void {
    // In `datetime` the time part stays.
    this.enter({ date: null, badDate: '' });
  }

  /**
   * The clear button (since 3.30): clears and moves focus to the field, since
   * the button leaves the DOM (focus dropped to `<body>`).
   */
  protected onClearClick(event: Event): void {
    event.stopPropagation();
    this.clear();
    this.datepickerInput()?.nativeElement.focus();
  }

  /**
   * Check if a date is disabled
   */
  isDateDisabled(date: Date): boolean {
    // min/max are compared by calendar day: consumers typically pass `new Date()`
    // (which carries the current time) while calendar cells sit at midnight.
    const day = this.startOfDay(date);

    const min = this.minDate();
    if (min && day < this.startOfDay(min)) {
      return true;
    }

    const max = this.maxDate();
    if (max && day > this.startOfDay(max)) {
      return true;
    }

    // Check disabled dates
    if (this.disabledDates().some((d) => this.isSameDate(d, date))) {
      return true;
    }

    // Check weekends
    if (this.disableWeekends()) {
      const weekday = date.getDay();
      if (weekday === 0 || weekday === 6) {
        return true;
      }
    }

    return false;
  }

  /**
   * Check if date is today
   */
  isToday(date: Date): boolean {
    const today = new Date();
    return this.isSameDate(date, today);
  }

  /**
   * Accessible name of a day button: the long `Intl` date in the field's
   * language (since 3.30.1, contains the visible day number, WCAG 2.5.3), plus
   * `selectedAriaLabel` when selected.
   */
  protected dayAriaLabel(date: Date): string {
    const name = date.toLocaleDateString(this.lang(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return this.isSelectedDate(date) ? `${name}, ${this.selectedAriaLabel()}` : name;
  }

  /**
   * Check if date is selected
   */
  isSelectedDate(date: Date): boolean {
    const selected = this.selectedDate();
    return selected ? this.isSameDate(date, selected) : false;
  }

  /**
   * Generate calendar days for current month
   */
  generateCalendarDays(): Date[] {
    const year = this.currentYear();
    const month = this.currentMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: Date[] = [];

    // Add previous month's days, so the first column is `firstDayOfWeek`.
    const leadingDays = (firstDay.getDay() - this.gridStart() + 7) % 7;
    for (let i = leadingDays - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push(date);
    }

    // Add current month's days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    // Add next month's days to complete the grid
    const remainingDays = 42 - days.length; // 6 weeks * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days.slice(0, 42); // Ensure exactly 42 days (6 weeks)
  }

  /**
   * Navigate to next month
   */
  nextMonth(): void {
    if (this.currentMonth() === 11) {
      this.currentMonth.set(0);
      this.currentYear.set(this.currentYear() + 1);
    } else {
      this.currentMonth.set(this.currentMonth() + 1);
    }
  }

  /**
   * Navigate to previous month
   */
  previousMonth(): void {
    if (this.currentMonth() === 0) {
      this.currentMonth.set(11);
      this.currentYear.set(this.currentYear() - 1);
    } else {
      this.currentMonth.set(this.currentMonth() - 1);
    }
  }

  /**
   * Navigate to today
   */
  goToToday(): void {
    this.showMonthOf(new Date());
  }

  /** Month mode: show the previous year. */
  protected previousYear(): void {
    this.currentYear.update((year) => year - 1);
  }

  /** Month mode: show the next year. */
  protected nextYear(): void {
    this.currentYear.update((year) => year + 1);
  }

  /** Month mode's quick action: show the current year. */
  protected showCurrentYear(): void {
    this.currentYear.set(new Date().getFullYear());
  }

  /** Month mode: select `month` of the shown year (its 1st), emit, close and focus the field. */
  protected selectMonth(month: number): void {
    const year = this.currentYear();
    if (this.disabled() || this.readonly() || this.isMonthDisabled(year, month)) {
      return;
    }
    this.commitDate(new Date(year, month, 1));
    this.close();
  }

  /**
   * Keys on a month cell (APG date grid): arrows ±1 month and ±3 (a row),
   * PageUp/PageDown ±1 year (the nearest enabled month of that year),
   * Home/End the first/last enabled month of the year; disabled months are
   * skipped, and with none left focus stays. Enter/Space select, Escape
   * closes. Arrows only move focus.
   */
  protected onMonthKeydown(event: KeyboardEvent, month: number): void {
    const year = this.currentYear();
    const at = year * 12 + month;
    let target: number | null;
    switch (readingKey(event)) {
      case 'ArrowLeft':
        target = this.nextEnabledMonth(at, -1);
        break;
      case 'ArrowRight':
        target = this.nextEnabledMonth(at, 1);
        break;
      case 'ArrowUp':
        target = this.nextEnabledMonth(at, -3);
        break;
      case 'ArrowDown':
        target = this.nextEnabledMonth(at, 3);
        break;
      case 'PageUp':
        target = this.nearestEnabledMonth(year - 1, month);
        break;
      case 'PageDown':
        target = this.nearestEnabledMonth(year + 1, month);
        break;
      case 'Home':
        target = this.edgeEnabledMonth(year, 1);
        break;
      case 'End':
        target = this.edgeEnabledMonth(year, -1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectMonth(month);
        return;
      case 'Escape':
        event.preventDefault();
        // Only this datepicker should react; keep the key from reaching enclosing overlays.
        event.stopPropagation();
        this.close();
        return;
      default:
        return;
    }
    event.preventDefault();
    if (target !== null) {
      this.moveMonthFocus(target);
    }
  }

  /**
   * Since 3.65: Escape anywhere in the panel closes it and returns the focus to the
   * field. Left to the overlay it also reached a dialog behind the panel.
   */
  protected onPanelEscape(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  /**
   * Handle input change (manual date entry). Partial input is kept as text
   * only; the model changes once the text is a complete, valid, selectable date.
   * Since 4.1 it may have other marks than the format; such a text stays as it was
   * typed until the field is left.
   */
  onInputChange(value: string): void {
    this.inputValue.set(value);

    if (value.trim() === '') {
      if (this.selectedDate() !== null) {
        this.clear();
      }
      return;
    }

    const format = this.shownFormat();
    const written = this.parseDate(value, format) ?? parseIsoDate(value);
    const date = written ?? this.parseDate(withMarksOf(format, value), format);
    if (date && !this.isUnavailable(date) && !this.isSameSelection(date)) {
      this.commitDate(date);
      this.showMonthOf(date);
      if (!written) this.inputValue.set(value);
    }
  }

  /**
   * Handle keyboard navigation
   */
  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (
      !this.isOpen() &&
      (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')
    ) {
      this.open();
      event.preventDefault();
      // Month mode: the keys work in the grid, so focus moves there once it is rendered.
      if (this.isMonthMode()) {
        afterNextRender(() => this.focusMonthCell(this.monthTabStop()), { injector: this.injector });
      }
      return;
    }

    if (!this.isOpen()) return;

    if (this.isMonthMode()) {
      this.onMonthFieldKeyDown(event);
      return;
    }

    // While the text differs from the model the user is mid-edit: arrows must
    // move the caret, not the calendar selection.
    const editing = this.inputValue() !== this.formattedDate();
    const currentDate = this.selectedDate() || new Date();
    let newDate: Date | null = null;

    switch (readingKey(event)) {
      case 'Escape':
        this.close();
        event.preventDefault();
        // Only this datepicker should react; keep the key from reaching enclosing overlays.
        event.stopPropagation();
        break;

      case 'ArrowRight':
        if (editing) break;
        newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + 1);
        event.preventDefault();
        break;

      case 'ArrowLeft':
        if (editing) break;
        newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() - 1);
        event.preventDefault();
        break;

      case 'ArrowDown':
        if (editing) break;
        newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + 7);
        event.preventDefault();
        break;

      case 'ArrowUp':
        if (editing) break;
        newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() - 7);
        event.preventDefault();
        break;

      case 'Enter': {
        this.takeTyped();
        const selected = this.selectedDate();
        if (selected) {
          this.selectDate(selected);
        }
        event.preventDefault();
        break;
      }
    }

    if (newDate && !this.isDateDisabled(newDate)) {
      this.selectedDate.set(newDate);
      this.showMonthOf(newDate);
    }
  }

  /**
   * Handle blur event: drop any partial text that never became a date, then mark
   * the field touched unless the focus stays in it (its panels, its other parts).
   */
  onBlur(event?: FocusEvent): void {
    this.takeTyped();
    const text = this.inputValue().trim();
    if (this.stringMode() && text !== this.formattedDate()) {
      // Since 3.48: text that never became a date stays, the value is `null` and
      // the field reports `lcDatepickerParse`
      this.enter({ date: null, badDate: text });
    } else {
      if (this.entry().badDate) this.enter({ badDate: '' });
      this.inputValue.set(this.formattedDate());
    }
    this.onPartBlur(event);
  }

  /** The visit ends when the focus leaves the field, its buttons and its panels. */
  protected onPartBlur(event?: FocusEvent): void {
    const panels = [this.calendarPanel()?.nativeElement, this.timeList()?.nativeElement];
    if (focusLeft(event, this.host.nativeElement, ...panels)) this.touch.emit();
  }

  /**
   * Handle click outside
   */
  onClickOutside(): void {
    this.close();
  }

  // -- Value, entry and errors

  /**
   * Takes over what the user entered: the fields show it, and `value` gets what
   * they make and reports a change once.
   */
  private enter(change: Partial<DatepickerEntry>): void {
    const { badDate, badTime } = this.entry();
    const entry: DatepickerEntry = { date: this.selectedDate(), time: this.selectedTime(), badDate, badTime, ...change };
    this.entering = entry;
    this.entry.set(entry);
    this.entering = null;
    this.revalidate();
  }

  /** The value an entry makes: `null` while a part is missing. */
  private valueOf({ date, time }: DatepickerEntry): DatepickerValue<V, M> | null {
    // `mode` and `valueType` decide the type at run time as `DatepickerValue` does in templates.
    return this.combine(date, time) as DatepickerValue<V, M> | null;
  }

  private combine(date: Date | null, time: string | null): Date | string | null {
    const mode: DatepickerMode = this.mode();
    if (mode === 'time') return time;
    if (!date) return null;
    if (mode === 'date') return this.stringMode() ? isoDateOf(date) : date;
    if (!time) return null;
    if (this.stringMode()) return `${isoDateOf(date)}T${time}`;
    const [hours, minutes] = time.split(':').map(Number);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
  }

  /**
   * The entry of a value from outside: a `Date`, ISO text, or in a date field
   * with a `Date` value text in `format` too. Anything else shows an empty field.
   */
  private entryOf(value: DateValue): DatepickerEntry {
    const mode: DatepickerMode = this.mode();
    let date: Date | null = null;
    let time: string | null = null;
    if (value instanceof Date) {
      const valid = !isNaN(value.getTime());
      if (valid && mode !== 'time') date = value;
      if (valid && mode !== 'date') time = timeOf(value.getHours() * 60 + value.getMinutes());
    } else if (typeof value === 'string') {
      const [day, clock] = mode === 'time' ? ['', value] : value.split('T');
      if (mode !== 'date') time = parseIsoTime(clock ?? '');
      if (mode === 'date' && !this.stringMode()) date = this.parseDate(value, this.shownFormat()) ?? parseIsoDate(value);
      else if (mode !== 'time') date = parseIsoDate(mode === 'date' ? value : day);
    }
    return { date, time, badDate: '', badTime: '' };
  }

  /**
   * Since 3.48: the errors of the string value mode (see `valueType`); always
   * `null` for a `Date` value.
   */
  private check({ date, time, badDate, badTime }: DatepickerEntry): ValidationErrors | null {
    if (!this.stringMode()) return null;
    const errors: ValidationErrors = {};
    const parse = badDate || badTime;
    if (parse) errors['lcDatepickerParse'] = { text: parse };
    if (this.mode() === 'datetime' && !parse && !!date !== !!time) errors['lcDatepickerIncomplete'] = true;
    const minDate = this.minDate();
    const maxDate = this.maxDate();
    if (date && minDate && this.startOfDay(date) < this.startOfDay(minDate)) {
      errors['lcDatepickerMin'] = { min: isoDateOf(minDate), actual: isoDateOf(date) };
    } else if (time && this.minTime() && time < this.minTime()) {
      errors['lcDatepickerMin'] = { min: this.minTime(), actual: time };
    }
    if (date && maxDate && this.startOfDay(date) > this.startOfDay(maxDate)) {
      errors['lcDatepickerMax'] = { max: isoDateOf(maxDate), actual: isoDateOf(date) };
    } else if (time && this.maxTime() && time > this.maxTime()) {
      errors['lcDatepickerMax'] = { max: this.maxTime(), actual: time };
    }
    return Object.keys(errors).length ? errors : null;
  }

  /**
   * The errors for the value of a reactive or `ngModel` control. The control
   * validates a new value before the field gets it, so only a value that comes
   * from the fields is checked with what they hold.
   */
  private checkFormValue(value: unknown): ValidationErrors | null {
    const own = this.entering ?? this.entry();
    const entry = isSameValue(value, this.valueOf(own)) ? own : this.entryOf(value as DateValue);
    this.validated = this.check(entry);
    return this.validated;
  }

  /** Has the form take the errors when they changed without a new value. */
  private revalidate(): void {
    const errors = this.ownErrors();
    if (this.formField) {
      // Entering the same entry again reports its errors and leaves the value.
      if (errors || this.entry.parseErrors().length) this.entry.set(this.entry());
    } else if (JSON.stringify(errors) !== JSON.stringify(this.validated)) {
      this.validator.changed();
    }
  }

  // ── Since 3.48: the time field ──────────────────────────────

  /** Opens or closes the time list (a click on the time field). */
  protected toggleTimeList(): void {
    if (this.timeOpen()) this.closeTimeList();
    else this.openTimeList();
  }

  /** Opens the time list, scrolled to the selected time, else the next step from now (or `minTime`). */
  openTimeList(): void {
    if (this.disabled() || this.readonly() || this.timeOpen()) return;
    const width = this.timeInput()?.nativeElement.offsetWidth ?? 0;
    this.timePanelWidth.set(Math.min(256, Math.max(128, width)));
    this.activeTime.set(this.initialActiveTime());
    this.timeOpen.set(true);
    afterNextRender(() => this.revealActiveTime(), { injector: this.injector });
  }

  /** Closes the time list (idempotent: the overlay's `detach` re-enters). */
  closeTimeList(): void {
    if (!this.timeOpen()) return;
    this.timeOpen.set(false);
    this.activeTime.set(null);
  }

  protected onTimeInput(value: string): void {
    this.timeText.set(value);
    if (value.trim() === '' && this.selectedTime() !== null) this.enter({ time: null, badTime: '' });
  }

  protected onTimeBlur(event?: FocusEvent): void {
    this.closeTimeList();
    this.commitTimeText();
    this.onPartBlur(event);
  }

  protected onTimeKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const open = this.timeOpen();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!open) this.openTimeList();
        else if (!event.altKey) this.moveActiveTime(event.key === 'ArrowDown' ? 1 : -1);
        return;
      case 'PageDown':
      case 'PageUp': {
        if (!open) return;
        event.preventDefault();
        const step = Math.max(1, Math.round(Number(this.timeStep())) || 15);
        this.moveActiveTime((event.key === 'PageDown' ? 1 : -1) * Math.max(1, Math.round(60 / step)));
        return;
      }
      case 'Home':
      case 'End': {
        if (!open) return;
        event.preventDefault();
        const enabled = this.timeOptions().filter((o) => !o.disabled);
        const edge = event.key === 'Home' ? enabled[0] : enabled[enabled.length - 1];
        if (edge) this.setActiveTime(edge.value);
        return;
      }
      case 'Enter': {
        const active = this.activeTime();
        if (open && active) {
          event.preventDefault();
          this.selectTime(active);
        } else if (this.timeText() !== (this.selectedTime() ?? '')) {
          event.preventDefault();
          this.commitTimeText();
        }
        return;
      }
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        // Only this list closes; enclosing overlays stay open (as the day panel).
        event.stopPropagation();
        this.closeTimeList();
        return;
    }
  }

  protected onTimeOptionClick(option: TimeOption): void {
    if (option.disabled) return;
    this.selectTime(option.value);
  }

  /** Clears the time part (the time field's ×) and keeps the focus in the field. */
  protected onClearTimeClick(event: Event): void {
    event.stopPropagation();
    this.enter({ time: null, badTime: '' });
    this.timeInput()?.nativeElement.focus();
  }

  private selectTime(value: string): void {
    this.closeTimeList();
    this.enterTime(value, '');
  }

  /** Typed text becomes the time (`930` → `09:30`) or, if invalid, a parse error with the text kept. */
  private commitTimeText(): void {
    const text = this.timeText().trim();
    const time = parseDatepickerTime(text);
    this.enterTime(time, time ? '' : text);
  }

  private enterTime(time: string | null, badTime: string): void {
    if (time !== this.selectedTime() || badTime !== this.entry().badTime) this.enter({ time, badTime });
    // `9:30` for the time that is already there gives way to `09:30`.
    this.timeText.set(time ?? badTime);
  }

  private initialActiveTime(): string | null {
    const enabled = this.timeOptions().filter((o) => !o.disabled);
    const now = new Date();
    const fromNow = timeOf(now.getHours() * 60 + now.getMinutes());
    const from = this.selectedTime() ?? (this.minTime() > fromNow ? this.minTime() : fromNow);
    return (enabled.find((o) => o.value >= from) ?? enabled[enabled.length - 1])?.value ?? null;
  }

  private moveActiveTime(delta: number): void {
    const enabled = this.timeOptions().filter((o) => !o.disabled);
    if (!enabled.length) return;
    const at = enabled.findIndex((o) => o.value === this.activeTime());
    const next = at < 0 ? (delta > 0 ? 0 : enabled.length - 1) : Math.min(enabled.length - 1, Math.max(0, at + delta));
    this.setActiveTime(enabled[next].value);
  }

  private setActiveTime(value: string): void {
    this.activeTime.set(value);
    afterNextRender(() => this.revealActiveTime(), { injector: this.injector });
  }

  /** Scrolls the list (its own scroller) so the active option shows; never the page. */
  private revealActiveTime(): void {
    const list = this.timeList()?.nativeElement;
    const id = this.activeTimeId();
    const option = id ? list?.querySelector<HTMLElement>(`#${id}`) : null;
    if (!list || !option) return;
    const box = list.getBoundingClientRect();
    const rect = option.getBoundingClientRect();
    if (rect.top < box.top) list.scrollTop -= box.top - rect.top;
    else if (rect.bottom > box.bottom) list.scrollTop += rect.bottom - box.bottom;
  }

  /**
   * Check if date is in current month
   */
  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth() && date.getFullYear() === this.currentYear();
  }

  // Private helper methods

  /** The selected month of the shown year, else the current month, else the first enabled one; `-1` if none. */
  private defaultMonthTabStop(): number {
    const cells = this.monthCells().filter((c) => !c.disabled);
    return (cells.find((c) => c.selected) ?? cells.find((c) => c.current) ?? cells[0])?.month ?? -1;
  }

  /**
   * Keys in the field while the month panel is open: ArrowDown moves focus into
   * the grid, Escape closes, Enter closes when a month is selected and shows
   * its text again over half-typed text (since 3.30, as day mode); the other
   * keys stay with the text (caret, typing „2026-07“).
   */
  private onMonthFieldKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusMonthCell(this.monthTabStop());
        break;
      case 'Escape':
        this.close();
        event.preventDefault();
        // Only this datepicker should react; keep the key from reaching enclosing overlays.
        event.stopPropagation();
        break;
      case 'Enter':
        event.preventDefault();
        this.takeTyped();
        if (this.selectedDate()) {
          this.inputValue.set(this.formattedDate());
          this.close();
        }
        break;
    }
  }

  /**
   * Month mode: a month is disabled when all its days are before `minDate`
   * or after `maxDate` (compared by day), or when `disabledDates` holds one
   * of its days. `disableWeekends` does not apply.
   */
  private isMonthDisabled(year: number, month: number): boolean {
    const min = this.minDate();
    if (min && new Date(year, month + 1, 0).getTime() < this.startOfDay(min)) {
      return true;
    }
    const max = this.maxDate();
    if (max && new Date(year, month, 1).getTime() > this.startOfDay(max)) {
      return true;
    }
    return this.disabledDates().some((d) => d.getFullYear() === year && d.getMonth() === month);
  }

  /** A typed date that cannot be committed: its day (day mode) or its month (month mode) is disabled. */
  private isUnavailable(date: Date): boolean {
    return this.isMonthMode() ? this.isMonthDisabled(date.getFullYear(), date.getMonth()) : this.isDateDisabled(date);
  }

  /** Whether `date` is the current selection: the same day, or in month mode the same month. */
  private isSameSelection(date: Date): boolean {
    if (!this.isMonthMode()) return this.isSelectedDate(date);
    const selected = this.selectedDate();
    return !!selected && selected.getFullYear() === date.getFullYear() && selected.getMonth() === date.getMonth();
  }

  /** Year and month (0–11) of a month index `year * 12 + month`. */
  private monthAt(index: number): { year: number; month: number } {
    return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
  }

  /** The next enabled month from `index` in steps of `step` (up to ten years), or `null`. */
  private nextEnabledMonth(index: number, step: number): number | null {
    for (let i = 1; i * Math.abs(step) <= 120; i++) {
      const { year, month } = this.monthAt(index + step * i);
      if (!this.isMonthDisabled(year, month)) return index + step * i;
    }
    return null;
  }

  /** `month` of `year` if enabled, else the enabled month of that year nearest to it, or `null`. */
  private nearestEnabledMonth(year: number, month: number): number | null {
    for (let d = 0; d < 12; d++) {
      for (const m of d === 0 ? [month] : [month - d, month + d]) {
        if (m >= 0 && m < 12 && !this.isMonthDisabled(year, m)) return year * 12 + m;
      }
    }
    return null;
  }

  /** The first (`dir` 1) or last (`dir` -1) enabled month of `year`, or `null`. */
  private edgeEnabledMonth(year: number, dir: 1 | -1): number | null {
    for (let i = 0; i < 12; i++) {
      const month = dir === 1 ? i : 11 - i;
      if (!this.isMonthDisabled(year, month)) return year * 12 + month;
    }
    return null;
  }

  /** Moves the grid's tab stop and focus to the month `index`; the shown year follows. */
  private moveMonthFocus(index: number): void {
    const { year, month } = this.monthAt(index);
    if (year !== this.currentYear()) {
      this.currentYear.set(year);
    }
    this.monthTabStop.set(month);
    this.focusMonthCell(month);
  }

  /** Focuses the month cell `month` (0–11) of the open panel; the cells are kept across years. */
  private focusMonthCell(month: number): void {
    if (month < 0) return;
    this.calendarPanel()
      ?.nativeElement.querySelectorAll<HTMLElement>('.lc-datepicker-month')
      [month]?.focus();
  }

  private commitDate(date: Date): void {
    this.enter({ date, badDate: '' });
  }

  private showMonthOf(date: Date): void {
    this.currentMonth.set(date.getMonth());
    this.currentYear.set(date.getFullYear());
  }

  private restoreFocusFromPanel(): void {
    const panel = this.calendarPanel()?.nativeElement;
    const active = this.document.activeElement;
    if (panel && active && panel.contains(active)) {
      this.datepickerInput()?.nativeElement.focus();
    }
  }

  private startOfDay(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  }

  /**
   * Check if two dates are the same day
   */
  private isSameDate(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  private formatDate(date: Date, format: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return format.replace('YYYY', String(year)).replace('MM', month).replace('DD', day);
  }

  /**
   * Strict parse: the text must match the format's length, carry digits at the
   * YYYY/MM/DD positions and round-trip through formatDate (which rejects
   * things like month 13 or Feb 31 that `new Date` would silently roll over).
   * Returns null for partial or invalid input. Month mode also takes a format
   * without `DD` (`YYYY-MM`) and returns the 1st of the month.
   */
  private parseDate(value: string, format: string): Date | null {
    if (value.length !== format.length) {
      return null;
    }

    const monthMode = this.isMonthMode();
    const yearIndex = format.indexOf('YYYY');
    const monthIndex = format.indexOf('MM');
    const dayIndex = format.indexOf('DD');
    if (yearIndex < 0 || monthIndex < 0 || (dayIndex < 0 && !monthMode)) {
      return null;
    }

    const yearText = value.substring(yearIndex, yearIndex + 4);
    const monthText = value.substring(monthIndex, monthIndex + 2);
    const dayText = dayIndex < 0 ? '01' : value.substring(dayIndex, dayIndex + 2);
    if (!/^\d{4}$/.test(yearText) || !/^\d{2}$/.test(monthText) || !/^\d{2}$/.test(dayText)) {
      return null;
    }

    const date = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
    if (this.formatDate(date, format) !== value) {
      return null;
    }
    return monthMode ? new Date(date.getFullYear(), date.getMonth(), 1) : date;
  }

  /**
   * Since 4.0: a finished text that isn't written exactly like the format, on Enter
   * and when the field is left; while typing it would be taken over too early.
   */
  private takeTyped(): void {
    const text = this.inputValue().trim();
    if (!text || text === this.formattedDate()) return;
    const date = this.parseTyped(text);
    if (!date || this.isUnavailable(date)) return;
    if (this.isSameSelection(date)) {
      this.inputValue.set(this.formattedDate());
      return;
    }
    this.commitDate(date);
    this.showMonthOf(date);
  }

  /**
   * Numbers in the order of the format, or with the year first; no rollover
   * (`31.2.2026` is `null`). One figure at the end is half-typed (`2026-1`).
   */
  private parseTyped(text: string): Date | null {
    if (!/^\d{1,4}([.\-/\s]+\d{1,4}){1,2}\.?$/.test(text)) return null;
    const numbers = text.split(/\D+/).filter(Boolean);
    const own: readonly string[] = this.shownFormat().match(/YYYY|MM|DD/g) ?? [];
    const order = numbers[0].length === 4 ? ['YYYY', 'MM', 'DD'].filter((token) => own.includes(token)) : own;
    if (numbers.length !== order.length || numbers[numbers.length - 1].length < 2) return null;
    const part = (token: string) => Number(numbers[order.indexOf(token)] ?? 1);
    const [year, month, day] = [fullYear(part('YYYY')), part('MM') - 1, part('DD')];
    const date = new Date(year, month, day);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
  }

  protected getInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
