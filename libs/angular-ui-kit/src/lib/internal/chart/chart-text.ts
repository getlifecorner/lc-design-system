/**
 * Text widths for the chart family (since 3.63): a width estimate of the kit
 * font stack and the axis bands that follow the formatted tick labels. Pure (no
 * DOM), so the server-rendered SVG already has the band the browser keeps; only
 * the tick font size is read in the browser ({@link readSvgTextFontPx}), so 200
 * % text widens the band.
 *
 * Every chart used to keep a constant start band (40 px; waterfall 50,
 * scatter 48): a formatted tick wider than about 34 px („3 Mio. Tokens“) ran
 * out of the chart box. The band now grows with the widest tick and the plot
 * shrinks instead; a tick that fits keeps the old band exactly.
 */

/** U+00AD: a soft hyphen, a break point drawn as „-“ when used (width 0 on one line). */
export const SOFT_HYPHEN = String.fromCharCode(0xad);

/** The tick label font size in px when nothing is measured (0.625rem at 16 px). */
export const CHART_TICK_FONT_PX = 10;

/** Gap between a start-band tick label (`text-anchor="end"` at `plot.x − 6`) and the plot. */
export const CHART_TICK_GAP = 6;

/**
 * Safety factor over the estimate: the real ink measured headless is
 * 1.009–1.022 × the table, so the band never ends smaller than the drawn label.
 */
const SAFETY = 1.04;

/**
 * Advance widths in em of the kit font stack (headless Chromium on macOS,
 * SF Pro, weight 400; the widest of SF, Helvetica and Arial, so the estimate
 * is at least the real width on Windows and Android), since 3.63 also with
 * U+00A0 and U+202F (as a space) and U+2212 (as „+“).
 */
const CHAR_EM: Readonly<Record<string, number>> = {
  '0': 0.636, '1': 0.47, '2': 0.609, '3': 0.633, '4': 0.649, '5': 0.624, '6': 0.643, '7': 0.594, '8': 0.645, '9': 0.643,
  a: 0.558, b: 0.62, c: 0.565, d: 0.62, e: 0.577, f: 0.368, g: 0.615, h: 0.594, i: 0.253, j: 0.252, k: 0.549, l: 0.259,
  m: 0.876, n: 0.589, o: 0.597, p: 0.616, q: 0.615, r: 0.396, s: 0.52, t: 0.369, u: 0.589, v: 0.548, w: 0.78, x: 0.53,
  y: 0.549, z: 0.545,
  A: 0.68, B: 0.663, C: 0.722, D: 0.732, E: 0.602, F: 0.578, G: 0.752, H: 0.748, I: 0.273, J: 0.544, K: 0.665, L: 0.574,
  M: 0.88, N: 0.748, O: 0.777, P: 0.641, Q: 0.777, R: 0.659, S: 0.643, T: 0.64, U: 0.743, V: 0.68, W: 0.974, X: 0.685,
  Y: 0.661, Z: 0.668,
  'ä': 0.558, 'ö': 0.597, 'ü': 0.589, 'ß': 0.628, 'Ä': 0.68, 'Ö': 0.777, 'Ü': 0.743,
  ' ': 0.282, '.': 0.303, ',': 0.303, ':': 0.303, ';': 0.303, '-': 0.478, '–': 0.589, '(': 0.388, ')': 0.388,
  '/': 0.311, '&': 0.717, '+': 0.636, '%': 0.931, '€': 0.636, '…': 0.811,
  [String.fromCharCode(0xa0)]: 0.282,
  [String.fromCharCode(0x202f)]: 0.282,
  [String.fromCharCode(0x2212)]: 0.636,
};

/** Width of `ch` in em: the table, 1 em from U+2E80 (CJK), 0 for U+00AD, else 0.7 em. */
function charEm(ch: string): number {
  if (ch === SOFT_HYPHEN) return 0;
  const known = CHAR_EM[ch];
  if (known !== undefined) return known;
  return (ch.codePointAt(0) ?? 0) >= 0x2e80 ? 1 : 0.7;
}

/** The estimated width of `text` in px at `fontPx` (no DOM: prerendering, jsdom, first render). */
export function estimateTextWidth(text: string, fontPx: number): number {
  let em = 0;
  for (const ch of text) em += charEm(ch);
  return em * fontPx;
}

/**
 * The start band of an axis whose tick labels end `CHART_TICK_GAP` before the
 * plot (`text-anchor="end"`): `max(min, ceil(1.04 × widest estimate) + 6)`.
 * Empty labels count 0, so no ticks (no data, `showGrid=false`) give `min`.
 */
export function tickBandStart(labels: readonly string[], min: number, fontPx = CHART_TICK_FONT_PX): number {
  let widest = 0;
  for (const label of labels) widest = Math.max(widest, estimateTextWidth(label.trim(), fontPx));
  if (!widest) return min;
  return Math.max(min, Math.ceil(SAFETY * widest) + CHART_TICK_GAP);
}

/** A value for the width estimate (since 4.2): with figures of one width a 1 is as wide as a 0. */
export const evenFigures = (text: string): string => text.replace(/1/g, '0');

/**
 * The band at an end of an axis whose tick label is centred on the plot's
 * edge (`text-anchor="middle"`): `max(min, ceil(1.04 × estimate / 2))`.
 * No label or an empty one gives `min`.
 */
export function tickBandEnd(label: string | undefined, min: number, fontPx = CHART_TICK_FONT_PX): number {
  const width = label ? estimateTextWidth(label.trim(), fontPx) : 0;
  if (!width) return min;
  return Math.max(min, Math.ceil((SAFETY * width) / 2));
}

