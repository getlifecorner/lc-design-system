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

  // Since 4.3 one rule asks the system: selected text, whose colour only a dark page replaces.
  it('needs no media query and no second set of roles', () => {
    const queried = rulesOf(SHEET).filter((rule) => rule.at.includes('prefers-color-scheme'));
    expect(queried.flatMap((rule) => rule.selectors)).toEqual([':is(:root.system:not(.light))::selection', ':is(:root.system:not(.light)) *::selection']);
    expect(queried.flatMap((rule) => Object.keys(rule.body)).filter((name) => name.startsWith('--'))).toEqual([]);
    const screen = rulesOf(SHEET).filter((rule) => !rule.at.includes('@media print') && !queried.includes(rule));
    expect(screen.filter((rule) => rule.selectors.some((selector) => /:root\.(?:light|dark|system)/.test(selector))).map((rule) => rule.selectors)).toEqual([[':root.light'], [':root.system']]);
  });
});

describe('print', () => {
  /** A selector that asks for the theme of the page or of a part, so for one of these classes. */
  const THEMED = /:root(?:\.|:not\()|\.dark\b|\.lc-theme-dark\b/;

  it('takes the light theme, in every mode and in a dark part: a browser leaves the grounds out, and light text would stand on white', () => {
    const rules = rulesOf(SHEET);
    const print = rules.filter((rule) => rule.at.includes('@media print'));
    expect([print[0].selectors, print[0].body]).toEqual([[':root', ':root.system', '.lc-theme-dark'], { '--_lc-scheme': 'light' }]);
    // As strong as the rules they undo, so they have to come after them, in the same layer: an app's own rule still
    // wins. Since 4.3 the band and the frame follow (`print.spec.ts`).
    expect([...new Set(print.map(({ at }) => at))]).toEqual(['@layer lc.foundation @media print']);
    expect(rules.slice(-print.length)).toEqual(print);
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

/**
 * Since 4.3: the browser paints selected text with the reader's own colour, a light one, and keeps the text colour
 * of the part: 1.3:1 in a dark field. The kit gives a pair only where its roles are dark.
 */
describe('selected text', () => {
  const rules = rulesOf(SHEET).filter((rule) => rule.selectors.some((selector) => selector.includes('::selection')));
  const DARK = [':root:not(.light, .system)', '.lc-theme-dark', '.lc-band:not(.lc-band--bright)', ':root:not([data-lc-frame=light]) :is(.lc-app-shell__nav, .lc-app-shell__header, .lc-frame)'];

  it('has a pair of the kit on the dark parts, and the reader’s own colour on a light page and a bright band', () => {
    const parts = [DARK.join(', '), ':root.system:not(.light)'];
    expect(rules.map((rule) => rule.selectors.join(', '))).toEqual(parts.map((list) => `:is(${list})::selection, :is(${list}) *::selection`));
  });

  it('follows the reader in forced colours, and an app’s own rule wins over the layer', () => {
    expect(rules.map((rule) => rule.at)).toEqual(['@layer lc.foundation @media (forced-colors: none)', '@layer lc.foundation @media (forced-colors: none) and (prefers-color-scheme: dark)']);
  });

  // Chrome and WebKit mix a full colour with the ground themselves; one below 100 % they paint as it is.
  it('is a role on a role that every part declares: an unset one would make the selection transparent', () => {
    for (const { body } of rules) {
      expect(body).toEqual({ 'background-color': 'color-mix(in srgb, var(--lc-mark) 99%, transparent)', color: 'var(--lc-on-tone)' });
      expect(pageRoles).toEqual(expect.arrayContaining(['--lc-mark', '--lc-on-tone']));
    }
  });
});

/** Since 4.3: the tint of a tap on a phone. */
describe('the tint of a tap', () => {
  const PROPERTY = '-webkit-tap-highlight-color';

  it('is a role of the page, of the frame and of a band', () => {
    const tint = 'color-mix(in oklab, var(--lc-mark) 10%, transparent)';
    for (const part of [':root', '.lc-theme-light', '.lc-theme-dark', '.lc-frame', '.lc-app-shell__nav', '.lc-app-shell__header', '.lc-band']) expect([part, values(part)['--lc-tap']]).toEqual([part, tint]);
  });

  // The property is inherited as a finished colour: a part that only declares the role keeps the page's tint.
  it('is set again on every part that declares the roles again', () => {
    const declaring = rulesOf(SHEET).filter((rule) => rule.body['--lc-tap'] && rule.at === '@layer lc.foundation');
    const setting = rulesOf(SHEET).filter((rule) => rule.body[PROPERTY]);
    expect(setting).toHaveLength(1);
    expect(setting[0].body).toEqual({ [PROPERTY]: 'var(--lc-tap)' });
    expect([...setting[0].selectors].sort()).toEqual([...new Set(declaring.flatMap((rule) => rule.selectors))].sort());
  });

  it('is left out where a part shows the tap itself', () => {
    const own = componentSheets.flatMap((file) => rulesOf(file).filter((rule) => rule.body[PROPERTY]).map((rule) => [rule.sheet, rule.selectors.join(', '), rule.body[PROPERTY]]));
    expect(own).toEqual([
      ['bottom-nav', '.lc-bottom-nav__item', 'transparent'],
      ['provider-button', '.lc-provider-button', 'transparent'],
    ]);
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
