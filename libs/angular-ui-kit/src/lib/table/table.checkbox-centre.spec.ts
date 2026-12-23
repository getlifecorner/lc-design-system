import { resolve } from 'path';
import { compile } from 'sass';

/**
 * The selection checkbox sits on the row's middle. jsdom has no layout: the rule is pinned in the compiled CSS, the
 * offsets (|Δ| ≤ 0.5 px, row heights unchanged) are measured in the stories.
 */
describe('lc-table — checkbox on the row middle (3.33)', () => {
  const css = compile(resolve(__dirname, 'table.component.scss')).css;
  // The box is drawn by the kit in a first rule; the centring keeps its own rule after it.
  const bodies = [...css.matchAll(/\n\.lc-table__checkbox \{([^}]*)\}/g)].map((m) => m[1]);

  it('is a block centred in a content box as tall as its old line box', () => {
    expect(bodies[bodies.length - 1]).toMatch(/display: block;\s*margin: 2\.5px auto;\s*margin: max\(2\.5px, \(?(calc\()?\(1lh - 16px\) \/ 2\)?\)? auto;/);
  });

  it('keeps its 16 px box, its cursor and its focus ring', () => {
    expect(bodies[0]).toMatch(/width: 16px;\s*height: 16px;/);
    expect(css).toMatch(/\.lc-table__checkbox:focus-visible \{\s*outline: 2px solid var\(--lc-focus\);\s*outline-offset: 2px;/);
  });

  it('leaves the select cell (44 px column, padding) unchanged', () => {
    const cell = css.slice(css.indexOf('\n.lc-table__select-cell {'), css.indexOf('}', css.indexOf('\n.lc-table__select-cell {')));
    expect(cell).toContain('padding: var(--lc-space-2) calc((var(--lc-touch) - 1rem) / 2) !important;');
  });
});
