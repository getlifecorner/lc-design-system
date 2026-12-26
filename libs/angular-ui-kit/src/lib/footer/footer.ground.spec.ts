import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { Foundation } from '../../testing/foundation-tokens';

/**
 * `--lc-footer-bg` (4.1): a ground of your own in every variant. The text keeps the
 * colour of the variant, so the docs say which variant belongs on which ground; the
 * grounds of the story are rated here, on the text they carry.
 */
const SHEET = 'footer/footer.component.scss';
const story = readFileSync(resolve(__dirname, 'footer.stories.ts'), 'utf-8');
const GROUNDS = [...story.matchAll(/\{ variant: '(\w+)', ground: '([^']+)'/g)].map((m) => [m[1], m[2]] as const);

const BRANDS = ['#1a6a79', '#0b5d4b', '#c8102e', '#ffcc00', '#0b2e6f', '#e6007e', '#7b2ff7', '#f4f4f4', '#111111', '#00b140', '#00a99d', '#00aeef', '#f07d00', '#ffee00', '#6b6660'];

describe('lc-footer: a ground of your own (4.1)', () => {
  it.each([
    ['default', 'none'],
    ['primary', 'linear-gradient(112deg, var(--lc-band-1), var(--lc-band-2))'],
    ['dark', 'var(--lc-ground-0)'],
    ['neutral', 'var(--lc-sunken)'],
  ])('%s reads the hook and has the ground of 4.0 without it', (variant, ground) => {
    const own = valuesOf(SHEET, `.footer--${variant}`);
    expect(own['background']).toBe(`var(--lc-footer-bg, ${ground})`);
    expect(own['background-color']).toBeUndefined();
  });

  it('the hook is read, never declared, so a value on an ancestor reaches the footer', () => {
    expect(rulesOf(SHEET).filter((rule) => '--lc-footer-bg' in rule.body)).toEqual([]);
  });

  describe('the grounds of the story', () => {
    it('shows one for each variant', () => {
      expect(GROUNDS.map(([variant]) => variant)).toEqual(['dark', 'primary', 'default', 'neutral']);
    });

    const cases = GROUNDS.flatMap(([variant, ground]) => (['light', 'dark'] as const).map((theme) => [variant, theme, ground] as const));

    it.each(cases)('%s, %s: titles, links and the copyright reach 4.5:1, the focus ring 3:1', (variant, theme, ground) => {
      const weak = BRANDS.flatMap((brand) => {
        // The hook gets its value on an ancestor, outside the band; the text is the band's own.
        const page = new Foundation({ theme, brand });
        const text = new Foundation({ theme, brand, inBand: variant === 'dark' || variant === 'primary' });
        const ends = ground.startsWith('linear-gradient') ? (ground.match(/#[0-9a-f]{6}/g) ?? []) : [ground];
        return ends.flatMap((end) => {
          const painted = '#' + page.painted(end).map((v) => v.toString(16).padStart(2, '0')).join('');
          return [['ink', 4.5], ['ink-2', 4.5], ['focus', 3]]
            .map(([role, least]) => ({ brand, painted, role, least, ratio: text.contrast(`var(--lc-${role})`, painted) }))
            .filter(({ ratio, least }) => ratio < Number(least));
        });
      });
      expect(weak).toEqual([]);
    });
  });
});
