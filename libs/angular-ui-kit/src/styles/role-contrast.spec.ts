import { valuesOf } from '../testing/css-rules';
import { Foundation, type FoundationProfile } from '../testing/foundation-tokens';

/**
 * The contrast of every pair of roles (WCAG 2.2 AA): text 4.5:1, icons, lines, dots
 * and the keyboard focus 3:1. A component reads roles only (`only-roles.spec.ts`), so
 * a pair rated here holds in each of them and needs no spec of its own there.
 *
 * Every colour comes from the brand colour, so the matrix runs for the default brand
 * and for customer colours that are hard for such a formula: very dark, very light,
 * without any hue, and at the edge of sRGB, where the browser has to reduce the colour.
 */
const BRANDS = { default: '#1a6a79', green: '#0b5d4b', red: '#c8102e', yellow: '#ffcc00', blue: '#0b2e6f', magenta: '#e6007e', violet: '#7b2ff7', white: '#f4f4f4', black: '#111111' };
const THEMES = ['light', 'dark'] as const;
const FRAMES = ['brand', 'light'] as const;

const TEXTS = ['ink', 'ink-2', 'ink-3', 'mark', 'mark-hover'];
const AREAS = [1, 2, 3, 4, 5, 6].map((n) => `area-${n}`);
const TONES = ['success', 'warning', 'danger', 'info', 'pending'];
/** The tones that are written as text. */
const TEXT_TONES = TONES.map((t) => `tone-${t}`);
/** The same meanings as dots, bars and icon boxes; the text beside them is an ink. */
const SIGNALS = [...TONES, 'high', 'medium', 'neutral'].map((t) => `signal-${t}`);

/** A bar or a ring with an accent: its fill, and the track the sheet mixes for it. */
const ACCENTS = [0, 1, 2, 3, 4, 5, 6].map((n) => {
  const rule = valuesOf('progress-bar/progress-bar.component.scss', `.progress-bar--accent-${n}`);
  return { name: `accent ${n}`, fill: rule['--_tone-mark'], track: rule['--_track'] };
});

type Pair = [name: string, ratio: number];

const cases = Object.entries(BRANDS).flatMap(([name, brand]) =>
  THEMES.flatMap((theme) => FRAMES.map((frame) => [`${name}, ${theme}, ${frame} frame`, { theme, frame, brand } as FoundationProfile] as const)),
);

/** Fails with every pair below the minimum, not only the first one. */
function expectAll(minimum: number, pairs: Pair[]): void {
  expect(pairs.filter(([, ratio]) => ratio < minimum)).toEqual([]);
}

/** Each colour on each ground; `under` is what a translucent ground lies on. */
function pairs(scope: Foundation, colors: string[], grounds: string[], under?: string): Pair[] {
  const role = (name: string): string => `var(--lc-${name})`;
  return grounds.flatMap((ground) =>
    colors.map((color): Pair => [`${color} on ${ground}`, scope.contrast(role(color), role(ground), under && role(under))]),
  );
}

/** A tone or a line on the ground that is mixed from it. */
const own = (scope: Foundation, names: string[], suffix: string): Pair[] => names.flatMap((name) => pairs(scope, [name], [`${name}${suffix}`]));

