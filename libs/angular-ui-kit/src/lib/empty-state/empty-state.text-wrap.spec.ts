import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: no last line of one word. The line breaks are measured in the browser; here the two
 * declarations: centred text is balanced, text at the start edge is `pretty`.
 */
describe('EmptyStateComponent, the last line of the message (4.2)', () => {
  const FILE = 'empty-state/empty-state.component.scss';

  it('centred lines are balanced, and only those: without `pretty` a start-aligned text would get it too', () => {
    const rules = rulesOf(FILE).filter((rule) => 'text-wrap' in rule.body);
    expect(rules.map((rule) => [rule.selectors, rule.body['text-wrap']])).toEqual([
      [['.empty-state:not(.empty-state--start) .empty-state__message'], 'balance'],
      [['.empty-state--start .empty-state__message'], 'pretty'],
    ]);
  });
});
