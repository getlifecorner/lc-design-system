import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 4.1: `--lc-card-body-gap` is the distance between the parts projected into the
 * body, 0 as before. It is read and never declared, so that it works on the card
 * and on any ancestor. The distances are measured in the browser (story *Gap
 * Between the Parts*), because jsdom has no layout.
 */
describe('lc-card gap in the body (4.1)', () => {
  const css = compile(resolve(__dirname, 'card.component.scss')).css;
  /** The rule of the body itself, without the ones for a closed or a clickable card. */
  const body = (): string => {
    const at = css.indexOf('\n.card__body {');
    return css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).replace(/\/\*[\s\S]*?\*\//g, '').trim().replace(/\s+/g, ' ');
  };

  it('the body is a column with the hook as its gap, 0 when it is not set', () => {
    expect(body()).toBe('flex: 1; display: flex; flex-direction: column; gap: var(--lc-card-body-gap, 0px); border-radius: inherit;');
  });

  it('nothing in the kit declares the hook, so a value on an ancestor arrives', () => {
    expect(css).not.toMatch(/--lc-card-body-gap\s*:/);
    expect(css.match(/--lc-card-body-gap/g)).toHaveLength(1);
    for (const file of ['_scales', '_roles', '_measures', '_mixins', '_parts']) {
      expect(readFileSync(resolve(__dirname, `../../styles/${file}.scss`), 'utf8')).not.toContain('--lc-card-body-gap');
    }
  });

  it('a closed collapsible card hides the body, so its gap goes with it', () => {
    expect(css).toMatch(/\.card__body\[hidden\][^{]*\{[^}]*display: none/);
  });

  it('the component JSDoc names the hook, its default and the usual value', () => {
    const source = readFileSync(resolve(__dirname, 'card.component.ts'), 'utf8');
    expect(source).toContain('`--lc-card-body-gap` (default `0`)');
    expect(source).toContain('`var(--lc-gap)` follows the density');
  });
});