describe('contrast of the roles', () => {
  describe.each(cases)('%s', (_name, profile) => {
    const page = new Foundation(profile);
    const frame = new Foundation({ ...profile, inFrame: true });
    const GROUNDS = ['sheet', 'surface', 'field', 'sunken', 'selected', 'hover'];

    it('text and tones reach 4.5:1 on every ground', () => {
      expectAll(4.5, pairs(page, [...TEXTS, ...TEXT_TONES], GROUNDS));
      expectAll(4.5, pairs(page, ['on-selected'], ['selected']));
    });

    it('a tone reaches 4.5:1 on its soft ground, and so does the text beside it', () => {
      expectAll(4.5, own(page, TEXT_TONES, '-soft'));
      expectAll(4.5, pairs(page, ['ink', 'ink-2'], [...TEXT_TONES, 'tone-neutral'].map((t) => `${t}-soft`)));
    });

    it('text on a full ground reaches 4.5:1', () => {
      expectAll(4.5, pairs(page, ['on-fill'], ['fill', 'fill-hover', 'fill-active']));
      expectAll(4.5, pairs(page, ['on-dark'], ['neutral', 'neutral-hover', 'neutral-active', 'success', 'warning', 'danger', 'info', 'pending'].map((t) => `fill-${t}`)));
      expectAll(4.5, pairs(page, ['on-attention'], ['attention']));
      expectAll(4.5, pairs(page, ['on-member'], [1, 2, 3, 4, 5, 6].map((n) => `member-${n}`)));
    });

    // The edge in the mark shows the shape (`chosen-state.spec.ts`); the fill stays a colour
    // beside it. A navy or a black brand colour was 1.04:1 and 1.3:1 to the dark page.
    it('a full ground stands out from the page and from a card', () => {
      expectAll(1.95, pairs(page, ['fill'], ['sheet']));
      expectAll(1.5, pairs(page, ['fill'], ['surface']));
    });

    it('an icon on a full signal or area reaches 3:1', () => {
      expectAll(3, pairs(page, ['on-tone'], ['mark', ...SIGNALS]));
      expectAll(3, pairs(page, ['on-area'], ['area-0', ...AREAS]));
    });

    // `lc-button` with `variant="secondary"`: 10 % in every state.
    it('text on a tint of itself reaches 4.5:1 on the page, a card and the frame', () => {
      const tint = (scope: Foundation, ground: string, inks = ['mark', 'ink', ...TEXT_TONES]): Pair[] =>
        inks.map((ink): Pair => [
          `${ink} on 10 % of itself on ${ground}`,
          scope.contrast(`var(--lc-${ink})`, `color-mix(in oklab, var(--lc-${ink}) 10%, transparent)`, `var(--lc-${ground})`),
        ]);
      expectAll(4.5, [...tint(page, 'sheet'), ...tint(page, 'surface'), ...tint(frame, 'surface')]);
      // The selected entry of the light frame, painted outside the frame's own scope.
      if (profile.frame === 'light') expectAll(4.5, tint(page, 'frame-selected', ['mark']));
    });

    // On a row with a tint of its own `secondary` loses its tint and stands on the plain surface.
    it('the label of a secondary button on a tinted row reaches 4.5:1 on the plain surface', () => {
      const labels = ['mark', 'ink', ...TEXT_TONES];
      expectAll(4.5, [...pairs(page, labels, ['surface']), ...pairs(frame, labels, ['surface'], 'frame')]);
    });

    // `lc-button` with a `tone` on `outline` and `ghost`, and a toggle that is on, hovered:
    // 4 % of the text colour over the tint of the hovered button.
    it('the label of a pressed button with a tone reaches 4.5:1 on the page, in the frame and in a band', () => {
      const pressed = (scope: Foundation, under: string): Pair[] =>
        [['mark', 'mark-hover', 'selected'], ...TEXT_TONES.map((tone) => [tone, tone, `${tone}-soft`])].map(([ink, label, soft]): Pair => [
          `${label} on 4 % of ${ink} over ${soft} on ${under}`,
          scope.contrast(`var(--lc-${label})`, `color-mix(in oklab, var(--lc-${ink}) 4%, var(--lc-${soft}))`, `var(--lc-${under})`),
        ]);
      const band = new Foundation({ ...profile, inBand: true });
      const brightBand = new Foundation({ ...profile, inBand: 'bright' });
      expectAll(4.5, [...pressed(page, 'surface'), ...pressed(frame, 'frame'), ...pressed(band, 'band-2'), ...pressed(brightBand, 'band-2')]);
    });

    it('field lines, the focus ring, dots and area colours reach 3:1 on every ground', () => {
      expectAll(3, pairs(page, ['field-line', 'focus', 'mark', ...SIGNALS, 'area-0', ...AREAS], GROUNDS));
      // The edge of an empty bar or ring, on every soft ground too.
      expectAll(3, pairs(page, ['field-line'], [...TEXT_TONES, 'tone-neutral'].map((t) => `${t}-soft`)));
    });

    it('the value of a bar reaches 3:1 against its track', () => {
      expectAll(3, pairs(page, ['mark', 'field-line', ...SIGNALS], ['track']));
      expectAll(3, ACCENTS.map(({ name, fill, track }): Pair => [`${name} on its track`, page.contrast(fill, track)]));
    });

    it('text in the frame reaches 4.5:1, icons and lines 3:1, also on the selected and the hovered entry', () => {
      for (const under of [undefined, 'frame']) {
        const grounds = under ? ['selected', 'hover', 'sunken'] : ['sheet'];
        expectAll(4.5, pairs(frame, ['ink', 'ink-2', 'on-selected', ...TEXT_TONES], grounds, under));
        expectAll(3, pairs(frame, ['field-line', 'focus', ...SIGNALS, ...AREAS], grounds, under));
      }
      expectAll(4.5, own(frame, TEXT_TONES, '-soft'));
    });
  });
});

