import { CHART_LABEL_GAP, labelsApart, labelText, labelWidth, shortenToWidth, VALUE_SIZE_PER_TICK_FONT, valueWidth } from './chart-text';

/** Category labels (0.6875rem) are 1.1 times as large as the tick labels (0.625rem). */
export const LABEL_PER_TICK_FONT = 1.1;

/** Semibold figures of one width take about 6 % more room than the estimate's. */
export const SEMIBOLD_FIGURES = 1.06;

/** The most room a side band takes for the category labels, as a share of the chart's width. */
export const MAX_LABEL_SHARE = 0.4;

/** The room that the values past the end of a column need, per px that the tick labels grow with enlarged text. */
export const VALUE_RISE = 1.26;

/** The height of a value's figures per px of the tick label's font: they are 0.73 of their size high. */
export const FIGURES_PER_TICK_FONT = VALUE_SIZE_PER_TICK_FONT * 0.73;

/** The gap in px between the end of a column and the baseline of the value over it. */
const VALUE_LIFT = 6;

/** The least gap in px between a value and the next one or a bar beside it: figures of one width need less than names. */
const VALUE_GAP = 1;

/** The least gap between an added value and one beside it at the same height, as a share of the font: a space, or the two read as one number. */
const VALUE_SPACE = 0.3;

/** The bands and the columns depend on each other; after four rounds they move by less than half a pixel. */
const ROUNDS = 4;

/** A name with fewer letters before its ellipsis can't be told from the next one. */
const LEAST_LETTERS = 3;

/** What {@link layoutColumns} reads. */
export interface ColumnChart {
  /** Width of the chart in px. */
  width: number;
  /** The name under each column, `''` for none. */
  names: readonly string[];
  /** The value over each column, `''` for none. */
  values: readonly string[];
  namePx: number;
  valuePx: number;
  /** The least side bands in px: the start band holds the ticks. */
  left: number;
  right: number;
  /** The most that a side band takes for a name, in px. */
  most: number;
  /**
   * Names that would come closer than `CHART_LABEL_GAP`: `'keep'` draws them all,
   * `'thin'` every n-th one, `'shorten'` cuts each to its column and thins them
   * only where that leaves fewer than three letters.
   */
  crowded: 'keep' | 'thin' | 'shorten';
  /** The column that keeps its name and its value: the steps are counted from it, by default from the first. */
  keep?: number;
}

export interface ColumnLayout {
  left: number;
  right: number;
  /** The names as they are drawn, with an ellipsis where the room ends. */
  names: string[];
  /** Every n-th name and every n-th value is drawn, counted from the first or from `keep`. */
  nameStep: number;
  valueStep: number;
}

/**
 * The names under and the values over the columns of one SVG (since 4.1). The side
 * bands grow until the first and the last drawn name end inside the chart. Values
 * that would run into each other are drawn in steps, and every named column keeps its
 * value as long as the names stand further apart than the values; {@link fillValues} adds
 * the others that have room (since 4.3.1).
 * Pure, so the prerendered HTML follows the same rules.
 */
