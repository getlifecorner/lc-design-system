import { CHART_LABEL_GAP, labelsApart, labelText, labelWidth, shortenToWidth, SOFT_HYPHEN } from './chart-text';

/**
 * How far the line of names under a plot moves down per px that the tick labels grow
 * with the visitor's text size (since 4.1), so 8 px stay between the axis and their
 * capitals.
 */
export const CHART_NAME_DROP = 0.79;

/** The most that a side band takes for the half of a name, as a share of the chart: the plot keeps at least half. */
const MOST_BAND_SHARE = 0.25;

/** What {@link layoutPoints} reads. */
export interface PointChart {
  /** Width of the chart in px. */
  width: number;
  /** The name under each point, `''` for none. */
  names: readonly string[];
  namePx: number;
  /** The least side bands in px: the start band holds the ticks. */
  left: number;
  right: number;
}

export interface PointLayout {
  left: number;
  right: number;
  /** The names as they are drawn, with an ellipsis where the room ends. */
  names: string[];
  /** Every n-th name is drawn, counted from the first. */
  nameStep: number;
}

/**
 * The names under the points of a line or an area (since 4.1). The first point stands
 * on the start of the plot and the last one on its end, so each side band grows until
 * it holds the half of its name. Names that would come closer than `CHART_LABEL_GAP`
 * are drawn in steps; where even the two at the ends would, they share the room.
 */
export function layoutPoints(chart: PointChart): PointLayout {
  const { width, namePx } = chart;
  const names = chart.names.map(labelText);
  const last = names.length - 1;
  // One point stands in the middle of the plot, clear of both bands.
  if (last < 1) return { left: chart.left, right: chart.right, names, nameStep: 1 };

  const widths = names.map((name) => labelWidth(name, namePx));
  const most = width * MOST_BAND_SHARE;
  const left = Math.max(chart.left, Math.min(Math.ceil(widths[0] / 2), most));

  /** The end band in which the last name of the step ends inside the chart, and the room of one point then. */
  const layoutFor = (step: number) => {
    const drawn = Math.floor(last / step) * step;
    const share = drawn / last;
    const needs = Math.ceil((widths[drawn] / 2 - (1 - share) * (width - left)) / share);
    const right = Math.max(chart.right, Math.min(needs, most));
    const slot = (width - left - right) / last;
    return { right, slot, apart: labelsApart(widths, slot, step, CHART_LABEL_GAP) };
  };

  let nameStep = 1;
  let layout = layoutFor(1);
  while (!layout.apart && nameStep < last) layout = layoutFor(++nameStep);
  const { right, slot, apart } = layout;

  return {
    left,
    right,
    names: names.map((name, i) => {
      const centre = left + i * slot;
      const inside = 2 * Math.min(centre, width - centre) + 0.5;
      return shortenToWidth(name, apart ? inside : Math.min(inside, nameStep * slot - CHART_LABEL_GAP), namePx);
    }),
    nameStep,
  };
}

/** A name as an axis draws it. */
export interface AxisName {
  label: string;
  /** The whole name where the drawn one is cut, for the `<title>` of its text; else `''`. */
  title: string;
}

/**
 * The name `drawn` for the whole name (since 4.2), `null` where the cut has left no letter and
 * no digit of it: an ellipsis alone names nothing, so it isn't drawn.
 */
export function axisName(drawn: string, whole: string | null | undefined): AxisName | null {
  const label = labelText(drawn);
  if (label === labelText(whole)) return { label, title: '' };
  return /[\p{L}\p{N}]/u.test(label) ? { label, title: labelText(whole).split(SOFT_HYPHEN).join('') } : null;
}

/** What {@link placeGridNames} reads: columns of `slot` px, the first one from `start` on, in a chart that ends at `width`. */
export interface GridColumns {
  names: readonly string[];
  namePx: number;
  start: number;
  slot: number;
  width: number;
}

/**
 * The middle of every name over a grid that reaches to the end of its chart (since 4.1),
 * `null` for a name that is left out. No band can grow here, so a name at the edge moves
 * inside, as long as its middle stays over its own column. Names that would come closer
 * than `CHART_LABEL_GAP` are drawn in steps, counted from the first.
 */
export function placeGridNames({ names, namePx, start, slot, width }: GridColumns): (number | null)[] {
  const halves = names.map((name) => labelWidth(labelText(name), namePx) / 2);
  const placesFor = (step: number) =>
    halves.map((half, i) => {
      if (i % step) return null;
      const middle = start + (i + 0.5) * slot;
      const place = Math.max(half, Math.min(middle, width - half));
      return Math.abs(place - middle) <= slot / 2 ? place : null;
    });
  const apart = (places: readonly (number | null)[]) => {
    let end = -Infinity;
    return places.every((place, i) => {
      if (place === null || !halves[i]) return true;
      const free = place - halves[i] - end >= CHART_LABEL_GAP;
      end = place + halves[i];
      return free;
    });
  };
  let step = 1;
  let places = placesFor(step);
  while (step < names.length && !apart(places)) places = placesFor(++step);
  return places;
}

/** From the middle of a line (`dominant-baseline="central"`) up to the dots of an „Ä“ and down to the end of a „g“, in em. */
const LINE_RISE = 0.55;
const LINE_DROP = 0.57;

/** What {@link placeRowTexts} reads: the middle of every row, and the `top` and `bottom` that its text keeps to. */
export interface ChartRows {
  middles: readonly number[];
  fontPx: number;
  top: number;
  bottom: number;
  /** The row that keeps its text: the steps are counted from it, by default from the first. */
  keep?: number;
}

/**
 * The middle of the text beside every row (since 4.1), `null` for one that is left out. Where a
 * row is lower than a line, every n-th text is drawn; one at the edge of the chart moves inside.
 */
export function placeRowTexts({ middles, fontPx, top, bottom, keep = 0 }: ChartRows): (number | null)[] {
  const half = (top + bottom) / 2;
  const least = Math.min(top + LINE_RISE * fontPx, half);
  const most = Math.max(bottom - LINE_DROP * fontPx, half);
  const inside = middles.map((middle) => Math.max(least, Math.min(middle, most)));
  const apart = (places: readonly number[]) => places.every((place, i) => !i || place - places[i - 1] > (LINE_RISE + LINE_DROP) * fontPx - 0.5);
  const inStep = (i: number) => (i - keep) % step === 0;
  let step = 1;
  while (step < middles.length && !apart(inside.filter((_, i) => inStep(i)))) step++;
  return inside.map((place, i) => (inStep(i) ? place : null));
}
