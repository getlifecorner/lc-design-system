import { readFileSync, readdirSync } from 'fs';
import { basename, join, relative, resolve } from 'path';
import { compile } from 'sass';

/**
 * A component takes its colours, corners and text sizes from the foundation, never
 * from a fixed number: only then does a customer's brand colour, radius or density
 * reach every part of it, and only then does `role-contrast.spec.ts` speak for it.
 *
 * Free without an entry below:
 * - colours: a mask (only its alpha counts) and `oklch(from var(--…) …)`, a role made
 *   darker or translucent;
 * - corners: 0, 50 % and a role plus or minus the border around it;
 * - text sizes in `em` and `%`, which follow the text around them.
 */
const LIB = resolve(__dirname, '../lib');

interface Exception {
  readonly sheet: string;
  readonly value: RegExp;
  readonly reason: string;
}

const COLOURS: readonly Exception[] = [
  { sheet: 'provider-button', value: /#[0-9a-f]{6}/i, reason: "the sign-in providers' brand rules fix the colours of their buttons" },
  { sheet: 'hero', value: /^--lc-band-color: #[0-9a-f]{6}$/, reason: 'the band colours a hero can be set to; the foundation makes the band from them' },
];

const CORNERS: readonly Exception[] = [
  { sheet: 'provider-button', value: /^4px$/, reason: "the sign-in providers' brand rules" },
  { sheet: 'badge', value: /^math\.div\(\$height, 2\)$/, reason: 'half of one line, so a wrapped badge is a rounded box and not a pill' },
  { sheet: 'log-viewer', value: /^calc\(0\.5lh/, reason: 'half of one line, so a jump button of two lines is a rounded box and not a pill' },
  { sheet: 'sidenav', value: /^1\.5rem$/, reason: 'half of the least height of a row on the transparent rail, so a name of many lines stands in a rounded box and not a pill' },
  { sheet: 'device-frame', value: /_lc-device-frame-bezel/, reason: "concentric with the device's bezel" },
  { sheet: 'slider', value: /^2px \/ 22px$/, reason: 'round ends of the 4 px track inside the 44 px of touch' },
];

const TEXT_SIZES: readonly Exception[] = [
  { sheet: 'provider-button', value: /^0\.875rem$/, reason: "the sign-in providers' brand rules" },
  { sheet: 'progress-ring', value: /^min\((?:0\.5rem, 8|var\(--lc-font-size-(?:2xs\), 11|sm\), 14|xl\), 20))px\)$/, reason: 'the number inside a ring of 32 to 96 px, which does not grow with the text; it is also its accessible value' },
  { sheet: 'dependency-viewer', value: /^(9|11|12)px$/, reason: 'texts inside the drawing: the component measures them in px, whatever the root text size is' },
  { sheet: 'gauge', value: /^min\(var\(--lc-font-size-3xs\), 10px\)$/, reason: 'units of the drawing, which grows with an enlarged text as a whole' },
  { sheet: 'donut-chart', value: /^min\(var\(--lc-font-size-(?:xl\), 20|2xs\), 11)px\)$/, reason: 'units of the drawing, which grows with an enlarged text as a whole' },
];

/** Hooks a sheet hands on without a fallback, because "not set" is a meaning of its own. */
const PASSED_ON: Readonly<Record<string, string>> = {
  '--lc-sidenav-icon-size': 'unset, the icon keeps the size of its own input',
  '--lc-avatar-size': 'unset, the host keeps the line height of its text',
};

