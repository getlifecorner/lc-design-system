import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { A11yModule } from '@angular/cdk/a11y';
import { OverlayModule, type ConnectedPosition, type ViewportMargin } from '@angular/cdk/overlay';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CALENDAR, ICON_CHEVRON_LEFT, ICON_CHEVRON_RIGHT, ICON_X } from '@lifecorner/angular-ui-kit/icons';
import { injectLang, openPanelLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { FieldErrorComponent, FieldErrors, FieldHelpComponent, FieldValidatorsDirective, focusLeft, shownFieldError } from '@lifecorner/angular-ui-kit/internal/forms';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

const NO_RANGE: DateRange = { start: null, end: null };

/**
 * Under the field; above it when there is no room below. The 4 px between them are the
 * panel's own `margin-block`: an `offsetY` is added after the push and moved the panel
 * to 4 px from the window's edge.
 */
const PANEL_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
];

/**
 * 8 px to every edge of the window: `top` 4 plus the panel's margin of 4. Only one side
 * per axis is given: the CDK pushes the panel until it ends at the window size minus both
 * margins, counted from 0, so a plain `8` would end it 16 px before the right edge and at
 * 320 px start it at 0.
 */
const PANEL_MARGIN: ViewportMargin = { start: 8, top: 4 };

/** Monday..Sunday of a known week — only used to derive localised weekday names */
const REFERENCE_WEEK = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i));

/**
 * A field for a start and an end date with one calendar for both. The value
 * changes when both dates are chosen; closing the calendar after the first one
 * keeps the range from before.
 *
 * Use for a start and an end date with one calendar; a single date is
 * `lc-datepicker`.
 *
 * Works in every Angular form: `[formField]`, `[formControl]`, `[(ngModel)]`
 * (since 4.0 as a `FormValueControl`).
 *
 * @example
 * ```html
 * <lc-date-range-picker label="Period" [(value)]="period" />
 * ```
 */
@Component({
  selector: 'lc-date-range-picker',
  standalone: true,
  imports: [IconComponent, OverlayModule, A11yModule, FieldErrorComponent, FieldHelpComponent],
  viewProviders: [ɵprovideKitIcons([ICON_CALENDAR, ICON_CHEVRON_LEFT, ICON_CHEVRON_RIGHT, ICON_X])],
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [FieldValidatorsDirective],
})
export class DateRangePickerComponent implements FormValueControl<DateRange> {
  private static nextId = 0;

  /** Per-instance ids for label ↔ trigger ↔ panel ARIA wiring */
  readonly triggerId = `lc-drp-${++DateRangePickerComponent.nextId}`;
  readonly labelId = `${this.triggerId}-label`;
  readonly valueId = `${this.triggerId}-value`;
  readonly panelId = `${this.triggerId}-panel`;
  protected readonly helperId = `${this.triggerId}-helper`;
  protected readonly errorId = `${this.triggerId}-error`;

  private readonly triggerEl = viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');

  /**
   * Visible label above the field; it also names the field for assistive technology.
   * @default ''
   */
  readonly label = input('');

  /**
   * Accessible name of the field when no visible `label` names it (since 4.0);
   * a `label` wins. A screen reader reads the name and then the chosen range.
   * @default undefined
   */
  readonly ariaLabel = input<string>();

  /**
   * Text of the field while no range is chosen.
   * @default 'Select date range'
   */
  readonly placeholder = input('Select date range');

  /**
   * Disables the field and its calendar.
   * @default false
   */
  readonly disabled = input(false);

  /**
   * The earliest day that can be chosen; days before it are disabled in the calendar.
   * @default null
   */
  readonly minDate = input<Date | null>(null);

  /**
   * The latest day that can be chosen; days after it are disabled in the calendar.
   * @default null
   */
  readonly maxDate = input<Date | null>(null);

  /**
   * BCP 47 locale of the displayed dates, the month title and the weekday
   * headers. Empty: the language of the page (the closest `lang`), else English.
   * @default ''
   */
  readonly locale = input('');

  /**
   * Accessible name of the clear button.
   * @default 'Clear'
   */
  readonly clearAriaLabel = input('Clear');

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
   * Hint under the calendar (announced) while the start date is chosen (since 3.64).
   * @default 'Select start date'
   */
  readonly selectStartLabel = input('Select start date');

  /**
   * Hint under the calendar (announced) while the end date is chosen (since 3.64).
   * @default 'Select end date'
   */
  readonly selectEndLabel = input('Select end date');

  /**
   * The chosen range, two-way (since 4.0): `[(value)]="period"`. Emits
   * `valueChange` when both dates are chosen and when the range is cleared; a
   * value written by the page or a form does not emit.
   * @default { start: null, end: null }
   */
  readonly value = model<DateRange>(NO_RANGE);

