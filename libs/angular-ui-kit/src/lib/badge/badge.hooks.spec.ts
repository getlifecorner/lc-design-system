import { resolve } from 'path';
import { compile } from 'sass';

/**
 * The colour hooks `--lc-badge-bg / -fg / -border` win from any ancestor. The
 * tone mixin sets the private colours (`--_tone`, `--_tone-soft`, `--_tone-line`)
 * on each `.lc-badge--<tone>`; the base rule reads the public hooks first.
 */
const css = '\n' + compile(resolve(__dirname, 'badge.component.scss')).css;

function rule(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  expect([selector, start > -1]).toEqual([selector, true]);
  return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
}

describe('lc-badge colour hooks win from any ancestor (3.42)', () => {
  it('the base rule reads the public hook, then the tone\'s private value', () => {
    // Sass emits the declarations after the nested size rules as a second `.lc-badge {}` block.
    const base = [...css.matchAll(/\n\.lc-badge \{([^}]*)\}/g)].map((m) => m[1].replace(/\s+/g, ' ')).join(' ');
    expect(base).toContain('background-color: var(--lc-badge-bg, var(--_tone-soft));');
    expect(base).toContain('color: var(--lc-badge-fg, var(--_tone));');
    expect(base).toContain('border: 1px solid var(--lc-badge-border, var(--_tone-line));');
  });

  it.each(['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending'])(
    'tone %s sets the private colours of the tone mixin',
    (tone) => {
      expect(rule(`.lc-badge--${tone}`)).toMatch(
        // 4.0: `--_tone-mark` is the signal colour of a dot or a bar.
        /^--_tone: [^;]+; --_tone-mark: [^;]+; --_tone-soft: [^;]+; --_tone-line: [^;]+; --_tone-fill: [^;]+;$/,
      );
    },
  );

  it('no rule of the badge declares a public hook any more', () => {
    expect(css).not.toMatch(/--lc-badge-(bg|fg|border)\s*:/);
  });
});
