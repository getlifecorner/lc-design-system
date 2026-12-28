import { componentSheets, rulesOf } from '../../testing/css-rules';

/**
 * 4.3: a placeholder that is wider than its field ends in an ellipsis („Find a pro…“). Before,
 * the field cut it in the middle of a letter. The rule stands on the field while the placeholder
 * shows: a value that is too long keeps its cut, so that it can be scrolled and edited.
 */
describe('a placeholder wider than its field', () => {
  /** Fields of several lines wrap their placeholder; the pool search has a rule of its own. */
  const OTHERS = ['assignment', 'chat', 'rich-text-editor', 'textarea'];

  const withPlaceholder = componentSheets.filter((file) => rulesOf(file).some((rule) => rule.selectors.some((s) => /::placeholder$/.test(s))));
  const oneLine = [...withPlaceholder.filter((file) => !OTHERS.includes(file.split('/')[0])), 'password-input/password-input.component.scss'];

  it('reads the sheets of the fields', () => {
    expect(oneLine.map((file) => file.split('/')[0]).sort()).toEqual(
      ['choice-prompt', 'color-picker', 'combobox', 'datepicker', 'input', 'log-viewer', 'number-input', 'password-input', 'search-input', 'select', 'tag-input'].sort(),
    );
  });

  it.each(oneLine)('ends in an ellipsis: %s', (file) => {
    const rules = rulesOf(file).filter((rule) => rule.selectors.some((s) => s.endsWith(':placeholder-shown')) && rule.body['text-overflow']);
    expect(rules.map(({ at, body }) => ({ at, body }))).toEqual([{ at: '', body: { 'text-overflow': 'ellipsis' } }]);
  });

  it('and only the placeholder: no field cuts its value with an ellipsis', () => {
    const inputs = oneLine.flatMap((file) =>
      rulesOf(file)
        .filter((rule) => rule.selectors.some((s) => /::placeholder$/.test(s)))
        .flatMap((rule) => rule.selectors.map((s) => [file, s.replace(/::placeholder$/, '')] as const)),
    );
    expect(inputs.length).toBeGreaterThan(9);
    for (const [file, field] of inputs) {
      const own = rulesOf(file).filter((rule) => rule.selectors.includes(field) && rule.body['text-overflow']);
      expect([file, own]).toEqual([file, []]);
    }
  });
});