const RAW_COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab)\((?!\s*from var\(--)|(?<![\w-])(?:white|black)(?![\w-])/i;
const FREE_CORNER = /^(?:0|50%|inherit|(?:min|max)\((?:var\(--[\w-]+\)(?:, )?)+\)|var\(--.*\)|calc\((?:100% - )?var\(--[\w-]+\) [-+*] [\w.]+\)|\s)+$/;
const FREE_SIZE = /^(?:0|inherit|[\d.]+(?:em|%)|var\(--.*\)|calc\(var\(--[\w-]+\) \* (?:[\d.]+|var\(--[\w-]+, 1\))\)|#\{.*\}|\$[\w-]+)$/;

interface Declaration {
  readonly sheet: string;
  readonly line: number;
  readonly property: string;
  readonly value: string;
}

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));

const files = walk(LIB).filter((file) => !/\.(?:spec|stories)\.ts$/.test(file));
const sheets = files.filter((file) => file.endsWith('.scss'));

/** Without comments; the line numbers stay. */
const source = (file: string): string =>
  readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"])\/\/.*$/gm, '$1');

/** `property: value` of a sheet, a value over several lines included; selectors don't end in `;` or `}`. */
const declarations: Declaration[] = sheets.flatMap((file) => {
  const text = source(file);
  return [...text.matchAll(/(?<=^|[;{}\s])([$\w-]+|--[\w-]*#\{[^}]*\}[\w-]*)\s*:\s*((?:#\{[^}]*\}|[^;{}])+)(?=[;}])/g)].map((match) => ({
    sheet: basename(file).replace(/^_|(?:\.component)?\.scss$/g, ''),
    line: text.slice(0, match.index).split('\n').length,
    property: match[1],
    value: match[2].trim().replace(/\s+/g, ' '),
  }));
});

/** What breaks the rule and has no exception, and the exceptions nothing needs any more. */
function check(hits: Declaration[], exceptions: readonly Exception[]): { fixed: string[]; unused: string[] } {
  const used = new Set<Exception>();
  const fixed = hits.filter((hit) => {
    const found = exceptions.find((e) => e.sheet === hit.sheet && (e.value.test(hit.value) || e.value.test(`${hit.property}: ${hit.value}`)));
    if (found) used.add(found);
    return !found;
  });
  return {
    fixed: fixed.map((hit) => `${hit.sheet}:${hit.line} ${hit.property}: ${hit.value}`),
    unused: exceptions.filter((e) => !used.has(e)).map((e) => `${e.sheet} ${e.value}`),
  };
}

const CLEAN = { fixed: [], unused: [] };

describe('component sheets take their look from the foundation', () => {
  it('reads every sheet of the library', () => {
    expect(sheets.length).toBeGreaterThan(100);
    expect(declarations.length).toBeGreaterThan(5000);
  });

  it('has no fixed colour', () => {
    const hits = declarations.filter(({ property, value }) => !/^(?:-webkit-)?mask/.test(property) && RAW_COLOUR.test(value.replace(/#\{[^}]*\}/g, '')));
    expect(check(hits, COLOURS)).toEqual(CLEAN);
  });

  it('has no fixed corner', () => {
    const hits = declarations.filter(({ property, value }) => /^border(?:-\w+){0,2}-radius$/.test(property) && !FREE_CORNER.test(value));
    expect(check(hits, CORNERS)).toEqual(CLEAN);
  });

  it('has no fixed text size', () => {
    const hits = declarations.filter(({ property, value }) => (property === 'font-size' && !FREE_SIZE.test(value)) || (property === 'font' && /\d(?:px|rem)/.test(value)));
    expect(check(hits, TEXT_SIZES)).toEqual(CLEAN);
  });
});

describe('custom properties', () => {
  const styles = resolve(__dirname, 'index.scss');
  const name = (file: string): string => relative(LIB, file);
  const css = new Map(sheets.filter((file) => !basename(file).startsWith('_')).map((file) => [name(file), compile(file).css] as const));
  css.set('styles/index.scss', compile(styles).css);
  const code = new Map(files.filter((file) => /\.(?:ts|html)$/.test(file)).map((file) => [name(file), source(file)] as const));

  const all = (texts: Map<string, string>, pattern: RegExp): [file: string, property: string][] =>
    [...texts].flatMap(([file, text]) => [...text.matchAll(pattern)].map((m): [string, string] => [file, m.slice(1).find(Boolean) as string]));

  const defined = new Set(
    [
      ...all(css, /(?<![\w-])(--[\w-]+)\s*:|@property (--[\w-]+)/g),
      ...all(code, /\[style\.(--[\w-]+)|['"`](--[\w-]+)['"`]|(?<![\w-])(--[\w-]+)\s*:/g),
    ].map(([, property]) => property),
  );
  const read = [...css, ...code].flatMap(([file, text]) => [...text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map((m) => [file, m[1]] as const));

  it('are defined somewhere when a sheet, a template or a component reads them without a fallback', () => {
    const missing = read.filter(([, property]) => !defined.has(property) && !(property in PASSED_ON));
    expect([...new Set(missing.map(([file, property]) => `${file} ${property}`))]).toEqual([]);
    expect(Object.keys(PASSED_ON).filter((property) => defined.has(property) || !read.some(([, p]) => p === property))).toEqual([]);
  });

  it('of the 3.x token families are not read any more', () => {
    const old = [...css, ...code].flatMap(([file, text]) => [...text.matchAll(/var\(\s*(--(?:color|spacing|radius|font|text|shadow|duration|ease|line-height|z)-[\w-]+)/g)].map((m) => `${file} ${m[1]}`));
    expect([...new Set(old)]).toEqual([]);
  });
});
