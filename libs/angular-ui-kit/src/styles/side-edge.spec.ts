import { componentSheets, rulesOf, valuesOf } from '../testing/css-rules';

/**
 * One side edge for a page (4.1): the logo of `lc-header`, the text of `lc-container` and
 * the first link of `lc-footer` stand on one line at every width, and an app moves that
 * line with `--lc-content-padding-inline`. jsdom resolves no media query, so the steps are
 * read from the compiled sheets; the positions are measured in the story
 * `layout-container--one-edge`.
 */
const HOOK = '--lc-content-padding-inline';
const STEPS: readonly (readonly [at: RegExp | '', step: string])[] = [
  ['', 'var(--lc-card-padding)'],
  [/^@media \(min-width: 640px\)$/, 'var(--lc-card-padding-lg)'],
  [/^@media \(min-width: 1024px\)$/, 'var(--lc-card-padding-xl)'],
];

describe('the side edge of a page', () => {
  it.each([
    ['container/container.component.scss', ':host', 'padding-inline'],
    ['header/header.component.scss', '.lc-header', '--_side-edge'],
    ['footer/footer.component.scss', '.footer', '--_side-edge'],
    ['page-header/page-header.component.scss', '.lc-page-header', '--_side-edge'],
    ['header/header.component.scss', '.lc-header--content-xl', '--_side-edge'],
    ['hero/hero.component.scss', '.hero--content-xl', '--_side-edge'],
    ['footer/footer.component.scss', '.footer--content-xl', '--_side-edge'],
  ])('%s %s has the same three steps, each behind the hook', (file, selector, property) => {
    expect(STEPS.map(([at]) => valuesOf(file, selector, at)[property])).toEqual(STEPS.map(([, step]) => `var(${HOOK}, ${step})`));
  });

  it('a part with a hook of its own reads that first, then the edge of lc-app-shell around it', () => {
    expect(valuesOf('header/header.component.scss', '.lc-header')).toMatchObject({
      '--_lc-header-padding-inline': 'var(--lc-header-padding-inline, var(--_lc-app-shell-side-edge, var(--_side-edge)))',
      padding: '0 var(--_lc-header-padding-inline)',
    });
    expect(valuesOf('footer/footer.component.scss', '.footer')['padding']).toBe(
      'var(--lc-card-padding-xl) var(--_lc-app-shell-side-edge, var(--_side-edge)) var(--lc-card-padding-lg)',
    );
    expect(valuesOf('page-header/page-header.component.scss', '.lc-page-header')['padding-inline']).toBe(
      'var(--lc-page-header-padding-inline, var(--_side-edge))',
    );
  });

  it('the hamburger cancels the padding the header really has, so its glyph stays on the side navigation\'s icons', () => {
    const [margin] = rulesOf('header/header.component.scss').flatMap((rule) =>
      Object.entries(rule.body).filter(([name, value]) => name === 'margin-inline-start' && value.includes('--lc-header-hamburger-slot')),
    );
    expect(margin[1]).toBe('calc(var(--lc-header-hamburger-slot, 66px) / 2 - var(--_lc-header-padding-inline) - 18px)');
  });

  it('lc-app-shell gives its header and its footer the edge of the page, and nothing else', () => {
    const shell = rulesOf('app-shell/app-shell.component.scss').filter((rule) => '--_lc-app-shell-side-edge' in rule.body);
    expect(shell.map((rule) => [rule.at, rule.selectors, rule.body['--_lc-app-shell-side-edge']])).toEqual([
      ['', ['.lc-app-shell__header', '.lc-app-shell__footer'], 'var(--lc-card-padding-lg)'],
      ['@media (max-width: 768px)', ['.lc-app-shell__header', '.lc-app-shell__footer'], 'var(--lc-page-padding)'],
    ]);
  });

  it('keeps the parts without an edge as they are', () => {
    expect(valuesOf('container/container.component.scss', ':host(.container--no-padding)')['padding-inline']).toBe('0');
    expect(valuesOf('page-header/page-header.component.scss', '.lc-page-header--flush-x')['padding-inline']).toBe('0');
    expect(valuesOf('footer/footer.component.scss', '.footer--compact')['padding']).toBe('1rem 1.5rem');
  });

  it('is never declared by the kit, so an app can set the hooks on any ancestor', () => {
    const declared = componentSheets
      .concat('styles/index.scss')
      .flatMap((file) => rulesOf(file).flatMap((rule) => Object.keys(rule.body).map((name) => `${file} ${name}`)))
      .filter((entry) => / --lc-(?:content|header)-padding-inline$/.test(entry));
    expect(declared).toEqual([]);
  });
});
