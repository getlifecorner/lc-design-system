import { compile } from 'sass';
import { join } from 'path';

/**
 * 4.0: the visually hidden text of an item (its badge count, its busy state) is
 * positioned against the item, not against the panel. With an absolute child of the
 * panel, a badge on the eleventh of 13 items made the panel scroll a few pixels in a
 * window 600 px high, although only the list should scroll.
 */
describe('lc-sidenav hidden text (4.0)', () => {
  const css = compile(join(__dirname, 'sidenav.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rule = (selector: string): string => {
    const at = css.indexOf(`${selector} {`);
    return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
  };

  it('the item is the containing block of its sr-only text', () => {
    expect(rule('.lc-sidenav__nav-item')).toMatch(/position: relative;/);
  });

  it('the hidden text stays absolute and 1 px, so it takes no space', () => {
    expect(rule('.lc-sidenav__sr-only')).toMatch(/position: absolute;[^}]*width: 1px;[^}]*height: 1px;/);
  });
});
