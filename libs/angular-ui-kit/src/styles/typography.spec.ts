import { resolve } from 'path';
import { compile } from 'sass';
import { rulesOf, valuesOf } from '../testing/css-rules';

/**
 * The type scale and the title classes, read from the compiled CSS (jsdom applies no
 * stylesheets). The sizes of an app (`--lc-title`, `--lc-heading`, `--lc-text`) follow
 * the density and are in `foundation.spec.ts`.
 */
const scale = (minWidth?: number): Record<string, string> =>
  valuesOf('styles/_foundation.scss', ':root', minWidth === undefined ? /^@layer lc\.foundation$/ : new RegExp(`^@layer lc\\.foundation @media \\(min-width: ${minWidth}px\\)$`));

/** The value a size has at a viewport width: the last step at or below it. */
function at(width: number, name: string): string {
  return [undefined, 1024, 1280, 1440, 1920].reduce((value, step) => (step === undefined || step <= width ? (scale(step)[name] ?? value) : value), '');
}

describe('the large titles of a website grow with the window', () => {
  it.each([
    [360, '2.5rem'],
    [1024, '3.25rem'],
    [1280, '3.5rem'],
    [1440, '3.75rem'],
    [1920, '4.5rem'],
  ])('display at %s px: %s', (width, value) => {
    expect(at(width, '--lc-display')).toBe(value);
  });

  it.each([
    [360, '1.875rem'],
    [1024, '2.125rem'],
    [1920, '2.125rem'],
  ])('auth title at %s px: %s', (width, value) => {
    expect(at(width, '--lc-auth-title')).toBe(value);
  });

  it('tightens the display type from 1024 px', () => {
    expect(['line-height', 'letter-spacing'].map((name) => at(360, `--lc-display-${name}`))).toEqual(['1.05', '-0.035em']);
    expect(['line-height', 'letter-spacing'].map((name) => at(1024, `--lc-display-${name}`))).toEqual(['1.02', '-0.04em']);
  });
});

describe('title classes', () => {
  const SHEET = 'styles/_typography.scss';

  it.each(['display', 'title', 'auth-title'])('.lc-%s uses its size, line height and letter spacing in the bold ink, without a margin', (name) => {
    expect(valuesOf(SHEET, `.lc-${name}`)).toEqual({
      'font-size': `var(--lc-${name})`,
      'line-height': `var(--lc-${name}-line-height)`,
      'letter-spacing': `var(--lc-${name}-letter-spacing)`,
      'font-weight': 'var(--lc-font-weight-bold)',
      color: 'var(--lc-ink)',
      'overflow-wrap': 'break-word',
    });
  });

  it('.lc-overline is a small semibold line in the mark colour, set as it is written (4.0: no capitals)', () => {
    const overline = valuesOf(SHEET, '.lc-overline');
    expect(overline).toMatchObject({
      'font-size': 'var(--lc-overline)',
      'font-weight': 'var(--lc-font-weight-semibold)',
      'letter-spacing': 'var(--lc-overline-letter-spacing)',
      color: 'var(--lc-mark)',
    });
    expect(overline).not.toHaveProperty('text-transform');
  });

  it('every size the element styles read is one of the scale or the density', () => {
    const sizes = rulesOf(SHEET).flatMap((rule) => rule.body['font-size'] ?? []);
    expect(sizes.length).toBeGreaterThan(8);
    // `code` is in em: it follows the text it stands in, and in `pre` it has its size (4.0).
    expect(sizes.filter((size) => !/^var\(--lc-[\w-]+\)$/.test(size))).toEqual(['0.875em', '1em']);
    const declared = scale();
    expect(sizes.flatMap((size) => size.match(/--lc-[\w-]+/) ?? []).filter((name) => declared[name] === undefined)).toEqual([]);
  });
});

// A style query compares only a registered property: without its line here, the blocks behind it never apply.
describe('the switches a component reads in a style query', () => {
  const source = compile(resolve(__dirname, 'index.scss')).css;

  it.each(['--_lc-text-enlarged', '--_lc-pipeline-over'])('%s is registered as an inheriting length of 0px', (name) => {
    const [, body] = source.match(new RegExp(`@property ${name} \\{([^}]*)\\}`)) ?? [];
    expect(body?.trim().split(/\s*\n\s*/)).toEqual(['syntax: "<length>";', 'inherits: true;', 'initial-value: 0px;']);
  });
});