export function layoutColumns(chart: ColumnChart): ColumnLayout {
  const { width, crowded } = chart;
  const names = chart.names.map(labelText);
  const count = names.length;
  const keep = Math.max(0, chart.keep ?? 0);
  if (!count) return { left: chart.left, right: chart.right, names: [], nameStep: 1, valueStep: 1 };

  const nameWidths = names.map((name) => labelWidth(name, chart.namePx));
  const valueWidths = chart.values.map((value) => valueWidth(value, chart.valuePx));
  const least = { left: chart.left, right: chart.right };
  const slotOf = (bands: { left: number; right: number }) => (width - bands.left - bands.right) / count;

  /** The bands in which the first and the last name of the step end inside the chart. */
  const bandsFor = (step: number) => {
    const first = Math.min(keep % step, count - 1);
    const last = count - 1 - ((count - 1 - first) % step);
    const share = (first + 0.5) / count;
    let { left, right } = least;
    for (let round = 0; round < ROUNDS; round++) {
      const room = width - left;
      const end = Math.ceil(room - ((room - nameWidths[last] / 2) * count) / (last + 0.5));
      right = Math.max(least.right, Math.min(end, chart.most, room / 2));
      const start = Math.ceil((nameWidths[first] / 2 - (width - right) * share) / (1 - share));
      left = Math.max(least.left, Math.min(start, chart.most));
    }
    return { left, right };
  };

  let drawn: readonly string[] = names;
  let nameStep = 1;
  let bands = bandsFor(1);
  if (crowded !== 'keep' && !labelsApart(nameWidths, slotOf(bands), 1, CHART_LABEL_GAP)) {
    const short = names.map((name) => shortenToWidth(name, slotOf(least) - CHART_LABEL_GAP, chart.namePx));
    if (crowded === 'shorten' && short.every((name, i) => name === names[i] || Array.from(name).length > LEAST_LETTERS)) {
      drawn = short;
      bands = least;
    } else {
      do {
        bands = bandsFor(++nameStep);
      } while (nameStep < count && !labelsApart(nameWidths, slotOf(bands), nameStep, CHART_LABEL_GAP, keep));
    }
  }

  const slot = slotOf(bands);
  const apart = (step: number) => labelsApart(valueWidths, slot, step, VALUE_GAP, keep);
  // Between two named columns as many values as stand apart, in even steps (since 4.3.1).
  let valueStep = 1;
  while (valueStep < nameStep && (nameStep % valueStep || !apart(valueStep))) valueStep++;
  while (valueStep < count && !apart(valueStep)) valueStep += nameStep;

  return {
    ...bands,
    // A name that has no room even so, at the edge of the chart, ends in an ellipsis.
    names: drawn.map((name, i) => {
      const centre = bands.left + (i + 0.5) * slot;
      return shortenToWidth(name, 2 * Math.min(centre, width - centre) + 0.5, chart.namePx);
    }),
    nameStep,
    valueStep,
  };
}

/**
 * The top band in which the value over every column stays inside the chart, at least `least`
 * (since 4.2). `shares`: where the columns with a value end, as shares of the plot; `floor`: the
 * height of the chart less the band under the plot; `tickPx`: the font of the tick labels. A
 * column that ends lower has room over it anyway, so a plot whose values fit keeps its numbers.
 */
export function topBand(shares: readonly number[], floor: number, tickPx: number, least: number): number {
  const needs = VALUE_LIFT + FIGURES_PER_TICK_FONT * tickPx;
  return shares.reduce((band, share) => (share > 0 ? Math.max(band, Math.ceil((needs - (1 - share) * floor) / share)) : band), least);
}

/** A value over its column, as {@link placeValues} reads it: its middle and the box of its figures, in px. */
export interface ColumnValue {
  middle: number;
  /** Half the width of the text. */
  half: number;
  top: number;
  bottom: number;
  /** Half the width of its bar: how far the value may move aside. */
  reach: number;
}

/** What a column paints: its bar, or its target. */
export interface ColumnShape {
  column: number;
  start: number;
  end: number;
  top: number;
  bottom: number;
}

/**
 * The middle of every value in a chart `width` px wide, `null` for one that is left out
 * (since 4.1). A value that is wider than its column reaches over the columns beside it,
 * and a higher bar or a target there is painted over it. Such a value moves aside until it
 * is clear of them, as long as its middle stays over its own bar; else it is left out.
 * `named` tells which columns have a name: their values are placed first, and one between
 * them never takes their room (since 4.3.1).
 */
export function placeValues(
  values: readonly (ColumnValue | null)[], shapes: readonly ColumnShape[], width: number, named: (column: number) => boolean = () => true
): (number | null)[] {
  const first = placeRow(values.map((value, i) => (named(i) ? value : null)), shapes, width);
  if (values.every((value, i) => !value || named(i))) return first;
  const placed = values.flatMap((value, column) => {
    const middle = first[column];
    return value && middle !== null ? [{ column, start: middle - value.half, end: middle + value.half, top: value.top, bottom: value.bottom }] : [];
  });
  const between = placeRow(values.map((value, i) => (named(i) ? null : value)), [...shapes, ...placed], width);
  return first.map((middle, i) => middle ?? between[i]);
}

/** {@link placeValues} for values of one rank, from the first to the last. */
function placeRow(values: readonly (ColumnValue | null)[], shapes: readonly ColumnShape[], width: number): (number | null)[] {
  let last = 0;
  return values.map((value, column) => {
    if (!value) return null;
    const { middle, half, top, bottom, reach } = value;
    const level = shapes.filter((shape) => shape.column !== column && shape.top < bottom && shape.bottom > top);
    const before = level.filter((shape) => shape.column < column).map((shape) => shape.end + VALUE_GAP);
    const after = level.filter((shape) => shape.column > column).map((shape) => shape.start - VALUE_GAP);
    const least = Math.max(last, ...before) + half;
    const place = Math.min(Math.max(middle, least), Math.min(width, ...after) - half);
    if (place < least || Math.abs(place - middle) > reach) return null;
    last = place + half + VALUE_GAP;
    return place;
  });
}

