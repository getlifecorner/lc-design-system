/**
 * Text size of a chart with a fixed pixel width that is shrunk to its container
 * (since 3.65). The SVG scales as a whole, so its text would shrink with it:
 * 10 px at a scale of 0.656 is 6.6 px. The text scale grows the font size in
 * SVG units instead.
 */

/** The share of its designed size the text keeps: 9 px of 10. */
const MIN_TEXT_SHARE = 0.9;

/** The largest text scale; below a chart scale of 0.5625 the text shrinks again. */
const MAX_TEXT_SCALE = 1.6;

/**
 * The factor on font size and label room of a chart drawn `rendered` px wide:
 * `clamp(1, 0.9 / scale, 1.6)`, 1 from a scale of 0.9 and while nothing is
 * measured. `plot` is the part of the chart's width that does not grow with the text,
 * `labels` the part that does (at a text scale of 1): the scale then depends
 * on the result, `scale = rendered / (labels × result + plot)`, solved here.
 */
export function chartTextScale(rendered: number, plot: number, labels = 0): number {
  if (!(rendered > 0) || rendered >= MIN_TEXT_SHARE * (plot + labels)) return 1;
  const room = rendered - MIN_TEXT_SHARE * labels;
  return room > 0 ? Math.min((MIN_TEXT_SHARE * plot) / room, MAX_TEXT_SCALE) : MAX_TEXT_SCALE;
}

/**
 * Reports the rendered width of `host`'s first `<svg>` now and on every
 * change; returns the stop function. Browser only, and nothing happens without
 * `ResizeObserver` (jsdom).
 */
export function observeSvgWidth(host: HTMLElement, report: (width: number) => void): () => void {
  const svg = host.querySelector('svg');
  if (!svg || typeof ResizeObserver === 'undefined') return () => undefined;
  const observer = new ResizeObserver(([entry]) => report(entry.contentRect.width));
  observer.observe(svg);
  return () => observer.disconnect();
}
