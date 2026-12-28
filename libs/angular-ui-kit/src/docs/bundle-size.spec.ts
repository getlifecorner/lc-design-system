import { readFileSync, readdirSync, statSync } from 'fs';
import { join, resolve } from 'path';
import * as ICONS from '@lifecorner/angular-ui-kit/icons';

/**
 * The page *Bundle Size* lists the glyphs each component brings along, so that
 * an app knows what it need not register. The table is compared with what the
 * components register (`kit-icons.spec.ts` proves that they draw exactly
 * that). A component that gets or loses a glyph changes its row.
 */
const LIB = resolve(__dirname, '../lib');
const page = readFileSync(join(__dirname, 'bundle-size.mdx'), 'utf-8');
const constants = Object.entries(ICONS as unknown as Record<string, { name: string; variant: string }>).filter(([id]) => id.startsWith('ICON_'));
const definitions = new Map(constants);
const inline = new Set(constants.map(([, icon]) => icon.name));

const label = ({ name, variant }: { name: string; variant: string }): string => (variant === 'solid' ? `${name} (solid)` : name);

/** `lc-<folder>` → the glyphs its sources register. */
function registered(): Record<string, string[]> {
  const byComponent: Record<string, string[]> = {};
  for (const folder of readdirSync(LIB).filter((f) => statSync(join(LIB, f)).isDirectory())) {
    const code = readdirSync(join(LIB, folder))
      .filter((f) => f.endsWith('.ts') && !/\.(spec|stories)\.ts$/.test(f))
      .map((f) => readFileSync(join(LIB, folder, f), 'utf-8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''))
      .join('\n');
    const glyphs = new Set<string>();
    for (const [, list] of code.matchAll(/ɵprovideKitIcons\(\s*\[([^\]]*)\]/g)) {
      for (const id of list.match(/ICON_[A-Z0-9_]+/g) ?? []) glyphs.add(label(definitions.get(id) ?? { name: id, variant: '' }));
    }
    if (glyphs.size) byComponent[`lc-${folder}`] = [...glyphs].sort();
  }
  return byComponent;
}

/** `lc-<name>` → the glyphs of its row; a remark in brackets is not a name. */
function documented(): Record<string, string[]> {
  const rows: Record<string, string[]> = {};
  const table = page.slice(page.indexOf('| Component | Its own glyphs |'));
  for (const [, components, cell] of table.matchAll(/^\| (`lc-.*?) \| (.*) \|$/gm)) {
    const glyphs = cell.replace(/ \((?!solid\))[^)]*\)/g, '').replace('and of the file types ', '').split(', ').sort();
    for (const [, name] of components.matchAll(/`(lc-[a-z-]+)`/g)) rows[name] = glyphs;
  }
  return rows;
}

describe('the page Bundle Size', () => {
  it('names the glyphs that each component registers itself', () => {
    const expected = registered();
    expect(Object.keys(expected).length).toBeGreaterThan(35);
    expect(documented()).toEqual(expected);
  });

  it('names the glyphs that are fetched: those of the tree view\'s file types outside the inline set', () => {
    const source = readFileSync(join(LIB, 'tree-view/file-icons.ts'), 'utf-8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    const used = new Set([...source.matchAll(/^\s*(?:'[^']+'|[\w$]+):\s*'([^']+)',$/gm)].map(([, icon]) => icon));
    const fetched = [...used].filter((icon) => !inline.has(icon)).sort();
    const listed = page.match(/and are fetched: ([^.]*)\./)?.[1].split(/,\s+/) ?? [];
    expect(fetched.length).toBeGreaterThan(20);
    expect(listed).toEqual(fetched);
  });

  it('counts the constants', () => {
    expect([...page.matchAll(/(\d+) in all|holds all (\d+)/g)].map(([, a, b]) => Number(a ?? b))).toEqual([constants.length, constants.length]);
  });
});
