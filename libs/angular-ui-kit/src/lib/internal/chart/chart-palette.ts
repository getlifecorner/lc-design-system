/**
 * Default categorical palette for the chart family: the area colours
 * `--lc-area-1 … --lc-area-6`, then `--lc-area-0` (grey, the context colour).
 *
 * Charts fall back to this list when a series or segment brings no `color` of
 * its own; per-item colours always win. The tone colours (`--lc-tone-*`) mean a
 * state and are never a series colour, and `--lc-mark` is the brand, not a series.
 *
 * Order: the six area colours pass the validator on white and on `#1c3f4f`
 * (adjacent ΔE ≥ 12 under protan/deutan); the grey is the seventh, and it sits
 * 4 ΔE from pink under deutan, so a seventh series also needs a label.
 */
export const CHART_PALETTE: readonly string[] = [
  'var(--lc-area-1)',
  'var(--lc-area-2)',
  'var(--lc-area-3)',
  'var(--lc-area-4)',
  'var(--lc-area-5)',
  'var(--lc-area-6)',
  'var(--lc-area-0)',
];

/** Palette colour for the series/segment at `index`, wrapping around. */
export function chartColor(index: number): string {
  return CHART_PALETTE[index % CHART_PALETTE.length];
}
