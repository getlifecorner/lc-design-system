import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';

/**
 * State of one month in `lc-month-grid` (since 3.61): `covered` (there is
 * data), `missing` (a gap), `before` (before tracking started) or `neutral` (no
 * statement about it, e.g. a future month).
 */
export type MonthGridState = 'covered' | 'missing' | 'before' | 'neutral';

/** One month of `lc-month-grid`: its state and an optional short detail shown under the month („2 Scheine“). */
export interface MonthGridMonth {
  state: MonthGridState;
  label?: string;
}

/** The words of the three marked states, in the cell names and the legend (`neutral` has none). */
export type MonthGridStateLabels = Record<Exclude<MonthGridState, 'neutral'>, string>;

/** Emitted by `monthClick`: the month (1 = January … 12 = December), the year and the month's state. */
export interface MonthGridClick {
  month: number;
  year: number;
  state: MonthGridState;
}

/** English state words of `lc-month-grid`; pass `stateLabels` for another language. */
export const DEFAULT_MONTH_GRID_LABELS: Readonly<MonthGridStateLabels> = {
  covered: 'covered',
  missing: 'missing',
  before: 'not tracked yet',
};

const STATES: readonly MonthGridState[] = ['covered', 'missing', 'before', 'neutral'];
const MARKED: readonly (keyof MonthGridStateLabels)[] = ['covered', 'missing', 'before'];

/**
 * The twelve months of one year at a glance (since 3.61), for example which
 * months have a document. Each month is a button; the state is a shape
 * and a word, not only a colour: covered a check on a success tile, missing an
 * exclamation mark on a warning tile, before a dash on a sunken tile, neutral a
 * quiet track tile. Since 4.0 today's month carries a ring.
 *
 * Layout: 6 columns in a narrow container (a phone: two rows), 12 from
 * 60rem container width (container queries, so it holds in prerendered HTML;
 * in rem, so 200 % text keeps 6 columns on a phone). Every cell is at least
 * 44 × 44 px.
 *
 * Accessibility: a named group (`ariaLabel`, default the year) with a list of
 * twelve buttons named by the visible short month, the year and the state
 * word („Feb. 2026, fehlt“), then the `label`. One Tab stop (January first,
 * then the month last focused); Arrow Left/Right move by one month (mirrored
 * in right-to-left), Arrow Up/Down by one row of the rendered columns, Home
 * and End go to January and December; there is no wrap past the ends. Enter
 * and Space click the month (`monthClick`). The month names follow `locale`.
 *
 * @example
 * ```html
 * <lc-month-grid
 *   [year]="2026"
 *   [months]="months"
 *   [stateLabels]="{ covered: 'vorhanden', missing: 'fehlt', before: 'vor dem ersten Schein' }"
 *   (monthClick)="openMonth($event)"
 * />
 * ```
 */