/**
 * Since 4.3: the pair of `::selection` where the roles are dark (`_foundation.scss`). The browser's own
 * colour is a light one there, with the light text of the part still on it.
 */
describe('contrast of selected text on a dark part', () => {
  const SELECTION = valuesOf('styles/_foundation.scss', ':is(:root.system:not(.light)) *::selection', /forced-colors: none.*prefers-color-scheme: dark/);
  const selected = (scope: Foundation, grounds: string[]): Pair[] =>
    grounds.flatMap((ground): Pair[] => {
      const under = `var(--lc-${ground})`;
      return [
        [`text on the selection on ${ground}`, scope.contrast(SELECTION['color'], SELECTION['background-color'], under)],
        // Told from the ground by its lightness, not by its hue alone.
        [`the selection against ${ground}`, scope.contrast(SELECTION['background-color'], under)],
      ];
    });

  it.each(Object.entries(BRANDS))('%s: the text reaches 4.5:1, and so does the selection against its ground', (_name, brand) => {
    expect(Object.keys(SELECTION).sort()).toEqual(['background-color', 'color']);
    const GROUNDS = ['sheet', 'surface', 'field', 'sunken', 'code', 'code-raised'];
    // A light card in a dark part takes the same pair in its light values.
    for (const theme of THEMES) expectAll(4.5, selected(new Foundation({ theme, brand }), GROUNDS));
    expectAll(4.5, selected(new Foundation({ theme: 'light', brand, inFrame: true }), ['frame']));
    expectAll(4.5, selected(new Foundation({ theme: 'light', brand, inBand: true }), ['band-1', 'band-2']));
  });
});

/** Since 4.3: `--lc-tap`, the tint that a phone lays over a part while it is tapped. */
describe('contrast of text under the tint of a tap', () => {
  const tapped = (scope: Foundation, names: string[], grounds: string[], under?: string): Pair[] => {
    const role = (name: string): string => `var(--lc-${name})`;
    // The tint lies over the text too, but there it only takes the ink towards the mark; the ground decides.
    return grounds.flatMap((ground) => names.map((name): Pair => [`${name} on a tapped ${ground}`, scope.contrast(role(name), role('tap'), under ? role(under) : role(ground))]));
  };

  it.each(cases)('%s: ink and ink-2 keep 4.5:1', (_name, profile) => {
    expectAll(4.5, tapped(new Foundation(profile), ['ink', 'ink-2'], ['sheet', 'surface', 'field', 'sunken', 'selected', 'hover']));
    expectAll(4.5, tapped(new Foundation({ ...profile, inFrame: true }), ['ink', 'ink-2'], ['sheet']));
  });

  it.each(Object.entries(BRANDS))('%s: also on a band and a bright band', (_name, brand) => {
    for (const inBand of [true, 'bright'] as const) expectAll(4.5, tapped(new Foundation({ theme: 'light', brand, inBand }), ['ink', 'ink-2'], ['band-1', 'band-2']));
  });
});

