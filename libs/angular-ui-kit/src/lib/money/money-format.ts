/**
 * How the sign of an amount shows, as `Intl.NumberFormat`'s `signDisplay`:
 * - `auto`: negative amounts only (−42,17 €)
 * - `always`: plus and minus, also on zero (+0,00 €)
 * - `exceptZero`: plus and minus, no sign on zero
 * - `never`: no sign
 */
export type MoneySignDisplay = 'auto' | 'always' | 'exceptZero' | 'never';

/**
 * How many digits an amount shows (3.53):
 * - `minor`: the currency's minor units (42,17 €)
 * - `whole`: whole units, rounded half away from zero (42 €)
 */
export type MoneyPrecision = 'minor' | 'whole';

/** Options of {@link formatMoney}. */
export interface MoneyFormatOptions {
  /** BCP 47 locale. An invalid one falls back to `en-US`. @default 'en-US' */
  locale?: string;
  /** As `Intl.NumberFormat`'s `signDisplay`. @default 'auto' */
  signDisplay?: MoneySignDisplay;
  /** Spoken word for the minus sign. @default 'minus' */
  minusLabel?: string;
  /** Spoken word for the plus sign. @default 'plus' */
  plusLabel?: string;
  /**
   * Whether the visible `text` shows the currency symbol (or code). `false`
   * leaves out the symbol and the space that belongs to it („−42,17“), for a
   * column or title that already names the unit („Kosten in €“). Digits,
   * grouping, sign and minor units stay. The `spoken` text still names the
   * currency.
   * @default true
   */
  showCurrency?: boolean;
  /**
   * `whole` shows whole units (3.53, finance-intelligence designsprache-2
   * row 1): rounded half away from zero on the exact minor-unit integer,
   * never through a float („522.530 €“ for 52253040 cents, „−1 €“ for −50);
   * an amount that rounds to zero shows „0 €“ without a sign under `auto`.
   * `spoken` matches („522.530 Euro“). Currencies with 0 minor units (JPY)
   * are unchanged; ranges use it for both amounts.
   * @default 'minor'
   */
  precision?: MoneyPrecision;
}

/** Options of {@link formatMoneyRange}: those of {@link formatMoney}, for both amounts, and the joining word. */
export interface MoneyRangeFormatOptions extends MoneyFormatOptions {
  /**
   * Word between the two amounts, in `text` and in `spoken`. Empty: from
   * `locale`, „bis“ for German (`de`), "to" for every other locale.
   * @default ''
   */
  separatorLabel?: string;
}

/** A formatted amount: the visible text and the words a screen reader speaks. */
export interface MoneyText {
  /**
   * Visible text, e.g. „−42,17 €“ (U+2212 minus, U+00A0 from `Intl`), or
   * „−42,17“ with `showCurrency: false`.
   */
  text: string;
  /** Spoken text, e.g. „minus 42,17 Euro“. */
  spoken: string;
}

/**
 * Minor-unit exponents per ISO 4217 that are not 2. Not `Intl`'s digits:
 * CLDR gives 0 for HUF, IDR, RSD and IQD, which ISO 4217 does not.
 */
const MINOR_UNITS: Readonly<Record<string, number>> = {
  BIF: 0, CLP: 0, DJF: 0, GNF: 0, ISK: 0, JPY: 0, KMF: 0, KRW: 0, PYG: 0,
  RWF: 0, UGX: 0, UYI: 0, VND: 0, VUV: 0, XAF: 0, XOF: 0, XPF: 0,
  BHD: 3, IQD: 3, JOD: 3, KWD: 3, LYD: 3, OMR: 3, TND: 3,
  CLF: 4, UYW: 4,
};

/** The ISO 4217 minor-unit exponent of `currency` (2 unless listed). */
export function moneyMinorUnits(currency: string): number {
  return MINOR_UNITS[currency.toUpperCase()] ?? 2;
}

/** Primary language subtags written right to left (a fixed list: the same on server and browser). */
const RTL_LANGUAGES = new Set(['ar', 'ckb', 'dv', 'fa', 'he', 'iw', 'ks', 'ps', 'sd', 'ug', 'ur', 'yi']);

/** Text direction of an amount formatted for `locale`. */
export function moneyDirection(locale: string): 'ltr' | 'rtl' {
  return RTL_LANGUAGES.has(locale.split(/[-_]/)[0].toLowerCase()) ? 'rtl' : 'ltr';
}

/** The exact decimal string of an integer amount in minor units: 4217, 2 → "42.17". */
function decimalString(amountMinor: number, digits: number): string {
  const abs = String(Math.abs(amountMinor)).padStart(digits + 1, '0');
  const value = digits === 0 ? abs : `${abs.slice(0, -digits)}.${abs.slice(-digits)}`;
  return amountMinor < 0 ? `-${value}` : value; // −0 has no sign
}

/**
 * An integer amount in minor units rounded to whole units, half away from
 * zero, in exact integer arithmetic (3.53): 5025, 2 → 50; 5050, 2 → 51;
 * −50, 2 → −1; −40, 2 → 0 (no negative zero).
 */
function wholeUnits(amountMinor: number, digits: number): number {
  const unit = 10 ** digits;
  const abs = Math.abs(amountMinor);
  const rest = abs % unit; // exact for safe integers
  const whole = (abs - rest) / unit + (rest * 2 >= unit ? 1 : 0);
  return amountMinor < 0 && whole !== 0 ? -whole : whole;
}

/** `Intl.NumberFormat` for `locale`, or for `en-US` when the locale is invalid. */
function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    return new Intl.NumberFormat('en-US', options);
  }
}

