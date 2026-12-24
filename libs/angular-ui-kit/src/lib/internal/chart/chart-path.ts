/**
 * SVG path builders shared by the line-shaped charts (line, area, sparkline).
 */

export interface ChartPoint {
  x: number;
  y: number;
}

/**
 * Dash pattern of a dashed series (since 3.43): dashes 3 × and gaps 2 × the
 * stroke width, so `6 4` at the default 2 px.
 */
export function chartDashArray(strokeWidth: number): string {
  return `${3 * strokeWidth} ${2 * strokeWidth}`;
}

/**
 * Dash pattern of a dotted series (since 3.45): zero-length dashes every 2 ×
 * the stroke width; with round caps each is a dot of the stroke width's
 * diameter, so `0 4` at the default 2 px.
 */
export function chartDotArray(strokeWidth: number): string {
  return `0 ${2 * strokeWidth}`;
}

/** `M x,y L x,y …` polyline through the points; '' for fewer than two points. */
export function linearPath(points: readonly ChartPoint[]): string {
  if (points.length < 2) return '';
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
}

/**
 * Smooth cubic path through the points (Catmull-Rom → Bézier approximation);
 * '' for fewer than two points.
 */
export function smoothPath(points: readonly ChartPoint[]): string {
  if (points.length < 2) return '';
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

/**
 * A bar as a path whose corners are round only at its data end (since 4.0): `up`
 * and `down` for columns, `right` and `left` for bars. The base sits on the
 * axis and stays square. '' for a bar without size.
 */
export function barPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  end: 'up' | 'down' | 'right' | 'left',
): string {
  if (!(width > 0) || !(height > 0)) return '';
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const x2 = x + width;
  const y2 = y + height;
  switch (end) {
    case 'up':
      return `M${x},${y2}L${x},${y + r}Q${x},${y} ${x + r},${y}L${x2 - r},${y}Q${x2},${y} ${x2},${y + r}L${x2},${y2}Z`;
    case 'down':
      return `M${x},${y}L${x2},${y}L${x2},${y2 - r}Q${x2},${y2} ${x2 - r},${y2}L${x + r},${y2}Q${x},${y2} ${x},${y2 - r}Z`;
    case 'right':
      return `M${x},${y}L${x2 - r},${y}Q${x2},${y} ${x2},${y + r}L${x2},${y2 - r}Q${x2},${y2} ${x2 - r},${y2}L${x},${y2}Z`;
    case 'left':
      return `M${x2},${y}L${x + r},${y}Q${x},${y} ${x},${y + r}L${x},${y2 - r}Q${x},${y2} ${x + r},${y2}L${x2},${y2}Z`;
  }
}

/**
 * The box of a path made by `barPath`: its left, top, width and height, read from
 * its coordinates (the curves stay inside the box). Used by the specs of the bars,
 * which are paths since 4.0 and have no x, y, width or height attributes.
 */
export function pathBox(element: Element): { x: number; y: number; width: number; height: number } {
  const numbers = (element.getAttribute('d') ?? '').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const xs = numbers.filter((_, i) => i % 2 === 0);
  const ys = numbers.filter((_, i) => i % 2 === 1);
  if (!xs.length) return { x: NaN, y: NaN, width: NaN, height: NaN };
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
