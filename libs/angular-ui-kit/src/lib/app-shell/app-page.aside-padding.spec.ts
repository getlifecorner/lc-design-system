import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.62 (request 086, finance-intelligence fragen row 13, AC-15/16):
 * `--lc-app-page-aside-padding-inline` sets both inline paddings of the right
 * column from 1280 px (also with `asideFill`); unset it is 40 px as before.
 * jsdom has no media queries and resolves no `var()`, so the compiled rules
 * are pinned here; the boxes are measured at 1280/1440/1920 (build.md).
 */
describe('AppPageComponent aside padding hook (3.62, request 086)', () => {
  const source = readFileSync(resolve(__dirname, 'app-page.component.ts'), 'utf-8');
  const css = compile(resolve(__dirname, 'app-page.component.scss')).css;
  const asideRules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map((m) => ({ selector: m[1].trim(), body: m[2].replace(/\s+/g, ' ').trim() }))
    .filter((r) => /padding/.test(r.body) && r.selector.includes('lc-app-page__aside'));

  it('AC-15: the only aside padding reads the hook inline, block padding unchanged, 40 px unset', () => {
    expect(asideRules).toHaveLength(1);
    // Sass writes the calc() inside max() without the calc (the 3.61 rule too).
    // Stated reason (087 AC-30): both block paddings now read
    // --lc-app-page-aside-padding-block, with the 3.62 values as fallbacks.
    expect(asideRules[0].body).toContain(
      'padding: var(--lc-app-page-aside-padding-block, max(16px, var(--_pad-top) - 32px)) var(--lc-app-page-aside-padding-inline, 40px) var(--lc-app-page-aside-padding-block, 40px);'
    );
  });

  it('AC-15: it applies from 1280 px only (below, the aside is not shown)', () => {
    const at1280 = css.slice(css.indexOf('@media (min-width: 1280px)'));
    const first = at1280.slice(0, at1280.indexOf('@media', 10));
    expect(first).toContain('var(--lc-app-page-aside-padding-inline, 40px)');
    expect(css.indexOf('var(--lc-app-page-aside-padding-inline')).toBeGreaterThan(css.indexOf('@media (min-width: 1280px)'));
  });

  it('AC-15: the kit never declares the hook, so lc-app-page or an ancestor sets it', () => {
    expect(css).not.toMatch(/--lc-app-page-aside-padding-inline\s*:/);
  });

  it('AC-16: the JSDoc lists the hook with its default and the room a focus ring needs', () => {
    expect(source).toMatch(/`--lc-app-page-aside-padding-inline`: both inline paddings of the right\s+\*\s+column from 1280 px, also with `asideFill` \(default 40 px/);
    expect(source).toMatch(/keep at least 4 px \(the kit's 2 px focus ring \+ 2 px\s+\*\s+offset\)/);
  });
});
