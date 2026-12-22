import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  afterRenderEffect,
  computed,
  forwardRef,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { OverlayModule, type ConnectedPosition, type ViewportMargin } from '@angular/cdk/overlay';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CALENDAR } from '@lifecorner/angular-ui-kit/icons';
import { openPanelLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { openPanelOnBand } from '@lifecorner/angular-ui-kit/internal/overlay';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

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

@Component({
  selector: 'lc-date-range-picker',
  standalone: true,
  imports: [IconComponent, OverlayModule, A11yModule],
  viewProviders: [ɵprovideKitIcons([ICON_CALENDAR])],
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateRangePickerComponent),
      multi: true,
    },
  ],
})
export class DateRangePickerComponent implements ControlValueAccessor {
  private static nextId = 0;

  /** Per-instance ids for label ↔ trigger ↔ panel ARIA wiring */
  readonly triggerId = `lc-drp-${++DateRangePickerComponent.nextId}`;
  readonly labelId = `${this.triggerId}-label`;
  readonly valueId = `${this.triggerId}-value`;
  readonly panelId = `${this.triggerId}-panel`;

  private readonly triggerEl = viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');

  readonly label = input('');
  readonly placeholder = input('Select date range');
  readonly disabled = input(false);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  /**
   * BCP 47 locale for the displayed dates, month title and weekday headers. Also
   * the open panel's `lang` when the host has no `[lang]` ancestor
   * (since 3.30.2).
   * @default 'de-DE'
   */
  readonly locale = input('de-DE');

  /** Accessible name of the clear button. */
  readonly clearAriaLabel = input('Clear');

  /** Accessible name of the previous-month button. */
  readonly previousMonthAriaLabel = input('Previous month');

  /** Accessible name of the next-month button. */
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

  readonly rangeChange = output<DateRange>();

  protected isOpen = signal(false);
  protected range = signal<DateRange>({ start: null, end: null });
  protected selecting = signal<'start' | 'end'>('start');
  protected hoveredDate = signal<Date | null>(null);
  protected viewingMonth = signal(new Date());

  /** Disabled via `setDisabledState` (reactive forms) */
  private readonly formDisabled = signal(false);

  /** Effective disabled state: `disabled` input OR form control disabled */
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected readonly panelPositions = PANEL_POSITIONS;
  protected readonly panelMargin = PANEL_MARGIN;

  /** `lang` of the host's place in the page, while the panel is open. */
  private readonly hostLang = openPanelLang(this.isOpen);

  /**
   * `lang` of the open panel (since 3.30.2, WCAG 3.1.2): the overlay renders
   * outside the host (since 3.65), so the panel carries the host's `[lang]`;
   * without any it takes `locale`. `null` while closed.
   */
  protected readonly panelLang = computed(() =>
    this.isOpen() ? this.hostLang() ?? (this.locale() || null) : null
  );

  /** The light palette for a field on an `lc-hero` band, as `lc-datepicker` (since 3.65). */
  protected readonly panelOnBand = openPanelOnBand(this.isOpen);

  private onChange: (val: DateRange) => void = () => { /* set by registerOnChange */ };
  private onTouched: () => void = () => { /* set by registerOnTouched */ };

  protected readonly displayValue = computed(() => {
    const r = this.range();
    if (!r.start) return '';
    const locale = this.locale();
    const fmt = (d: Date) => d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    if (!r.end) return fmt(r.start) + ' – …';
    return `${fmt(r.start)} – ${fmt(r.end)}`;
  });

  protected readonly monthLabel = computed(() => {
    const d = this.viewingMonth();
    return d.toLocaleDateString(this.locale(), { month: 'long', year: 'numeric' });
  });

  /** Monday-first weekday headers in the configured locale (e.g. Mo…So / Mon…Sun) */
  protected readonly weekdays = computed(() => {
    const locale = this.locale();
    // some ICU builds abbreviate with a trailing period ("Mo.") — keep the compact form
    return REFERENCE_WEEK.map((d) => d.toLocaleDateString(locale, { weekday: 'short' }).replace(/\.$/, ''));
  });

  protected readonly calendarDays = computed(() => {
    const viewing = this.viewingMonth();
    const locale = this.locale();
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
  }

  writeValue(value: DateRange | null): void {
    this.range.set(value ?? { start: null, end: null });
    if (value?.start) {
      this.viewingMonth.set(new Date(value.start.getFullYear(), value.start.getMonth(), 1));
    }
  }

  registerOnChange(fn: (val: DateRange) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
    if (isDisabled) this.isOpen.set(false);
  }

  protected toggle(): void {
    if (this.isDisabled()) return;
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.selecting.set('start');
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
    this.onTouched();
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

    const current = this.range();
    if (this.selecting() === 'start') {
      this.range.set({ start: date, end: null });
      this.selecting.set('end');
    } else {
      if (date < current.start!) {
        this.range.set({ start: date, end: current.start });
      } else {
        this.range.set({ start: current.start, end: date });
      }
      this.selecting.set('start');
      this.emitRange();
      this.close();
    }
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
    if (this.isDisabled()) return;
    const button = event.currentTarget;
    this.range.set({ start: null, end: null });
    const r = { start: null, end: null };
    this.onChange(r);
    this.rangeChange.emit(r);
    // Never take the focus from an element a `rangeChange` handler focused.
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

  private emitRange(): void {
    const r = this.range();
    this.onChange(r);
    this.rangeChange.emit(r);
  }
}
