import { valuesOf } from '../../testing/css-rules';

/**
 * 4.3.1: at 200 % text the collapse button was 88 × 88 px on a rail of 66 px, with its icon 22 px
 * beside the items' icons. Its box is in px now, as the rail is. jsdom lays nothing out, so the
 * lengths are read from the compiled CSS of both components and added up for the root sizes.
 */
describe.each(['sidenav/sidenav.component.scss', 'sidenav-placeholder/sidenav-placeholder.component.scss'])('the collapse button in %s (since 4.3.1)', (file) => {
  const BUTTON = '.lc-sidenav__collapse-toggle';
  const ROW = '.lc-sidenav__collapse-row';
  const SM = '.lc-sidenav--docked.lc-sidenav--items-sm';
  const FINE = /^@media \(min-width: 1024px\) and \(pointer: fine\)$/;
  /** The insets of the docked rail, `--lc-sidenav-nav-padding-inline` and `--lc-sidenav-item-padding-inline`. */
  const INSETS: Record<string, string> = { '--lc-sidenav-nav-padding-inline': '10px', '--lc-sidenav-item-padding-inline': '13px' };

  /** A sum of px, rem and steps of the spacing scale in px at a root size. */
  const px = (value: string, root: number): number => {
    const sum = value.replace(/^calc\((.*)\)$/, '$1').replace(/var\((--[\w-]+)\)/g, (_, name: string) => INSETS[name] ?? `${Number(name.match(/^--lc-space-(\d+)$/)?.[1]) / 4}rem`);
    return sum.split(/ (?=[+-] )/).reduce((total, part) => {
      const [, sign, number, unit] = part.match(/^([+-]?) ?([\d.]+)(px|rem)$/) ?? [];
      return total + (sign === '-' ? -1 : 1) * Number(number) * (unit === 'rem' ? root : 1);
    }, 0);
  };
  const inlineOf = (values: Record<string, string>): string => values['padding-inline'] ?? values['padding'].match(/^var\([\w-]+\) (.*)$/)?.[1] ?? '';

  it('is 44 × 44 px at every text size, 36 × 36 px in a rail with small rows and a mouse', () => {
    expect(valuesOf(file, BUTTON)).toMatchObject({ flex: 'none', width: '44px', height: '44px' });
    expect(valuesOf(file, `${SM} ${BUTTON}`, FINE)).toEqual({ width: '36px', height: '36px' });
  });

  it('stands in the middle of the collapsed rail', () => {
    expect(valuesOf(file, `.lc-sidenav--collapsed ${ROW}`)).toEqual({ padding: 'var(--lc-space-2) 0', 'justify-content': 'center' });
  });

  it.each([16, 20, 32])('has its icon on the icons of the items, expanded, at a root of %s px', (root) => {
    expect(px(inlineOf(valuesOf(file, ROW)), root) + 22).toBe(10 + 13 + 10);
    // Small rows: the 36 px button stood 3 px before the icons.
    expect(px(inlineOf(valuesOf(file, `${SM}:not(.lc-sidenav--collapsed) ${ROW}`, FINE)), root) + 18).toBe(10 + 13 + 10);

    // The transparent rail: 24 px beside the pills, and the inset of a pill.
    expect(valuesOf(file, '.lc-sidenav--transparent .lc-sidenav__nav--docked')['padding']).toContain('3rem 24px 1.5rem');
    expect(valuesOf(file, '.lc-sidenav--transparent .lc-sidenav__nav-item')['padding']).toBe('0 var(--lc-space-4)');
    const pill = 24 + root + 10;
    expect(px(inlineOf(valuesOf(file, `.lc-sidenav--transparent ${ROW}`)), root) + 22).toBe(pill);
    expect(px(inlineOf(valuesOf(file, `${SM}.lc-sidenav--transparent:not(.lc-sidenav--collapsed) ${ROW}`, FINE)), root) + 18).toBe(pill);
  });
});

it('the collapse button of a rail with small rows is pressed on 44 × 44 px (since 4.3.1)', () => {
  const fine = /^@media \(min-width: 1024px\) and \(pointer: fine\)$/;
  const button = '.lc-sidenav__collapse-toggle';
  expect(valuesOf('sidenav/sidenav.component.scss', button)).toMatchObject({ position: 'relative' });
  const ring = valuesOf('sidenav/sidenav.component.scss', `.lc-sidenav--docked.lc-sidenav--items-sm ${button}::before`, fine);
  expect(ring).toMatchObject({ position: 'absolute', inset: '-4px' });
});
