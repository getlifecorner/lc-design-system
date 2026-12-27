import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import * as ICONS from './index';
import { BUNDLED_ICONS } from './index';
import { INLINE_ICON_SVGS, INLINE_TABLER_NAMES, INLINE_TABLER_SVGS } from '@lifecorner/angular-ui-kit/internal/icon-set';
import { INLINE_HAND_KEYS, INLINE_TABLER_OUTLINE_KEYS, INLINE_TABLER_SOLID_KEYS } from '../icon/icon-inline-index.data';
import { iconConstantName } from '../icon/icon-inline-lookup';

/**
 * `@lifecorner/angular-ui-kit/icons` (3.6, AS-17): the constants, the key index
 * of `lc-icon` and the lazy `internal/icon-set` are three copies of 3.5.1's
 * inline maps. They must not drift (regenerate with
 * `node scripts/generate-icon-names.mjs` if this fails).
 */
type Variant = 'outline' | 'solid';

/** Every glyph of the 3.5.1 maps, in generator order: hand-picked keys, then Tabler keys; outline before solid. */
const GLYPHS_351: Array<{ name: string; variant: Variant; svg: string }> = [
  ...Object.entries(INLINE_ICON_SVGS).flatMap(([name, v]) =>
    (['outline', 'solid'] as const).filter((variant) => v[variant]).map((variant) => ({ name, variant, svg: v[variant] })),
  ),
  ...Object.entries(INLINE_TABLER_SVGS).flatMap(([name, v]) =>
    (['outline', 'solid'] as const).filter((variant) => v[variant]).map((variant) => ({ name, variant, svg: v[variant] as string })),
  ),
];

