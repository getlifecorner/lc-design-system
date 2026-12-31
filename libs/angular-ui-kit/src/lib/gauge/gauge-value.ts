import { evenFigures, labelWidth, SEMIBOLD_FIGURES } from '@lifecorner/angular-ui-kit/internal/chart';

/** What {@link placeGaugeValue} reads, in units of the drawing; heights count from the centre of the arc, down. */
export interface GaugeValueRoom {
  /** The font of a value that fits, and the baseline it stands on. */
  fontPx: number;
  baseline: number;
  /** How much smaller each step of the font is, and where the steps end. */
  step: number;
  least: number;
  /** Half the width of the drawing, and the radius inside the arc. */
  middle: number;
  inner: number;
  /** The baseline of the scale's ends, and the texts that a value on its own baseline must keep clear of. */
  scaleBaseline: number;
  ends: readonly string[];
}

/** Where the value stands, and its font in px. */
export interface GaugeValuePlace {
  fontPx: number;
  baseline: number;
}

/** The scale's ends are drawn at most this large. */
const SCALE_PX = 10;

/** The line of a scale's end reaches this far over its baseline, and the line of the value this share of its font below it. */
const SCALE_RISE = 11;
const VALUE_DESCENT = 0.25;

/** Figures are 0.73 of their font high. */
const FIGURE_HEIGHT = 0.73;

/** The least gap in px between the value and the arc. */
const ARC_GAP = 2;

/** Down to this share of its font a value stays on its baseline; one that needs less moves up. */
const LEAST_SHARE = 0.75;

/** The text for the width estimate: even figures, and small signs, which the table counts as a letter, as an "r" (0.4 em). */
const measured = (text: string): string => evenFigures(text).replace(/[°²³]/g, 'r');

/**
 * The font and the baseline of the value in the middle of a gauge (since 4.3). A value that has room
 * between the ends of the scale keeps both. A wider one takes a smaller font, in steps; one that would
 * have to lose more than a quarter of it stands above the ends of the scale instead, inside the arc.
 * Pure, with estimated widths, so the prerendered drawing is the same.
 */
export function placeGaugeValue(text: string, room: GaugeValueRoom): GaugeValuePlace {
  const { fontPx, baseline, step, least, middle, inner, scaleBaseline } = room;
  const half = (px: number) => (labelWidth(measured(text), px) * SEMIBOLD_FIGURES) / 2;
  const clear = Math.min(inner, ...room.ends.map((end) => middle - labelWidth(measured(end), SCALE_PX)));

  for (let px = fontPx; px >= fontPx * LEAST_SHARE; px -= step) {
    if (half(px) <= clear) return { fontPx: px, baseline };
  }

  const above = (px: number) => scaleBaseline - SCALE_RISE - VALUE_DESCENT * px;
  let px = fontPx - step;
  while (px > least && Math.hypot(half(px), above(px) - FIGURE_HEIGHT * px) > inner - ARC_GAP) px -= step;
  return { fontPx: px, baseline: above(px) };
}
