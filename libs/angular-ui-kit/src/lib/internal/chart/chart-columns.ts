import { CHART_LABEL_GAP, labelsApart, labelWidth, shortenToWidth } from './chart-text';

/** The least gap in px between two neighbouring values: figures of one width need less than names. */
const VALUE_GAP = 1;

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
}

export interface ColumnLayout {
  left: number;
  right: number;
  /** The names as they are drawn, with an ellipsis where the room ends. */
  names: string[];
  /** Every n-th name and every n-th value is drawn, counted from the first. */
  nameStep: number;
  valueStep: number;
}

/**
 * The names under and the values over the columns of one SVG (since 4.1). The side
 * bands grow until the first and the last drawn name end inside the chart. Values
 * that would run into each other are drawn in steps, always over a named column.
 * Pure, so the prerendered HTML follows the same rules.
 */
export function layoutColumns(chart: ColumnChart): ColumnLayout {
  const { width, names, crowded } = chart;
  const count = names.length;
  if (!count) return { left: chart.left, right: chart.right, names: [], nameStep: 1, valueStep: 1 };

  const nameWidths = names.map((name) => labelWidth(name, chart.namePx));
  const valueWidths = chart.values.map((value) => labelWidth(value, chart.valuePx));
  const least = { left: chart.left, right: chart.right };
  const slotOf = (bands: { left: number; right: number }) => (width - bands.left - bands.right) / count;

  /** The bands in which the first name and the name `last` end inside the chart. */
  const bandsFor = (last: number) => {
    let { left, right } = least;
    for (let round = 0; round < ROUNDS; round++) {
      const room = width - left;
      const end = Math.ceil(room - ((room - nameWidths[last] / 2) * count) / (last + 0.5));
      right = Math.max(least.right, Math.min(end, chart.most, room / 2));
      const half = 1 / (2 * count);
      const start = Math.ceil((nameWidths[0] / 2 - (width - right) * half) / (1 - half));
      left = Math.max(least.left, Math.min(start, chart.most));
    }
    return { left, right };
  };

  let drawn: readonly string[] = names;
  let nameStep = 1;
  let bands = bandsFor(count - 1);
  if (crowded !== 'keep' && !labelsApart(nameWidths, slotOf(bands), 1, CHART_LABEL_GAP)) {
    const short = names.map((name) => shortenToWidth(name, slotOf(least) - CHART_LABEL_GAP, chart.namePx));
    if (crowded === 'shorten' && short.every((name, i) => name === names[i] || Array.from(name).length > LEAST_LETTERS)) {
      drawn = short;
      bands = least;
    } else {
      do {
        nameStep++;
        bands = bandsFor(Math.floor((count - 1) / nameStep) * nameStep);
      } while (nameStep < count && !labelsApart(nameWidths, slotOf(bands), nameStep, CHART_LABEL_GAP));
    }
  }

  const slot = slotOf(bands);
  let valueStep = 1;
  if (!labelsApart(valueWidths, slot, 1, VALUE_GAP)) {
    valueStep = nameStep;
    while (valueStep < count && !labelsApart(valueWidths, slot, valueStep, VALUE_GAP)) valueStep += nameStep;
  }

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
