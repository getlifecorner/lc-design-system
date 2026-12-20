/**
 * Category labels of `lc-waterfall-chart` that are wider than their bar's room
 * (since 3.47): wrapped onto a second line or cut with „…“. Pure, so it runs
 * the same in prerendering (with the width estimate below) and in the browser
 * (with the measured widths).
 *
 * @internal
 */
import { estimateTextWidth, SOFT_HYPHEN } from '@lifecorner/angular-ui-kit/internal/chart';

/** U+00AD: a soft hyphen, a break point drawn as „-“ when used (shared since 3.63). */
export { SOFT_HYPHEN };

/** The ellipsis that ends a cut line. */
const ELLIPSIS = String.fromCharCode(0x2026);

/** Plot paddings of the chart (left 50 by default, right 10): the labels share `width − left − 10`. */
const PLOT_PAD_LEFT = 50;
const PLOT_PAD_RIGHT = 10;

/** Room kept clear between two neighbouring labels, and at the chart's edge (half of it). */
const LABEL_GAP = 4;

/** The label font size in px when nothing is measured (0.6875rem at 16 px). */
export const WATERFALL_LABEL_FONT_PX = 11;

/** The estimated width of `text` in px at `fontPx` (no DOM: prerendering, jsdom, first render). */
export function estimateLabelWidth(text: string, fontPx = WATERFALL_LABEL_FONT_PX): number {
  // The 067 em table moved to `internal/chart` (since 3.63), shared with the axis bands.
  return estimateTextWidth(text, fontPx);
}

/** The label without soft hyphens: what is drawn on one line, read and shown as `<title>`. */
export function plainLabel(label: string): string {
  return label.split(SOFT_HYPHEN).join('');
}

/** One label's lines; `cut`: the last line ends in „…“ and the label needs a `<title>`. */
export interface WaterfallLabelLines {
  lines: string[];
  cut: boolean;
}

/**
 * Lays out the category labels of a chart `width` px wide (one label per bar,
 * in order). A label keeps one line when it fits its room: twice the smaller
 * distance to its neighbours' text (each counted at most at the slot's width)
 * minus the gap, at least its slot minus the gap. Otherwise it breaks after a
 * space (dropped), after a „-“, or at a soft hyphen (drawn as „-“): the longest
 * first line that fits and whose rest fits; else the longest first line that
 * fits, with the rest cut; no first line fits → one cut line. A cut keeps at
 * least one character before „…“. `padLeft` is the plot's start band
 * (since 3.63: it follows the widest value tick; 50 when they fit).
 */
export function layoutWaterfallLabels(
  labels: readonly string[],
  width: number,
  measure: (text: string) => number,
  padLeft = PLOT_PAD_LEFT,
): WaterfallLabelLines[] {
  const n = labels.length;
  if (!n) return [];
  const slot = (width - padLeft - PLOT_PAD_RIGHT) / n;
  const avail = slot - LABEL_GAP;
  const plain = labels.map(plainLabel);
  const widths = plain.map((text) => measure(text));
  const capped = widths.map((w) => Math.min(w, avail));
  const centre = (i: number) => padLeft + slot * (i + 0.5);
  const room = widths.map((_, i) => {
    const left = i === 0 ? centre(0) - LABEL_GAP / 2 : slot - capped[i - 1] / 2 - LABEL_GAP;
    const right = i === n - 1 ? width - LABEL_GAP / 2 - centre(i) : slot - capped[i + 1] / 2 - LABEL_GAP;
    return Math.max(avail, 2 * Math.min(left, right));
  });

  const cut = (text: string, max: number): [string, boolean] => {
    if (measure(text) <= max) return [text, false];
    let kept = text;
    while (kept.length > 1 && measure(kept.trimEnd() + ELLIPSIS) > max) kept = kept.slice(0, -1);
    return [kept.trimEnd() + ELLIPSIS, true];
  };

  return labels.map((raw, i) => {
    const max = room[i];
    if (widths[i] <= max) return { lines: [plain[i]], cut: false };
    const options: [string, string][] = [];
    for (let k = 1; k < raw.length; k++) {
      if (raw[k] === ' ') options.push([plainLabel(raw.slice(0, k)), plainLabel(raw.slice(k + 1))]);
      else if (raw[k] === SOFT_HYPHEN) options.push([plainLabel(raw.slice(0, k)) + '-', plainLabel(raw.slice(k + 1))]);
      else if (raw[k - 1] === '-') options.push([plainLabel(raw.slice(0, k)), plainLabel(raw.slice(k))]);
    }
    const firstFits = options.filter(([first]) => measure(first) <= max);
    if (!firstFits.length) {
      const [line, isCut] = cut(plain[i], max);
      return { lines: [line], cut: isCut };
    }
    const bothFit = firstFits.filter(([, rest]) => measure(rest) <= max);
    const pool = bothFit.length ? bothFit : firstFits;
    const pick = pool.reduce((a, b) => (measure(b[0]) > measure(a[0]) ? b : a));
    const [second, isCut] = cut(pick[1], max);
    return { lines: [pick[0], second], cut: isCut };
  });
}
