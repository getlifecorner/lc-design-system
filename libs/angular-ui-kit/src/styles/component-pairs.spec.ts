import { componentSheets, rulesOf } from '../testing/css-rules';
import { Foundation } from '../testing/foundation-tokens';

/**
 * The role matrix rates role on role. This sweep rates what the component sheets make
 * of it: every rule that sets a text colour and a ground, and every ground a component
 * mixes itself, which then carries the inherited ink. A rule whose colours come from
 * another rule (a local property, `inherit`, a gradient) is out of its reach.
 */
const THEMES = ['light', 'dark'] as const;
const UNDER = ['var(--lc-surface)', 'var(--lc-sheet)', 'var(--lc-field)'];
const TONES = ['success', 'warning', 'danger', 'info', 'pending'];

/** Rated elsewhere, or not text: each entry has to be needed (last test). */
const EXCEPTIONS: Record<string, string> = {
  'code-block': 'its own dark palette, rated by role-contrast.spec.ts',
  gallery: 'white icons on the lightbox ground, which is dark in both themes',
};

interface Pair {
  sheet: string;
  selector: string;
  color: string;
  ground: string;
  own: Record<string, string>;
}

const pairs: Pair[] = componentSheets.flatMap((file) =>
  rulesOf(file)
    .filter((rule) => !/forced-colors|print/.test(rule.at) && !/:disabled|--disabled/.test(rule.selectors.join()))
    .flatMap((rule) => {
      const ground = rule.body['background-color'] ?? rule.body['background'];
      if (!ground || ground === 'none') return [];
      const mixed = /^color-mix/.test(ground) && !/currentColor|--lc-(hairline|scrim)\b/.test(ground);
      const inks = rule.body['color'] ? [rule.body['color']] : mixed ? ['var(--lc-ink)', 'var(--lc-ink-2)'] : [];
      const own = Object.fromEntries(Object.entries(rule.body).filter(([name]) => name.startsWith('--')));
      return inks.map((color) => ({ sheet: file.split('/')[0], selector: rule.selectors.join(', '), color, ground, own }));
    }),
);

const toneSets = (pair: Pair): Record<string, string>[] =>
  /--_tone/.test(pair.color + pair.ground)
    ? TONES.map((tone) => ({
        '--_tone': `var(--lc-tone-${tone})`,
        '--_tone-soft': `var(--lc-tone-${tone}-soft)`,
        '--_tone-fill': `var(--lc-fill-${tone})`,
      }))
    : [{}];

/** The lowest contrast of a pair, or `null` when its colours come from another rule. */
function rate(pair: Pair, theme: (typeof THEMES)[number]): number | null {
  const clean = (value: string) => value.replace(/\s*!important$/, '');
  try {
    return Math.min(
      ...toneSets(pair).flatMap((tones) => {
        const page = new Foundation({ theme, own: { ...tones, ...pair.own } });
        return UNDER.map((under) => page.contrast(clean(pair.color), clean(pair.ground), under));
      }),
    );
  } catch (error) {
    if (/is not defined|not a colour|unknown colour function/.test((error as Error).message)) return null;
    throw error;
  }
}

const rated = THEMES.flatMap((theme) =>
  pairs.map((pair) => ({ ...pair, theme, ratio: rate(pair, theme) })).filter((pair) => pair.ratio !== null),
);
const weak = rated.filter((pair) => (pair.ratio as number) < 4.5);

describe('text on the grounds of the components', () => {
  it('reaches most of the pairs', () => {
    expect(rated.length).toBeGreaterThan(350);
  });

  it('has at least 4.5:1 in both themes, for every tone', () => {
    const found = weak
      .filter(({ sheet }) => !(sheet in EXCEPTIONS))
      .map(({ ratio, theme, sheet, selector, color, ground }) => `${ratio} ${theme} ${sheet} ${selector}: ${color} on ${ground}`);
    expect(found).toEqual([]);
  });

  it('keeps no exception that is not needed', () => {
    const used = new Set(weak.map(({ sheet }) => sheet));
    expect(Object.keys(EXCEPTIONS).filter((sheet) => !used.has(sheet))).toEqual([]);
  });
});
