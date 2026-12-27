import { valuesOf } from '../../testing/css-rules';

/**
 * The circle of a list row is a length in px, its initials grow with the text: at 200 %
 * text they left it (4.1). jsdom lays nothing out, so the sizes come from the compiled CSS.
 */
describe('the initials of a list row', () => {
  const file = 'list/list.component.scss';
  const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;
  const INITIALS = '.lc-list__avatar-initials';
  const REM: Readonly<Record<string, number>> = { '--lc-font-size-xs': 0.75, '--lc-font-size-sm': 0.875, '--lc-font-size-base': 1 };

  /** The share of the circle the letters take at enlarged text, the same for every size of the list. */
  const enlarged = valuesOf(file, `.lc-list ${INITIALS}`, ENLARGED)['font-size'] ?? '';
  const share = Number(enlarged.match(/^calc\(var\(--_lc-list-lead\) \* ([\d.]+)\)$/)?.[1]);

  it.each([
    ['md', '.lc-list', INITIALS, 14],
    ['sm', '.lc-list--sm', `.lc-list--sm ${INITIALS}`, 12],
    ['lg', '.lc-list--lg', `.lc-list--lg ${INITIALS}`, 16],
  ])('%s: stop growing before they leave their circle', (_size, list, initials, normal) => {
    const circle = Number(valuesOf(file, list)['--_lc-list-lead'].replace('px', ''));
    const rem = REM[valuesOf(file, initials)['font-size'].slice('var('.length, -1)];
    expect(rem * 16).toBe(normal);
    // From 125 % text on they keep the size they have there: no step down when the rule sets in.
    expect(circle * share).toBeGreaterThan(normal);
    expect(circle * share).toBeLessThan(rem * 20 + 0.2);
    // "MW", the widest pair, is 1.87 em wide with capitals of 0.73 em: its corners stay
    // 2.5 px inside the circle.
    expect(circle / 2 - (Math.hypot(1.87, 0.73) * circle * share) / 2).toBeGreaterThan(2.5);
  });
});