/**
 * `text` as long as it fits into `width` px, else its longest start that does,
 * with an ellipsis (since 4.0). For a label of one line in an SVG, where CSS can't
 * shorten it; the full text belongs into the accessible name.
 */
export function shortenToWidth(text: string, width: number, fontPx: number): string {
  const fits = (candidate: string) => SAFETY * estimateTextWidth(candidate, fontPx) <= width;
  if (fits(text)) return text;
  const chars = Array.from(text);
  let end = chars.length - 1;
  while (end > 0 && !fits(chars.slice(0, end).join('').trimEnd() + '…')) end--;
  return chars.slice(0, end).join('').trimEnd() + '…';
}

/** The least gap in px between two neighbouring category labels that still read apart. */
export const CHART_LABEL_GAP = 4;

/**
 * Thinning of the labels centred under equal slots (since 3.65): the smallest
 * `n` for which the labels 0, n, 2n, … stay at least `gap` px apart, 1 when
 * all of them do. An empty label takes no room. A constant step, so the reader
 * can fill in the ones between.
 */
export function labelStep(labels: readonly string[], slot: number, fontPx: number, gap = CHART_LABEL_GAP): number {
  const widths = labels.map((label) => labelWidth(label, fontPx));
  let step = 1;
  while (step < labels.length && !labelsApart(widths, slot, step, gap)) step++;
  return step;
}

/** A label as the browser draws it: untyped data may hold a year as a number, or no name at all. */
export const labelText = (label: string | null | undefined): string => `${label ?? ''}`;

/** The room in px that `label` needs on one line: the estimate with its safety factor, 0 for an empty label. */
export function labelWidth(label: string, fontPx: number): number {
  return SAFETY * estimateTextWidth(label.trim(), fontPx);
}

/** The size of a value over a column (0.8125rem) per px of the tick labels. */
export const VALUE_SIZE_PER_TICK_FONT = 1.3;

/** The same with the room that semibold figures take more than the estimate's: the size to measure a value with. */
export const VALUE_PER_TICK_FONT = 1.38;

/**
 * The width in px that a value over a column is drawn in, by its {@link evenFigures} (since 4.3.1): semibold
 * ones take up to 3 % more than the table. `valuePx` is `VALUE_PER_TICK_FONT` × the tick font.
 */
export function figuresWidth(value: string, valuePx: number): number {
  return 1.03 * estimateTextWidth(evenFigures(value.trim()), (valuePx * VALUE_SIZE_PER_TICK_FONT) / VALUE_PER_TICK_FONT);
}

/**
 * The room in px that a value over a column gets (since 4.3.1): its {@link labelWidth}, or its {@link figuresWidth}
 * where it has many ones. The estimate takes a 1 for narrower, so "1,110" ended under the column beside it.
 */
export function valueWidth(value: string, valuePx: number): number {
  return Math.max(labelWidth(value, valuePx), figuresWidth(value, valuePx));
}

/** From this size on regular text of the kit's font is at most 1.007 × the table wide, in Chromium, WebKit and Firefox. */
const TABLE_FITS_PX = 10.9;

/**
 * The width in px that `label` has as regular text (since 4.3.1), to tell whether two names touch.
 * {@link labelWidth} keeps a reserve of 4 % and would count names as touching that stand up to 3 px apart.
 */
export function drawnWidth(label: string, fontPx: number): number {
  return (fontPx < TABLE_FITS_PX ? SAFETY : 1.01) * estimateTextWidth(label.trim(), fontPx);
}

/**
 * Whether the labels 0, n, 2n, … (n = `step`), centred under slots of `slot` px, stand at least
 * `gap` px apart. With `keep` it is the row of steps that contains this label.
 */
export function labelsApart(widths: readonly number[], slot: number, step: number, gap: number, keep = 0): boolean {
  let last = -1;
  for (let i = keep % step; i < widths.length; i += step) {
    if (!widths[i]) continue;
    if (last >= 0 && (i - last) * slot - (widths[last] + widths[i]) / 2 < gap) return false;
    last = i;
  }
  return true;
}

/**
 * The texts of value ticks that stand side by side under a plot of `width` px
 * (since 4.0): where they would touch, only every second (third, …) keeps its
 * text, counted from zero, and the others are `''`; their grid lines stay.
 */
export function thinTickLabels(labels: readonly string[], ticks: readonly number[], width: number, fontPx: number): string[] {
  if (labels.length < 2) return [...labels];
  const step = labelStep(labels, width / (labels.length - 1), fontPx);
  const zero = Math.max(0, ticks.indexOf(0));
  return labels.map((label, i) => ((i - zero) % step === 0 ? label : ''));
}

/**
 * The computed font size in px of an SVG `<text>` with `className` inside
 * `host`'s first `<svg>` (a temporary probe that carries the SVG's
 * encapsulation attribute, so it gets the component's label font), or
 * `fallback` when it can't be read (no SVG, jsdom, `display: none`).
 * Browser only: call it after render.
 */
export function readSvgTextFontPx(host: HTMLElement, className: string, fallback = CHART_TICK_FONT_PX): number {
  const svg = host.querySelector('svg');
  if (!svg || typeof getComputedStyle !== 'function') return fallback;
  const probe = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'text');
  for (const attr of Array.from(svg.attributes)) {
    if (attr.name.startsWith('_ngcontent')) probe.setAttribute(attr.name, attr.value);
  }
  probe.setAttribute('class', className);
  svg.appendChild(probe);
  const px = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  return px > 0 ? px : fallback;
}
