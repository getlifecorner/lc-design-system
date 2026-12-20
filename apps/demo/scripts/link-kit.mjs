#!/usr/bin/env node
/**
 * Links the built kit into the demo like an installed package (request 089,
 * AC-25): apps/demo/node_modules/@lifecorner/angular-ui-kit -> dist/libs/angular-ui-kit.
 * The demo resolves the kit by its package name only, so it compiles against
 * the built package (partial compilation, linked by the demo's compiler) and a
 * renamed input breaks its build. Fails when the build is missing or older
 * than the library's version.
 */
import { existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const DIST = join(ROOT, 'dist/libs/angular-ui-kit');
const LINK = join(ROOT, 'apps/demo/node_modules/@lifecorner/angular-ui-kit');

const fail = (message) => {
  console.error(`link-kit: ${message}`);
  process.exit(1);
};

if (!existsSync(join(DIST, 'package.json'))) fail('no library build in dist/libs/angular-ui-kit - run `npx nx run angular-ui-kit:build` first');
const built = JSON.parse(readFileSync(join(DIST, 'package.json'), 'utf8')).version;
const source = JSON.parse(readFileSync(join(ROOT, 'libs/angular-ui-kit/package.json'), 'utf8')).version;
if (built !== source) fail(`dist/libs/angular-ui-kit is ${built}, the library is ${source} - rebuild it`);

mkdirSync(dirname(LINK), { recursive: true });
const target = relative(dirname(LINK), DIST);
let current = null;
try {
  current = lstatSync(LINK).isSymbolicLink() ? readlinkSync(LINK) : 'not a link';
} catch {
  current = null;
}
if (current !== target) {
  if (current !== null) rmSync(LINK, { recursive: true, force: true });
  symlinkSync(target, LINK, 'dir');
}
console.log(`link-kit: @lifecorner/angular-ui-kit ${built} -> ${relative(ROOT, DIST)}`);
