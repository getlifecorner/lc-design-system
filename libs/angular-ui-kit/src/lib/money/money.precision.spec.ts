import { TestBed } from '@angular/core/testing';
import { MoneyComponent } from './money.component';
import { formatMoney, formatMoneyRange, type MoneyFormatOptions } from './money-format';

/**
 * 3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 1,
 * AC-23): `precision: 'whole'` on `formatMoney`, `formatMoneyRange` and
 * `lc-money`. Node runs the server's `Intl`.
 */
const MINUS = String.fromCharCode(0x2212);
const NBSP = String.fromCharCode(0xa0);
const de = (minor: number, options: MoneyFormatOptions = {}, currency = 'EUR') =>
  formatMoney(minor, currency, { locale: 'de-DE', precision: 'whole', ...options });

describe('formatMoney precision (3.53, request 074)', () => {
  it('whole: the design cases, text and spoken alike', () => {
    expect(de(52253040)).toEqual({ text: `522.530${NBSP}€`, spoken: '522.530 Euro' });
    expect(de(123747050)).toEqual({ text: `1.237.471${NBSP}€`, spoken: '1.237.471 Euro' });
    expect(de(-50)).toEqual({ text: `${MINUS}1${NBSP}€`, spoken: 'minus 1 Euro' });
    expect(de(-40)).toEqual({ text: `0${NBSP}€`, spoken: '0 Euro' });
  });

  it('rounds half away from zero on the exact integer', () => {
    const texts = [49, 50, 149, 150, -49, -51, -150, 9007199254740950, 9007199254740949].map((n) => de(n)?.text);
    expect(texts).toEqual([
      `0${NBSP}€`,
      `1${NBSP}€`,
      `1${NBSP}€`,
      `2${NBSP}€`,
      `0${NBSP}€`,
      `${MINUS}1${NBSP}€`,
      `${MINUS}2${NBSP}€`,
      `90.071.992.547.410${NBSP}€`,
      `90.071.992.547.409${NBSP}€`,
    ]);
  });

  it('keeps signDisplay and showCurrency', () => {
    expect(de(123747050, { signDisplay: 'always' })?.text).toBe(`+1.237.471${NBSP}€`);
    expect(de(123747050, { signDisplay: 'always' })?.spoken).toBe('plus 1.237.471 Euro');
    expect(de(-40, { signDisplay: 'exceptZero' })?.text).toBe(`0${NBSP}€`);
    expect(de(-4217, { showCurrency: false })).toEqual({ text: `${MINUS}42`, spoken: 'minus 42 Euro' });
  });

  it('currencies with 0 minor units are unchanged; 3-digit currencies round to whole units', () => {
    expect(de(4217, {}, 'JPY')).toEqual(formatMoney(4217, 'JPY', { locale: 'de-DE' }));
    expect(de(1234567, {}, 'KWD')?.text).toBe(`1.235${NBSP}KWD`);
    expect(de(1234499, {}, 'KWD')?.text).toBe(`1.234${NBSP}KWD`);
  });

  it("'minor' and no option give the same output as before", () => {
    for (const minor of [-4217, 0, 52253040]) {
      expect(formatMoney(minor, 'EUR', { locale: 'de-DE', precision: 'minor' })).toEqual(formatMoney(minor, 'EUR', { locale: 'de-DE' }));
    }
    expect(formatMoney(52253040, 'EUR', { locale: 'de-DE' })?.text).toBe(`522.530,40${NBSP}€`);
  });

  it('formatMoneyRange uses it for both amounts', () => {
    expect(formatMoneyRange(999, 1250, 'EUR', { locale: 'de-DE', precision: 'whole' })).toEqual({
      text: `10${NBSP}€ bis${NBSP}13${NBSP}€`,
      spoken: '10 Euro bis 13 Euro',
    });
  });
});

describe('lc-money precision (3.53, request 074)', () => {
  const render = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(MoneyComponent);
    for (const [name, value] of Object.entries({ currency: 'EUR', locale: 'de-DE', ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it("defaults to 'minor'", () => {
    const fixture = TestBed.createComponent(MoneyComponent);
    expect(fixture.componentInstance.precision()).toBe('minor');
  });

  it('whole: the visible amount and the spoken text', () => {
    const el = render({ amountMinor: 52253040, precision: 'whole' });
    expect(el.querySelector('.lc-money__amount')?.textContent).toBe(`522.530${NBSP}€`);
    expect(el.querySelector('.lc-money__spoken')?.textContent).toBe('522.530 Euro');
  });

  it('whole: a range rounds both amounts', () => {
    const el = render({ amountMinor: 999, rangeToMinor: 1250, precision: 'whole' });
    expect([...el.querySelectorAll('.lc-money__amount')].map((a) => a.textContent)).toEqual([`10${NBSP}€`, `13${NBSP}€`]);
    expect(el.querySelector('.lc-money__spoken')?.textContent).toBe('10 Euro bis 13 Euro');
  });

  it('without the input the DOM is as before', () => {
    const el = render({ amountMinor: 52253040 });
    expect(el.innerHTML.replace(/<!--[^]*?-->/g, '').replace(/\s_ng[\w-]+="[^"]*"/g, '')).toBe(
      '<span aria-hidden="true" class="lc-money__amount" dir="ltr">522.530,40&nbsp;€</span><span class="lc-money__spoken">522.530,40 Euro</span>',
    );
  });
});
