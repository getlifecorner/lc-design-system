import { readFileSync } from 'fs';
import { resolve } from 'path';
import { componentSheets, rulesOf, valuesOf } from '../../../testing/css-rules';

/**
 * 4.1: `--lc-chart-legend-radius` sets the corners of the legend marks on a chart, a card or the
 * page. Not set, every chart keeps its own mark. jsdom draws nothing: the corners are measured in
 * the story *Square Legend Marks above States (EN, DE)*.
 */
const HOOK = '--lc-chart-legend-radius';
const sheet = (name: string) => `${name}/${name}.component.scss`;

const MARKS: readonly [chart: string, mark: string, property: string, fallback: string, size: string][] = [
  ['area-chart', '.lc-area-chart__legend-swatch', 'border-radius', 'var(--lc-radius-mark)', '0.75rem'],
  ['bar-chart', '.lc-bar-chart__legend-swatch', 'rx', '5px', '10'],
  ['donut-chart', '.lc-donut-chart__legend-dot', 'border-radius', '50%', '0.5rem'],
  ['radar-chart', '.lc-radar-chart__legend-dot', 'border-radius', 'var(--lc-radius-full)', '10px'],
  ['stacked-bar-chart', '.lc-stacked-bar-chart__legend-dot', 'border-radius', 'var(--lc-radius-full)', '10px'],
];

const reads = (file: string): [property: string, value: string][] =>
  rulesOf(file).flatMap((rule) => Object.entries(rule.body)).filter(([, value]) => value.includes(HOOK));

describe('the corners of the legend marks (4.1)', () => {
  it.each(MARKS)('%s: %s reads the hook once, as its %s, and keeps its own corner without it', (chart, mark, property, fallback) => {
    expect(reads(sheet(chart))).toEqual([[property, `var(${HOOK}, ${fallback})`]]);
    expect(valuesOf(sheet(chart), mark)[property]).toBe(`var(${HOOK}, ${fallback})`);
  });

  it('the marks keep their size', () => {
    for (const [chart, mark, property, , size] of MARKS) {
      if (property === 'rx') continue;
      const values = valuesOf(sheet(chart), mark);
      expect([chart, values['inline-size'] ?? values['width'], values['block-size'] ?? values['height']]).toEqual([chart, size, size]);
    }
    // The mark of the bar chart is a `rect`: its attribute stays for a page without this sheet's value.
    const template = readFileSync(resolve(__dirname, '../../bar-chart/bar-chart.component.html'), 'utf8');
    expect(template).toMatch(/<rect class="lc-bar-chart__legend-swatch"[^>]* width="10" height="10" rx="5" \/>/);
  });

  it('nothing else reads or sets it: a point of the scatter plot keeps its shape, and the dot of a state stays round', () => {
    for (const other of ['scatter-plot', 'line-chart', 'state-strip', 'status-dot']) expect(componentSheets).toContain(sheet(other));
    expect(componentSheets.filter((file) => reads(file).length > 0)).toEqual(MARKS.map(([chart]) => sheet(chart)));
    expect(componentSheets.filter((file) => rulesOf(file).some((rule) => HOOK in rule.body))).toEqual([]);
  });
});
