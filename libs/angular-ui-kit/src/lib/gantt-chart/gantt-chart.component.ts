import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  output,
  computed,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { injectLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { CHART_TICK_FONT_PX, estimateTextWidth, observeTextSize } from '@lifecorner/angular-ui-kit/internal/chart';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

export interface GanttDependency {
  from: string;
  to: string;
}

/** Tone of a task's bar. */
export type GanttTaskTone = Exclude<Tone, 'pending'>;

/** Where the timeline of a gantt chart stands when it first shows. */
export type GanttInitialView = 'start' | 'today' | 'unfinished';

export interface GanttTask {
  id: string;
  title: string;
  /** Where the bar begins. A day without a time (`2026-11-16`) is that day in the visitor's time zone. */
  start: Date | string;
  /** Where the bar ends: a day without a time is where that day begins. */
  end: Date | string;
  progress?: number;
  /** What the bar says. @default 'primary' */
  tone?: GanttTaskTone;
  group?: string;
}

interface NormalizedTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  progress: number;
  tone: GanttTaskTone;
  group: string;
}

interface BarLayout {
  task: NormalizedTask;
  left: number;
  width: number;
  top: number;
  progress: number;
}

type GanttRow =
  | { kind: 'group'; key: string; label: string; top: number; height: number }
  | { kind: 'task'; key: string; bar: NormalizedTask; top: number; height: number };

interface DepLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Height in px of a group's band above its tasks. */
const GROUP_ROW_PX = 32;

/** Room in px that enlarged names keep to the next one: 4 px above and below. */
const NAME_GAP_PX = 8;

/** Text size of the days in the header in px at a 16 px root (`--lc-font-size-xs`). */
const DAY_FONT_PX = 12;

/** `YYYY-MM-DD` is that day in the visitor's time zone, as in `lc-calendar`, not midnight in UTC. */
function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
}

/** The days between two dates by the visitor's clock: the night it changes is as long as any other. */
function daysBetween(from: Date, to: Date): number {
  const change = (from.getTimezoneOffset() - to.getTimezoneOffset()) * 60_000;
  return (to.getTime() - from.getTime() + change) / 86_400_000;
}

/**
 * Gantt chart component for project timeline visualization.
 *
 * Use for many tasks with their own rows, dependencies and a line for today; one
 * term inside a table row is `lc-term-band`.
 *
 * Features:
 * - Task bars with progress indicators
 * - Dependency lines with Bézier curves and arrowheads
 * - Monthly and daily header timeline
 * - Today marker line
 * - A first view at today or at the earliest unfinished task (`initialView`)
 * - Weekend highlighting
 * - Configurable row height, label width, day width, locale and label header
 * - Task click event handling (bars are focusable, Enter / Space activate)
 *
 * @example
 * ```html
 * <lc-gantt-chart [tasks]="tasks" [dependencies]="deps" [showToday]="true" />
 * ```
 */
