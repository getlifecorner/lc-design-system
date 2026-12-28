import { resolve } from 'path';
import { compile } from 'sass';

/**
 * On paper the active filter reads without its fill (since 4.3): a browser leaves the fill
 * out unless the reader prints background graphics, and the light label then stood on white.
 */
const CSS = compile(resolve(__dirname, 'gallery.component.scss')).css.replace(/\s+/g, ' ');
const PRINT_AT = CSS.indexOf('@media print');
const PRINT = PRINT_AT < 0 ? '' : CSS.slice(PRINT_AT);

describe('lc-gallery on paper', () => {
  it('prints the active filter without a fill, its label and line in the colour of a chosen part', () => {
    const rule = /([^{}]*gallery__filter-btn--active[^{}]*)\{([^{}]*)\}/.exec(PRINT);
    expect(rule?.[2]).toContain('background: transparent;');
    expect(rule?.[2]).toContain('color: var(--lc-mark);');
    expect(rule?.[2]).toContain('border-color: currentColor;');
  });

  it('is as heavy as the hover rule and stands after it, for a page printed with the pointer on the filter', () => {
    expect(PRINT).toContain('.gallery__filter-btn.gallery__filter-btn--active {');
    expect(CSS.indexOf('.gallery__filter-btn--active:hover')).toBeGreaterThan(-1);
    expect(CSS.indexOf('.gallery__filter-btn--active:hover')).toBeLessThan(PRINT_AT);
  });

  it('leaves the choice of printing fills to the reader', () => {
    expect(PRINT).not.toContain('print-color-adjust');
  });
});
