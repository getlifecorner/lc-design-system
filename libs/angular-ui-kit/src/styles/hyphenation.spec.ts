import { readFileSync, readdirSync } from 'fs';
import { join, resolve } from 'path';
import { compileString } from 'sass';
import { rulesOf } from '../testing/css-rules';

/**
 * 4.2: hyphens in the kit's own titles and labels have one limit. At normal text it is
 * the component's (`12 4 3`), with enlarged text `6 3 3`: there a column holds few
 * letters, and a word of ten without a hyphen left one or two of them on the last line.
 */
describe('the hyphenation limit of enlarged text (since 4.2)', () => {
  const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';

  /** The CSS of a rule `.t` that includes the given mixin. */
  const css = (include: string): string =>
    compileString(`@use 'mixins' as mix; .t { @include mix.${include}; }`, { loadPaths: [join(__dirname)] }).css.replace(/\s+/g, ' ');

  it('is set once, for everything on the page, and only with enlarged text', () => {
    const rules = rulesOf('styles/_typography.scss').filter((rule) => '--_lc-hyphenate-limit' in rule.body);
    expect(rules.map(({ at, selectors, body }) => ({ at, selectors, body }))).toEqual([
      { at: ENLARGED, selectors: ['body > *'], body: { '--_lc-hyphenate-limit': '6 3 3' } },
    ]);
  });

  it('a component reads it and keeps its own limit at normal text', () => {
    expect(css('hyphenate')).toBe('.t { hyphens: auto; hyphenate-limit-chars: var(--_lc-hyphenate-limit, 12 4 3); }');
    expect(css('hyphenate(10 4 3)')).toContain('var(--_lc-hyphenate-limit, 10 4 3)');
    // `inherit`, not `auto`: the property inherits, and `auto` would take the limit of the text around it away.
    expect(css('hyphenate(inherit, var(--lc-x, auto))')).toBe('.t { hyphens: var(--lc-x, auto); hyphenate-limit-chars: var(--_lc-hyphenate-limit, inherit); }');
  });

  it('the first word of an English label can get a hyphen in Chromium, without a new look', () => {
    expect(css('hyphenate-capital')).toBe('.t:lang(en)::first-letter { color: inherit; }');
  });

  /** The columns of the bottom bar are so narrow that they need syllables of two letters ("Auf-ga-ben"). */
  const OWN = ['lib/bottom-nav/bottom-nav.component.scss'];

  it('every sheet hyphenates with the mixin, none with a limit of its own', () => {
    const src = resolve(__dirname, '..');
    const sheets = (readdirSync(src, { recursive: true }) as string[]).filter((file) => file.endsWith('.scss') && !file.endsWith('styles/_mixins.scss')).sort();
    const own = sheets.flatMap((file) =>
      readFileSync(join(src, file), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ''))
        .split('\n')
        .flatMap((line, i) => (/hyphenate-limit-chars\s*:|(?<!-)hyphens\s*:\s*(auto|var\()/.test(line.replace(/\/\/.*$/, '')) ? [`${file}:${i + 1}`] : [])),
    );
    expect(sheets.length).toBeGreaterThan(80);
    expect(own.filter((place) => !OWN.includes(place.split(':')[0]))).toEqual([]);
    expect(own.map((place) => place.split(':')[0])).toEqual(OWN);
  });
});

/**
 * 4.3: the navigations. In Chromium an English word with a capital first letter gets a hyphen only when that letter is a
 * box of its own; a name in the side navigation and a label of the bottom bar are such words.
 */
describe('the names in the navigations (since 4.3)', () => {
  const ENLARGED = '@container style(--_lc-text-enlarged: 1px)';
  const letters = (sheet: string) =>
    rulesOf(sheet)
      .filter((rule) => rule.selectors.some((selector) => selector.includes('::first-letter')))
      .map(({ at, selectors, body }) => ({ at, selectors, body }));

  it.each([
    ['sidenav/sidenav.component.scss', '.lc-sidenav .lc-sidenav__nav-label:lang(en)::first-letter'],
    ['sidenav-placeholder/sidenav-placeholder.component.scss', '.lc-sidenav .lc-sidenav__nav-label:lang(en)::first-letter'],
    ['bottom-nav/bottom-nav.component.scss', '.lc-bottom-nav__label:lang(en)::first-letter'],
  ])('%s: a first letter of its own with enlarged text only, in the look of the word', (sheet, selector) => {
    expect(letters(sheet)).toEqual([{ at: ENLARGED, selectors: [selector], body: { color: 'inherit' } }]);
  });
});