describe('contrast of code and terminal output', () => {
  const profiles = THEMES.flatMap((theme) => Object.entries(BRANDS).map(([name, brand]) => [theme, name, brand] as const));

  // The light code grounds are a tint of the brand colour.
  it.each(profiles)('%s, brand %s: every ink and colour reaches 4.5:1 on both code grounds', (theme, _name, brand) => {
    const inks = ['ink', 'ink-2', 'ink-3', 'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'].map((name) => `code-${name}`);
    const scope = new Foundation({ theme, brand });
    expectAll(4.5, pairs(scope, inks, ['code', 'code-raised']));
    // The pressed or hovered button in the head of a code block.
    expectAll(4.5, pairs(scope, ['code-ink', 'code-ink-2'], ['code-line']));
    // Added and removed lines: the text, the line numbers and the sign.
    expectAll(4.5, [...pairs(scope, ['ink', 'ink-2', 'tone-success'], ['code-added']), ...pairs(scope, ['ink', 'ink-2', 'tone-danger'], ['code-removed'])]);
  });
});

// `lc-heatmap` and `lc-stacked-bar-chart` write a value on the colour of its cell or part, in
// black or white (`ink-on-fill` in `internal/chart/_chart-anatomy.scss`).
describe('contrast of a value written on a colour', () => {
  const RULES = [
    ['heatmap/heatmap.component.scss', '.lc-heatmap__cell-value'],
    ['stacked-bar-chart/stacked-bar-chart.component.scss', '.lc-stacked-bar-chart__segment-value'],
    ['stacked-bar-chart/stacked-bar-chart.component.scss', '.lc-stacked-bar-chart__segment:hover + .lc-stacked-bar-chart__segment-value'],
  ];
  /** The luminance below which a sheet takes white. */
  const edges = RULES.map(([file, selector]) => Number(/\((0\.\d+) - y\)/.exec(valuesOf(file, selector, /^@supports/)['fill'] ?? '')?.[1]));

  const value = (scope: Foundation, name: string, fill: string, under?: string): Pair[] => {
    const black = scope.contrast('#000000', fill, under);
    const white = scope.contrast('#ffffff', fill, under);
    return edges.map((edge): Pair => [`a value on ${name}`, black * 0.05 - 0.05 < edge ? white : black]);
  };

  it.each(cases)('%s: 4.5:1 on every area colour and on every step of a heatmap', (_name, profile) => {
    const grounds: [name: string, scope: Foundation, under: string][] = [
      ['a card', new Foundation(profile), 'surface'],
      ['the frame', new Foundation({ ...profile, inFrame: true }), 'frame'],
      ['a band', new Foundation({ ...profile, inBand: true }), 'band-2'],
      ['a bright band', new Foundation({ ...profile, inBand: 'bright' }), 'band-2'],
    ];
    for (const [place, scope, ground] of grounds) {
      const under = `var(--lc-${ground})`;
      // A hovered part of a bar is painted with an opacity of 0.8.
      expectAll(4.5, ['area-0', ...AREAS].flatMap((area) => [
        ...value(scope, `${area} in ${place}`, `var(--lc-${area})`),
        ...value(scope, `${area} hovered in ${place}`, `color-mix(in srgb, var(--lc-${area}) 80%, ${under})`),
      ]));
      const steps = Array.from({ length: 21 }, (_, i) => i * 5);
      expectAll(4.5, steps.flatMap((step) => value(scope, `${step} % in ${place}`, `color-mix(in srgb, var(--lc-mark) ${step}%, var(--lc-selected))`, under)));
    }
  });
});
