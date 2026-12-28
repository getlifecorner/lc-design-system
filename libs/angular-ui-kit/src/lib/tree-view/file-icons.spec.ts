import { existsSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { ICON_ALIASES, isInlineIconName } from '@lifecorner/angular-ui-kit/icon';
import { isValidIconName } from '@lifecorner/angular-ui-kit/icon-names';
import { FILE_FALLBACK_ICON, FOLDER_ICON, FOLDER_OPEN_ICON, resolveFileIcon } from './file-icons';

/**
 * The glyphs of the file types: each is one the kit has. `lc-tree-view` draws
 * the glyphs of the inline set itself (`kit-icons.spec.ts` checks that it
 * registers them); every other one is fetched from the Tabler folder the app
 * serves, and an app without that folder sees a 404 and the plain file. So a file
 * type whose glyph is fetched stands in {@link FETCHED}: it is a decision, not
 * an oversight.
 */
const TABLER = resolve(__dirname, '../../../../../node_modules/@tabler/icons/icons/outline');
const source = readFileSync(join(__dirname, 'file-icons.ts'), 'utf-8');

/** The keys of one of the two maps, as they are written in the source. */
const keysOf = (map: string): string[] => {
  const body = source.match(new RegExp(`const ${map}[^{]*\\{([^}]*)\\}`))?.[1].replace(/^\s*\/\/.*$/gm, '') ?? '';
  return [...body.matchAll(/^\s*(?:'([^']+)'|([\w$]+)):\s*'[^']+',$/gm)].map(([, quoted, plain]) => quoted ?? plain);
};

const byName = keysOf('FILE_NAME_ICONS').map((name) => [name, resolveFileIcon(name)] as const);
const byExtension = keysOf('FILE_EXT_ICONS').map((ext) => [`a.${ext}`, resolveFileIcon(`a.${ext}`)] as const);
const ALL = [...byName, ...byExtension, ['folder', FOLDER_ICON], ['open folder', FOLDER_OPEN_ICON], ['any other file', FILE_FALLBACK_ICON]] as const;

/** Developer files, archives, tables and media: their glyphs come from the app's Tabler folder. */
const FETCHED = [
  'book', 'brand-angular', 'brand-c-sharp', 'brand-cpp', 'brand-css3', 'brand-docker', 'brand-flutter', 'brand-git',
  'brand-golang', 'brand-html5', 'brand-javascript', 'brand-kotlin', 'brand-npm', 'brand-php', 'brand-pnpm', 'brand-python',
  'brand-rust', 'brand-sass', 'brand-swift', 'brand-typescript', 'brand-yarn', 'coffee', 'database', 'diamond', 'file-code',
  'file-spreadsheet', 'file-zip', 'license', 'music', 'terminal', 'terminal-2', 'typography', 'video',
];

describe('the glyphs of the file types', () => {
  it('reads both maps', () => {
    expect(byName.length).toBeGreaterThanOrEqual(22);
    expect(byExtension.length).toBeGreaterThanOrEqual(59);
    // An entry nobody can reach would fall back to the plain file.
    expect([...byName, ...byExtension].filter(([, icon]) => icon === FILE_FALLBACK_ICON)).toEqual([]);
  });

  it('are names of the catalog, each with its artwork', () => {
    const missing = ALL.filter(([, icon]) => !isValidIconName(icon) || !existsSync(join(TABLER, `${ICON_ALIASES[icon] ?? icon}.svg`)));
    expect(missing).toEqual([]);
  });

  it('are in the inline set, or fetched on purpose', () => {
    const fetched = [...new Set(ALL.map(([, icon]) => icon).filter((icon) => !isInlineIconName(icon)))].sort();
    expect(fetched).toEqual(FETCHED);
  });

  it('of documents and images are drawn without a request (since 4.1 also Markdown and SVG)', () => {
    for (const file of ['plan.md', 'plan.mdx', 'plan.txt', 'plan.pdf', 'plan.docx', 'plan.json', 'plan.png', 'plan.jpg', 'plan.svg', 'plan.xyz']) {
      expect([file, isInlineIconName(resolveFileIcon(file))]).toEqual([file, true]);
    }
  });
});