  /**
   * Helper text below the field (since 4.1); an error replaces it.
   * @default undefined
   */
  readonly helperText = input<string>();

  /**
   * Error message below the field (since 4.1). It replaces the helper text, marks
   * the field invalid and is tied to it with `aria-describedby`. A set `error`
   * wins over the errors of the form.
   * @default undefined
   */
  readonly error = input<string>();

  /**
   * The errors of the bound form field (since 4.0). Angular's forms set it
   * (`[formField]`, `[formControl]`, `[(ngModel)]`), so don't bind it yourself
   * there: the first message shows below the field once the user has been in it.
   * A set `error` wins.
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
   * Emitted when the focus leaves the field (since 4.0): Angular's forms mark
   * the control as touched.
   */
  readonly touch = output<void>();

  protected isOpen = signal(false);

  /** The start date chosen in the open calendar, until the end date follows. */
  private readonly draftStart = signal<Date | null>(null);

  /** What the calendar shows: the range being chosen, else the value (a form writes `null` when empty). */
  protected readonly range = computed<DateRange>(() => {
    const start = this.draftStart();
    return start ? { start, end: null } : (this.value() ?? NO_RANGE);
  });
  protected readonly selecting = computed<'start' | 'end'>(() => (this.draftStart() ? 'end' : 'start'));
  protected hoveredDate = signal<Date | null>(null);

  /** The month in view: the one of the start date, then where the user turned to. */
  protected readonly viewingMonth = linkedSignal<number | null, Date>({
    source: () => this.value()?.start?.getTime() ?? null,
    computation: (time, previous) => {
      if (time === null) return previous?.value ?? new Date();
      const start = new Date(time);
      return new Date(start.getFullYear(), start.getMonth(), 1);
    },
  });

  /** The `error`, else what the bound form reports once the user has been in the field. */
  protected readonly formError = shownFieldError(this.errors, this.invalid, this.touched, this.error);

  /** What describes the field: the error message, or the helper text it replaces. */
  protected readonly describedBy = computed(() => {
    if (this.formError().message) return this.errorId;
    return this.helperText() ? this.helperId : null;
  });

  protected readonly panelPositions = PANEL_POSITIONS;
  protected readonly panelMargin = PANEL_MARGIN;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly lang = injectLang(this.locale);

  /** `lang` of the host's place in the page, while the panel is open. */
  private readonly hostLang = openPanelLang(this.isOpen);

  /**
   * `lang` of the open panel (since 3.30.2, WCAG 3.1.2): the overlay renders
   * outside the host (since 3.65), so the panel carries the host's `[lang]`;
   * without any it takes `locale`. `null` while closed.
   */
  protected readonly panelLang = computed(() =>
    this.isOpen() ? this.hostLang() ?? this.lang() : null
  );

  protected readonly displayValue = computed(() => {
    const r = this.range();
    if (!r.start) return '';
    const locale = this.lang();
    const fmt = (d: Date) => d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    if (!r.end) return fmt(r.start) + ' – …';
    return `${fmt(r.start)} – ${fmt(r.end)}`;
  });

  protected readonly monthLabel = computed(() => {
    const d = this.viewingMonth();
    return d.toLocaleDateString(this.lang(), { month: 'long', year: 'numeric' });
  });

  /** Monday-first weekday headers in the configured locale (e.g. Mo…So / Mon…Sun) */
  protected readonly weekdays = computed(() => {
    const locale = this.lang();
    // some ICU builds abbreviate with a trailing period ("Mo.") — keep the compact form
    return REFERENCE_WEEK.map((d) => d.toLocaleDateString(locale, { weekday: 'short' }).replace(/\.$/, ''));
  });

  protected readonly calendarDays = computed(() => {
    const viewing = this.viewingMonth();
    const locale = this.lang();
    const year = viewing.getFullYear();
    const month = viewing.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    let startDow = firstDay.getDay();
    if (startDow === 0) startDow = 7; // Monday = 1
    const prefixDays = startDow - 1;

    const days: { date: Date; inMonth: boolean; disabled: boolean; ariaLabel: string }[] = [];
    const push = (date: Date, inMonth: boolean) =>
      days.push({
        date,
        inMonth,
        disabled: this.isDateDisabled(date),
        ariaLabel: date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      });

    for (let i = prefixDays; i > 0; i--) {
      push(new Date(year, month, 1 - i), false);
    }

    for (let d = 1; d <= lastDay.getDate(); d++) {
      push(new Date(year, month, d), true);
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      push(new Date(year, month + 1, i), false);
    }

    return days;
  });

