import { resolve } from 'node:path';
import { compile } from 'sass';
import { Foundation } from '../../testing/foundation-tokens';

/**
 * The colours of lc-log-viewer and of a code surface (`styles/_code.scss`, also used by
 * lc-code-block): every text on every line ground, in both themes and both variants.
 */
const css = compile(resolve(__dirname, 'log-viewer.component.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '');

const body = (selector: string): string => {
  const found = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((s) => s.trim() === selector));
  expect([selector, found.length > 0]).toEqual([selector, true]);
  return found.map((m) => m[2]).join(' ');
};
const colorOf = (selector: string): string => /(?:^|[\s;])color:\s*([^;]+);/.exec(body(selector))?.[1].trim() ?? '';

const terminal = Object.fromEntries([...body('.lc-log-viewer--terminal').matchAll(/(--lc-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white', 'gray'];
const BRIGHT = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'].map((name) => `bright-${name}`);
const GROUNDS = ['surface', 'hover', 'tone-warning-soft', 'tone-danger-soft'].map((name) => `var(--lc-${name})`);

describe.each([
  ['log', 'light', {}],
  ['log', 'dark', {}],
  ['terminal', 'light', terminal],
  ['terminal', 'dark', terminal],
] as const)('the palette of the %s variant on a %s page', (_variant, theme, own) => {
  const page = new Foundation({ theme, own });
  const low = (min: number, inks: string[], grounds: string[]) =>
    inks.flatMap((ink) => grounds.map((ground) => [ink, ground, page.contrast(ink, ground)] as const)).filter(([, , ratio]) => !(ratio >= min));

  it('every ANSI colour is legible on every line', () => {
    expect(low(4.5, [...ANSI, ...BRIGHT].map((name) => colorOf(`.ansi-${name}`)), GROUNDS)).toEqual([]);
  });

  it('line, meta and level texts are legible on the grounds they stand on', () => {
    expect(low(4.5, ['var(--lc-ink)', 'var(--lc-ink-2)'], GROUNDS)).toEqual([]);
    expect(low(4.5, ['var(--lc-ink-3)', 'var(--lc-tone-info)'], GROUNDS.slice(0, 2))).toEqual([]);
    expect(low(4.5, ['var(--lc-tone-warning)'], ['var(--lc-tone-warning-soft)'])).toEqual([]);
    expect(low(4.5, ['var(--lc-tone-danger)'], ['var(--lc-tone-danger-soft)'])).toEqual([]);
    expect(page.contrast('var(--lc-on-attention)', 'var(--lc-attention)')).toBeGreaterThanOrEqual(4.5);
  });

  it('the focus ring reaches 3:1 on the grounds it lies on', () => {
    expect(low(3, ['var(--lc-focus)'], GROUNDS)).toEqual([]);
  });
});

describe('a code surface', () => {
  it('follows the theme with its own text, ground and lines (4.0)', () => {
    expect(body('.lc-log-viewer--terminal')).not.toContain('color-scheme');
    expect(terminal['--lc-ink']).toBe('var(--lc-code-ink)');
    expect(terminal['--lc-surface']).toBe('var(--lc-code)');
  });
});