/** A value over its column, as {@link valueOnTick} reads it: where its text starts, and its baseline. */
export interface ValueText {
  start: number;
  baseline: number;
}

/**
 * Enlarged, a value can be wider than its column and reach into the tick labels, which end at
 * `ticksEnd`. Whether it meets the one centred on the line at `tick`, whose font is `px` large;
 * that label gives way then (since 4.1): the ticks beside it still tell its number.
 */
export function valueOnTick({ start, baseline }: ValueText, tick: number, ticksEnd: number, px: number): boolean {
  // Figures are 0.73 of their size high, and those of a value 1.3 times as large as the tick label's.
  return start < ticksEnd + 1 && tick > baseline - 1.32 * px && tick < baseline + 0.37 * px;
}

/** Where a value stands: its middle and the end of its box, in px. */
export interface ValuePlace {
  middle: number;
  bottom: number;
}

/**
 * The places of all values, as {@link placeValues} finds them, and one that is never left out: where
 * the value of the column `keep` has no room over its own column, it moves inside the chart and rises
 * over every shape in its way, and the other values keep clear of it.
 */
export function placeValuesWith(
  keep: number, values: readonly (ColumnValue | null)[], shapes: readonly ColumnShape[], width: number, named?: (column: number) => boolean
): (ValuePlace | null)[] {
  let middles = placeValues(values, shapes, width, named);
  const value = values[keep];
  const own = shapes.find(({ column }) => column === keep);
  let raised: ValuePlace | null = null;
  if (value && own && middles[keep] === null) {
    const { half, top, bottom } = value;
    const middle = Math.max(half, Math.min(value.middle, width - half));
    const beside = shapes.filter(({ start, end }) => start - VALUE_GAP < middle + half && end + VALUE_GAP > middle - half);
    let rise = 0;
    // A shape that ends over the value, as another value does, is not in its way.
    for (let end = own.top; end < Infinity; ) {
      rise = own.top - end;
      end = Math.min(...beside.filter((shape) => shape.top < end && shape.bottom > top - rise).map((shape) => shape.top));
    }
    raised = { middle, bottom: bottom - rise };
    const box = { column: keep, start: middle - half, end: middle + half, top: top - rise, bottom: bottom - rise };
    middles = placeValues(values.map((other, i) => (i === keep ? null : other)), [...shapes, box], width, named);
  }
  return middles.map((middle, i) => (i === keep && raised ? raised : middle === null ? null : { middle, bottom: values[i]?.bottom ?? 0 }));
}

/**
 * The places that {@link placeValuesWith} found, and one for every other value that has room between them
 * (since 4.3.1), from the first to the last. None of these moves or hides a value that stands already: it
 * keeps 1 px beside each of them, whatever their heights, so no two values stand over each other, and the
 * width of a space beside one at the same height. `fontPx`: the font size of the values. `clear` tells
 * whether nothing else is in the way where such a value would stand.
 */
export function fillValues(
  places: readonly (ValuePlace | null)[],
  values: readonly (ColumnValue | null)[],
  shapes: readonly ColumnShape[],
  width: number,
  fontPx: number,
  clear: (column: number, middle: number, half: number) => boolean = () => true
): (ValuePlace | null)[] {
  const filled = [...places];
  const space = Math.max(VALUE_GAP, VALUE_SPACE * fontPx);
  values.forEach((value, column) => {
    if (!value || filled[column]) return;
    const placed = values.flatMap((other, i) => {
      const place = filled[i];
      if (!other || !place) return [];
      const beside = place.bottom > value.top && place.bottom - (other.bottom - other.top) < value.bottom;
      const half = other.half + (beside ? space - VALUE_GAP : 0);
      return [{ column: i, start: place.middle - half, end: place.middle + half, top: -Infinity, bottom: Infinity }];
    });
    const middle = placeRow(values.map((other, i) => (i === column ? other : null)), [...shapes, ...placed], width)[column];
    if (middle !== null && clear(column, middle, value.half)) filled[column] = { middle, bottom: value.bottom };
  });
  return filled;
}