  constructor() {
    // Move focus into the panel once it is rendered so keyboard users land on
    // the calendar instead of having to tab through the trigger's siblings.
    afterRenderEffect(() => {
      if (!this.isOpen()) return;
      untracked(() => {
        const panel = this.panelEl()?.nativeElement;
        if (!panel) return;
        if (panel.contains(document.activeElement)) return;
        const target =
          panel.querySelector<HTMLButtonElement>('.lc-drp__day--start:not(:disabled)') ??
          panel.querySelector<HTMLButtonElement>('.lc-drp__day--today:not(:disabled)') ??
          panel.querySelector<HTMLButtonElement>('.lc-drp__day:not(.lc-drp__day--outside):not(:disabled)');
        target?.focus();
      });
    });

    // A field that is disabled while its calendar is open closes it.
    effect(() => {
      if (this.disabled()) untracked(() => this.isOpen.set(false));
    });
  }

  /**
   * Moves the focus to the field (since 4.0), as in `lc-input`: Angular's forms
   * call it to lead to the first field with an error.
   * @param options Passed to the native `focus()`.
   */
  focus(options?: FocusOptions): void {
    this.triggerEl()?.nativeElement.focus(options);
  }

  /** Marks the control touched when the focus leaves the closed field; an open calendar reports it on close. */
  protected onFieldBlur(event: FocusEvent): void {
    if (!this.isOpen() && focusLeft(event, this.host.nativeElement)) this.touch.emit();
  }

  protected toggle(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.draftStart.set(null);
    this.hoveredDate.set(null);
    this.isOpen.set(true);
  }

  protected close(): void {
    // Idempotent: the overlay's `detach` re-enters here.
    if (!this.isOpen()) return;
    // The panel is about to be removed, and a press on the backdrop has already dropped
    // the focus to <body>: in both cases it goes back to the trigger.
    const active = document.activeElement;
    const returnFocus = !active || active === document.body || !!this.panelEl()?.nativeElement.contains(active);
    this.isOpen.set(false);
    this.draftStart.set(null);
    this.touch.emit();
    if (returnFocus) this.triggerEl()?.nativeElement.focus();
  }

  /**
   * Escape (from the trigger or anywhere in the panel) closes the picker. The panel
   * calls it itself, because its events don't pass the host (since 3.65).
   */
  @HostListener('keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isOpen()) {
      this.close();
      // consumed here — an enclosing modal/drawer must not close as well
      event.stopPropagation();
      event.preventDefault();
    }
  }

  protected prevMonth(): void {
    this.viewingMonth.update(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  protected nextMonth(): void {
    this.viewingMonth.update(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  protected selectDate(date: Date): void {
    if (this.isDateDisabled(date)) return;

    const start = this.draftStart();
    if (!start) {
      this.draftStart.set(date);
      return;
    }
    this.value.set(date < start ? { start: date, end: start } : { start, end: date });
    this.draftStart.set(null);
    this.close();
  }

  protected onDayHover(date: Date): void {
    if (this.selecting() === 'end') {
      this.hoveredDate.set(date);
    }
  }

  protected isStart(date: Date): boolean {
    return this.sameDay(date, this.range().start);
  }

  protected isEnd(date: Date): boolean {
    return this.sameDay(date, this.range().end);
  }

  protected isInRange(date: Date): boolean {
    const r = this.range();
    if (!r.start) return false;
    const end = r.end || this.hoveredDate();
    if (!end) return false;
    const s = Math.min(r.start.getTime(), end.getTime());
    const e = Math.max(r.start.getTime(), end.getTime());
    const t = date.getTime();
    return t > s && t < e;
  }

  protected isToday(date: Date): boolean {
    return this.sameDay(date, new Date());
  }

  /**
   * The clear button. Since 3.65 the focus goes back to the trigger, because the
   * button leaves the DOM (the focus dropped to `<body>`).
   */
  protected clearRange(event: Event): void {
    event.stopPropagation();
    if (this.disabled()) return;
    const button = event.currentTarget;
    this.draftStart.set(null);
    this.value.set({ ...NO_RANGE });
    // Never take the focus from an element a `valueChange` handler focused.
    const active = document.activeElement;
    if (active === button || !active || active === document.body) {
      this.triggerEl()?.nativeElement.focus();
    }
  }

  /** min/max are compared by calendar day — `minDate = new Date()` keeps today selectable */
  private isDateDisabled(date: Date): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    const day = this.dayStamp(date);
    if (min && day < this.dayStamp(min)) return true;
    if (max && day > this.dayStamp(max)) return true;
    return false;
  }

  private dayStamp(d: Date): number {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }

  private sameDay(a: Date | null, b: Date | null): boolean {
    if (!a || !b) return false;
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
}
