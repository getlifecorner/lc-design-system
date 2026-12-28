import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * Which root class selects which theme, and the parts that keep a theme of their own.
 * Every role is one `light-dark()` value, so a theme is only a `color-scheme`; a custom
 * property is computed where it is declared, so a part with another scheme has to
 * declare every role again. Read from the compiled CSS, jsdom applies no stylesheets.
 */
const SHEET = 'styles/_foundation.scss';
const LAYER = /^@layer lc\.foundation$/;
const values = (selector: string): Record<string, string> => valuesOf(SHEET, selector, LAYER);
const roles = (declared: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(declared).filter(([, value]) => /light-dark\(|color-mix\(|var\(|#|rgba?\(/.test(value)));

const root = values(':root');
/** The roles a page declares: what `.lc-theme-light` has to declare again. */
const pageRoles = Object.keys(roles(values('.lc-theme-light'))).filter((name) => name.startsWith('--lc-'));

describe('the theme of the page', () => {
  it('is one variable on the root: dark without a class, light, or the system’s', () => {
    expect(root['--_lc-scheme']).toBe('dark');
    expect(root['color-scheme']).toBe('var(--_lc-scheme)');
    expect(values(':root.light')).toEqual({ '--_lc-scheme': 'light' });
    // `light dark` follows the operating system without JavaScript, the browser's own controls too.
    expect(values(':root.system')).toEqual({ '--_lc-scheme': 'light dark' });
  });

  it('needs no media query and no second set of roles', () => {
    expect(rulesOf(SHEET).filter((rule) => rule.at.includes('prefers-color-scheme'))).toEqual([]);
    const screen = rulesOf(SHEET).filter((rule) => !rule.at.includes('@media print'));
    expect(screen.filter((rule) => rule.selectors.some((selector) => /:root\.(?:light|dark|system)/.test(selector))).map((rule) => rule.selectors)).toEqual([[':root.light'], [':root.system']]);
  });
});

describe('print', () => {
  /** A selector that asks for the theme of the page or of a part, so for one of these classes. */
  const THEMED = /:root(?:\.|:not\()|\.dark\b|\.lc-theme-dark\b/;

  it('takes the light theme, in every mode and in a dark part: a browser leaves the grounds out, and light text would stand on white', () => {
    const rules = rulesOf(SHEET);
    const print = rules.filter((rule) => rule.at.includes('@media print'));
    expect(print.map(({ selectors, body }) => [selectors, body])).toEqual([[[':root', ':root.system', '.lc-theme-dark'], { '--_lc-scheme': 'light' }]]);
    // As strong as the rules it undoes, so it has to come after them, in the same layer: an app's own rule still wins.
    expect(print[0].at).toBe('@layer lc.foundation @media print');
    expect(rules.indexOf(print[0])).toBe(rules.length - 1);
  });

  // The class of the page stays `dark` in print. A rule that asks for it instead of the colour scheme
  // would leave one dark part on the light sheet: a white logo, a dark picture.
  it('leaves no component behind: what asks for the dark class of the page does it on screen only', () => {
    const asking = componentSheets.flatMap((file) =>
      rulesOf(file)
        .filter((rule) => rule.at.includes('prefers-color-scheme') || rule.selectors.some((selector) => THEMED.test(selector.replace(/:root:not\(\[data-lc-frame=["']?light["']?\]\)/g, ''))))
        .map((rule) => ({ sheet: rule.sheet, at: rule.at, selector: rule.selectors[0] })),
    );
    expect([...new Set(asking.map(({ sheet }) => sheet))].sort()).toEqual(['logo', 'picture', 'provider-button', 'sidenav', 'sidenav-placeholder']);
    // `theme="dark"` of the side navigation, which is not printed.
    const printed = asking.filter(({ sheet, selector }) => !(sheet.startsWith('sidenav') && selector === ':host(.lc-theme-dark)'));
    expect(printed.filter(({ at }) => !at.startsWith('@media screen'))).toEqual([]);
  });
});

describe('.lc-theme-light and .lc-theme-dark', () => {
  it.each(['light', 'dark'])('.lc-theme-%s declares every role of the page again, with the same values', (theme) => {
    const part = values(`.lc-theme-${theme}`);
    expect(pageRoles.length).toBeGreaterThan(60);
    for (const name of pageRoles) expect([name, part[name]]).toEqual([name, root[name]]);
    expect(part['--_lc-scheme']).toBe(theme);
  });

  it('miss no role that depends on the theme', () => {
    const themed = Object.entries(root).filter(([name, value]) => name.startsWith('--lc-') && !name.startsWith('--lc-frame') && value.includes('light-dark('));
    expect(themed.length).toBeGreaterThan(30);
    expect(themed.map(([name]) => name).filter((name) => !pageRoles.includes(name))).toEqual([]);
  });

  it('set the text colour and the browser’s own controls, and leave the ground to the part', () => {
    for (const theme of ['light', 'dark']) {
      const part = values(`.lc-theme-${theme}`);
      expect(part['color']).toBe('var(--lc-ink)');
      expect(part['color-scheme']).toBe('var(--_lc-scheme)');
      expect(Object.keys(part).filter((name) => name.startsWith('background'))).toEqual([]);
    }
  });
});

describe('the parts that are dark in both themes', () => {
  const FRAME = ['.lc-app-shell__nav', '.lc-app-shell__header', '.lc-frame'];

  it('the frame is dark, except the light frame, which keeps the theme of the page', () => {
    const dark = rulesOf(SHEET).filter((rule) => rule.body['color-scheme'] === 'dark');
    expect(dark.map((rule) => rule.selectors.join(', '))).toEqual([`:root:not([data-lc-frame=light]) :is(${FRAME.join(', ')})`, '.lc-band']);
    for (const part of FRAME) expect(values(part)['color-scheme']).toBeUndefined();
  });

  it('a bright band has dark text, so it is light in both themes', () => {
    expect(values('.lc-band--bright')['color-scheme']).toBe('light');
    expect(values('.lc-band--bright')['--_lc-scheme']).toBeUndefined();
  });

  // Each keeps the page's scheme in `--_lc-scheme`, so a surface in it can go back.
  it('give a surface of its own the roles, the text colour and the scheme of the page again', () => {
    const surface = values(`:is(${FRAME.join(', ')}, .lc-band) .lc-surface`);
    expect(surface['color-scheme']).toBe('var(--_lc-scheme)');
    expect(surface['color']).toBe('var(--lc-ink)');
    for (const name of pageRoles) expect([name, surface[name]]).toEqual([name, root[name]]);
    expect(values('.lc-band :is(lc-card, lc-next-step-card)')).toEqual(surface);
    for (const part of [...FRAME, '.lc-band']) expect(values(part)['--_lc-scheme']).toBeUndefined();
  });
});
