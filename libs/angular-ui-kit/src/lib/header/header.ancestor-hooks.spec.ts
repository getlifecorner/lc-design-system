import { compile } from 'sass';
import { join } from 'path';

/**
 * Request 064(3.44, AC-1): the documented `--lc-header-*` hooks
 * are read, never declared on the header (only `variant="transparent"`
 * declares two on itself), so a value on any ancestor or on the host wins
 * over the variant defaults; the bar paints `background` (a gradient works);
 * the sticky layer sits below `lc-modal` (backdrop 999, dialog 1000).
 */
describe('lc-header hooks from an ancestor and its layer (3.44)', () => {
  const css = '\n' + compile(join(__dirname, 'header.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const modal = compile(join(__dirname, '../modal/modal.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rule = (selector: string): string => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };
  const HOOKS = ['bg', 'fg', 'muted-fg', 'border', 'hover-bg', 'trigger-border', 'trigger-fg'];

  it('declares the public hooks only in the transparent variant (on itself, as before)', () => {
    const declared = [...css.matchAll(/\n([^\n{}]+)\{[^}]*?(--lc-header-(?:bg|fg|muted-fg|border|hover-bg|trigger-border|trigger-fg)):/g)].map(
      (m) => m[1].trim(),
    );
    expect([...new Set(declared)]).toEqual(['.lc-header.lc-header--transparent']);
  });

  // 4.0: the defaults are roles, so a dark or light theme (`lc-theme-dark`,
  // `lc-theme-light`, a `lc-band` ground) changes them without a rule of its own.
  it('reads each hook first, with the role as its fallback', () => {
    const body = rule('.lc-header');
    const roles = ['var(--lc-surface)', 'var(--lc-ink)', 'var(--lc-ink-2)', 'var(--lc-hairline)', 'var(--lc-hover)', 'var(--lc-hairline)', 'var(--lc-ink-2)'];
    HOOKS.forEach((hook, i) => expect(body).toContain(`--_lc-header-${hook}: var(--lc-header-${hook}, ${roles[i]});`));
  });

  it('paints the bar with `background` (a gradient works) and the private values everywhere else', () => {
    const bar = rule('.lc-header');
    expect(bar).toContain('background: var(--_lc-header-bg);');
    expect(bar).not.toContain('background-color:');
    expect(bar).toContain('border-bottom: 1px solid var(--_lc-header-border);');
    expect(css).not.toMatch(/var\(--lc-header-(?:bg|fg|muted-fg|border|hover-bg|trigger-border|trigger-fg)\)/);
  });

  it('lays nothing over the menu button: its touch area belongs to the button inside', () => {
    // A layer of the host took the clicks, and the button inside never got one.
    expect(css).not.toMatch(/\.lc-header__(?:hamburger|theme-toggle)::(?:before|after)/);
  });

  it('sits below lc-modal: z-index from --lc-header-z (default 901) < backdrop 999 < dialog 1000', () => {
    expect(rule('.lc-header')).toContain('z-index: var(--lc-header-z, 901);');
    const z = (selector: string) => Number(modal.slice(modal.indexOf(`${selector} {`)).match(/z-index:\s*(\d+)/)?.[1]);
    expect(z('.lc-modal-backdrop')).toBe(999);
    expect(z('.lc-modal')).toBe(1000);
    expect(901).toBeLessThan(z('.lc-modal-backdrop'));
  });
});
