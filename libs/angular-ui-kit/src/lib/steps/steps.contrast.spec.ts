import { tokenContrast, type Theme } from '../../testing/theme-tokens';

/**
 * lc-steps contrast (3.55, request 076, AC-12, design §5), computed from the
 * theme files: the number on its node fill, the node's border and the texts
 * on every page surface a section can give it (page, low page, surface, the
 * raised card, the grey section `--color-neutral-50`). Floored to 2 decimals.
 * Design §5 quotes page and grey section (light 8.48 / 4.17 / 16.97 / 7.23);
 * the low page and a dark raised card (#1a2c3a) give the lowest values below.
 */
const SURFACES = ['--color-background', '--color-background-low', '--color-surface', '--color-surface-raised', '--color-neutral-50'];
const worst = (theme: Theme, fg: string, bg?: string) => Math.min(...SURFACES.map((s) => tokenContrast(theme, fg, bg ?? s, s)));

describe('lc-steps contrast (AC-12)', () => {
  it.each<[Theme, number, number, number, number]>([
    // [theme, number on node, circle border, label, description] (worst surface)
    ['light', 8.48, 4.15, 16.88, 7.19],
    ['dark', 6.35, 7.57, 13.15, 9.25],
  ])('%s: number %s, circle border %s, label %s, description %s', (theme, number, border, label, description) => {
    const values = [
      worst(theme, '--color-on-primary-subtle', '--color-primary-subtle'),
      worst(theme, '--color-primary-500'),
      worst(theme, '--color-text-primary'),
      worst(theme, '--color-text-secondary'),
    ];
    expect(values).toEqual([number, border, label, description]);
    expect(values[0]).toBeGreaterThanOrEqual(4.5);
    expect(values[1]).toBeGreaterThanOrEqual(3);
    expect(values[2]).toBeGreaterThanOrEqual(4.5);
    expect(values[3]).toBeGreaterThanOrEqual(4.5);
  });
});
