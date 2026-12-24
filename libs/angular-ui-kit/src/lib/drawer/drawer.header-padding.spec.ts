import { resolve } from 'path';
import { compile } from 'sass';

/**
 * `--lc-drawer-header-padding-inline` moves the heading, the `[drawer-header-end]`
 * figure, the × and (since 4.0) the content of the body to one inline edge. The
 * default is the padding of a card, as in lc-modal (3.x: 1.25rem, on the head only).
 */
describe('DrawerComponent header padding hook', () => {
  const css = compile(resolve(__dirname, 'drawer.component.scss')).css;
  const rule = (sel: string) => {
    const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  it('the head, the end slot padding and the × offset read the hook with the default', () => {
    expect(rule('.lc-drawer__header')).toMatch(/padding: 1rem var\(--lc-drawer-header-padding-inline, var\(--lc-card-padding\)\);/);
    expect(rule('.lc-drawer__header:has(> [drawer-header-end])')).toContain(
      'padding-inline-end: calc(var(--lc-drawer-header-padding-inline, var(--lc-card-padding)) + 2rem + 12px)',
    );
    expect(rule('.lc-drawer__header:has(> [drawer-header-end]) > .lc-drawer__close')).toContain(
      'inset-inline-end: var(--lc-drawer-header-padding-inline, var(--lc-card-padding))',
    );
    // Read, never declared: the hook is inherited from the host or any ancestor.
    expect(css).not.toMatch(/--lc-drawer-header-padding-inline:/);
  });

  it('the body stands on the same edge, below the × without a heading, and is bare with `none`', () => {
    expect(rule('.lc-drawer__body')).toContain(
      'padding: var(--lc-card-padding) var(--lc-drawer-header-padding-inline, var(--lc-card-padding))',
    );
    expect(rule('.lc-drawer__close--floating ~ .lc-drawer__body')).toContain('padding-block-start: 3.5rem');
    expect(rule('.lc-drawer__panel--body-flush .lc-drawer__body')).toMatch(/display: block;\s+padding: 0;/);
    // The last word: it also undoes the room for the floating ×.
    expect(css.indexOf('.lc-drawer__panel--body-flush')).toBeGreaterThan(css.indexOf('.lc-drawer__close--floating ~'));
  });
});
