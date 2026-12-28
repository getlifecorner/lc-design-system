import { rulesOf } from '../../testing/css-rules';

/**
 * 4.2: no last line of one word, and an English word of the title breaks at a syllable. The line
 * breaks are measured in the browser; here stand the declarations.
 */
describe('lc-hero: the lines of its texts (4.2)', () => {
  const FILE = 'hero/hero.component.scss';

  it('text at the start edge is `pretty`, centred text is balanced, and a form keeps the browser\'s lines', () => {
    const rules = rulesOf(FILE).filter((rule) => 'text-wrap' in rule.body);
    expect(rules.map((rule) => [rule.at, rule.selectors, rule.body['text-wrap']])).toEqual([
      ['', ['.hero__title'], 'balance'],
      ['', ['.hero__body'], 'pretty'],
      ['', ['.hero--align-center .hero__body'], 'balance'],
      ['', [':where(.hero--align-center .hero__body) ::ng-deep :where(form, fieldset, .lc-alert--with-icon)'], 'initial'],
    ]);
  });

  it('with enlarged text only, an English title gets a first letter of its own', () => {
    // Chromium hyphenates a word with a capital only when the capital is a box of its own.
    const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';
    const LETTER = '.hero__title:lang(en)::first-letter';
    const letters = rulesOf(FILE).filter((rule) => rule.selectors.some((selector) => selector.includes('::first-letter')));
    expect(letters.map((rule) => [rule.at, rule.selectors])).toEqual([[ENLARGED, [LETTER]]]);
    expect(letters[0].body).toEqual({ color: 'inherit' });
  });
});
