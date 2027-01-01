import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.53 (request 074, backlog 073-n2, AC-10): the number-input label takes the
 * select/combobox label ink (`--lc-ink`, was secondary), and a
 * labelled number input drops its inline baseline gap (`vertical-align: top`),
 * so its label top is the host top as with the other two labels. Geometry is
 * measured in the browser (build.md); this pins the rules.
 */
describe('lc-number-input label (3.53, request 074)', () => {
  // A leading newline: the first rule (`.number-input`) starts the file.
  const css = `\n${compile(resolve(__dirname, 'number-input.component.scss')).css}`;
  const body = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect([selector, at > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ');
  };

  // 4.0: every field label has one size and one ink, from the profile's levels.
  it('the label: the small text size, 500, the second ink', () => {
    expect(body('.number-input__label')).toBe(
      // 4.0: the label of every field, 6 px above the control with the 4 px gap. 4.3.1: a word wider than the field breaks.
      'margin-bottom: 0.125rem; font-size: var(--lc-text-sm); font-weight: var(--lc-font-weight-medium); line-height: var(--lc-line-height-normal); color: var(--lc-ink-2); overflow-wrap: break-word;',
    );
  });

  it('only a labelled host aligns to the top (an unlabelled one keeps its baseline)', () => {
    expect(body('.number-input:has(> .number-input__label)')).toBe('vertical-align: top;');
    expect(body('.number-input')).not.toMatch(/vertical-align/);
  });
});
