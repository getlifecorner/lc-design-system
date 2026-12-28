import { componentSheets, rulesOf, valuesOf } from '../../../testing/css-rules';

/**
 * Since 4.2: the marks that name a colour keep it on paper. A browser prints without grounds unless the reader
 * asks for them, so these marks vanished while the SVG of the plot kept its colours. The PDFs are measured on
 * the stories; here the rule is pinned.
 */
const MARKS: [sheet: string, selector: string][] = [
  ['area-chart', '.lc-area-chart__legend-swatch'],
  ['donut-chart', '.lc-donut-chart__legend-dot'],
  ['line-chart', '.lc-line-chart__legend-line'],
  ['radar-chart', '.lc-radar-chart__legend-dot'],
  ['scatter-plot', '.lc-scatter-plot__legend-dot'],
  ['stacked-bar-chart', '.lc-stacked-bar-chart__legend-dot'],
  ['month-grid', '.lc-month-grid__mark'],
  ['state-strip', '.lc-state-strip__dot'],
  ['state-strip', '.lc-state-strip__mark'],
  ['status-dot', '.lc-status-dot'],
];
const sheet = (name: string) => `${name}/${name}.component.scss`;

describe('marks that name a colour, on paper (4.2)', () => {
  it.each(MARKS)('%s: %s is printed, on every medium with the same colour', (name, selector) => {
    const rules = rulesOf(sheet(name)).filter((rule) => rule.body['print-color-adjust']);
    expect(valuesOf(sheet(name), selector)['print-color-adjust']).toBe('exact');
    expect(rules.map((rule) => rule.at)).toEqual(rules.map(() => ''));
  });

  // Both rules have one reason: the mark is a ground, and forced colours paint over it as paper leaves it out.
  it('no legend mark keeps its colour in forced colours only', () => {
    const forced = componentSheets.flatMap((file) =>
      rulesOf(file)
        .filter((rule) => /forced-colors/.test(rule.at) && rule.body['forced-color-adjust'] === 'none')
        .flatMap((rule) => rule.selectors.filter((selector) => /__legend-(dot|swatch|line|mark)$/.test(selector)).map((selector) => [file, selector] as const)),
    );
    expect(forced.length).toBeGreaterThanOrEqual(6);
    expect(forced.filter(([file, selector]) => valuesOf(file, selector)['print-color-adjust'] !== 'exact')).toEqual([]);
  });
});
