import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { valuesOf } from '../testing/css-rules';
import { Foundation } from '../testing/foundation-tokens';

/**
 * A band (`.lc-band`) is a coloured area that is dark in both themes: `lc-hero`,
 * `lc-summary-band`, a dark footer. With `.lc-band--bright` it is an orange or an amber
 * with dark text. It is a scope of roles, not a list of rules per component: whatever
 * stands on it reads the same roles with the band's values. So the pairs are rated once
 * here, for the brand colours of `role-contrast.spec.ts`, for strong greens and cyans,
 * for warm colours, and for every colour a hero can have.
 */
const BRANDS = {
  default: '#1a6a79',
  green: '#0b5d4b',
  red: '#c8102e',
  yellow: '#ffcc00',
  blue: '#0b2e6f',
  magenta: '#e6007e',
  violet: '#7b2ff7',
  white: '#f4f4f4',
  black: '#111111',
  // A strong green or cyan is the brightest hue of its lightness: the hard case for text on the glow.
  'strong green': '#00b140',
  teal: '#00a99d',
  cyan: '#00aeef',
  // A dark shade of these would be a brown.
  orange: '#f07d00',
  lemon: '#ffee00',
  'warm grey': '#6b6660',
};

const heroScss = readFileSync(resolve(__dirname, '../lib/hero/hero.component.scss'), 'utf8');
const rolesScss = readFileSync(resolve(__dirname, '_roles.scss'), 'utf8');
// The fixed hues of the hero, and the six project accents (4.0): the area colours of both themes,
// because a band is dark in both and an unregistered property is resolved where it is used.
const HERO_COLORS = {
  ...Object.fromEntries([...heroScss.matchAll(/:host\(\.lc-hero--([\w-]+)\) \{\s*--lc-band-color: (#[0-9a-f]{6});/g)].map((m) => [`hero ${m[1]}`, m[2]])),
  ...Object.fromEntries(
    [...rolesScss.matchAll(/--lc-area-([1-6]): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)/g)].flatMap((m) => [
      [`hero accent ${m[1]}, light`, m[2]],
      [`hero accent ${m[1]}, dark`, m[3]],
    ]),
  ),
};

/** The hero colours whose dark shade is a brown (`HeroComponent.bright`). */
const WARM = Object.fromEntries(Object.entries(HERO_COLORS).filter(([name]) => /^hero (warning|accent [24],)/.test(name)));

type Pair = [name: string, ratio: number];

const expectAll = (minimum: number, pairs: Pair[]): void => expect(pairs.filter(([, ratio]) => ratio < minimum)).toEqual([]);
const role = (name: string): string => `var(--lc-${name})`;

const AREAS = [0, 1, 2, 3, 4, 5, 6].map((n) => `area-${n}`);
const TONES = ['success', 'warning', 'danger', 'info', 'pending'].map((t) => `tone-${t}`);
const SIGNALS = ['success', 'warning', 'danger', 'info', 'pending', 'high', 'medium', 'neutral'].map((s) => `signal-${s}`);
const GROUNDS = ['band-1', 'band-2', 'band-glow'];

/** Colours on the band itself and on a tile or a hovered or selected part of it. */
const onBand = (band: Foundation, colors: string[]): Pair[] =>
  GROUNDS.flatMap((ground) =>
    colors.flatMap((color): Pair[] => [
      [`${color} on ${ground}`, band.contrast(role(color), role(ground))],
      ...['band-tile', 'hover', 'selected', 'sunken'].map((part): Pair => [`${color} on ${part} on ${ground}`, band.contrast(role(color), role(part), role(ground))]),
    ]),
  );

describe('contrast on a band', () => {
  it('reads the four hero colours and both values of the six accents besides the brand colour', () => {
    expect(Object.keys(HERO_COLORS)).toHaveLength(16);
    expect(Object.keys(WARM)).toHaveLength(5);
  });

  const cases = [
    ...Object.entries(BRANDS).map(([name, brand]) => [name, new Foundation({ theme: 'light', brand, inBand: true })] as const),
    ...Object.entries(HERO_COLORS).map(([name, color]) => [name, new Foundation({ theme: 'light', inBand: name in WARM ? 'bright' : true, own: { '--lc-band-color': color } })] as const),
    // An app can put the bright form on a band of its own, whatever its colour is.
    ...Object.entries(BRANDS).map(([name, brand]) => [`${name}, bright`, new Foundation({ theme: 'dark', brand, inBand: 'bright' })] as const),
  ];

  it.each(cases)('%s: text reaches 4.5:1; lines, the focus ring, icons and tones 3:1', (_name, band) => {
    expectAll(4.5, onBand(band, ['ink', 'ink-2', 'ink-3', 'mark', 'mark-hover', 'on-selected']));
    expectAll(3, onBand(band, ['field-line', 'focus', ...AREAS, ...TONES, ...SIGNALS]));
  });

  // An error text under a field stands on the band itself. The bright form is measured for the colours it is made for.
  it.each(cases.filter(([name]) => !name.endsWith(', bright')))('%s: a tone reaches 4.5:1 as text on the band', (_name, band) => {
    expectAll(4.5, GROUNDS.flatMap((ground) => TONES.map((tone): Pair => [`${tone} on ${ground}`, band.contrast(role(tone), role(ground))])));
  });

  it.each(cases)('%s: a tone reaches 4.5:1 on its soft ground, a badge on a band', (_name, band) => {
    expectAll(4.5, TONES.map((tone): Pair => [`${tone} on its soft ground`, band.contrast(role(tone), role(`${tone}-soft`))]));
  });

  // `lc-button` with `variant="secondary"` in a band: with a tone it stands on that tone's soft ground, as the
  // badge above, and on a hovered or selected row, without a tone, on the plain surface.
  it.each(cases)('%s: the label of a secondary button reaches 4.5:1 on the surface of a tinted row', (_name, band) => {
    expectAll(4.5, GROUNDS.flatMap((ground) => ['mark', 'ink'].map((ink): Pair => [`${ink} on the surface on ${ground}`, band.contrast(role(ink), role('surface'), role(ground))])));
    expectAll(4.5, GROUNDS.flatMap((ground) => TONES.map((tone): Pair => [`${tone} on its soft ground on ${ground}`, band.contrast(role(tone), role(`${tone}-soft`), role(ground))])));
  });

  // `[slot=status]` of `lc-summary-band` (4.1): a badge of any tone (`_tones.scss`), or a dot with its text.
  it.each(cases)('%s: a status beside a value: the badge of every tone and the text beside a dot reach 4.5:1, the dot 3:1', (_name, band) => {
    const badges = [...TONES.map((tone) => [tone, `${tone}-soft`]), ['ink-2', 'tone-neutral-soft'], ['mark', 'selected']];
    expectAll(4.5, GROUNDS.flatMap((ground) => [
      ...badges.map(([text, soft]): Pair => [`${text} on ${soft} on ${ground}`, band.contrast(role(text), role(soft), role(ground))]),
      [`ink on ${ground}`, band.contrast(role('ink'), role(ground))] as Pair,
    ]));
    const dots = ['mark', ...['neutral', 'success', 'warning', 'danger', 'info', 'pending'].map((tone) => `signal-${tone}`)];
    expectAll(3, GROUNDS.flatMap((ground) => dots.map((dot): Pair => [`${dot} on ${ground}`, band.contrast(role(dot), role(ground))])));
  });

  it.each(cases)('%s: the text of the main button reaches 4.5:1 at rest, hovered and pressed, its fill 3:1 on the band', (_name, band) => {
    const fills = ['fill', 'fill-hover', 'fill-active'];
    expectAll(4.5, fills.map((fill): Pair => [`on-fill on ${fill}`, band.contrast(role('on-fill'), role(fill))]));
    expectAll(3, GROUNDS.flatMap((ground) => fills.map((fill): Pair => [`${fill} on ${ground}`, band.contrast(role(fill), role(ground))])));
  });

  it.each(cases)('%s: the value of a bar reaches 3:1 against its track', (_name, band) => {
    expectAll(3, GROUNDS.map((ground): Pair => [`mark on track on ${ground}`, band.contrast(role('mark'), role('track'), role(ground))]));
  });
});

/**
 * The second colour of a hero's title (`titleHighlight`, 4.1): one formula per kind of ground,
 * read from the sheet. On the ground itself 4.5:1 at every size of the title; only on the lines
 * of `showGrid` the 3:1 of large text, because a smaller title has no lines behind it
 * (`hero.title-media.spec.ts`).
 */
describe('the highlighted part of a hero title', () => {
  const formula = (selector: string): string => valuesOf('hero/hero.component.scss', selector)['--_highlight'];
  const [dark, bright] = ['.hero', ':host(.lc-band--bright) .hero'].map(formula);
  const lowest = (band: Foundation, value: string): number => Math.min(...GROUNDS.map((ground) => band.contrast(value, role(ground))));
  const inBand = (color: string, form: true | 'bright'): Foundation => new Foundation({ theme: 'light', inBand: form, own: { '--lc-band-color': color } });
  const cool = Object.entries(HERO_COLORS).filter(([name]) => !(name in WARM));

  it.each([...Object.entries(BRANDS), ...cool])('%s: reaches 4.5:1 on a dark band', (_name, color) => {
    expect(lowest(inBand(color, true), dark)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(Object.entries(WARM))('%s: reaches 4.5:1 on a bright band', (_name, color) => {
    expect(lowest(inBand(color, 'bright'), bright)).toBeGreaterThanOrEqual(4.5);
  });

  it('the lowest values of the docs: 4.65 on the dark bands, 4.71 on the bright ones', () => {
    expect(Math.min(...[...Object.values(BRANDS), ...cool.map(([, color]) => color)].map((color) => lowest(inBand(color, true), dark)))).toBe(4.65);
    expect(Math.min(...Object.values(WARM).map((color) => lowest(inBand(color, 'bright'), bright)))).toBe(4.71);
  });

  // `showGrid` draws on `aurora`: the brand colour or an accent. Rated at full strength, without its mask.
  const gridded = [...Object.keys(BRANDS), ...Object.keys(HERO_COLORS).filter((name) => name.startsWith('hero accent'))];
  const onLines = (name: string, crossing = false): number => {
    const color = { ...BRANDS, ...HERO_COLORS }[name] as string;
    const [band, value] = name in WARM ? [inBand(color, 'bright'), bright] : [inBand(color, true), dark];
    const line = (ground: string): string => `#${band.painted(role('band-tile'), role(ground)).map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    return Math.min(...GROUNDS.map((ground) => band.contrast(value, role('band-tile'), crossing ? line(ground) : role(ground))));
  };

  it.each(gridded)('%s: reaches 3:1 on the lines of the grid, also where two of them cross', (name) => {
    expect(onLines(name)).toBeGreaterThanOrEqual(3);
    expect(onLines(name, true)).toBeGreaterThanOrEqual(3);
  });

  it('the lowest value of the docs on a line: 3.91, less than a small title needs', () => {
    expect(gridded).toHaveLength(27);
    expect(Math.min(...gridded.map((name) => onLines(name)))).toBe(3.91);
  });
});

describe('the hue of a shade', () => {
  const band = (color: string): Foundation => new Foundation({ theme: 'light', inBand: true, own: { '--lc-band-color': color } });
  const colors = Object.entries({ ...BRANDS, ...HERO_COLORS });
  const slates = /^(yellow|orange|lemon|warm grey|white|black|hero neutral)$/;

  it.each(colors.filter(([name]) => slates.test(name)))('%s: gives a slate, never a brown or a plain grey', (_name, color) => {
    const shades = GROUNDS.map((ground) => band(color).painted(role(ground)));
    shades.push(new Foundation({ theme: 'light', brand: color, inFrame: true }).painted(role('frame')));
    expect(shades.filter(([r, g, b]) => !(r < g && g < b))).toEqual([]);
  });

  it('every other colour keeps its hue: a red stays a red, a green a green', () => {
    const strongest = (color: string): number => { const shade = band(color).painted(role('band-2')); return shade.indexOf(Math.max(...shade)); };
    expect([BRANDS.red, '#e8401a', BRANDS['strong green'], '#c6ff00', BRANDS.blue].map(strongest)).toEqual([0, 0, 1, 1, 2]);
  });

  // The hero showed the three as one and the same slate at first: nobody saw a warning in it.
  it.each(Object.entries(WARM))('%s: is a bright orange or amber, never a brown, a slate or a grey', (_name, color) => {
    const bright = new Foundation({ theme: 'light', inBand: 'bright', own: { '--lc-band-color': color } });
    const shades = GROUNDS.map((ground) => bright.painted(role(ground)));
    expect(shades.filter(([r, g, b]) => !(r > 220 && r > g && g > b && r - b > 120))).toEqual([]);
  });
});

describe('contrast on a light hero', () => {
  // The hero's grounds are tints of the band's colour, up to a fifth of it.
  const tint = (color: string, share: number): string => `color-mix(in oklab, ${color} ${share}%, #ffffff)`;
  const shares = [...heroScss.matchAll(/var\(--_tint\) (\d+)%/g)].map((m) => Number(m[1]));

  it.each([...Object.entries(BRANDS), ...Object.entries(HERO_COLORS)])('%s: text reaches 4.5:1, field lines (`ink-3` there) and the focus ring 3:1', (name, color) => {
    const page = new Foundation({ theme: 'light', ...(name in BRANDS ? { brand: color } : {}) });
    const on = (colors: string[]): Pair[] => shares.flatMap((share) => colors.map((c): Pair => [`${c} on ${share} %`, page.contrast(role(c), tint(color, share))]));
    expect(Math.max(...shares)).toBe(20);
    expectAll(4.5, on(['ink', 'ink-2']));
    expectAll(3, on(['ink-3', 'focus']));
  });

  it.each([...Object.entries(BRANDS), ...Object.entries(HERO_COLORS)])('%s: the highlighted part of the title reaches 4.5:1 on every tint', (_name, color) => {
    const page = new Foundation({ theme: 'light', own: { '--_tint': color } });
    const highlight = valuesOf('hero/hero.component.scss', '.hero--light')['--_highlight'];
    expectAll(4.5, shares.map((share): Pair => [`${share} %`, page.contrast(highlight, tint(color, share))]));
  });
});

describe('the rules of a band', () => {
  const css = compile(resolve(__dirname, '_foundation.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '');
  const body = (selector: string): string => {
    const start = css.indexOf(`\n  ${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  };
  const names = (rule: string): string[] => [...rule.matchAll(/(--[\w-]+):/g)].map((m) => m[1]);

  it('is dark in both themes, the bright form light in both', () => {
    expect(body('.lc-band')).toMatch(/color-scheme: dark;/);
    expect(body('.lc-band--bright')).toMatch(/color-scheme: light;/);
  });

  // Same specificity, so the order decides.
  it('the bright form comes after the band it changes', () => {
    expect(css.indexOf('\n  .lc-band--bright {')).toBeGreaterThan(css.indexOf('\n  .lc-band {'));
  });

  // Light text without its ground would be white on white on a light page.
  it('the classes that turn the text light paint the ground too', () => {
    expect(body('.lc-band')).toMatch(/background: linear-gradient\(112deg, var\(--lc-band-1\), var\(--lc-band-2\)\);/);
    expect(body('.lc-frame')).toMatch(/^\s*background: var\(--lc-frame\);\s*$/);
  });

  // A card on a band looks like a card on the page: no value of the band reaches into it.
  it('a surface on a band gets the page theme and every role of the page again', () => {
    const surface = body(':is(.lc-app-shell__nav, .lc-app-shell__header, .lc-frame, .lc-band) .lc-surface, .lc-band :is(lc-card, lc-next-step-card)');
    expect(surface).toMatch(/color: var\(--lc-ink\);\s*color-scheme: var\(--_lc-scheme\);/);
    // The band's own values, and what only a part of the frame reads.
    const own = /^--lc-(band|frame)-|^--lc-frame$|^--lc-(header|sidenav)-|^--lc-button-outline-bg$|^--_lc-tone-ground$/;
    for (const band of ['.lc-band', '.lc-band--bright']) {
      expect([band, names(body(band)).filter((name) => !own.test(name) && !names(surface).includes(name))]).toEqual([band, []]);
    }
  });
});