@Component({
  selector: 'lc-month-grid',
  standalone: true,
  templateUrl: './month-grid.component.html',
  styleUrl: './month-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lc-month-grid' },
})
export class MonthGridComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * The year the grid shows, in the cell names („Feb. 2026, fehlt“) and in
   * `monthClick`.
   */
  readonly year = input.required<number>();

  /**
   * The months, January first: up to twelve entries of `{ state, label? }`.
   * Missing entries (a shorter array) and unknown states render as `neutral`.
   * @default []
   */
  readonly months = input<readonly MonthGridMonth[]>([]);

  /**
   * The state words for the cell names and the legend, over the English
   * defaults (`DEFAULT_MONTH_GRID_LABELS`: covered, missing, not tracked
   * yet). German: `{ covered: 'vorhanden', missing: 'fehlt', before: 'vor
   * dem ersten Schein' }`. A blank word keeps the English one.
   * @default {}
   */
  readonly stateLabels = input<Partial<MonthGridStateLabels>>({});

  /**
   * The locale of the month names (`Intl.DateTimeFormat`, short stand-alone
   * names: „Mar“, „март“, „3月“; German „Jan.“, „März“, „Sept.“). Empty uses
   * the closest `lang` attribute, else English.
   * @default ''
   */
  readonly locale = input<string>('');

  /**
   * The accessible name of the group. Empty names it by the year.
   * @default ''
   */
  readonly ariaLabel = input<string>('');

  /**
   * Show the legend of the three marks under the grid.
   * @default true
   */
  readonly legend = input<boolean>(true);

  /**
   * The day whose month has the ring (since 4.0, like `today` of `lc-calendar`).
   * Unset is the day of the clock.
   * @default undefined
   */
  readonly today = input<Date | undefined>(undefined);

  /** A month was clicked (pointer, Enter or Space): its number (1–12), the year and its state. */
  readonly monthClick = output<MonthGridClick>();

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('cell');

  /** The month with the Tab stop (0 = January). */
  protected readonly current = signal(0);

  private readonly words = computed<MonthGridStateLabels>(() => {
    const given = this.stateLabels() ?? {};
    const words = { ...DEFAULT_MONTH_GRID_LABELS };
    for (const state of MARKED) {
      const word = given[state];
      if (typeof word === 'string' && word.trim() !== '') words[state] = word;
    }
    return words;
  });

  private readonly lang = computed(() => this.locale().trim() || closestLang(this.host.nativeElement) || 'en');

  /**
   * The short month names, stand-alone (a label, not part of a date): „март“,
   * „led“, „3月“, „març“. German takes its format form instead („Jan.“, „März“,
   * „Sept.“ as in the design), because its stand-alone abbreviations are cut
   * words („Mär“, „Sep“); the German format form is the nominative. The format
   * form elsewhere would be genitive (ru „мар.“, ca „de març“) or a bare number
   * (cs, fi, ja: „3“), so it is used for German only.
   */
  private readonly monthNames = computed(() => {
    const create = (options: Intl.DateTimeFormatOptions) => {
      try {
        return new Intl.DateTimeFormat(this.lang(), { ...options, timeZone: 'UTC' });
      } catch {
        return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
      }
    };
    const standAlone = create({ month: 'short' });
    const german = standAlone.resolvedOptions().locale.split('-')[0].toLowerCase() === 'de';
    const format = german ? create({ day: 'numeric', month: 'short' }) : null;
    return Array.from({ length: 12 }, (_, m) => {
      const date = new Date(Date.UTC(2000, m, 15));
      return (format && format.formatToParts(date).find((part) => part.type === 'month')?.value) || standAlone.format(date);
    });
  });

  /** The twelve cells: month name, state, the hidden rest of the name, and the label. */
  protected readonly cells = computed(() => {
    const names = this.monthNames();
    const words = this.words();
    const months = this.months() ?? [];
    const year = this.year();
    const now = this.today() ?? new Date();
    return names.map((name, i) => {
      const entry = months[i];
      const state: MonthGridState = entry && STATES.includes(entry.state) ? entry.state : 'neutral';
      const word = state === 'neutral' ? '' : `, ${words[state]}`;
      const label = typeof entry?.label === 'string' ? entry.label.trim() : '';
      // Since 4.0: the month of today is marked (in the year shown).
      const current = now.getFullYear() === year && now.getMonth() === i;
      return { month: i + 1, name, state, rest: ` ${year}${word}`, label, current };
    });
  });

  protected readonly groupLabel = computed(() => this.ariaLabel().trim() || String(this.year()));

  protected readonly legendItems = computed(() => {
    const words = this.words();
    return MARKED.map((state) => ({ state, word: words[state] }));
  });

  protected onClick(index: number): void {
    this.current.set(index);
    const cell = this.cells()[index];
    this.monthClick.emit({ month: cell.month, year: this.year(), state: cell.state });
  }

  protected onFocus(index: number): void {
    this.current.set(index);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = index + (this.isRtl() ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = index + (this.isRtl() ? 1 : -1);
        break;
      case 'ArrowDown':
        next = index + this.columns();
        break;
      case 'ArrowUp':
        next = index - this.columns();
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = 11;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next < 0 || next > 11) return;
    this.current.set(next);
    this.buttons()[next]?.nativeElement.focus();
  }

  private isRtl(): boolean {
    const el = this.host.nativeElement;
    const dir = typeof getComputedStyle === 'function' ? getComputedStyle(el).direction : '';
    return dir === 'rtl' || el.closest('[dir]')?.getAttribute('dir') === 'rtl';
  }

  /** The rendered column count (6 or 12), read from the list's grid. */
  private columns(): number {
    const list = this.host.nativeElement.querySelector('.lc-month-grid__list');
    const template = list && typeof getComputedStyle === 'function' ? getComputedStyle(list).gridTemplateColumns : '';
    const count = template.trim() ? template.trim().split(/\s+/).length : 0;
    return count === 6 || count === 12 ? count : 6;
  }
}
