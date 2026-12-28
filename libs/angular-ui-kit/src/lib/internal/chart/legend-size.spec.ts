import { valuesOf } from '../../../testing/css-rules';

/**
 * 4.2: every legend of the category *Charts* has one size, `--lc-text-sm`: 13 px, in `roomy` with a
 * mouse 14 px. Four charts and the term band had stayed at the 14 px of 3.x.
 */
const LEGENDS: readonly [folder: string, selector: string][] = [
  ['area-chart', '.lc-area-chart__legend-item'],
  ['bar-chart', '.lc-bar-chart__legend-item'],
  ['donut-chart', '.lc-donut-chart__legend-item'],
  ['heatmap', '.lc-heatmap__scale'],
  ['line-chart', '.lc-line-chart__legend-item'],
  ['radar-chart', '.lc-radar-chart__legend-item'],
  ['scatter-plot', '.lc-scatter-plot__legend-item'],
  ['stacked-bar-chart', '.lc-stacked-bar-chart__legend-item'],
  ['term-band', '.lc-term-band__legend'],
];

describe('one size for the legends of the charts (4.2)', () => {
  it.each(LEGENDS)('%s: %s reads --lc-text-sm', (folder, selector) => {
    expect(valuesOf(`${folder}/${folder}.component.scss`, selector)['font-size']).toBe('var(--lc-text-sm)');
  });
});
