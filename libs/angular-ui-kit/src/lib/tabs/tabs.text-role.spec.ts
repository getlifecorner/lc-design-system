import { valuesOf } from '../../testing/css-rules';

/**
 * A tab is running text of the page, so its label has the size of a row, a field and a fact:
 * `--lc-text`, 14 px in the compact density with a mouse, 15 px below 1024 px, on touch and in
 * `roomy`. Up to 4.1 it read the base size and stayed at 14 px everywhere.
 */
describe('the label of a tab (4.2)', () => {
  const SHEET = 'tabs/tabs.component.scss';

  it('reads the role for running text, on the strip and in a pill', () => {
    expect(valuesOf(SHEET, '.lc-tabs__tab')['font-size']).toBe('var(--lc-text)');
    expect(valuesOf(SHEET, '.lc-tabs__list.lc-tabs__list--pill .lc-tabs__tab')['font-size']).toBe('var(--lc-text)');
  });

  it('keeps its padding and the distance to the panel', () => {
    expect(valuesOf(SHEET, '.lc-tabs__tab')['padding']).toBe('var(--lc-card-padding-xs) var(--lc-card-padding)');
    expect(valuesOf(SHEET, '.lc-tabs__panel')['padding']).toBe('var(--lc-tabs-panel-padding, var(--lc-card-padding))');
  });
});
