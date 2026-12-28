import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../../testing/css-rules';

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

/**
 * Since 4.2: in a panel with a cap (`maxWidth`) the marks of a row take 128 px at 200 % text, so in a
 * window of 320 px „System“ and „Dunkel“ ended up to 8.8 px past the panel. The label goes under its
 * sample when its longest word has no room beside it, and stands on the text column of the other rows.
 */
describe('lc-menu a long word beside a sample (4.2)', () => {
  const file = 'menu/menu.component.scss';
  const row = '.lc-menu__dropdown--capped .lc-menu__item--toggle:has(> .lc-menu__item-swatch)';

  it('the row wraps at the longest word of its label, only in a panel with a cap', () => {
    expect(valuesOf(file, row)).toEqual({ 'flex-wrap': 'wrap', 'row-gap': 'var(--lc-gap-xs)' });
    expect(valuesOf(file, `${row} > .lc-menu__item-content`)['flex-basis']).toBe('min-content');
    // Without a cap the panel is as wide as its longest word: a row that may wrap would make it narrower.
    expect(valuesOf(file, '.lc-menu__item--toggle:has(> .lc-menu__item-swatch)')).toEqual({});
    expect(valuesOf(file, '.lc-menu__item')['flex-wrap']).toBeUndefined();
  });

  it('on its own line the label starts on the text column; on one line the two margins cancel out', () => {
    expect(valuesOf(file, `${row} > .lc-menu__item-content`)['margin-inline-start']).toBe('calc(1.25rem + var(--_slot-gap))');
    expect(valuesOf(file, `${row} > :has(+ .lc-menu__item-content)`)).toEqual({ 'margin-inline-end': 'calc(-1.25rem - var(--_slot-gap))' });
  });

  it('a word longer than the line breaks at its end', () => {
    expect(valuesOf(file, `${row} > .lc-menu__item-content`)).toMatchObject({
      'min-inline-size': '0',
      'max-inline-size': 'calc(100% - 1.25rem - var(--_slot-gap))',
    });
    expect(valuesOf(file, '.lc-menu__item--toggle .lc-menu__item-label')['overflow-wrap']).toBe('break-word');
  });
});
