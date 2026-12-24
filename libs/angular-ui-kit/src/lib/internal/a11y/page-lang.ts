import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, ElementRef, inject, Injectable, signal, type Signal } from '@angular/core';
import { closestLang } from './content-lang';

/**
 * Since 4.0: the language that dates, numbers and percentages are written in. An empty
 * `locale` of a component is the language of the page, so a page sets it once, with
 * `<html lang>`.
 */

/** The `lang` of `<html>`, live: one observer for the application, none on the server. */
@Injectable({ providedIn: 'root' })
class PageLang {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly current = signal(this.read());
  readonly lang = this.current.asReadonly();

  constructor() {
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => this.current.set(this.read()));
    observer.observe(this.root, { attributes: true, attributeFilter: ['lang'] });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  private read(): string {
    return this.root.getAttribute('lang') ?? '';
  }
}

/** `tag` when `Intl` takes it, else null: an empty one, or one like "de_DE". */
function validTag(tag: string | null | undefined): string | null {
  const value = tag?.trim();
  if (!value) return null;
  try {
    Intl.getCanonicalLocales(value);
    return value;
  } catch {
    return null;
  }
}

/**
 * The language a component writes in: its `locale` when one is set, else the closest `lang`
 * of the page, else English. A tag that `Intl` refuses counts as not set, so nothing
 * throws. A change of `<html lang>` while the page is open is followed. Call it in the
 * injection context of the component.
 */
export function injectLang(locale?: () => string | null | undefined): Signal<string> {
  const page = inject(PageLang).lang;
  const host: Element = inject(ElementRef).nativeElement;
  return computed(() => {
    const root = page();
    // Not in the page yet (while it is created): the language of the page.
    return validTag(locale?.()) ?? validTag(closestLang(host) ?? (host.isConnected ? '' : root)) ?? 'en';
  });
}

const PERCENT_FORMATS = new Map<string, Intl.NumberFormat>();

/** A whole percentage as `lang` writes it: "72%" in English, "72 %" with a no-break space in German. `NaN` is 0. */
export function percentText(percent: number, lang: string): string {
  let format = PERCENT_FORMATS.get(lang);
  if (!format) {
    format = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 0 });
    PERCENT_FORMATS.set(lang, format);
  }
  return format.format(Math.round(percent) / 100 || 0);
}
