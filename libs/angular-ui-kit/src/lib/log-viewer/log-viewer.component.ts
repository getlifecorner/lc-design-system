import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  Injector,
  NgZone,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_ARROW_DOWN,
  ICON_CLIPBOARD,
  ICON_PLAYER_PAUSE,
  ICON_PLAYER_PLAY,
  ICON_SEARCH,
  ICON_TRASH,
} from '@lifecorner/angular-ui-kit/icons';
import { injectLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogViewerVariant = 'terminal' | 'log';

export interface LogLine {
  text: string;
  level?: LogLevel;
  timestamp?: Date;
  source?: string;
  meta?: Record<string, unknown>;
}

/** SGR code → CSS class for the ANSI subset the viewer renders. */
const ANSI_CLASSES: Record<string, string> = {
  '1': 'ansi-bold',
  '3': 'ansi-italic',
  '30': 'ansi-black',
  '31': 'ansi-red',
  '32': 'ansi-green',
  '33': 'ansi-yellow',
  '34': 'ansi-blue',
  '35': 'ansi-magenta',
  '36': 'ansi-cyan',
  '37': 'ansi-white',
  '90': 'ansi-gray',
  '91': 'ansi-bright-red',
  '92': 'ansi-bright-green',
  '93': 'ansi-bright-yellow',
  '94': 'ansi-bright-blue',
  '95': 'ansi-bright-magenta',
  '96': 'ansi-bright-cyan',
  '97': 'ansi-bright-white',
};

/** Line height in px until a line is measured (prerendered HTML, tests): the default of `--lc-log-viewer-line-height`. */
const DEFAULT_LINE_HEIGHT = 22;

/** Distance from the bottom (px) still counted as "at the bottom". */
const AT_BOTTOM_THRESHOLD = 30;

/** The room above the first and below the last line together (px): the margins of the spacer. */
const LINES_MARGIN = 12;

/** Keys that scroll the focused output upwards; Space does with Shift. */
const UP_KEYS = ['ArrowUp', 'PageUp', 'Home'];

/** A finger that moves less (px) is a tap: the browsers begin to scroll after 10 to 15 px. */
const TAP_SLOP = 8;

/**
 * Streaming log / terminal viewer component.
 *
 * Use for lines that stream or are filtered by level and searched. Source text the reader copies is `lc-code-block`.
 *
 * Supports controlled (lines input) and streaming (stream$ observable) modes,
 * virtualized rendering for large buffers, ANSI color parsing, auto-scroll,
 * and filtering.
 *
 * The virtual window is sized from the *measured* height of the scroll area and
 * of a line (ResizeObserver), so any `height` — `400px`, `50vh`, `100%` inside a
 * flex parent — renders a full window. The CSS custom property
 * `--lc-log-viewer-line-height` on the viewer or around it sets the height of a
 * line (works from the host since 4.1): default `22px`, and with enlarged text as
 * much more as the text. Give it in `rem`, so that it grows with the text.
 *
 * @example
 * ```html
 * <lc-log-viewer [stream$]="logs$" autoScroll height="600px" variant="terminal" />
 * ```
 */
@Component({
  selector: 'lc-log-viewer',
  standalone: true,
  imports: [IconComponent],
  viewProviders: [
    ɵprovideKitIcons([ICON_TRASH, ICON_SEARCH, ICON_PLAYER_PLAY, ICON_PLAYER_PAUSE, ICON_CLIPBOARD, ICON_ARROW_DOWN]),
  ],
  templateUrl: './log-viewer.component.html',
  styleUrls: ['./log-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class LogViewerComponent {
  private static nextId = 0;
  /** Id of the search input (links its visually-hidden label). */
  protected readonly searchInputId = `lc-log-viewer-search-${++LogViewerComponent.nextId}`;

  /**
   * The viewer as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  private readonly ngZone = inject(NgZone);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scrollContainer = viewChild.required<ElementRef<HTMLElement>>('scrollContainer');
  private readonly rows = viewChild.required<ElementRef<HTMLElement>>('rows');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private streamSub?: Subscription;

  /**
   * Lines in controlled mode: the array the viewer shows.
   * @default []
   */
  readonly lines = input<LogLine[]>([]);

  /**
   * Streaming mode: an observable of log lines (one line or an array per
   * emission). Takes precedence over `lines` while set.
   * @default undefined
   */
  readonly stream$ = input<Observable<LogLine | LogLine[]>>();

  /**
   * Most lines kept in the buffer; older lines are dropped.
   * @default 10000
   */
  readonly maxLines = input<number>(10_000);

  /**
   * Follow new lines: scroll to the bottom whenever the visible line count
   * changes — but only while the reader is already at the bottom, so scrolling
   * up to inspect older output is never fought. The reader's first step upwards
   * (wheel, finger, Page Up, Home, Arrow Up, a press on the scroll bar) leaves the
   * bottom, however fast the lines arrive (since 4.2).
   * @default true
   */
  readonly autoScroll = input<boolean>(true);

  /**
   * Show the timestamp column.
   * @default true
   */
  readonly showTimestamps = input<boolean>(true);

  /**
   * Show a line-number column.
   * @default false
   */
  readonly showLineNumbers = input<boolean>(false);

  /**
   * Parse ANSI colour codes in the text.
   * @default true
   */
  readonly ansiColors = input<boolean>(true);

  /**
   * Show only these log levels. Empty or unset: every level.
   * @default undefined
   */
  readonly levelFilter = input<LogLevel[]>();

  /**
   * Text to highlight in every line.
   * @default undefined
   */
  readonly query = input<string>();

  /**
   * Height of the scroll container (any CSS length).
   * @default '400px'
   */
  readonly height = input<string>('400px');

  /**
   * Visual variant: `log` (the page's surface) or `terminal` (the code surface).
   * @default 'log'
   */
  readonly variant = input<LogViewerVariant>('log');

  /**
   * Render lines as interactive rows (`role="button"`, focusable, Enter/Space
   * emit `lineClick`). Set this whenever you bind `(lineClick)` so keyboard
   * users can activate a line too; a plain click emits either way.
   * @default false
   */
  readonly clickableLines = input<boolean>(false);

  /**
   * BCP 47 locale of the line timestamps (24-hour clock). Empty: the closest
   * `lang` of the page, else English.
   * @default ''
   */
  readonly locale = input('');
  private readonly lang = injectLang(this.locale);

  /**
   * Tooltip of the pause button while streaming.
   * @default 'Pause'
   */
  readonly pauseLabel = input('Pause');

  /**
   * Tooltip of the pause button while paused.
   * @default 'Resume'
   */
  readonly resumeLabel = input('Resume');

  /**
   * Status word while the stream runs (a calm dot and the word, no pulse).
   * @default 'Live'
   */
  readonly liveLabel = input('Live');

  /**
   * Status word while the stream is paused.
   * @default 'Paused'
   */
  readonly pausedLabel = input('Paused');

  /**
   * Accessible name of the pause button while streaming.
   * @default 'Pause stream'
   */
  readonly pauseAriaLabel = input('Pause stream');

  /**
   * Accessible name of the pause button while paused.
   * @default 'Resume stream'
   */
  readonly resumeAriaLabel = input('Resume stream');

  /**
   * Tooltip of the clear button.
   * @default 'Clear'
   */
  readonly clearLabel = input('Clear');

  /**
   * Accessible name of the clear button.
   * @default 'Clear log'
   */
  readonly clearAriaLabel = input('Clear log');

  /**
   * Tooltip of the copy button.
   * @default 'Copy all'
   */
  readonly copyLabel = input('Copy all');

  /**
   * Accessible name of the copy button.
   * @default 'Copy all lines'
   */
  readonly copyAriaLabel = input('Copy all lines');

  /**
   * Tooltip of the search toggle.
   * @default 'Search (/)'
   */
  readonly searchLabel = input('Search (/)');

  /**
   * Accessible name of the search toggle.
   * @default 'Search log'
   */
  readonly searchAriaLabel = input('Search log');

  /**
   * Label of the search field (visually hidden).
   * @default 'Search logs'
   */
  readonly searchInputLabel = input('Search logs');

  /**
   * Placeholder of the search field.
   * @default 'Search logs...'
   */
  readonly searchPlaceholder = input('Search logs...');

  /**
   * Unit after the error count in the level filter.
   * @default 'errors'
   */
  readonly errorsLabel = input('errors');

  /**
   * The same unit after a count of one (since 4.0).
   * @default 'error'
   */
  readonly errorLabel = input('error');

  /**
   * Unit after the warning count in the level filter.
   * @default 'warnings'
   */
  readonly warningsLabel = input('warnings');

  /**
   * The same unit after a count of one (since 4.0).
   * @default 'warning'
   */
  readonly warningLabel = input('warning');

  /**
   * Unit after the line count.
   * @default 'lines'
   */
  readonly linesLabel = input('lines');

  /**
   * The same unit after a count of one (since 4.0).
   * @default 'line'
   */
  readonly lineLabel = input('line');

  /**
   * Accessible name of the log region.
   * @default 'Log output'
   */
  readonly outputAriaLabel = input('Log output');

  /**
   * Label of the jump-to-bottom button.
   * @default 'Jump to bottom'
   */
  readonly jumpToBottomLabel = input('Jump to bottom');

  /** Emitted when a line is clicked (or activated with Enter/Space) */
  readonly lineClick = output<LogLine>();

  /**
   * Emitted with the copied text after "Copy all" — also when the Clipboard
   * API is unavailable (insecure context, denied permission), so consumers can
   * offer their own fallback.
   */
  readonly copyAll = output<string>();

  /**
   * Emitted when scroll state changes: `atBottom: false` when the reader leaves the
   * bottom, `true` when they are back, by scrolling or with the jump button.
   */
  readonly scrollStateChange = output<{ atBottom: boolean }>();

  /** Internal buffer of all lines */
  protected buffer = signal<LogLine[]>([]);

  /** Whether stream is paused */
  protected paused = signal(false);

  /** Whether user is at bottom of scroll */
  protected atBottom = signal(true);

  /** Internal search input */
  protected internalSearch = signal('');

  /** Internal level filter */
  protected internalLevelFilter = signal<Set<LogLevel>>(new Set());

  /** Show search bar */
  protected showSearch = signal(false);

  /** Effective search query */
  protected effectiveSearch = computed(() => {
    return this.query() || this.internalSearch();
  });

  /** Filtered lines for display */
  protected filteredLines = computed(() => {
    let lines = this.buffer();
    const levels = this.levelFilter();
    const internalFilter = this.internalLevelFilter();

    // Apply level filter
    if (levels?.length) {
      lines = lines.filter((l) => l.level && levels.includes(l.level));
    } else if (internalFilter.size > 0) {
      lines = lines.filter((l) => l.level && internalFilter.has(l.level));
    }

    return lines;
  });

  // ── Virtual window ────────────────────────────────────────────────────

  protected scrollTop = signal(0);

  /** Where the output stood at the last `scroll` event or its own scroll: it tells the reader from the layout. */
  private lastScroll = { top: 0, height: 0 };

  /**
   * Measured `clientHeight` of the scroll area (excludes toolbar and search
   * bar by construction). 0 until the first ResizeObserver callback.
   */
  private readonly viewportHeight = signal(0);

  /** The same with a scroll bar below the lines, so it doesn't change when one comes or goes. */
  private readonly outputHeight = signal(0);

  /** Height of a line in px, measured from the rendered ones; the rounding of the computed style is no change. */
  protected readonly lineHeight = signal(DEFAULT_LINE_HEIGHT, { equal: (a, b) => Math.abs(a - b) < 0.01 });

  protected visibleRange = computed(() => {
    const lineHeight = this.lineHeight();
    const measured = this.viewportHeight();
    // Before the first measurement fall back to the declared height (minus a
    // nominal toolbar) so the first frame already shows a plausible window.
    const viewHeight = measured > 0 ? measured : (parseInt(this.height(), 10) || 400) - 40;
    const total = this.filteredLines().length;
    // No position is below the end, also right after a filter has left fewer lines, and a log that is about
    // to go to its end draws the lines there already. Both without the scroll bar below the lines: they
    // decide whether it is there, so it may not decide which of them are drawn.
    const output = this.outputHeight();
    const end = Math.max(0, total * lineHeight + LINES_MARGIN - output);
    const goesToEnd = output > 0 && this.autoScroll() && this.atBottom() && end - this.scrollTop() > AT_BOTTOM_THRESHOLD;
    const start = Math.floor((goesToEnd ? end : Math.min(this.scrollTop(), end)) / lineHeight);
    const visible = Math.ceil(viewHeight / lineHeight) + 2;
    return {
      start: Math.max(0, start - 1),
      end: Math.min(total, start + visible + 1),
      total,
      totalHeight: total * lineHeight,
    };
  });

  protected visibleLines = computed(() => {
    const range = this.visibleRange();
    return this.filteredLines().slice(range.start, range.end).map((line, i) => ({
      ...line,
      _index: range.start + i,
    }));
  });

  protected containerClasses = computed(() => {
    return `lc-log-viewer lc-log-viewer--${this.variant()}`;
  });

  /** Line counts per level for toolbar */
  protected levelCounts = computed(() => {
    const buf = this.buffer();
    const counts = { debug: 0, info: 0, warn: 0, error: 0 };
    for (const line of buf) {
      if (line.level && line.level in counts) counts[line.level as keyof typeof counts]++;
    }
    return counts;
  });

  constructor() {
    // Controlled mode: mirror `lines` into the buffer — unconditionally, so
    // `[lines]="[]"` clears the view. `maxLines` is read untracked: changing
    // it must not wipe a streamed buffer through this effect.
    effect(() => {
      const input = this.lines();
      untracked(() => this.buffer.set(this.trim(input, this.maxLines())));
    });

    // Streaming mode. The subscribe body runs untracked: BehaviorSubject /
    // ReplaySubject / of() emit synchronously inside this effect, and reading
    // `paused()` / `maxLines()` there would make them dependencies — toggling
    // Pause would then re-subscribe and replay duplicates.
    effect(() => {
      const stream = this.stream$();
      this.streamSub?.unsubscribe();
      this.streamSub = undefined;
      if (!stream) return;
      untracked(() => {
        this.streamSub = stream.subscribe((data) => this.append(Array.isArray(data) ? data : [data]));
      });
    });
    this.destroyRef.onDestroy(() => this.streamSub?.unsubscribe());

    // Follow mode: whenever the visible lines change (new lines, filter), their
    // height does (another text size) or the room for them (the toolbar takes a
    // second row, a phone is turned), stick to the bottom — but only if the
    // reader is already there.
    effect(() => {
      this.filteredLines();
      this.lineHeight();
      this.viewportHeight();
      if (!this.autoScroll() || !untracked(this.atBottom)) return;
      afterNextRender(() => this.scrollToBottom(), { injector: this.injector });
    });

    afterNextRender(() => {
      const el = this.scrollContainer().nativeElement;
      const rows = this.rows().nativeElement;

      // Passive scroll tracking outside the zone.
      const on = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void): void => {
        this.ngZone.runOutsideAngular(() => el.addEventListener(type, handler, { passive: true }));
        this.destroyRef.onDestroy(() => el.removeEventListener(type, handler));
      };
      on('scroll', () => this.onScroll());

      // What the reader does to go up. Their input comes before the position changes, and with a
      // line in every frame the log is back at its end before the position could tell.
      on('wheel', (event) => {
        // Not a zoom (Ctrl, also a pinch) and not a move sideways (Shift, or mostly in x).
        if (-event.deltaY > Math.abs(event.deltaX) && !event.ctrlKey && !event.shiftKey) this.leaveBottom();
      });
      on('keydown', (event) => {
        const up = UP_KEYS.includes(event.key) || (event.key === ' ' && event.shiftKey);
        if (up && !event.defaultPrevented) this.leaveBottom();
      });
      on('pointerdown', (event) => {
        // The scroll bar lies beside the content, and a press on it has the output as its target.
        if (event.target === el && event.offsetX >= el.clientWidth) this.leaveBottom();
      });
      const finger = ({ touches: { 0: touch } }: TouchEvent) => ({ x: touch.clientX, y: touch.clientY });
      let highest = { x: 0, y: 0 };
      on('touchstart', (event) => (highest = finger(event)));
      on('touchmove', (event) => {
        const { x, y } = finger(event);
        if (y <= highest.y) highest = { x, y };
        const down = y - highest.y;
        if (event.touches.length === 1 && down > TAP_SLOP && down > Math.abs(x - highest.x)) this.leaveBottom();
      });

      // Measure the scroll area so `height="100%"`, `50vh`, flex parents … all
      // yield a correctly sized window (not one derived from parseInt(height)),
      // and the rendered lines, so the window matches their height in any unit
      // and at any text size. Without a line the last height stays.
      const measure = (): void => {
        this.viewportHeight.set(el.clientHeight);
        this.outputHeight.set(el.offsetHeight);
        const line = parseFloat(getComputedStyle(rows).height) / rows.childElementCount;
        const before = this.lineHeight();
        if (line > 0) this.lineHeight.set(line);
        if (this.lineHeight() !== before) this.keepPlace(line / before);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      observer.observe(rows);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private trim(lines: LogLine[], max: number): LogLine[] {
    return lines.length > max ? lines.slice(-max) : lines;
  }

  /** Append streamed lines to the buffer (no-op while paused). */
  private append(newLines: LogLine[]): void {
    if (untracked(this.paused)) return;
    const max = untracked(this.maxLines);
    this.buffer.update((buf) => this.trim([...buf, ...newLines], max));
  }

  protected onScroll(): void {
    const el = this.scrollContainer().nativeElement;
    const last = this.lastScroll;
    this.scrollTop.set(el.scrollTop);
    this.lastScroll = { top: el.scrollTop, height: el.scrollHeight };
    const below = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isAtBottom = below < AT_BOTTOM_THRESHOLD;
    if (this.autoScroll()) {
      const lower = el.scrollHeight < last.height;
      // The log's own scroll: whoever has left the end meanwhile stays away.
      if (!lower && Math.abs(el.scrollTop - last.top) < 1) return;
      // Only the reader leaves the end while the log follows it: upwards, in content that hasn't
      // become lower. Another text size or window moves the position as well, and the log goes
      // back to its end then. On the way up, the last lines aren't the end reached again.
      const byReader = !lower && el.scrollTop < last.top && below >= 1;
      if (isAtBottom === byReader) return;
    }
    this.setAtBottom(isAtBottom);
  }

  /** The reader goes up. A log that doesn't follow its end, or has no line above, has nothing to leave. */
  private leaveBottom(): void {
    if (this.autoScroll() && this.scrollContainer().nativeElement.scrollTop > 0) this.setAtBottom(false);
  }

  /** Another height of the lines: whoever reads above the end finds the same line at the top. */
  private keepPlace(ratio: number): void {
    if (this.autoScroll() && this.atBottom()) return;
    const top = this.scrollTop() * ratio;
    // The lines of the new place first, then the place itself, once the output is as high as they need.
    this.scrollTop.set(top);
    afterNextRender(() => this.scrollTo(top), { injector: this.injector });
  }

  private setAtBottom(atBottom: boolean): void {
    if (this.atBottom() === atBottom) return;
    this.ngZone.run(() => {
      this.atBottom.set(atBottom);
      this.scrollStateChange.emit({ atBottom });
    });
  }

  protected scrollToBottom(): void {
    this.scrollTo(this.scrollContainer().nativeElement.scrollHeight);
    this.setAtBottom(true);
  }

  /** The log's own scroll. */
  private scrollTo(top: number): void {
    const el = this.scrollContainer().nativeElement;
    el.scrollTop = top;
    // Read back, because the browser stops at the end. The reader's next step counts from here, also
    // while several lines a frame arrive and the event of this position hasn't come yet.
    this.lastScroll = { top: el.scrollTop, height: el.scrollHeight };
  }

  protected togglePause(): void {
    this.paused.update((v) => !v);
  }

  protected clearBuffer(): void {
    this.buffer.set([]);
  }

  protected async onCopyAll(): Promise<void> {
    const text = this.filteredLines()
      .map((l) => {
        const ts = l.timestamp ? `[${l.timestamp.toISOString()}] ` : '';
        const lvl = l.level ? `[${l.level.toUpperCase()}] ` : '';
        return `${ts}${lvl}${l.text}`;
      })
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API unavailable (insecure context / permission denied):
      // still emit so the consumer can fall back to its own copy path.
    }
    this.copyAll.emit(text);
  }

  protected toggleSearch(): void {
    this.showSearch.update((v) => !v);
    if (this.showSearch()) {
      // The input is `@if`-rendered — focus it once it exists (`autofocus`
      // is unreliable for dynamically inserted elements).
      afterNextRender(() => this.searchInput()?.nativeElement.focus(), { injector: this.injector });
    } else {
      this.internalSearch.set('');
    }
  }

  protected toggleLevelFilter(level: LogLevel): void {
    this.internalLevelFilter.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(level)) {
        newSet.delete(level);
      } else {
        newSet.add(level);
      }
      return newSet;
    });
  }

  protected onLineClick(line: LogLine): void {
    this.lineClick.emit(line);
  }

  /**
   * Enter/Space activate an interactive line (see `clickableLines`). Like a
   * native button, Enter fires on keydown and Space on keyup (keydown only
   * prevents the page scroll) — so a consumer that moves focus in its
   * `lineClick` handler doesn't get a stray Space keyup on the new target.
   */
  protected onLineKeydown(event: KeyboardEvent, line: LogLine): void {
    if (!this.clickableLines()) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.lineClick.emit(line);
    } else if (event.key === ' ') {
      event.preventDefault();
    }
  }

  protected onLineKeyup(event: KeyboardEvent, line: LogLine): void {
    if (this.clickableLines() && event.key === ' ') {
      event.preventDefault();
      this.lineClick.emit(line);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === '/' && !this.showSearch()) {
      event.preventDefault();
      this.toggleSearch();
    }
    if (event.key === 'g' && !event.shiftKey && !this.showSearch()) {
      this.leaveBottom();
      this.scrollContainer().nativeElement.scrollTo(0, 0);
    }
    if (event.key === 'G' && !this.showSearch()) {
      this.scrollToBottom();
    }
  }

  protected formatTimestamp(date?: Date): string {
    if (!date) return '';
    return date.toLocaleTimeString(this.lang(), { hourCycle: 'h23' });
  }

  /**
   * Render a line's text as HTML: ANSI SGR codes become `<span class="ansi-…">`
   * wrappers, everything else is escaped, and search matches are wrapped in
   * `<mark>`. Highlighting is applied per *text* segment — before the spans
   * are assembled — so a query can never match inside a tag or an entity
   * (`e` used to hit `class="ansi-red"`, `&` / `<` never matched at all).
   */
  protected renderLine(text: string): string {
    const query = this.effectiveSearch();
    const matcher = query
      ? new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
      : null;
    // Split the raw text on the query (capturing group → odd parts are the
    // matches), escape every part, wrap the matches.
    const renderText = (segment: string): string =>
      matcher
        ? segment
            .split(matcher)
            .map((part, i) =>
              i % 2 === 1
                ? `<mark class="lc-log-viewer__match">${this.escapeHtml(part)}</mark>`
                : this.escapeHtml(part),
            )
            .join('')
        : this.escapeHtml(segment);

    if (!this.ansiColors()) return renderText(text);

    let html = '';
    let openSpans = 0;
    let cursor = 0;
    // SGR sequences: ESC [ <params> m — params are `;`-separated (may be empty = reset).
    // eslint-disable-next-line no-control-regex -- matching the ESC byte is the point here
    const re = /\x1b\[([\d;]*)m/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      html += renderText(text.slice(cursor, m.index));
      cursor = m.index + m[0].length;
      for (const code of (m[1] || '0').split(';')) {
        if (code === '0' || code === '') {
          // Reset closes everything that is open.
          html += '</span>'.repeat(openSpans);
          openSpans = 0;
        } else if (ANSI_CLASSES[code]) {
          html += `<span class="${ANSI_CLASSES[code]}">`;
          openSpans++;
        }
        // Unrecognised codes are stripped.
      }
    }
    html += renderText(text.slice(cursor));
    return html + '</span>'.repeat(openSpans);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  protected getInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
