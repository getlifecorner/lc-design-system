import { compile } from 'sass';
import { join } from 'path';
import { rulesOf } from '../../testing/css-rules';

/**
 * 3.50 (AC-20):
 * a page in lc-app-shell prints as content only. `lc-header` hides itself in
 * `@media print` (as lc-sidenav and lc-bottom-nav already did); the shell
 * drops the screen height, the bottom bar's clearance and the sky image. The
 * hooks still win (an app's own print values keep working), and every rule is
 * inside `@media print`, so nothing changes on screen.
 */
describe('print rules of lc-app-shell and lc-header (3.50)', () => {
  const styles = join(__dirname, '../../styles');
  const shell = compile(join(__dirname, 'app-shell.component.scss'), { loadPaths: [styles] }).css;
  const header = compile(join(__dirname, '../header/header.component.scss'), { loadPaths: [styles] }).css;
  const printBlocks = (css: string): string[] => {
    const blocks: string[] = [];
    let at = css.indexOf('@media print');
    while (at > -1) {
      blocks.push(css.slice(at, css.indexOf('\n}', at) + 2).replace(/\s+/g, ' '));
      at = css.indexOf('@media print', at + 1);
    }
    return blocks;
  };

  it('lc-header: one print block that hides the host element', () => {
    expect(printBlocks(header)).toEqual(['@media print { .lc-header-host { display: none; } }']);
  });

  it('lc-app-shell: one print block with no clearance, no background image, no screen height and no nav column, hooks first', () => {
    const fullHeight = '.lc-app-shell--nav-full-height:not(:has(> .lc-app-shell__nav:empty))';
    const withNav = '.lc-app-shell:not(:has(> .lc-app-shell__nav:empty))';
    expect(printBlocks(shell)).toEqual([
      '@media print { .lc-app-shell { --_clearance: var(--lc-app-shell-bottom-clearance, 0px); min-height: 0; background-image: var(--lc-app-shell-bg-image, none); }' +
        // 4.2: nor the column of the side navigation, which stronger rules paint from 1024 px (see below).
        ` ${withNav}, ${withNav}:dir(rtl) { background-image: var(--lc-app-shell-bg-image, none); background-position: 0 0; background-size: auto; background-repeat: repeat; }` +
        // 4.0: on paper the header is no frame: nothing sticky, no ground, no sheet corners.
        ' .lc-app-shell__header { position: static; background: none; } .lc-app-shell__header::after { display: none; }' +
        ` .lc-app-shell, ${fullHeight} { grid-template-columns: minmax(0, 1fr); grid-template-areas: "header" "body" "end" "footer"; }` +
        ` .lc-app-shell > .lc-app-shell__nav, ${fullHeight} > .lc-app-shell__nav { display: none; }` +
        ` .lc-app-shell > .lc-app-shell__footer, ${fullHeight} > .lc-app-shell__footer { padding-left: env(safe-area-inset-left, 0px); }` +
        // 3.61 (085 AC-11): the block also hides `[shell-bottom-bar]` in print, like the bottom nav.
        ' :host ::ng-deep .lc-app-shell__bottom-nav > [shell-bottom-bar] { display: none; }' +
        // 4.0: nor the decorative closing block.
        ' .lc-app-shell__end { display: none; } }',
    ]);
  });

  // Review 071 F-2: the print rules beat the docked and full-height screen
  // rules from 1024 px: same selectors (same weight), later in the file.
  it('print one column from 1024 px: the screen rules it overrides exist and come before the print block', () => {
    const at = shell.indexOf('@media print');
    const screen = shell.slice(0, at);
    const docked = screen.indexOf('@media (min-width: 1024px)');
    expect(docked).toBeGreaterThan(-1);
    // the screen rules that would keep a nav column in print
    expect(screen.slice(docked)).toMatch(/\.lc-app-shell \{\s*grid-template-columns: var\(--_nav-width\) minmax\(0, 1fr\);/);
    expect(screen.slice(docked)).toMatch(/\.lc-app-shell--nav-full-height:not\(:has\(> \.lc-app-shell__nav:empty\)\) \{\s*grid-template-areas: "nav header" "nav body" "nav end" "nav footer";/);
    expect(screen.slice(docked)).toMatch(/\.lc-app-shell--nav-full-height:not\(:has\(> \.lc-app-shell__nav:empty\)\) > \.lc-app-shell__nav \{[^}]*grid-row: 1\/-1;/);
    expect(at).toBeGreaterThan(docked);
  });

  // A4 landscape is about 1046 px wide. The column stood dark behind the left part of the printed page: its rules on
  // the shell are stronger than `.lc-app-shell`, which was all that print set back.
  it('paints nothing on the shell but the hooks: every screen rule for its background is set back at its own weight (4.2)', () => {
    const rules = rulesOf('app-shell/app-shell.component.scss');
    const print = rules.map((rule, index) => ({ rule, index })).filter(({ rule }) => rule.at === '@media print');
    /** The shell itself: no space outside brackets. */
    const onShell = (selector: string) => /^\.lc-app-shell(?!__)/.test(selector) && !/ (?![^(]*\))/.test(selector);
    const painted = rules.flatMap((rule, index) =>
      rule.at === '@media print' ? [] : rule.selectors.filter(onShell).flatMap((selector) =>
        Object.keys(rule.body).filter((property) => /^background-(?!color)/.test(property)).map((property) => ({ selector, property, index })),
      ),
    );
    expect(new Set(painted.map(({ selector }) => selector)).size).toBe(3);
    const left = painted.filter(({ selector, property, index }) =>
      !print.some(({ rule, index: at }) => at > index && rule.selectors.includes(selector) && property in rule.body),
    );
    expect(left).toEqual([]);
    for (const { rule } of print) expect(rule.body['background-image'] ?? 'var(--lc-app-shell-bg-image, none)').toBe('var(--lc-app-shell-bg-image, none)');
  });

  it('the bottom padding below 1024 px still reads the private clearance (0 in print)', () => {
    expect(shell).toMatch(
      /@media \(max-width: 1023\.98px\) \{\s*\.lc-app-shell:has\(> \.lc-app-shell__bottom-nav:not\(:empty\)\) \{\s*padding-bottom: var\(--_clearance\);/,
    );
  });

  it('screen rules keep their values (clearance, background image, screen height)', () => {
    const screen = shell.slice(0, shell.indexOf('@media print'));
    expect(screen).toContain('background-image: var(--lc-app-shell-bg-image, none);');
    expect(screen).toContain('min-height: 100dvh;');
    expect(screen).toMatch(/--_clearance: var\(\s*--lc-app-shell-bottom-clearance,\s*max\(calc\(112px \+ env\(safe-area-inset-bottom, 0px\)\)/);
  });
});
