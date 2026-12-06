import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.53 (request 074, backlog 073-n2, AC-10): the number-input label takes the
 * select/combobox label ink (`--color-text-primary`, was secondary), and a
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

  it('the label: 14 px, 500, the primary ink', () => {
    expect(body('.number-input__label')).toBe(
      'font-size: var(--typography-font-size-sm, 0.875rem); font-weight: var(--typography-font-weight-medium, 500); color: var(--color-text-primary);',
    );
  });

  it('only a labelled host aligns to the top (an unlabelled one keeps its baseline)', () => {
    expect(body('.number-input:has(> .number-input__label)')).toBe('vertical-align: top;');
    expect(body('.number-input')).not.toMatch(/vertical-align/);
  });
});