describe('@lifecorner/angular-ui-kit/icons (AS-17)', () => {
  // 3.16 (TD-3) appended wallet, building-bank and shield-lock (+ its filled
  // glyph) to the Tabler keys: 133 → 137; the 133 of 3.5.1 keep their order.
  // 3.22 (BA-6, BA-7) appended 7 keys with 6 filled glyphs: 137 → 150; the 137 keep their order.
  // 3.40 (G-HV1) appended shopping-bag, target, heart and gift with 2 filled glyphs: 150 → 156; the 150 keep their order.
  // 3.42(062 AC-13) added the hand-picked minus (outline + solid) after plus: 156 → 158. Hand-picked
  // glyphs come first, so every Tabler index below moved by 2 (133 → 135, 137 → 139, 150 → 152).
  // 3.61 (085 AC-1) appended the Tabler key arrow-up (outline only): 158 → 159; the 158 keep their order.
  // 3.64 (089 review r1 G-1) appended 8 Tabler keys with 3 filled glyphs: 159 → 170; the 159 keep their order.
  // 3.64 (089 review r2 G-4) appended 5 more with 3 filled glyphs: 170 → 178; the 170 keep their order.
  // 4.0 appended 14 Tabler keys with 4 filled glyphs: 178 → 196; the 178 keep their order.
  // Since 4.1: + car, currency-euro and adjustments-horizontal with 2 filled glyphs: 196 → 201; the 196 keep their order.
  // Since 4.1 also markdown and file-vector (with its filled glyph), the files of a project in lc-tree-view: 201 → 204.
  it('BUNDLED_ICONS holds the 204 glyphs of the maps (3.5.1 + 3.16 + 3.22 + 3.40 + 3.42 + 3.61 + 3.64 + 4.0 + 4.1), in order, with identical markup', () => {
    expect(GLYPHS_351).toHaveLength(204);
    const plus = GLYPHS_351.findIndex(({ name }) => name === 'plus');
    expect(GLYPHS_351.slice(plus, plus + 4).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:plus',
      'solid:plus',
      'outline:minus',
      'solid:minus',
    ]);
    expect(GLYPHS_351.slice(135, 139).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:wallet',
      'outline:building-bank',
      'outline:shield-lock',
      'solid:shield-lock',
    ]);
    expect(GLYPHS_351.slice(152, 159).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:shopping-bag',
      'outline:target',
      'outline:heart',
      'solid:heart',
      'outline:gift',
      'solid:gift',
      'outline:arrow-up',
    ]);
    // 3.64: the glyphs pipeline, file-upload, tree-view, document-viewer, gallery and notification-center draw.
    expect(GLYPHS_351.slice(159, 178).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:point',
      'solid:point',
      'outline:cloud-upload',
      'outline:fold-down',
      'outline:fold-up',
      'outline:folder-open',
      'solid:folder-open',
      'outline:file-type-pdf',
      'outline:arrows-maximize',
      'outline:folder',
      'solid:folder',
      'outline:photo',
      'solid:photo',
      'outline:code',
      'outline:download',
      'solid:download',
      'outline:arrows-minimize',
      'outline:bell',
      'solid:bell',
    ]);
    // 4.0: tasks and stacks in a navigation, the glyphs of the rich-text toolbar, the look in the settings.
    expect(GLYPHS_351.slice(178, 196).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:checklist',
      'outline:stack-2',
      'solid:stack-2',
      'outline:bold',
      'outline:italic',
      'outline:underline',
      'outline:strikethrough',
      'outline:h-1',
      'outline:h-2',
      'outline:h-3',
      'outline:list',
      'solid:list',
      'outline:list-numbers',
      'outline:quote',
      'solid:quote',
      'outline:braces',
      'outline:palette',
      'solid:palette',
    ]);
    // Since 4.1: vehicles and costs in a navigation, display settings; Markdown and SVG files.
    expect(GLYPHS_351.slice(196).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:car',
      'solid:car',
      'outline:currency-euro',
      'outline:adjustments-horizontal',
      'solid:adjustments-horizontal',
      'outline:markdown',
      'outline:file-vector',
      'solid:file-vector',
    ]);
    expect(GLYPHS_351.slice(139, 152).map(({ name, variant }) => `${variant}:${name}`)).toEqual([
      'outline:search',
      'solid:search',
      'outline:lock',
      'solid:lock',
      'outline:device-tablet',
      'solid:device-tablet',
      'outline:player-play',
      'solid:player-play',
      'outline:player-pause',
      'solid:player-pause',
      'outline:clipboard',
      'solid:clipboard',
      'outline:arrow-down',
    ]);
    expect(BUNDLED_ICONS.map(({ name, variant }) => `${variant}:${name}`)).toEqual(GLYPHS_351.map(({ name, variant }) => `${variant}:${name}`));
    const drift = BUNDLED_ICONS.filter((icon, i) => icon.svg !== GLYPHS_351[i].svg).map((icon) => `${icon.variant}:${icon.name}`);
    expect(drift).toEqual([]);
  });

  it('exports one ICON_* constant per glyph under its documented name, and nothing else', () => {
    const exported = ICONS as unknown as Record<string, unknown>;
    for (const icon of BUNDLED_ICONS) expect(exported[iconConstantName(icon.name, icon.variant)]).toBe(icon);
    const names = Object.keys(exported).filter((n) => n.startsWith('ICON_'));
    expect(names).toHaveLength(204); // 4.1: + 8 (5 Tabler keys, 3 filled; was 196); 4.0: + 18 (14 Tabler keys, 4 filled; was 178); 3.64: + 19 (13 Tabler keys, 6 filled; was 159); 3.61: + ICON_ARROW_UP (was 158); 3.42: + ICON_MINUS, ICON_MINUS_SOLID (was 156)
    expect(exported['ICON_MINUS']).toMatchObject({ name: 'minus', variant: 'outline' });
    expect(exported['ICON_MINUS_SOLID']).toMatchObject({ name: 'minus', variant: 'solid' });
    expect(Object.keys(exported).filter((n) => !n.startsWith('ICON_'))).toEqual(['BUNDLED_ICONS']);
    expect(exported['ICON_X_MARK']).toMatchObject({ name: 'x-mark', variant: 'outline' });
    expect(exported['ICON_BARS_3_SOLID']).toMatchObject({ name: 'bars-3', variant: 'solid' });
    expect(exported['ICON_MENU_2']).toMatchObject({ name: 'menu-2', variant: 'outline' });
  });

  it('ships plain object literals only, so a bundler keeps just the imported constants', () => {
    const source = readFileSync(join(__dirname, 'icons.data.ts'), 'utf-8');
    const constants = source.split('\n').filter((line) => line.startsWith('export const ICON_'));
    expect(constants).toHaveLength(204); // 4.1: + 8 (was 196); 4.0: + 18 (was 178); 3.64: + 19 (was 159); 3.61: + ICON_ARROW_UP (was 158); 3.42: + the two minus constants (was 156)
    for (const line of constants) {
      expect(line).toMatch(/^export const ICON_[A-Z0-9_]+: LcIconDefinition = \{ name: '[a-z0-9-]+', variant: '(outline|solid)', svg: '<svg [^']*<\/svg>' \};$/);
    }
    // No call, no `new`, no import with a value: nothing that runs at import time.
    const code = source.replace(/'[^']*'/g, "''").replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/\b\w+\s*\(|\bnew\b/);
    expect(source).toMatch(/^import type \{ LcIconDefinition \} from '@lifecorner\/angular-ui-kit\/icon';$/m);
  });

  it("lc-icon's key index lists exactly the keys and variants of the maps", () => {
    expect(INLINE_HAND_KEYS.split(' ')).toEqual(Object.keys(INLINE_ICON_SVGS));
    expect(INLINE_TABLER_OUTLINE_KEYS.split(' ')).toEqual([...INLINE_TABLER_NAMES]);
    expect(INLINE_TABLER_SOLID_KEYS.split(' ')).toEqual(INLINE_TABLER_NAMES.filter((n) => INLINE_TABLER_SVGS[n].solid));
    for (const variants of Object.values(INLINE_ICON_SVGS)) expect(Object.keys(variants).sort()).toEqual(['outline', 'solid']);
  });

  it('the hand-picked and the Tabler keys are disjoint (a key names one glyph)', () => {
    expect(Object.keys(INLINE_ICON_SVGS).filter((k) => k in INLINE_TABLER_SVGS)).toEqual([]);
  });

  it('internal/icon-set imports no other kit entry (it would land in a shared, eagerly loaded chunk)', () => {
    const dir = join(__dirname, '../internal/icon-set');
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))) {
      expect({ file, imports: readFileSync(join(dir, file), 'utf-8').match(/from '@lifecorner\/[^']+'/g) }).toEqual({ file, imports: null });
    }
  });
});
