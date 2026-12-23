import { resolve } from 'path';
import { compile } from 'sass';

/**
 * `--lc-drawer-header-padding-inline` moves the heading, the `[drawer-header-end]`
 * figure and the × to one inline edge (default 1.25rem).
 */
describe('DrawerComponent header padding hook', () => {
  const css = compile(resolve(__dirname, 'drawer.component.scss')).css;
  const rule = (sel: string) => {
    const at = css.search(new RegExp(`(^|\\n)${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  it('the head, the end slot padding and the × offset read the hook with the default', () => {
    expect(rule('.lc-drawer__header')).toMatch(/padding: 1rem var\(--lc-drawer-header-padding-inline, 1\.25rem\);/);
    expect(rule('.lc-drawer__header:has(> [drawer-header-end])')).toContain(
      'padding-inline-end: calc(var(--lc-drawer-header-padding-inline, 1.25rem) + 2rem + 12px)',
    );
    expect(rule('.lc-drawer__header:has(> [drawer-header-end]) > .lc-drawer__close')).toContain(
      'inset-inline-end: var(--lc-drawer-header-padding-inline, 1.25rem)',
    );
    // Read, never declared: the hook is inherited from the host or any ancestor.
    expect(css).not.toMatch(/--lc-drawer-header-padding-inline:/);
  });

});
