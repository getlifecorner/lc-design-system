/**
 * Whether the columns of `lc-waterfall-chart` hold their texts, as a pure function of the width
 * (since 4.2). The server knows no width, so the chart is sent with the width from which on the
 * columns hold, and CSS shows the form that the page ends with.
 *
 * @internal
 */
import { estimateTextWidth } from '@lifecorner/angular-ui-kit/internal/chart';

/** The least room in px between two values that still read apart. */
const VALUE_GAP = 4;

/** The narrowest and the widest chart that is asked for its form, in px. */
export const LEAST_COLUMNS_PX = 160;
export const MOST_COLUMNS_PX = 1200;

/** A column with its value over it, in px. */
export interface WaterfallColumn {
  x: number;
  y: number;
  width: number;
  height: number;
  labelX: number;
  valueY: number;
  valueText: string;
}

/** Whether a value would run into the next one or stand on a neighbour's column. `valuePx`: the font size of the values. */
export function valuesTouch(columns: readonly WaterfallColumn[], valuePx: number): boolean {
  const boxes = columns.map((column) => {
    const half = estimateTextWidth(column.valueText, valuePx) / 2;
    return { left: column.labelX - half, right: column.labelX + half, top: column.valueY - valuePx, bottom: column.valueY };
  });
  return boxes.some((box, i) => {
    const next = boxes[i + 1];
    if (next && box.right + VALUE_GAP > next.left && box.bottom > next.top && box.top < next.bottom) return true;
    return [columns[i - 1], columns[i + 1]].some(
      (column) => !!column && box.right > column.x && box.left < column.x + column.width && box.bottom > column.y && box.top < column.y + column.height,
    );
  });
}

/**
 * The least whole width in px at which `hold` is true, between {@link LEAST_COLUMNS_PX} (it holds at
 * every width) and one more than {@link MOST_COLUMNS_PX} (it holds at none). A wider chart gives every
 * name and every value more room, so the answer changes once, and a binary search finds the place.
 */
export function columnsFrom(hold: (width: number) => boolean): number {
  let from = LEAST_COLUMNS_PX;
  let to = MOST_COLUMNS_PX + 1;
  while (from < to) {
    const middle = Math.floor((from + to) / 2);
    if (hold(middle)) to = middle;
    else from = middle + 1;
  }
  return from;
}
