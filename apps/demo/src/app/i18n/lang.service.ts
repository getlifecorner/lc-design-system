import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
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

  /** The accessible name of a percent gauge ("Budget used: 61% of 100%"). */
  gaugeName(label: string, value: number): string {
    return this.kit().gauge.name.replace('{label}', label).replace('{value}', `${value}%`).replace('{max}', '100%');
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
