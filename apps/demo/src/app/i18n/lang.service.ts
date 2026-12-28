import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { formatMoney } from '@lifecorner/angular-ui-kit/money';
import type { Lang, Text } from '../data/sample';
import { de } from './de';
import { en, type Dict } from './en';
import { kitDe, kitEn, type KitLabels } from './kit-labels';

const STORAGE_KEY = 'lc-demo-lang';

/**
 * The demo's language. Prerendered pages are English; `restore()` (after
 * hydration) applies `?lang=de`, then the stored choice. Switching changes the
 * texts, `<html lang>` and every kit `locale` without a reload.
 */
@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly document = inject(DOCUMENT);
  readonly lang = signal<Lang>('en');
  readonly t = computed<Dict>(() => (this.lang() === 'de' ? de : en));
  readonly locale = computed(() => this.t().locale);
  /** The kit's built-in texts in the current language. */
  readonly kit = computed<KitLabels>(() => (this.lang() === 'de' ? kitDe : kitEn));

  /** The text in the current language. */
  text(value: Text): string {
    return value[this.lang()];
  }

  /** "18 Dec", with the year when it isn't the sample's year 2026. */
  day(value: Date | string): string {
    const date = typeof value === 'string' ? new Date(`${value}T12:00:00`) : value;
    return this.format({ day: 'numeric', month: 'short', ...(date.getFullYear() === 2026 ? {} : { year: 'numeric' }) }, date);
  }

  /** "Wed, 18 Nov". */
  weekday(value: Date): string {
    return this.format({ weekday: 'short', day: 'numeric', month: 'short' }, value);
  }

  /** When something takes place: "Wed, 18 Nov · 10:00–11:30", or its days if it lasts for whole ones. */
  when({ start, end, allDay }: { start: Date; end: Date; allDay?: boolean }): string {
    return allDay ? this.days(start, end) : `${this.weekday(start)} · ${this.span(start, end)}`;
  }

  /** "Mon, 23 – Tue, 24 Nov", or the one day. */
  days(start: Date, end: Date): string {
    return new Intl.DateTimeFormat(this.locale(), { weekday: 'short', day: 'numeric', month: 'short' }).formatRange(start, end);
  }

  /** "9:00–10:30". */
  span(start: Date, end: Date): string {
    const time = (value: Date) => this.format({ hour: '2-digit', minute: '2-digit' }, value).replace(/^0/, '');
    return `${time(start)}–${time(end)}`;
  }

  /** "72%", in German "72 %" with a space that doesn't break. */
  percent(value: number): string {
    return new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);
  }

  /** An amount in cents as "€38,400.00", or without the cents as "€38,400". */
  money(minor: number, cents = true): string {
    const digits = cents ? 2 : 0;
    return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(minor / 100);
  }

  /** The amount in words, for the inputs that take a spoken text ("18,420 euros"). */
  spokenMoney(minor: number): string | undefined {
    return formatMoney(minor, 'EUR', { locale: this.locale(), precision: 'whole' })?.spoken;
  }

  private format(options: Intl.DateTimeFormatOptions, value: Date): string {
    return new Intl.DateTimeFormat(this.locale(), options).format(value);
  }

  /** Reads `?lang=` and then the stored language; call it after hydration. */
  restore(): void {
    const view = this.document.defaultView;
    if (!view) return;
    const query = new URLSearchParams(view.location.search).get('lang');
    let stored: string | null = null;
    try {
      stored = view.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    const wanted = query === 'de' || query === 'en' ? query : stored === 'de' || stored === 'en' ? stored : 'en';
    if (wanted !== this.lang()) this.set(wanted, false);
  }

  set(lang: Lang, persist = true): void {
    this.lang.set(lang);
    this.document.documentElement.lang = lang;
    if (!persist) return;
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
  }

  toggle(): void {
    this.set(this.lang() === 'en' ? 'de' : 'en');
  }
}
