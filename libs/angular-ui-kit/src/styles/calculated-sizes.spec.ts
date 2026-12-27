import { readFileSync } from 'fs';
import { resolve } from 'path';
import { LABEL_PER_TICK_FONT } from '../lib/internal/chart/chart-columns';
import { CHART_TICK_FONT_PX } from '../lib/internal/chart/chart-text';
import { WATERFALL_LABEL_FONT_PX } from '../lib/waterfall-chart/waterfall-labels';
import { valuesOf } from '../testing/css-rules';

/**
 * Drawings place their texts by calculation: the charts reserve room for a tick label
 * before anything is measured, the dependency viewer wraps its node labels. The size a
 * stylesheet draws and the size the code calculates with have to be the same.
 */
const numberIn = (file: string, pattern: string): number =>
  Number(new RegExp(pattern).exec(readFileSync(resolve(__dirname, file), 'utf8'))?.[1]);
const constant = (file: string, name: string): number => numberIn(`../lib/${file}`, `const ${name} = ([\\d.]+);`);
const px = (step: string): number => numberIn('_scales.scss', `--lc-font-size-${step}: ([\\d.]+)rem;`) * 16;

describe('text sizes the components calculate with', () => {
  it.each([
    ['bar-chart', '.lc-bar-chart__grid-label'],
    ['stacked-bar-chart', '.lc-stacked-bar-chart__grid-label'],
    ['line-chart', '.lc-line-chart__x-label'],
    ['area-chart', '.lc-area-chart__axis-label'],
    ['waterfall-chart', '.lc-waterfall-chart__grid-label'],
    ['scatter-plot', '.lc-scatter-plot__label'],
  ])('%s draws its ticks in the size of the estimate', (chart, selector) => {
    expect(px('3xs')).toBe(CHART_TICK_FONT_PX);
    expect(valuesOf(`${chart}/${chart}.component.scss`, selector)['font-size']).toContain('var(--lc-font-size-3xs)');
  });

  it('the charts with columns draw their category labels in the size of the estimate', () => {
    expect(px('2xs')).toBe(WATERFALL_LABEL_FONT_PX);
    expect(px('2xs') / px('3xs')).toBeCloseTo(LABEL_PER_TICK_FONT, 10);
    for (const chart of ['bar-chart', 'waterfall-chart', 'stacked-bar-chart']) {
      expect(valuesOf(`${chart}/${chart}.component.scss`, `.lc-${chart}__label`)['font-size']).toBe('var(--lc-font-size-2xs)');
    }
    expect(valuesOf('heatmap/heatmap.component.scss', '.lc-heatmap__label')['font-size']).toContain('var(--lc-font-size-2xs)');
  });

  it('the plain stacked bars draw their names in the size of the estimate', () => {
    const file = 'stacked-bar-chart/stacked-bar-chart.component';
    expect(px('xs') / px('3xs')).toBeCloseTo(constant(`${file}.ts`, 'PLAIN_LABEL_PER_TICK_FONT'), 10);
    expect(valuesOf(`${file}.scss`, '.lc-stacked-bar-chart__svg--plain .lc-stacked-bar-chart__label')['font-size']).toBe('var(--lc-font-size-xs)');
  });

  it.each([
    ['.dep-viewer__node-label', 'LABEL_FONT_SIZE'],
    ['.dep-viewer__edge-label', 'EDGE_LABEL_FONT_SIZE'],
  ])('the dependency viewer draws %s in the px it measures', (selector, name) => {
    const file = 'dependency-viewer/dependency-viewer.component';
    expect(valuesOf(`${file}.scss`, selector)['font-size']).toBe(`${constant(`${file}.ts`, name)}px`);
  });
});
