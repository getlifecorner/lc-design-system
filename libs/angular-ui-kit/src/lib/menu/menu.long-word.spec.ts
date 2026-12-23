import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';

/**
 * 3.53 (request 074): backlog 072-n3 (AC-6), a single over-long word in an
 * item label wraps instead of being clipped; 072-n1 (AC-4), the `position`
 * JSDoc names the 360 px side-position limit. Normal labels render as before
 * (story-shots compare, build.md).
 */
describe('lc-menu long words and the side-position note (3.53, request 074)', () => {
  const css = compile(resolve(__dirname, 'menu.component.scss')).css;

  it('the item label wraps anywhere, in the type of the panel (4.0: --lc-text)', () => {
    const at = css.indexOf('\n.lc-menu__item-label {');
    expect(css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).trim().replace(/\s+/g, ' ')).toBe(
      'font-size: inherit; font-weight: var(--lc-font-weight-medium); line-height: var(--lc-line-height-tight); overflow-wrap: anywhere;',
    );
  });

  it('the position JSDoc names the 16 px of room a side position needs at 360 px', () => {
    const source = readFileSync(resolve(__dirname, 'menu.component.ts'), 'utf8');
    const jsdoc = /\/\*\*((?:(?!\*\/)[^])*)\*\/\s*readonly position = input/.exec(source)?.[1].replace(/\s*\*\s*/g, ' ') ?? '';
    expect(jsdoc).toContain(
      'At 360 px a side position needs 16 px of room beside the anchor (the two 8 px viewport margins); with less, the panel is pushed to a gap of about 0 and may cover a centred anchor.',
    );
    expect(jsdoc).toContain("@default 'bottom-right'");
  });
});