/**
 * The parts without the currency: drops the `currency` part and the whitespace
 * of the literals right next to it (U+0020, U+00A0, U+202F, U+2009), keeping
 * bidi marks. Never trims the whole string: fr-FR groups with U+202F.
 */
function withoutCurrency(parts: Intl.NumberFormatPart[]): Intl.NumberFormatPart[] {
  const at = parts.findIndex((p) => p.type === 'currency');
  if (at < 0) return parts;
  return parts
    .map((p, i) => (p.type === 'literal' && Math.abs(i - at) === 1 ? { ...p, value: p.value.replace(/\s/g, '') } : p))
    .filter((p, i) => i !== at && p.value !== '');
}

/**
 * Formats an amount of money given in integer minor units (cents, yen, fils)
 * exactly, never through a float: the decimal string goes into `Intl`.
 * Returns `null` for an amount that is not a safe integer or a currency that
 * is not a three-letter code. This is the formatter of `lc-money`, for table
 * `formatter`s and texts. `showCurrency: false` leaves the symbol and its
 * space out of `text` (a column headed „Kosten in €“); `spoken` keeps it.
 *
 * @example
 * ```ts
 * formatMoney(-4217, 'EUR', { locale: 'de-DE' });
 * // { text: '−42,17 €', spoken: 'minus 42,17 Euro' }
 * formatMoney(-4217, 'EUR', { locale: 'de-DE', showCurrency: false });
 * // { text: '−42,17', spoken: 'minus 42,17 Euro' }
 * formatMoney(52253040, 'EUR', { locale: 'de-DE', precision: 'whole' });
 * // { text: '522.530 €', spoken: '522.530 Euro' }
 * ```
 */
export function formatMoney(amountMinor: number, currency: string, options: MoneyFormatOptions = {}): MoneyText | null {
  if (!Number.isSafeInteger(amountMinor) || !/^[A-Za-z]{3}$/.test(currency ?? '')) return null;
  const { locale = 'en-US', signDisplay = 'auto', minusLabel = 'minus', plusLabel = 'plus', showCurrency = true, precision = 'minor' } = options;
  const minor = moneyMinorUnits(currency);
  // 3.53: `whole` formats the rounded whole units with no fraction digits.
  const whole = precision === 'whole' && minor > 0;
  const digits = whole ? 0 : minor;
  const value = decimalString(whole ? wholeUnits(amountMinor, minor) : amountMinor, digits) as unknown as number; // exact decimal string (Intl.NumberFormat v3)
  const base: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currency.toUpperCase(),
    signDisplay,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  };
  let visible: Intl.NumberFormatPart[];
  let named: Intl.NumberFormatPart[];
  try {
    visible = numberFormat(locale || 'en-US', base).formatToParts(value);
    named = numberFormat(locale || 'en-US', { ...base, currencyDisplay: 'name' }).formatToParts(value);
  } catch {
    return null;
  }
  if (showCurrency === false) visible = withoutCurrency(visible);
  const text = visible.map((p) => (p.type === 'minusSign' ? p.value.replace(/-/g, '−') : p.value)).join('');
  const spoken = named
    .map((p) => (p.type === 'minusSign' ? `${minusLabel} ` : p.type === 'plusSign' ? `${plusLabel} ` : p.value))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  return { text, spoken };
}

/** U+00A0: glues the joining word of a range to the second amount. */
export const MONEY_RANGE_GLUE = String.fromCharCode(0xa0);

/** The word between the amounts of a range: „bis“ for a German locale (`de`), "to" otherwise. */
export function moneyRangeSeparator(locale: string): string {
  return locale.split(/[-_]/)[0].toLowerCase() === 'de' ? 'bis' : 'to';
}

/** Both amounts of a range and the joining word; `null` if either amount fails {@link formatMoney}. */
export function moneyRangeParts(
  fromMinor: number,
  toMinor: number,
  currency: string,
  options: MoneyRangeFormatOptions = {},
): { from: MoneyText; to: MoneyText; word: string } | null {
  const { separatorLabel = '', ...single } = options;
  const from = formatMoney(fromMinor, currency, single);
  const to = formatMoney(toMinor, currency, single);
  if (!from || !to) return null;
  return { from, to, word: separatorLabel || moneyRangeSeparator(single.locale || 'en-US') };
}

/**
 * Formats a range of two amounts in minor units with the same currency and
 * options („9,99 € bis 12,99 €“), for table `formatter`s and texts. The
 * joining word is glued to the second amount with a no-break space (U+00A0),
 * so a line breaks only before it. The amounts are kept as given (no
 * sorting; equal amounts give a range). Returns `null` if either amount fails
 * {@link formatMoney}. `lc-money` shows the same with `rangeToMinor`.
 *
 * @example
 * ```ts
 * formatMoneyRange(999, 1299, 'EUR', { locale: 'de-DE' });
 * // { text: '9,99 € bis 12,99 €', spoken: '9,99 Euro bis 12,99 Euro' }
 * formatMoneyRange(999, 1299, 'EUR', { locale: 'en-US' });
 * // { text: '€9.99 to €12.99', spoken: '9.99 euros to 12.99 euros' }
 * ```
 */
export function formatMoneyRange(
  fromMinor: number,
  toMinor: number,
  currency: string,
  options: MoneyRangeFormatOptions = {},
): MoneyText | null {
  const parts = moneyRangeParts(fromMinor, toMinor, currency, options);
  if (!parts) return null;
  const { from, to, word } = parts;
  return { text: `${from.text} ${word}${MONEY_RANGE_GLUE}${to.text}`, spoken: `${from.spoken} ${word} ${to.spoken}` };
}
