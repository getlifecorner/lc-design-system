import { compile } from 'sass';
import { resolve } from 'path';

/**
 * 3.64 (request 089, AC-1, AC-2): a horizontal label or caption wider than its
 * column breaks inside the column instead of running into the next step's
 * label (*All Statuses* at 360 px had 2.0 px between two labels, *Horizontal*
 * overlapped by 5.3 px at 320 px). jsdom lays nothing out, so the rule is read
 * from the compiled CSS; the gaps are measured on the stories.
 */
const css = compile(resolve(__dirname, 'pipeline.component.scss')).css;

describe('pipeline: horizontal labels break inside their column (3.64, request 089)', () => {
  it('the label and caption of every horizontal line wrap anywhere, with hyphens', () => {
    expect(css).toMatch(
      /\n\.lc-pipeline--horizontal \.lc-pipeline__label,\n\.lc-pipeline--horizontal \.lc-pipeline__caption \{\s*overflow-wrap: anywhere;\s*hyphens: auto;\s*\}/,
    );
  });

  it('the rule follows the horizontal text padding and comes before the vertical orientation', () => {
    const rule = css.indexOf('.lc-pipeline--horizontal .lc-pipeline__label,');
    expect(rule).toBeGreaterThan(css.indexOf('.lc-pipeline--horizontal .lc-pipeline__text {'));
    expect(rule).toBeLessThan(css.indexOf('.lc-pipeline--vertical {'));
  });

  it('the vertical orientation gets no wrap rule of its own', () => {
    expect(css).not.toMatch(/\.lc-pipeline--vertical[^{]*\{[^}]*overflow-wrap/);
  });

  it('the progress rule (3.63) is unchanged', () => {
    expect(css).toMatch(/\.lc-pipeline--progress \.lc-pipeline__label \{[^}]*font-weight: var\(--lc-font-weight-medium\);[^}]*overflow-wrap: anywhere;[^}]*hyphens: auto;/);
    expect(css.match(/overflow-wrap: anywhere;/g)).toHaveLength(2);
  });
});