@Component({
  selector: 'lc-gantt-chart',
  standalone: true,
  templateUrl: './gantt-chart.component.html',
  styleUrls: ['./gantt-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class GanttChartComponent {
  private static nextId = 0;

  /**
   * Per-instance id for the SVG arrowhead marker. `<marker id>` is document
   * global, so two charts on one page must not share it.
   */
  protected readonly markerId = `lc-gantt-arrowhead-${++GanttChartComponent.nextId}`;

  /**
   * The chart as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /** Tasks to display. */
  tasks = input.required<GanttTask[]>();

  /**
   * Dependency links between tasks.
   * @default []
   */
  dependencies = input<GanttDependency[]>([]);

  /**
   * Row height in px. Since 4.0 the bars sit centred in it (8 px clear).
   * @default 42
   */
  rowHeight = input<number>(42);

  /**
   * Width of the label column in px.
   * @default 200
   */
  labelWidth = input<number>(200);

  /**
   * Column width per day in px. Since 4.0 the least width: a chart with room to
   * spare shares it among its days.
   * @default 36
   */
  dayWidth = input<number>(36);

  /**
   * Show today marker.
   * @default true
   */
  showToday = input<boolean>(true);

  /**
   * BCP 47 locale of the dates. Empty: the language of the page (the closest `lang`), else English.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Header text of the task label column.
   * @default 'Tasks'
   */
  labelsHeader = input<string>('Tasks');

  /**
   * The word over today's column in the day header (since 4.0); the today line
   * runs through it.
   * @default 'Today'
   */
  todayLabel = input<string>('Today');

  /**
   * The day of the today marker (since 4.0, like `today` of `lc-calendar`). Unset is
   * the day of the clock.
   * @default undefined
   */
  readonly today = input<Date | undefined>(undefined);

  /**
   * Where the timeline stands when it first shows (since 4.1): at the first day, at
   * today, or at the start of the earliest task with `progress` under 100. One day stays
   * visible before it. Made for a phone, where only a few days fit. Applied once; from
   * then on the reader scrolls.
   * @default 'start'
   */
  readonly initialView = input<GanttInitialView>('start');

  /** Emits when a task bar is clicked / activated via keyboard. */
  taskClick = output<GanttTask>();

  private readonly lang = injectLang(this.locale);

  private readonly normalizedTasks = computed((): NormalizedTask[] =>
    this.tasks().map(t => ({
      id: t.id,
      title: t.title,
      start: toDate(t.start),
      end: toDate(t.end),
      progress: t.progress ?? 0,
      tone: t.tone ?? 'primary',
      group: t.group ?? '',
    }))
  );

  protected readonly timelineStart = computed(() => {
    const tasks = this.normalizedTasks();
    if (!tasks.length) return new Date();
    const min = Math.min(...tasks.map(t => t.start.getTime()));
    const d = new Date(min);
    d.setDate(d.getDate() - 2);
    return this.startOfDay(d);
  });

  protected readonly timelineEnd = computed(() => {
    const tasks = this.normalizedTasks();
    if (!tasks.length) return new Date();
    const max = Math.max(...tasks.map(t => t.end.getTime()));
    const d = new Date(max);
    d.setDate(d.getDate() + 3);
    return this.startOfDay(d);
  });

  protected readonly totalDays = computed(() => {
    const start = this.timelineStart();
    const end = this.timelineEnd();
    return Math.ceil(daysBetween(start, end)) + 1;
  });

  private readonly timeline = viewChild.required<ElementRef<HTMLElement>>('timeline');
  /** The width of the timeline's box in px; 0 until it is measured, and on the server. */
  private readonly room = signal(0);
  protected readonly columnWidth = computed(() => Math.max(this.dayWidth(), this.room() / this.totalDays()));

  private readonly names = viewChildren<ElementRef<HTMLElement>>('name');
  /** The text size against the designed one, 2 at 200 % text; 1 until it is measured, and on the server. */
  private readonly textScale = signal(1);
  /** The height of the tallest name in px, measured while the text is enlarged. */
  private readonly tallestName = signal(0);
  /** Text of 125 % or more, as in the kit's styles: the rows grow with the names. */
  protected readonly enlarged = computed(() => this.textScale() >= 1.25);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const box = this.timeline().nativeElement;
      this.room.set(box.clientWidth);
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.room.set(box.clientWidth));
      observer.observe(box);
      destroyRef.onDestroy(() => observer.disconnect());
      destroyRef.onDestroy(observeTextSize(host, (px) => this.textScale.set(px / CHART_TICK_FONT_PX)));
    });

    afterRenderEffect((onCleanup) => {
      if (!this.enlarged()) return;
      const names = this.names().map((name) => name.nativeElement);
      const observer = new ResizeObserver(() => this.tallestName.set(Math.max(0, ...names.map((name) => name.offsetHeight))));
      names.forEach((name) => observer.observe(name));
      onCleanup(() => observer.disconnect());
    });

    // The first view, once: when there are tasks and the timeline has a width, so also
    // after tasks that load late and in a tab that was hidden.
    let placed = false;
    afterRenderEffect(() => {
      if (placed || !this.room() || !this.tasks().length) return;
      placed = true;
      const day = this.firstDayInView();
      if (!day) return;
      // One day before it stays visible; the browser stops at the last day by itself.
      const left = (daysBetween(this.timelineStart(), day) - 1) * this.columnWidth();
      this.timeline().nativeElement.scrollLeft = Math.max(0, left);
    });
  }

  private readonly now = computed(() => this.startOfDay(this.today() ?? new Date()));

  /** The day `initialView` asks for; null for the start, also when every task is finished. */
  private firstDayInView(): Date | null {
    if (this.initialView() === 'today') return this.now();
    if (this.initialView() !== 'unfinished') return null;
    const starts = this.normalizedTasks().filter((task) => task.progress < 100).map((task) => task.start.getTime());
    return starts.length ? new Date(Math.min(...starts)) : null;
  }

  protected readonly timelineWidth = computed(() => this.totalDays() * this.columnWidth());

  protected readonly dayColumns = computed(() => {
    const start = this.timelineStart();
    const days = this.totalDays();
    const dw = this.columnWidth();
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return {
        date: d,
        left: i * dw,
        width: dw,
        label: d.getDate(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
        isToday: d.getTime() === this.now().getTime(),
        monthLabel: d.getDate() === 1 ? d.toLocaleDateString(this.lang(), { month: 'short' }) : null,
      };
    });
  });

  /**
   * The days of the header. With enlarged text the word for today is wider than a day: its
   * cell takes the next days as well, as many as it needs, and their numbers give way.
   */
  protected readonly headerDays = computed(() => {
    const days = this.dayColumns();
    const today = days.findIndex((day) => day.isToday);
    if (!this.enlarged() || !this.showToday() || today < 0) return days;
    const word = estimateTextWidth(this.todayLabel(), DAY_FONT_PX * this.textScale());
    const span = Math.min(days.length, Math.max(1, Math.ceil(word / this.columnWidth())));
    // At the end of the timeline the word starts before its day instead of running out.
    const from = Math.min(today, days.length - span);
    const cell = { ...days[today], left: days[from].left, width: span * this.columnWidth() };
    return [...days.slice(0, from), cell, ...days.slice(from + span)];
  });

  protected readonly monthHeaders = computed(() => {
    const cols = this.dayColumns();
    const dw = this.columnWidth();
    const locale = this.lang();
    const months: { label: string; left: number; width: number }[] = [];
    let current: { label: string; left: number; count: number } | null = null;

    for (const col of cols) {
      const label = col.date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
      if (!current || current.label !== label) {
        if (current) months.push({ label: current.label, left: current.left, width: current.count * dw });
        current = { label, left: col.left, count: 1 };
      } else {
        current.count++;
      }
    }
    if (current) months.push({ label: current.label, left: current.left, width: current.count * dw });
    return months;
  });

  /** A height that grows with enlarged text; as given with any other. */
  private grown(px: number): number {
    return this.enlarged() ? Math.round(px * this.textScale()) : px;
  }

  /** The height of a task's row: `rowHeight`, with enlarged text also the room of the tallest name. */
  protected readonly taskRowHeight = computed(() => {
    const row = this.grown(this.rowHeight());
    return this.enlarged() ? Math.max(row, this.tallestName() + NAME_GAP_PX) : row;
  });

  /**
   * The rows top to bottom: a group band (since 4.0) when the `group` changes, then each
   * task's row. Tasks without a group have no band.
   */
  protected readonly rows = computed((): GanttRow[] => {
    const out: GanttRow[] = [];
    const rh = this.taskRowHeight();
    const groupHeight = this.grown(GROUP_ROW_PX);
    let top = 0;
    let group = '';
    for (const t of this.normalizedTasks()) {
      if (t.group && t.group !== group) {
        out.push({ kind: 'group', key: `g-${t.group}-${top}`, label: t.group, top, height: groupHeight });
        top += groupHeight;
      }
      group = t.group;
      out.push({ kind: 'task', key: t.id, bar: t, top, height: rh });
      top += rh;
    }
    return out;
  });

  /**
   * The bars' inset from their row (8 px at 42 px rows, centred). A row that a long name
   * makes taller keeps the height of its bar.
   */
  protected readonly barInset = computed(() => {
    const row = this.grown(this.rowHeight());
    return Math.max(4, Math.round(row * 0.2)) + (this.taskRowHeight() - row) / 2;
  });

  protected readonly bars = computed((): BarLayout[] => {
    const start = this.timelineStart();
    const dw = this.columnWidth();
    const out: BarLayout[] = [];
    for (const row of this.rows()) {
      if (row.kind !== 'task') continue;
      const t = row.bar;
      const dayOffset = daysBetween(start, t.start);
      const duration = Math.max(daysBetween(t.start, t.end), 1);
      out.push({
        task: t,
        left: dayOffset * dw,
        width: duration * dw,
        top: row.top,
        progress: Math.min(Math.max(t.progress, 0), 100),
      });
    }
    return out;
  });

  protected readonly depLines = computed((): DepLine[] => {
    const deps = this.dependencies();
    const barsMap = new Map<string, BarLayout>();
    for (const bar of this.bars()) barsMap.set(bar.task.id, bar);
    const rh = this.taskRowHeight();

    return deps
      .filter(d => barsMap.has(d.from) && barsMap.has(d.to))
      .map(d => {
        const from = barsMap.get(d.from)!;
        const to = barsMap.get(d.to)!;
        return {
          x1: from.left + from.width,
          y1: from.top + rh / 2,
          x2: to.left,
          y2: to.top + rh / 2,
        };
      });
  });

  protected readonly todayLeft = computed(() => {
    if (!this.showToday()) return -1;
    const dayOffset = daysBetween(this.timelineStart(), this.now());
    if (dayOffset < 0 || dayOffset > this.totalDays()) return -1;
    return dayOffset * this.columnWidth();
  });

  protected readonly gridHeight = computed(() => this.rows().reduce((sum, row) => sum + row.height, 0));

  protected onTaskClick(task: NormalizedTask): void {
    this.taskClick.emit(this.tasks().find(t => t.id === task.id)!);
  }

  protected onTaskKeydown(event: KeyboardEvent, task: NormalizedTask): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onTaskClick(task);
    }
  }

  private startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
}
