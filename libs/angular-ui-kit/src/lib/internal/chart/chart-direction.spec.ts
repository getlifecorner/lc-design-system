import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Since 4.0: a label anchored at its start or its end changes sides in a page that reads
 * from right to left, and runs into the plot. So such a drawing keeps its direction, or
 * mirrors itself as a whole.
 */

const LIB = join(__dirname, '../..');
const MIRRORED = ['target-bar'];

const read = (folder: string, type: 'html' | 'scss') => {
  const file = join(LIB, folder, `${folder}.component.${type}`);
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
};
const drawings = readdirSync(LIB).filter((folder) => /text-anchor="(start|end)"|\[attr\.text-anchor\]/.test(read(folder, 'html')));

describe('drawings in a page that reads from right to left', () => {
  it('finds them', () => {
    expect(drawings).toEqual(expect.arrayContaining(['area-chart', 'bar-chart', 'heatmap', 'line-chart', 'radar-chart', 'scatter-plot', 'stacked-bar-chart', 'waterfall-chart']));
  });

  it('the names under the columns of a bar chart stay with them, and its rows follow the page', () => {
    const sheet = read('bar-chart', 'scss');
    expect(sheet).toMatch(/svg\.lc-bar-chart \{\s+direction: ltr;/);
    expect(sheet).toMatch(/\.lc-bar-chart__category-labels \{\s+display: flex;\s+direction: ltr;/);
    expect(sheet).toMatch(/\.lc-bar-chart__row-track \{[^}]*&:dir\(rtl\) \{\s+transform: scaleX\(-1\);/);
  });

  it.each(drawings)('%s', (folder) => {
    expect(read(folder, 'scss')).toMatch(MIRRORED.includes(folder) ? /&:dir\(rtl\) \{\s+transform: scaleX\(-1\);/ : /direction: ltr;/);
  });
});
